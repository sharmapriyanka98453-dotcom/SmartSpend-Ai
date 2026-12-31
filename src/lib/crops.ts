export interface CropProfile {
  name: string;
  seasons: ('Kharif' | 'Rabi' | 'Zaid' | 'Year-round')[];
  phMin: number;
  phMax: number;
  tempMin: number;
  tempMax: number;
  rainMin: number; // mm per season
  rainMax: number;
  humidityMin: number; // %
  humidityMax: number;
  nNeed: 'low' | 'medium' | 'high';
  durationDays: [number, number];
  waterNeed: 'Low' | 'Medium' | 'High';
  soilTypes: string[];
  tips: string[];
}

export const CROPS: CropProfile[] = [
  {
    name: 'Wheat',
    seasons: ['Rabi'],
    phMin: 6.0, phMax: 7.5,
    tempMin: 10, tempMax: 25,
    rainMin: 400, rainMax: 900,
    humidityMin: 40, humidityMax: 80,
    nNeed: 'high',
    durationDays: [100, 130],
    waterNeed: 'Medium',
    soilTypes: ['Loamy', 'Clay Loam', 'Clay'],
    tips: [
      'Sow mid-November to mid-December for best yields in North India.',
      'Apply nitrogen in 2–3 splits: basal, after first irrigation (21 days), and at tillering.',
      'Watch for yellow rust in cool, humid spells — scout the field weekly.',
    ],
  },
  {
    name: 'Rice (Paddy)',
    seasons: ['Kharif', 'Zaid'],
    phMin: 5.5, phMax: 7.0,
    tempMin: 20, tempMax: 35,
    rainMin: 900, rainMax: 2000,
    humidityMin: 60, humidityMax: 95,
    nNeed: 'high',
    durationDays: [110, 150],
    waterNeed: 'High',
    soilTypes: ['Clay', 'Clay Loam', 'Loamy'],
    tips: [
      'Transplant 21–25 day old seedlings for stronger tillering.',
      'Keep fields flooded early, then alternate wetting and drying to save water.',
      'Use chlorpyrifos or neem-based sprays against stem borer as needed.',
    ],
  },
  {
    name: 'Maize',
    seasons: ['Kharif', 'Rabi', 'Zaid'],
    phMin: 5.8, phMax: 7.5,
    tempMin: 21, tempMax: 30,
    rainMin: 500, rainMax: 1000,
    humidityMin: 45, humidityMax: 85,
    nNeed: 'high',
    durationDays: [90, 120],
    waterNeed: 'Medium',
    soilTypes: ['Loamy', 'Sandy Loam', 'Clay Loam'],
    tips: [
      'Sow in rows 60–75 cm apart; keep plant spacing near 20 cm.',
      'Maize is sensitive to water stress at knee-high and tasseling stages.',
      'Harvest when husks turn yellow and grain moisture is near 20%.',
    ],
  },
  {
    name: 'Cotton',
    seasons: ['Kharif'],
    phMin: 6.0, phMax: 8.0,
    tempMin: 21, tempMax: 35,
    rainMin: 500, rainMax: 1200,
    humidityMin: 40, humidityMax: 85,
    nNeed: 'medium',
    durationDays: [150, 180],
    waterNeed: 'Medium',
    soilTypes: ['Black', 'Clay', 'Loamy'],
    tips: [
      'Sow with the onset of monsoon (May–June in most states).',
      'Avoid excess nitrogen — it pushes vegetative growth over bolls.',
      'Monitor for pink bollworm with pheromone traps from flowering onward.',
    ],
  },
  {
    name: 'Sugarcane',
    seasons: ['Year-round'],
    phMin: 6.5, phMax: 7.8,
    tempMin: 20, tempMax: 35,
    rainMin: 1000, rainMax: 1800,
    humidityMin: 60, humidityMax: 90,
    nNeed: 'high',
    durationDays: [300, 365],
    waterNeed: 'High',
    soilTypes: ['Loamy', 'Clay', 'Black'],
    tips: [
      'Plant thick, healthy setts with 3 buds for good germination.',
      'Trash mulching conserves moisture and suppresses weeds.',
      'Plan 8–12 irrigations in dry seasons; drip saves ~30% water.',
    ],
  },
  {
    name: 'Mustard',
    seasons: ['Rabi'],
    phMin: 6.0, phMax: 7.5,
    tempMin: 10, tempMax: 25,
    rainMin: 250, rainMax: 600,
    humidityMin: 35, humidityMax: 70,
    nNeed: 'medium',
    durationDays: [105, 130],
    waterNeed: 'Low',
    soilTypes: ['Loamy', 'Sandy Loam', 'Black'],
    tips: [
      'Sow early October for highest oil content.',
      'One irrigation at 35 days (flowering) gives the biggest yield response.',
      'Protect from aphid attacks during cool, cloudy spells.',
    ],
  },
  {
    name: 'Chickpea (Chana)',
    seasons: ['Rabi'],
    phMin: 6.0, phMax: 8.0,
    tempMin: 15, tempMax: 30,
    rainMin: 300, rainMax: 650,
    humidityMin: 30, humidityMax: 65,
    nNeed: 'low',
    durationDays: [100, 120],
    waterNeed: 'Low',
    soilTypes: ['Loamy', 'Black', 'Sandy Loam'],
    tips: [
      'Seed-treat with Rhizobium culture before sowing to boost nitrogen fixation.',
      'Avoid waterlogging — chickpea roots rot quickly in soggy soil.',
      'One life-saving irrigation at pod filling pays off well.',
    ],
  },
  {
    name: 'Groundnut',
    seasons: ['Kharif', 'Zaid'],
    phMin: 6.0, phMax: 7.5,
    tempMin: 20, tempMax: 33,
    rainMin: 500, rainMax: 900,
    humidityMin: 40, humidityMax: 80,
    nNeed: 'low',
    durationDays: [100, 130],
    waterNeed: 'Medium',
    soilTypes: ['Sandy Loam', 'Loamy'],
    tips: [
      'Gypsum at flowering helps pod filling on light soils.',
      'Keep calcium in mind — pods need it from the soil, not just NPK.',
      'Harvest on time; delayed digging loses pods in the ground.',
    ],
  },
  {
    name: 'Tomato',
    seasons: ['Kharif', 'Rabi', 'Zaid'],
    phMin: 6.0, phMax: 7.0,
    tempMin: 18, tempMax: 30,
    rainMin: 400, rainMax: 800,
    humidityMin: 50, humidityMax: 80,
    nNeed: 'medium',
    durationDays: [90, 120],
    waterNeed: 'Medium',
    soilTypes: ['Loamy', 'Sandy Loam'],
    tips: [
      'Start in nursery beds and transplant at 4–5 leaf stage.',
      'Stake or trellis plants early to keep fruit off the soil.',
      'Drip irrigation with mulch reduces leaf diseases noticeably.',
    ],
  },
  {
    name: 'Onion',
    seasons: ['Rabi', 'Zaid'],
    phMin: 5.8, phMax: 7.0,
    tempMin: 13, tempMax: 28,
    rainMin: 350, rainMax: 700,
    humidityMin: 40, humidityMax: 75,
    nNeed: 'medium',
    durationDays: [100, 140],
    waterNeed: 'Medium',
    soilTypes: ['Loamy', 'Sandy Loam', 'Black'],
    tips: [
      'Stop watering 2 weeks before harvest so bulbs dry and store better.',
      'Purple blotch and thrips are the usual culprits — inspect leaves weekly.',
      'Cure bulbs in shade for 2–3 weeks before storage.',
    ],
  },
  {
    name: 'Potato',
    seasons: ['Rabi'],
    phMin: 5.0, phMax: 6.5,
    tempMin: 15, tempMax: 25,
    rainMin: 400, rainMax: 800,
    humidityMin: 50, humidityMax: 85,
    nNeed: 'high',
    durationDays: [90, 110],
    waterNeed: 'Medium',
    soilTypes: ['Loamy', 'Sandy Loam'],
    tips: [
      'Plant well-sprouted seed tubers in early winter.',
      'Earth up rows 30 days after planting to cover developing tubers.',
      'Late blight risk rises in cool, humid fog — scout after foggy nights.',
    ],
  },
  {
    name: 'Soybean',
    seasons: ['Kharif'],
    phMin: 6.0, phMax: 7.5,
    tempMin: 20, tempMax: 32,
    rainMin: 600, rainMax: 1000,
    humidityMin: 55, humidityMax: 90,
    nNeed: 'low',
    durationDays: [95, 115],
    waterNeed: 'Medium',
    soilTypes: ['Black', 'Loamy', 'Clay Loam'],
    tips: [
      'Inoculate seed with Bradyrhizobium for better nodulation.',
      'Sow with the first monsoon showers for uniform emergence.',
      'Avoid excess nitrogen — legumes fix their own.',
    ],
  },
];

export const cropByName = (name: string): CropProfile | undefined =>
  CROPS.find((c) => c.name.toLowerCase() === name.toLowerCase());

export const SEASONS = ['Kharif', 'Rabi', 'Zaid'] as const;
export type Season = (typeof SEASONS)[number];

export function currentSeason(): Season {
  const m = new Date().getMonth() + 1;
  if (m >= 6 && m <= 10) return 'Kharif';
  if (m >= 11 || m <= 3) return 'Rabi';
  return 'Zaid';
}

export function seasonMonths(season: Season): string {
  switch (season) {
    case 'Kharif':
      return 'June – October';
    case 'Rabi':
      return 'November – March';
    case 'Zaid':
      return 'April – June';
  }
}
