import { useMemo, useState } from 'react';
import { FlaskConical, Sparkles, Info } from 'lucide-react';
import { PageHeader, Notice, Field } from '../components/ui';
import { recommendCrops, type SoilInputs, type CropRecommendation } from '../lib/recommendation';
import { SEASONS, currentSeason, seasonMonths, type Season } from '../lib/crops';

const DEFAULT_INPUTS: SoilInputs = {
  n: 80,
  p: 40,
  k: 40,
  ph: 6.8,
  temp: 26,
  humidity: 60,
  rainfall: 700,
  season: currentSeason(),
};

function scoreColor(score: number): string {
  if (score >= 80) return 'bg-emerald-500';
  if (score >= 60) return 'bg-lime-500';
  if (score >= 40) return 'bg-amber-500';
  return 'bg-rose-500';
}

export default function CropRecommendation() {
  const [inp, setInp] = useState<SoilInputs>(DEFAULT_INPUTS);
  const [location, setLocation] = useState('');
  const [results, setResults] = useState<CropRecommendation[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  const set = (k: keyof SoilInputs, v: string) => {
    const num = parseFloat(v);
    setInp((p) => ({ ...p, [k]: Number.isFinite(num) ? num : v === '' ? 0 : p[k] }));
  };

  const analyze = () => {
    if (
      inp.n < 0 || inp.n > 500 ||
      inp.p < 0 || inp.p > 200 ||
      inp.k < 0 || inp.k > 500 ||
      inp.ph < 3.5 || inp.ph > 10 ||
      inp.temp < -10 || inp.temp > 60 ||
      inp.humidity < 0 || inp.humidity > 100 ||
      inp.rainfall < 0 || inp.rainfall > 5000
    ) {
      setError('One or more values are outside the realistic range. Please check your inputs.');
      return;
    }
    setError(null);
    setResults(recommendCrops(inp));
  };

  const top = results?.[0];

  const seasonNote = useMemo(
    () => `${inp.season} season runs roughly ${seasonMonths(inp.season)}`,
    [inp.season],
  );

  return (
    <div className="space-y-6">
      <PageHeader
        title="AI Crop Recommendation"
        subtitle="Find the best crops for your soil and climate conditions"
        icon={FlaskConical}
      />

      <Notice kind="info">
        <span className="flex items-start gap-2">
          <Info size={16} className="mt-0.5 shrink-0" />
          Results are <strong>algorithmic estimates</strong> based on typical Indian crop
          requirements (NPK index values in kg/ha). They are not guaranteed agricultural
          outcomes — validate with a local soil test and your KVK officer.
        </span>
      </Notice>

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-5">
        <div className="card p-5 xl:col-span-2">
          <h2 className="mb-4 font-bold">Your Field Conditions</h2>
          <div className="grid grid-cols-2 gap-4">
            <Field label="Soil Nitrogen, N (kg/ha)" hint="0–500">
              <input className="input" type="number" value={inp.n} onChange={(e) => set('n', e.target.value)} />
            </Field>
            <Field label="Phosphorus, P (kg/ha)" hint="0–200">
              <input className="input" type="number" value={inp.p} onChange={(e) => set('p', e.target.value)} />
            </Field>
            <Field label="Potassium, K (kg/ha)" hint="0–500">
              <input className="input" type="number" value={inp.k} onChange={(e) => set('k', e.target.value)} />
            </Field>
            <Field label="Soil pH" hint="3.5–10">
              <input className="input" type="number" step="0.1" value={inp.ph} onChange={(e) => set('ph', e.target.value)} />
            </Field>
            <Field label="Temperature (°C)">
              <input className="input" type="number" value={inp.temp} onChange={(e) => set('temp', e.target.value)} />
            </Field>
            <Field label="Humidity (%)">
              <input className="input" type="number" value={inp.humidity} onChange={(e) => set('humidity', e.target.value)} />
            </Field>
            <Field label="Seasonal Rainfall (mm)">
              <input className="input" type="number" value={inp.rainfall} onChange={(e) => set('rainfall', e.target.value)} />
            </Field>
            <Field label="Season">
              <select className="input" value={inp.season} onChange={(e) => setInp((p) => ({ ...p, season: e.target.value as Season }))}>
                {SEASONS.map((s) => (
                  <option key={s} value={s}>
                    {s} ({seasonMonths(s).split(' – ')[0]}…)
                  </option>
                ))}
              </select>
            </Field>
          </div>
          <div className="mt-4">
            <Field label="Your location (optional)" hint="Used only for your own reference">
              <input
                className="input"
                type="text"
                placeholder="e.g. Nashik, Maharashtra"
                value={location}
                maxLength={80}
                onChange={(e) => setLocation(e.target.value)}
              />
            </Field>
          </div>

          {error && (
            <div className="mt-4">
              <Notice kind="error">{error}</Notice>
            </div>
          )}

          <button className="btn-primary mt-5 w-full" onClick={analyze}>
            <Sparkles size={16} /> Recommend Crops
          </button>
        </div>

        <div className="xl:col-span-3">
          {!results ? (
            <div className="card grid h-full min-h-72 place-items-center p-8 text-center">
              <div>
                <FlaskConical size={40} className="mx-auto text-emerald-300 dark:text-emerald-700" />
                <h3 className="mt-4 font-semibold">Enter your field details</h3>
                <p className="mx-auto mt-1 max-w-sm text-sm text-slate-500 dark:text-slate-400">
                  Fill the soil, weather and season values, then press "Recommend Crops" to see
                  a ranked list with suitability scores and farming tips.
                </p>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              {top && (
                <div className="card border-emerald-200 bg-gradient-to-br from-emerald-50 to-lime-50 p-6 dark:border-emerald-500/30 dark:from-emerald-500/10 dark:to-lime-500/5">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <p className="text-xs font-bold uppercase tracking-widest text-emerald-600 dark:text-emerald-400">
                        Best match{location ? ` for ${location}` : ''}
                      </p>
                      <h2 className="mt-1 text-3xl font-bold">{top.crop.name}</h2>
                      <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
                        Water need: {top.crop.waterNeed} · Duration: {top.crop.durationDays[0]}–{top.crop.durationDays[1]} days · Suitable seasons: {top.crop.seasons.join(', ')}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-4xl font-bold text-emerald-600 dark:text-emerald-400">{top.score}%</p>
                      <p className="text-xs text-slate-500 dark:text-slate-400">suitability score</p>
                    </div>
                  </div>
                  <div className="mt-4">
                    <div className="h-2.5 overflow-hidden rounded-full bg-white/60 dark:bg-slate-800">
                      <div className={`h-full rounded-full ${scoreColor(top.score)} transition-all duration-700`} style={{ width: `${top.score}%` }} />
                    </div>
                  </div>
                  <div className="mt-4">
                    <p className="text-sm font-semibold">Why this recommendation</p>
                    <ul className="mt-2 space-y-1.5">
                      {top.reasons.map((r, i) => (
                        <li key={i} className="flex gap-2 text-sm text-slate-600 dark:text-slate-300">
                          <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-500" />
                          {r}
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div className="mt-4">
                    <p className="text-sm font-semibold">Farming tips for {top.crop.name}</p>
                    <ul className="mt-2 space-y-1.5">
                      {top.crop.tips.map((t, i) => (
                        <li key={i} className="flex gap-2 text-sm text-slate-600 dark:text-slate-300">
                          <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-lime-500" />
                          {t}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              )}

              <div className="card p-5">
                <h3 className="font-bold">Alternative suggestions</h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">{seasonNote}</p>
                <div className="mt-4 space-y-3">
                  {results.slice(1, 5).map((r) => (
                    <div key={r.crop.name} className="rounded-xl border border-slate-200 p-4 dark:border-slate-700">
                      <div className="flex items-center justify-between gap-3">
                        <p className="font-semibold">{r.crop.name}</p>
                        <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-bold tabular-nums dark:bg-slate-800">
                          {r.score}%
                        </span>
                      </div>
                      <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                        <div className={`h-full rounded-full ${scoreColor(r.score)} transition-all duration-700`} style={{ width: `${r.score}%` }} />
                      </div>
                      <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">{r.reasons[0]}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
