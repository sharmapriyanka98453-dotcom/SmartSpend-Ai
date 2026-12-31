import { cropByName } from './crops';

export interface YieldInputs {
  crop: string;
  areaAcres: number;
  soilFertility: 'Low' | 'Medium' | 'High'; // derived from soil analysis or user judgment
  rainfallMm: number;
  irrigationType: 'Rain-fed' | 'Canal' | 'Borewell' | 'Drip' | 'Sprinkler';
  fertilizerUse: 'None' | 'Organic only' | 'Moderate chemical' | 'Balanced Integrated';
  season: 'Kharif' | 'Rabi' | 'Zaid';
  previousYield?: number | null; // quintals per acre, if known
}

export interface YieldResult {
  low: number; // quintals per acre
  mid: number;
  high: number;
  totalLow: number;
  totalMid: number;
  totalHigh: number;
  factors: { name: string; impact: 'positive' | 'neutral' | 'negative'; note: string }[];
  risks: string[];
  suggestions: string[];
  benchmark: number | null; // typical India average, quintals/acre
}

// rough national-average yields (quintals per acre) for benchmarks
const INDIA_AVG: Record<string, number> = {
  Wheat: 14,
  'Rice (Paddy)': 13,
  Maize: 12,
  Cotton: 3,
  Sugarcane: 320,
  Mustard: 4.5,
  'Chickpea (Chana)': 4,
  Groundnut: 6,
  Tomato: 100,
  Onion: 90,
  Potato: 90,
  Soybean: 4.5,
};

const IRRIGATION_FACTOR: Record<YieldInputs['irrigationType'], number> = {
  'Rain-fed': 0.7,
  Canal: 0.9,
  Borewell: 1,
  Sprinkler: 1.05,
  Drip: 1.12,
};

const FERTILIZER_FACTOR: Record<YieldInputs['fertilizerUse'], number> = {
  None: 0.65,
  'Organic only': 0.85,
  'Moderate chemical': 0.95,
  'Balanced Integrated': 1.1,
};

const SOIL_FACTOR: Record<YieldInputs['soilFertility'], number> = {
  Low: 0.75,
  Medium: 1,
  High: 1.15,
};

export function predictYield(inp: YieldInputs): YieldResult {
  const base = INDIA_AVG[inp.crop] ?? 10;
  const profile = cropByName(inp.crop);

  const irr = IRRIGATION_FACTOR[inp.irrigationType];
  const fert = FERTILIZER_FACTOR[inp.fertilizerUse];
  const soil = SOIL_FACTOR[inp.soilFertility];

  // rainfall adequacy relative to crop need
  let rainFactor = 1;
  if (profile) {
    const need = (profile.rainMin + profile.rainMax) / 2;
    rainFactor = Math.max(0.6, Math.min(1.1, inp.rainfallMm / need));
  }
  if (inp.irrigationType !== 'Rain-fed') rainFactor = Math.max(rainFactor, 0.9);

  // season fit
  const seasonFit =
    profile && (profile.seasons.includes(inp.season) || profile.seasons.includes('Year-round'))
      ? 1.05
      : profile
        ? 0.85
        : 1;

  const composite = base * irr * fert * soil * rainFactor * seasonFit;
  const mid = Math.round(composite * 10) / 10;
  const low = Math.round(composite * 0.8 * 10) / 10;
  const high = Math.round(composite * 1.2 * 10) / 10;

  const factors: YieldResult['factors'] = [
    {
      name: 'Irrigation',
      impact: irr >= 1 ? 'positive' : irr >= 0.9 ? 'neutral' : 'negative',
      note: `${inp.irrigationType} irrigation ${irr >= 1 ? 'supports' : irr >= 0.9 ? 'adequately supports' : 'limits'} yield potential`,
    },
    {
      name: 'Fertilizer',
      impact: fert >= 1 ? 'positive' : fert >= 0.85 ? 'neutral' : 'negative',
      note:
        inp.fertilizerUse === 'Balanced Integrated'
          ? 'Integrated nutrient management is the best practice for sustained yields'
          : inp.fertilizerUse === 'None'
            ? 'No fertilizer input significantly limits yield on most soils'
            : `${inp.fertilizerUse} provides ${fert >= 0.95 ? 'good' : 'partial'} nutrition`,
    },
    {
      name: 'Soil fertility',
      impact: soil >= 1 ? 'positive' : soil >= 0.9 ? 'neutral' : 'negative',
      note: `${inp.soilFertility} fertility ${soil >= 1 ? 'is a strong base' : soil >= 0.9 ? 'is workable' : 'will limit yields without improvement'}`,
    },
    {
      name: 'Rainfall',
      impact: rainFactor >= 0.95 ? 'positive' : rainFactor >= 0.8 ? 'neutral' : 'negative',
      note: `${inp.rainfallMm} mm rainfall ${rainFactor >= 0.95 ? 'meets' : rainFactor >= 0.8 ? 'partially meets' : 'falls short of'} the crop's water need`,
    },
    {
      name: 'Season fit',
      impact: seasonFit >= 1 ? 'positive' : 'negative',
      note:
        seasonFit >= 1
          ? `${inp.crop} in ${inp.season} season is well matched`
          : `${inp.crop} is not a typical ${inp.season} crop — expect some penalty`,
    },
  ];

  const risks: string[] = [];
  if (inp.irrigationType === 'Rain-fed')
    risks.push('Rain-fed crops are exposed to monsoon breaks — a 2-week dry spell during flowering can cut yields sharply.');
  if (inp.fertilizerUse === 'None')
    risks.push('Without nutrient input, soil mining reduces future productivity year after year.');
  if (inp.rainfallMm > 1500)
    risks.push('Very high rainfall raises waterlogging and fungal disease risk.');
  if (profile && !profile.seasons.includes(inp.season) && !profile.seasons.includes('Year-round'))
    risks.push(`Growing ${inp.crop} outside its usual season invites pest and heat stress.`);
  if (inp.previousYield && inp.previousYield > high)
    risks.push('Your previous yield exceeds this estimate — the model may be missing your farm-specific advantages.');

  const suggestions: string[] = [
    'Get a soil test done (available at Krishi Vigyan Kendras) before finalizing fertilizer plans.',
    profile ? profile.tips[0] : 'Follow state agricultural university recommendations for your district.',
    'Adopt good-quality certified seed — it alone can improve yields 15–20%.',
    'Scout fields weekly for pests and diseases; early action is far cheaper than cures.',
  ];
  if (inp.irrigationType === 'Rain-fed')
    suggestions.push('Consider rainwater harvesting or a farm pond for life-saving irrigation.');
  if (inp.fertilizerUse !== 'Balanced Integrated')
    suggestions.push('Combine chemical fertilizer with FYM/compost (integrated nutrient management) for better long-term yields.');

  return {
    low,
    mid,
    high,
    totalLow: Math.round(low * inp.areaAcres * 10) / 10,
    totalMid: Math.round(mid * inp.areaAcres * 10) / 10,
    totalHigh: Math.round(high * inp.areaAcres * 10) / 10,
    factors,
    risks,
    suggestions,
    benchmark: INDIA_AVG[inp.crop] ?? null,
  };
}
