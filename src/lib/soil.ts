export interface SoilInputs {
  ph: number;
  nitrogen: number; // kg/ha
  phosphorus: number; // kg/ha
  potassium: number; // kg/ha
  organicMatter: number; // %
  soilType: string;
}

export interface SoilAssessment {
  phStatus: { label: string; note: string; tone: 'good' | 'warn' | 'bad' };
  nStatus: { label: string; tone: 'good' | 'warn' | 'bad' };
  pStatus: { label: string; tone: 'good' | 'warn' | 'bad' };
  kStatus: { label: string; tone: 'good' | 'warn' | 'bad' };
  omStatus: { label: string; tone: 'good' | 'warn' | 'bad' };
  score: number; // 0-100 overall health
  summary: string;
  improvements: string[];
  organicTips: string[];
  suitableCrops: string[];
}

export function assessSoil(inp: SoilInputs): SoilAssessment {
  // pH
  let phStatus: SoilAssessment['phStatus'];
  if (inp.ph < 5.5)
    phStatus = {
      label: 'Strongly acidic',
      note: 'Apply agricultural lime as per soil test recommendation to raise pH.',
      tone: 'bad',
    };
  else if (inp.ph < 6.0)
    phStatus = {
      label: 'Slightly acidic',
      note: 'Most crops manage, but liming helps. Good for potato and tea.',
      tone: 'warn',
    };
  else if (inp.ph <= 7.5)
    phStatus = {
      label: 'Ideal range',
      note: 'Perfect for most crops — nutrient availability is at its best.',
      tone: 'good',
    };
  else if (inp.ph <= 8.5)
    phStatus = {
      label: 'Slightly alkaline',
      note: 'Fine for mustard, chickpea and cotton. Gypsum can help reclaim sodicity.',
      tone: 'warn',
    };
  else
    phStatus = {
      label: 'Strongly alkaline/saline',
      note: 'Needs reclamation: gypsum + green manuring + better drainage.',
      tone: 'bad',
    };

  // NPK (standard soil-test index ranges, kg/ha)
  const nStatus =
    inp.nitrogen >= 280
      ? { label: 'High', tone: 'good' as const }
      : inp.nitrogen >= 120
        ? { label: 'Medium', tone: 'warn' as const }
        : { label: 'Low', tone: 'bad' as const };

  const pStatus =
    inp.phosphorus >= 25
      ? { label: 'High', tone: 'good' as const }
      : inp.phosphorus >= 10
        ? { label: 'Medium', tone: 'warn' as const }
        : { label: 'Low', tone: 'bad' as const };

  const kStatus =
    inp.potassium >= 280
      ? { label: 'High', tone: 'good' as const }
      : inp.potassium >= 110
        ? { label: 'Medium', tone: 'warn' as const }
        : { label: 'Low', tone: 'bad' as const };

  const omStatus =
    inp.organicMatter >= 1.0
      ? { label: 'Good', tone: 'good' as const }
      : inp.organicMatter >= 0.5
        ? { label: 'Fair', tone: 'warn' as const }
        : { label: 'Poor', tone: 'bad' as const };

  const toneScore = { good: 1, warn: 0.6, bad: 0.3 };
  const score = Math.round(
    ((toneScore[phStatus.tone] +
      toneScore[nStatus.tone] +
      toneScore[pStatus.tone] +
      toneScore[kStatus.tone] +
      toneScore[omStatus.tone]) /
      5) *
      100,
  );

  const improvements: string[] = [];
  if (phStatus.tone !== 'good') improvements.push(phStatus.note);
  if (nStatus.tone !== 'good')
    improvements.push('Add nitrogen through urea (as per soil test) or legume rotation/green manure with dhaincha or sunn hemp.');
  if (pStatus.tone !== 'good')
    improvements.push('Apply single super phosphate or diammonium phosphate; band placement near roots works best.');
  if (kStatus.tone !== 'good')
    improvements.push('Apply muriate of potash as per soil test — potassium improves drought tolerance and grain quality.');
  if (omStatus.tone !== 'good')
    improvements.push('Raise organic matter: add FYM/compost 4–6 tonnes per acre yearly, and leave crop residues in the field.');
  if (improvements.length === 0)
    improvements.push('Your soil profile looks healthy. Maintain it with regular compost addition and crop rotation.');

  const organicTips = [
    'Make vermicompost from farm waste — it improves both nutrients and soil structure.',
    'Grow dhaincha (sesbania) as green manure and incorporate it 40–45 days after sowing.',
    'Mulching with crop residues feeds soil organisms and conserves moisture.',
    'Crop rotation with pulses naturally adds 40–60 kg nitrogen per hectare.',
    'Avoid burning residues — it destroys surface organisms and organic matter.',
  ];

  const suitableCrops: string[] = [];
  if (inp.ph >= 6 && inp.ph <= 7.5) suitableCrops.push('Wheat', 'Rice', 'Maize', 'Vegetables (Tomato, Onion)');
  if (inp.ph >= 6 && inp.ph <= 8) suitableCrops.push('Chickpea', 'Cotton', 'Soybean');
  if (inp.ph >= 5 && inp.ph < 6.5) suitableCrops.push('Potato');
  if (inp.ph > 7) suitableCrops.push('Mustard', 'Sugarcane');
  if (suitableCrops.length === 0) suitableCrops.push('Remediate pH first — see suggestions above');

  const summary =
    score >= 80
      ? 'Healthy soil — nutrients and pH are well balanced for a wide range of crops.'
      : score >= 55
        ? 'Moderate soil health — a few targeted amendments will lift productivity noticeably.'
        : 'Soil needs attention — focus on organic matter and the specific deficiencies listed below.';

  return {
    phStatus,
    nStatus,
    pStatus,
    kStatus,
    omStatus,
    score,
    summary,
    improvements,
    organicTips,
    suitableCrops: [...new Set(suitableCrops)],
  };
}
