import { CROPS, type CropProfile } from './crops';

export interface SoilInputs {
  n: number; // kg/ha index
  p: number;
  k: number;
  ph: number;
  temp: number; // °C
  humidity: number; // %
  rainfall: number; // mm (seasonal)
  season: 'Kharif' | 'Rabi' | 'Zaid';
}

export interface CropRecommendation {
  crop: CropProfile;
  score: number; // 0-100
  reasons: string[];
}

function clamp(v: number, lo: number, hi: number) {
  return Math.max(lo, Math.min(hi, v));
}

function proximityScore(value: number, min: number, max: number): number {
  const range = max - min;
  if (value >= min && value <= max) return 1;
  const dist = value < min ? min - value : value - max;
  return clamp(1 - dist / (range * 0.8), 0, 1);
}

export function recommendCrops(inp: SoilInputs): CropRecommendation[] {
  const results: CropRecommendation[] = CROPS.map((crop) => {
    const reasons: string[] = [];
    let score = 0;

    // pH (weight 20)
    const ph = proximityScore(inp.ph, crop.phMin, crop.phMax);
    score += ph * 20;
    reasons.push(
      ph >= 0.9
        ? `Soil pH ${inp.ph} is ideal for ${crop.name} (prefers ${crop.phMin}–${crop.phMax})`
        : ph >= 0.6
          ? `Soil pH ${inp.ph} is acceptable for ${crop.name}, though slightly outside its preferred ${crop.phMin}–${crop.phMax}`
          : `Soil pH ${inp.ph} is not ideal for ${crop.name} (prefers ${crop.phMin}–${crop.phMax}) — consider soil amendment first`,
    );

    // temperature (15)
    const temp = proximityScore(inp.temp, crop.tempMin, crop.tempMax);
    score += temp * 15;
    reasons.push(
      temp >= 0.9
        ? `Temperature ${inp.temp}°C suits ${crop.name}'s growth range (${crop.tempMin}–${crop.tempMax}°C)`
        : `Temperature ${inp.temp}°C is ${temp >= 0.6 ? 'workable' : 'unfavourable'} for ${crop.name} (${crop.tempMin}–${crop.tempMax}°C typical)`,
    );

    // rainfall (15)
    const rain = proximityScore(inp.rainfall, crop.rainMin, crop.rainMax);
    score += rain * 15;
    reasons.push(
      rain >= 0.9
        ? `Seasonal rainfall of ${inp.rainfall} mm matches ${crop.name}'s water needs`
        : `Rainfall ${inp.rainfall} mm is ${inp.rainfall < crop.rainMin ? 'below' : 'above'} ${crop.name}'s typical ${crop.rainMin}–${crop.rainMax} mm — plan irrigation or drainage`,
    );

    // humidity (10)
    const hum = proximityScore(inp.humidity, crop.humidityMin, crop.humidityMax);
    score += hum * 10;

    // season (20)
    const seasonFit = crop.seasons.includes(inp.season) || crop.seasons.includes('Year-round');
    score += seasonFit ? 20 : 0;
    reasons.push(
      seasonFit
        ? `${crop.name} is traditionally grown in the ${inp.season} season`
        : `${crop.name} is usually not a ${inp.season} crop (typical: ${crop.seasons.join(', ')})`,
    );

    // nutrients (20): lower fertilizer need is easier to satisfy
    const nutrientScore =
      inp.n >= 90 ? 1 : inp.n >= 60 ? 0.85 : inp.n >= 35 ? 0.6 : 0.3;
    const needFactor =
      crop.nNeed === 'high' ? 1 : crop.nNeed === 'medium' ? 0.85 : 0.7;
    const fert = clamp(nutrientScore / needFactor, 0, 1);
    score += fert * 20;
    reasons.push(
      inp.n >= 70
        ? `High soil nitrogen (${inp.n} kg/ha) supports ${crop.name}'s ${crop.nNeed} fertilizer requirement`
        : inp.n >= 40
          ? `Moderate nitrogen (${inp.n} kg/ha) is workable for ${crop.name}; apply a balanced fertilizer schedule`
          : `Low nitrogen (${inp.n} kg/ha) — ${crop.name} needs a good fertilization plan (or pick a legume that fixes nitrogen)`,
    );

    return {
      crop,
      score: Math.round(clamp(score, 0, 100)),
      reasons: reasons.slice(0, 4),
    };
  });

  return results.sort((a, b) => b.score - a.score);
}
