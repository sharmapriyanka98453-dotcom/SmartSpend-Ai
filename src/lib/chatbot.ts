import { CROPS, seasonMonths, currentSeason } from './crops';

export interface ChatMessage {
  id: string;
  role: 'user' | 'bot';
  text: string;
  source: 'ai' | 'fallback' | 'user';
  time: string;
}

export const SUGGESTED_QUESTIONS = [
  'Which crop should I grow this season?',
  'How often should I irrigate wheat?',
  'Leaves are turning yellow — what should I do?',
  'How can I improve my soil health?',
  'What fertilizer does tomato need?',
  'How to control pests without chemicals?',
];

interface Rule {
  keywords: string[];
  answer: (ctx: ChatContext) => string;
}

export interface ChatContext {
  season: string;
  farmCount: number;
  topCrop?: string;
}

function cropList(): string {
  return CROPS.slice(0, 6)
    .map((c) => c.name)
    .join(', ');
}

const RULES: Rule[] = [
  {
    keywords: ['crop', 'grow', 'sow', 'plant', 'season', 'recommend'],
    answer: (ctx) =>
      `For the ${ctx.season} season (${seasonMonths(ctx.season as 'Kharif')}) good options include: ${cropList()}. ` +
      'The best pick depends on your soil test, water availability, and local market prices. ' +
      'Use the AI Crop Recommendation page — enter your soil NPK, pH, temperature, humidity and rainfall, and it will rank suitable crops with reasons.',
  },
  {
    keywords: ['irrigat', 'water', 'schedule'],
    answer: () =>
      'Irrigation depends on crop, soil type, growth stage and weather. As a rule of thumb:\n' +
      '• Wheat: 4–6 irrigations (at sowing, 21 days, tillering, jointing, flowering, grain filling)\n' +
      '• Rice: keep fields wet early, then alternate wetting and drying\n' +
      '• Cotton/Maize: critical stages are flowering and boll/cob formation\n' +
      'Open the Smart Irrigation page and enter your soil moisture and recent rainfall for a specific recommendation.',
  },
  {
    keywords: ['yellow', 'disease', 'leaf', 'spot', 'wilting', 'pest', 'insect'],
    answer: () =>
      'Yellowing leaves usually mean one of these:\n' +
      '• Nitrogen deficiency — older lower leaves yellow uniformly\n' +
      '• Waterlogging or drought stress — check soil moisture first\n' +
      '• Fungal disease (e.g. yellow rust in wheat, late blight in potato) — look for spots or powder\n' +
      '• Pest sucking sap (aphids, whitefly) — check leaf undersides\n' +
      'Use the Plant Disease Detection page to analyze a leaf photo, and the Fertilizer Assistant for deficiency details.',
  },
  {
    keywords: ['soil', 'health', 'organic matter', 'fertility', 'compost', 'fym'],
    answer: () =>
      'To build soil health: add 4–6 tonnes FYM or vermicompost per acre yearly, grow a green-manure crop (dhaincha) before the main crop, rotate with pulses to add nitrogen naturally, and avoid residue burning. ' +
      'A soil test at your nearest Krishi Vigyan Kendra (KVK) is the best starting point — it tells you exactly what your soil lacks. The Soil Health Analyzer page walks you through interpreting a report.',
  },
  {
    keywords: ['fertilizer', 'urea', 'npk', 'nutrient', 'dose'],
    answer: () =>
      'Fertilizer dose depends on your soil test, crop and stage — never guess blindly. General pattern: full phosphorus + potassium at sowing, nitrogen in 2–3 splits (basal, tillering/vegetative, flowering). ' +
      'Legumes need almost no nitrogen if seed-treated with Rhizobium. The Fertilizer & Nutrient Assistant page gives crop-wise guidance and deficiency symptoms.',
  },
  {
    keywords: ['yield', 'production', 'harvest', 'profit'],
    answer: () =>
      'Yield depends on seed quality, soil fertility, water, nutrition, and pest control — in that order of impact. Certified seed alone adds 15–20%. ' +
      'The Crop Yield Prediction page estimates your expected range from your specific inputs. Compare your harvest each season and record it in Farm Management to track trends.',
  },
  {
    keywords: ['weather', 'rain', 'forecast'],
    answer: () =>
      'Use the Weather Advisory page to check current conditions and farming-specific alerts for your location. ' +
      'Key rules: avoid nitrogen application before heavy rain, irrigate in early morning during heat waves, and cover young nursery plants from frost in winter.',
  },
  {
    keywords: ['organic', 'bio', 'neem', 'vermicompost', 'natural'],
    answer: () =>
      'Organic toolkit that actually works: neem oil spray (3–5 ml/litre) against sucking pests, vermicompost for nutrition, jeevamrit as a liquid bio-input, trichoderma against soil fungi, and pheromone traps for bollworms. ' +
      'Transition gradually — soils fed only chemicals take 2–3 seasons to rebuild biological activity.',
  },
  {
    keywords: ['wheat'],
    answer: () =>
      'Wheat (Rabi): sow mid-Nov to mid-Dec, seed rate ~40 kg/acre, 4–6 light irrigations, nitrogen in 3 splits. Watch for yellow rust in cool humid spells and aphids at earhead stage. Harvest when grain moisture is 20–25%.',
  },
  {
    keywords: ['rice', 'paddy', 'dhan'],
    answer: () =>
      'Rice (Kharif): transplant 21–25 day seedlings at 20×15 cm spacing. Keep standing water first 2 weeks, then alternate wet-dry to save water and cut methane. Scout for stem borer (dead hearts) and blast disease in humid weather.',
  },
  {
    keywords: ['cotton'],
    answer: () =>
      'Cotton: sow May–June with monsoon onset. Avoid excess nitrogen (pushes leaves, not bolls). Use pheromone traps for pink bollworm from flowering, and never delay first spray past economic threshold.',
  },
  {
    keywords: ['tomato', 'onion', 'vegetable', 'potato'],
    answer: () =>
      'Vegetables need steady moisture and nutrition. Tomato: stake plants early, drip + mulch prevents most leaf diseases. Onion: stop watering 2 weeks pre-harvest. Potato: earth up at 30 days, watch late blight after foggy nights.',
  },
  {
    keywords: ['hello', 'hi', 'namaste', 'hey', 'start'],
    answer: () =>
      'Namaste! I am AgriBot, your farming assistant. Ask me about crop selection, irrigation, soil health, fertilizers, plant diseases, or seasonal farming. You can also try the suggested questions below.',
  },
  {
    keywords: ['thank', 'thanks', 'dhanyavad', 'shukriya'],
    answer: () =>
      'You are welcome! Best of luck with your crops this season. Remember: when in doubt, a soil test and a visit to your local KVK officer are the most reliable next steps.',
  },
];

export function fallbackAnswer(
  question: string,
  ctx: ChatContext,
): string {
  const q = question.toLowerCase();

  const matched = RULES.filter((r) => r.keywords.some((k) => q.includes(k)));
  if (matched.length > 0) {
    return matched[0].answer(ctx);
  }

  return (
    `I don't have a specific answer for that in offline mode. Based on what I know: you are farming in the ${ctx.season} season` +
    (ctx.topCrop ? ` with ${ctx.topCrop} as your main crop` : '') +
    `. For this query, I recommend consulting your local Krishi Vigyan Kendra (KVK) or the Kisan Call Center (1800-180-1551, free). ` +
    `Meanwhile, I can help with topics like: crop selection, irrigation scheduling, soil health, fertilizer guidance, plant diseases, and organic farming. ` +
    `Try one of the suggested questions, or rephrase with those keywords.`
  );
}

export function chatContextDefaults(): ChatContext {
  return { season: currentSeason(), farmCount: 0 };
}
