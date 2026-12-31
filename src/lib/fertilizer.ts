export interface FertilizerInputs {
  crop: string;
  soilType: string;
  growthStage: 'Sowing / Basal' | 'Vegetative' | 'Flowering' | 'Fruiting / Grain filling' | 'After harvest';
  soilTested: boolean;
}

export interface FertilizerGuidance {
  nutrients: { name: string; role: string; when: string; guidance: string }[];
  schedule: string[];
  organicAlternatives: string[];
  deficiencySigns: { nutrient: string; signs: string }[];
  tips: string[];
  disclaimer: string;
}

const N = {
  name: 'Nitrogen (N)',
  role: 'Leafy growth and green colour',
  when: 'Apply in 2–3 splits: basal, early vegetative, and flowering stage',
};

const P = {
  name: 'Phosphorus (P)',
  role: 'Root development and flowering',
  when: 'Apply fully as basal dose at sowing/transplanting',
};

const K = {
  name: 'Potassium (K)',
  role: 'Stem strength, disease resistance, grain filling',
  when: 'Half at basal, half at flowering/grain filling on light soils',
};

export function fertilizerGuidance(inp: FertilizerInputs): FertilizerGuidance {
  const nutrients: FertilizerGuidance['nutrients'] = [];
  const schedule: string[] = [];

  const heavyFeeder = ['Wheat', 'Rice (Paddy)', 'Maize', 'Sugarcane', 'Potato'].includes(inp.crop);
  const legume = ['Chickpea (Chana)', 'Soybean', 'Groundnut'].includes(inp.crop);

  if (legume) {
    nutrients.push({
      ...N,
      guidance: `${inp.crop} fixes most of its own nitrogen via root nodules — only a small starter dose (10–15 kg N/ha) is needed.`,
    });
    schedule.push('Seed-treat with Rhizobium + PSB culture before sowing (cheap and highly effective for pulses).');
  } else if (heavyFeeder) {
    nutrients.push({
      ...N,
      guidance: `${inp.crop} is a heavy nitrogen feeder. A typical plan is 80–120 kg N/ha per season, split across 2–3 applications. Confirm exact quantity with a soil test.`,
    });
  } else {
    nutrients.push({
      ...N,
      guidance: 'Moderate nitrogen need — roughly 40–60 kg N/ha per season, split between basal and top-dressing.',
    });
  }

  nutrients.push({
    ...P,
    guidance: `Apply 40–60 kg P₂O₅/ha at sowing. ${
      inp.soilType === 'Sandy' || inp.soilType === 'Sandy Loam'
        ? 'On sandy soils band-placement near the seed row works best.'
        : 'Incorporate into the top 10–15 cm of soil.'
    }`,
  });

  nutrients.push({
    ...K,
    guidance: `Typical dose is 20–40 kg K₂O/ha. ${
      inp.soilType === 'Clay' || inp.soilType === 'Black'
        ? 'Clay/black soils often hold enough potassium — a soil test may save you money here.'
        : 'Light soils benefit from split application.'
    }`,
  });

  switch (inp.growthStage) {
    case 'Sowing / Basal':
      schedule.push('Apply full phosphorus and potassium (or half on light soils) plus ~25% of nitrogen as basal dose.');
      schedule.push('Mix FYM/compost 2–3 weeks before sowing so it partially decomposes.');
      if (legume) schedule.push('Seed-treat with Rhizobium and PSB cultures now.');
      break;
    case 'Vegetative':
      schedule.push('Apply the first nitrogen top-dress (about 50% of total N) and irrigate right after for uptake.');
      schedule.push('Hand-weed or use a weeder 20–25 days after sowing — weeds steal more nutrients than people realize.');
      break;
    case 'Flowering':
      schedule.push('Second nitrogen top-dress (remaining ~25%) if leaves look pale.');
      schedule.push('Avoid heavy nitrogen after flowering starts in legumes and cotton — it delays maturity.');
      break;
    case 'Fruiting / Grain filling':
      schedule.push('Spray 2% urea or 1% NPK 19-19-19 as foliar feed if leaves yellow early — gives a quick boost.');
      schedule.push('Ensure moisture is steady; nutrient uptake stops when soil dries out.');
      break;
    case 'After harvest':
      schedule.push('Sow a green-manure crop (dhaincha/sunn hemp) or a legume to rebuild nitrogen naturally.');
      schedule.push('Add compost/FYM now so it decomposes before next sowing.');
      break;
  }

  const organicAlternatives = [
    'FYM (farmyard manure): 4–6 tonnes per acre, applied 2–3 weeks before sowing.',
    'Vermicompost: 1–2 tonnes per acre — richer and faster acting than raw FYM.',
    'Jeevamrit/Jivamrit: fermented liquid bio-manure; cheap to make on-farm.',
    'Neem cake: 100–200 kg per acre — feeds soil and repels soil pests like white grubs.',
    'Green manuring with dhaincha adds the equivalent of 40–60 kg N/ha.',
  ];

  const deficiencySigns = [
    { nutrient: 'Nitrogen', signs: 'Older, lower leaves turn uniformly yellow; plant overall pale and stunted.' },
    { nutrient: 'Phosphorus', signs: 'Leaves turn dull bluish-green or purple underneath; poor root growth, delayed flowering.' },
    { nutrient: 'Potassium', signs: 'Yellowing then browning along leaf edges on older leaves; weak stems, lodging.' },
    { nutrient: 'Zinc', signs: 'Young leaves with yellow bands between green veins; shortened internodes (Khaira disease in rice).' },
    { nutrient: 'Iron', signs: 'Young leaves yellow between green veins while veins stay green (common in calcareous soil).' },
    { nutrient: 'Magnesium', signs: 'Interveinal yellowing on older leaves in a striped pattern.' },
  ];

  const tips = [
    'The 4R principle: Right source, Right dose, Right time, Right method.',
    'Never apply urea before expected heavy rain — it washes away.',
    'Combine organic and chemical sources — the integrated approach feeds soil life too.',
    'If you see deficiency symptoms, confirm with a tissue/soil test before blind spraying.',
  ];

  return {
    nutrients,
    schedule,
    organicAlternatives,
    deficiencySigns,
    tips,
    disclaimer:
      'Fertilizer quantities here are general educational guidance. Actual doses must be decided from a proper soil test report, your crop, and local agricultural university / KVK recommendations.',
  };
}
