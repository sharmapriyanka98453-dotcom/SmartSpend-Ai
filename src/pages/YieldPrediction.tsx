import { useState } from 'react';
import { TrendingUp, Info, Sparkles } from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { PageHeader, Notice, Field } from '../components/ui';
import { predictYield, type YieldInputs, type YieldResult } from '../lib/yield';
import { CROPS, SEASONS, currentSeason, type Season } from '../lib/crops';

const tooltipStyle = {
  backgroundColor: 'rgba(15,23,42,0.92)',
  border: 'none',
  borderRadius: '0.75rem',
  color: '#f8fafc',
  fontSize: '0.8rem',
  padding: '0.5rem 0.75rem',
};

export default function YieldPrediction() {
  const [inp, setInp] = useState<YieldInputs>({
    crop: 'Wheat',
    areaAcres: 5,
    soilFertility: 'Medium',
    rainfallMm: 700,
    irrigationType: 'Canal',
    fertilizerUse: 'Moderate chemical',
    season: currentSeason(),
    previousYield: null,
  });
  const [prevInput, setPrevInput] = useState('');
  const [result, setResult] = useState<YieldResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  const analyze = () => {
    if (!Number.isFinite(inp.areaAcres) || inp.areaAcres <= 0 || inp.areaAcres > 10000) {
      setError('Please enter a valid farm area between 0.1 and 10,000 acres.');
      return;
    }
    if (inp.rainfallMm < 0 || inp.rainfallMm > 5000) {
      setError('Rainfall must be between 0 and 5000 mm.');
      return;
    }
    const prev = prevInput.trim() === '' ? null : parseFloat(prevInput);
    if (prev !== null && (!Number.isFinite(prev) || prev < 0)) {
      setError('Previous yield must be a positive number (quintals per acre).');
      return;
    }
    setError(null);
    setResult(predictYield({ ...inp, previousYield: prev }));
  };

  const comparison = result
    ? [
        {
          name: 'Est. low',
          yield: result.low,
        },
        {
          name: 'Your estimate',
          yield: result.mid,
        },
        ...(result.benchmark ? [{ name: 'India average', yield: result.benchmark }] : []),
        ...(inp.previousYield ? [{ name: 'Your previous', yield: inp.previousYield }] : []),
        {
          name: 'Est. high',
          yield: result.high,
        },
      ]
    : [];

  return (
    <div className="space-y-6">
      <PageHeader title="Crop Yield Prediction" subtitle="Estimate harvest from your inputs" icon={TrendingUp} />

      <Notice kind="info">
        <span className="flex items-start gap-2">
          <Info size={16} className="mt-0.5 shrink-0" />
          This is a transparent statistical estimate based on Indian averages and standard
          input-response factors — <strong>not a guarantee of actual yield</strong>. Real yields
          depend on weather events, pests, seed quality and management skill.
        </span>
      </Notice>

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-5">
        <div className="card p-5 xl:col-span-2">
          <h2 className="mb-4 font-bold">Crop & Field Details</h2>
          <div className="space-y-4">
            <Field label="Crop">
              <select className="input" value={inp.crop} onChange={(e) => setInp((p) => ({ ...p, crop: e.target.value }))}>
                {CROPS.map((c) => (
                  <option key={c.name}>{c.name}</option>
                ))}
              </select>
            </Field>
            <div className="grid grid-cols-2 gap-4">
              <Field label="Farm area (acres)">
                <input className="input" type="number" step="0.1" value={inp.areaAcres} onChange={(e) => setInp((p) => ({ ...p, areaAcres: parseFloat(e.target.value) || 0 }))} />
              </Field>
              <Field label="Season">
                <select className="input" value={inp.season} onChange={(e) => setInp((p) => ({ ...p, season: e.target.value as Season }))}>
                  {SEASONS.map((s) => (
                    <option key={s}>{s}</option>
                  ))}
                </select>
              </Field>
              <Field label="Soil fertility">
                <select className="input" value={inp.soilFertility} onChange={(e) => setInp((p) => ({ ...p, soilFertility: e.target.value as YieldInputs['soilFertility'] }))}>
                  <option>Low</option>
                  <option>Medium</option>
                  <option>High</option>
                </select>
              </Field>
              <Field label="Irrigation type">
                <select className="input" value={inp.irrigationType} onChange={(e) => setInp((p) => ({ ...p, irrigationType: e.target.value as YieldInputs['irrigationType'] }))}>
                  {['Rain-fed', 'Canal', 'Borewell', 'Drip', 'Sprinkler'].map((s) => (
                    <option key={s}>{s}</option>
                  ))}
                </select>
              </Field>
            </div>
            <Field label="Fertilizer usage">
              <select className="input" value={inp.fertilizerUse} onChange={(e) => setInp((p) => ({ ...p, fertilizerUse: e.target.value as YieldInputs['fertilizerUse'] }))}>
                {['None', 'Organic only', 'Moderate chemical', 'Balanced Integrated'].map((s) => (
                  <option key={s}>{s}</option>
                ))}
              </select>
            </Field>
            <Field label="Seasonal rainfall (mm)">
              <input className="input" type="number" value={inp.rainfallMm} onChange={(e) => setInp((p) => ({ ...p, rainfallMm: parseFloat(e.target.value) || 0 }))} />
            </Field>
            <Field label="Previous yield, optional (quintals/acre)" hint="Leave blank if unknown">
              <input className="input" type="number" step="0.1" placeholder="e.g. 14" value={prevInput} onChange={(e) => setPrevInput(e.target.value)} />
            </Field>
          </div>

          {error && (
            <div className="mt-4">
              <Notice kind="error">{error}</Notice>
            </div>
          )}

          <button className="btn-primary mt-5 w-full" onClick={analyze}>
            <Sparkles size={16} /> Predict Yield
          </button>
        </div>

        <div className="xl:col-span-3">
          {!result ? (
            <div className="card grid h-full min-h-72 place-items-center p-8 text-center text-slate-400">
              <div>
                <TrendingUp size={40} className="mx-auto text-emerald-300 dark:text-emerald-700" />
                <p className="mt-3 max-w-xs text-sm">
                  Enter your crop and field details to see an estimated yield range, key factors
                  and improvement suggestions.
                </p>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="card p-6">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <p className="text-xs font-bold uppercase tracking-widest text-slate-400">Estimated yield</p>
                    <p className="mt-1 text-3xl font-bold">
                      {result.low} – {result.high}
                      <span className="ml-2 text-base font-medium text-slate-500 dark:text-slate-400">quintals/acre</span>
                    </p>
                    <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                      Most likely: <strong>{result.mid} q/acre</strong> · Total on {inp.areaAcres} acres: <strong>~{result.totalMid} q</strong>
                    </p>
                  </div>
                </div>
              </div>

              <div className="card p-5">
                <h3 className="font-bold">Comparison chart</h3>
                <div className="mt-3 h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={comparison}>
                      <CartesianGrid strokeDasharray="3 3" stroke="currentColor" opacity={0.12} vertical={false} />
                      <XAxis dataKey="name" tickLine={false} axisLine={false} />
                      <YAxis tickLine={false} axisLine={false} width={48} />
                      <Tooltip contentStyle={tooltipStyle} formatter={(v: number | string) => `${v} q/acre`} cursor={{ fill: 'currentColor', opacity: 0.06 }} />
                      <Bar dataKey="yield" name="Quintals per acre" fill="#10b981" radius={[6, 6, 0, 0]} maxBarSize={44} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className="card p-5">
                <h3 className="font-bold">Factors influencing your yield</h3>
                <ul className="mt-3 space-y-2">
                  {result.factors.map((f) => (
                    <li key={f.name} className="flex items-start gap-3">
                      <span
                        className={`mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full ${
                          f.impact === 'positive' ? 'bg-emerald-500' : f.impact === 'neutral' ? 'bg-amber-400' : 'bg-rose-500'
                        }`}
                      />
                      <div>
                        <p className="text-sm font-semibold">{f.name}</p>
                        <p className="text-xs text-slate-500 dark:text-slate-400">{f.note}</p>
                      </div>
                    </li>
                  ))}
                </ul>
              </div>

              {result.risks.length > 0 && (
                <div className="card p-5">
                  <h3 className="font-bold">Potential risks</h3>
                  <ul className="mt-2 space-y-1.5">
                    {result.risks.map((r, i) => (
                      <li key={i} className="text-sm text-rose-700 dark:text-rose-400">• {r}</li>
                    ))}
                  </ul>
                </div>
              )}

              <div className="card p-5">
                <h3 className="font-bold">Suggestions to improve productivity</h3>
                <ul className="mt-2 space-y-1.5">
                  {result.suggestions.map((s, i) => (
                    <li key={i} className="flex gap-2 text-sm text-slate-600 dark:text-slate-300">
                      <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-500" />
                      {s}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
