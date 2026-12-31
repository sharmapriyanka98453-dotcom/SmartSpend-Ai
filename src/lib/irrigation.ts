export interface IrrigationInputs {
  crop: string;
  soilType: string;
  moisture: number; // %
  temperature: number; // °C
  recentRainfall: number; // mm last 7 days
  growthStage: 'Sowing' | 'Vegetative' | 'Flowering' | 'Grain filling' | 'Maturity';
}

export interface IrrigationResult {
  irrigate: boolean;
  urgency: 'Not needed' | 'Low' | 'Medium' | 'High';
  waterLitersPerAcre: number | null;
  schedule: string;
  moistureStatus: string;
  moisturePct: number;
  waterSavingTips: string[];
  notes: string[];
}

// soil water holding adjustment by soil type
const SOIL_FACTOR: Record<string, number> = {
  Sandy: 0.75,
  'Sandy Loam': 0.9,
  Loamy: 1,
  'Clay Loam': 1.1,
  Clay: 1.2,
  Black: 1.15,
};

// growth stage water sensitivity multiplier
const STAGE_FACTOR: Record<IrrigationInputs['growthStage'], number> = {
  Sowing: 1.1,
  Vegetative: 1,
  Flowering: 1.25,
  'Grain filling': 1.15,
  Maturity: 0.6,
};

export function analyzeIrrigation(inp: IrrigationInputs): IrrigationResult {
  const notes: string[] = [];
  const factor = SOIL_FACTOR[inp.soilType] ?? 1;

  // effective moisture: sandy soils drain faster, clay holds more
  const effectiveMoisture = inp.moisture * factor;
  // rainfall contribution (cap: anything above 40mm in a week keeps soil wet)
  const rainEffect = Math.min(20, inp.recentRainfall * 0.5);
  const available = effectiveMoisture + rainEffect;

  const heatStress = inp.temperature >= 35 ? 2 : inp.temperature >= 30 ? 1 : 0;

  let urgency: IrrigationResult['urgency'] = 'Not needed';
  let irrigate = false;
  let waterLitersPerAcre: number | null = null;

  if (available < 30) {
    urgency = 'High';
    irrigate = true;
    waterLitersPerAcre = Math.round(30000 * factor * STAGE_FACTOR[inp.growthStage]);
  } else if (available < 45) {
    urgency = 'Medium';
    irrigate = true;
    waterLitersPerAcre = Math.round(22000 * factor * STAGE_FACTOR[inp.growthStage]);
  } else if (available < 58 || heatStress >= 1) {
    urgency = 'Low';
    irrigate = available < 58;
    waterLitersPerAcre = irrigate
      ? Math.round(14000 * factor * STAGE_FACTOR[inp.growthStage])
      : null;
  }

  const moistureStatus =
    inp.moisture < 25
      ? 'Very dry — crop stress likely'
      : inp.moisture < 40
        ? 'Dry — irrigation advisable soon'
        : inp.moisture < 60
          ? 'Adequate — monitor daily'
          : inp.moisture < 80
            ? 'Moist — good growing conditions'
            : 'Wet — risk of waterlogging';

  const schedule = irrigate
    ? urgency === 'High'
      ? 'Irrigate within 24 hours, then check moisture every 2 days'
      : urgency === 'Medium'
        ? 'Irrigate within 2–3 days, ideally early morning or evening'
        : 'Light irrigation within 4–5 days if no rain occurs'
    : 'No irrigation needed right now — recheck in 3–4 days';

  if (inp.recentRainfall >= 40) {
    notes.push('Good recent rainfall — you can safely delay irrigation.');
  }
  if (inp.temperature >= 35) {
    notes.push('High temperatures increase evaporation; water early morning to cut losses.');
  }
  if (inp.soilType === 'Clay' || inp.soilType === 'Black') {
    notes.push('Clay-heavy soil holds water longer — use lighter, less frequent watering to avoid waterlogging.');
  }
  if (inp.soilType === 'Sandy') {
    notes.push('Sandy soil drains fast — smaller, more frequent watering works best.');
  }
  if (inp.growthStage === 'Flowering') {
    notes.push('Flowering stage is the most water-sensitive period — never let the soil fully dry now.');
  }
  if (inp.growthStage === 'Maturity') {
    notes.push('Crop is nearing maturity — reduce watering to help grain ripen and dry.');
  }

  const waterSavingTips = [
    'Drip irrigation can cut water use 30–50% for row crops and vegetables.',
    'Mulching with straw or residues reduces evaporation significantly.',
    'Irrigate early morning or evening, never mid-afternoon.',
    'Level your field properly — uneven fields waste water in low spots.',
    'Store rainwater in farm ponds for critical irrigation stages.',
  ];

  return {
    irrigate,
    urgency,
    waterLitersPerAcre,
    schedule,
    moistureStatus,
    moisturePct: inp.moisture,
    waterSavingTips,
    notes,
  };
}
