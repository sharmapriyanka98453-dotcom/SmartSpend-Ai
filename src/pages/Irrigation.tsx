import { useState } from 'react';
import { Droplets, Info, Droplet } from 'lucide-react';
import { PageHeader, Notice, Field } from '../components/ui';
import { analyzeIrrigation, type IrrigationInputs, type IrrigationResult } from '../lib/irrigation';
import { CROPS } from '../lib/crops';

const SOILS = ['Sandy', 'Sandy Loam', 'Loamy', 'Clay Loam', 'Clay', 'Black'];
const STAGES: IrrigationInputs['growthStage'][] = [
  'Sowing',
  'Vegetative',
  'Flowering',
  'Grain filling',
  'Maturity',
];

export default function Irrigation() {
  const [inp, setInp] = useState<IrrigationInputs>({
    crop: 'Wheat',
    soilType: 'Loamy',
    moisture: 42,
    temperature: 28,
    recentRainfall: 8,
    growthStage: 'Vegetative',
  });
  const [result, setResult] = useState<IrrigationResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  const analyze = () => {
    if (inp.moisture < 0 || inp.moisture > 100) {
      setError('Soil moisture must be between 0 and 100 percent.');
      return;
    }
    if (inp.temperature < -10 || inp.temperature > 60) {
      setError('Temperature must be between -10 and 60 °C.');
      return;
    }
    if (inp.recentRainfall < 0 || inp.recentRainfall > 500) {
      setError('Recent rainfall must be between 0 and 500 mm.');
      return;
    }
    setError(null);
    setResult(analyzeIrrigation(inp));
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Smart Irrigation"
        subtitle="Decide when and how much to water"
        icon={Droplets}
      />

      <Notice kind="info">
        <span className="flex items-start gap-2">
          <Info size={16} className="mt-0.5 shrink-0" />
          This uses a transparent rule-based algorithm on the values you enter. Accurate
          irrigation timing needs real soil-moisture sensors or careful field observation —
          treat the result as guidance, not a measurement.
        </span>
      </Notice>

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-5">
        <div className="card p-5 xl:col-span-2">
          <h2 className="mb-4 font-bold">Field Conditions</h2>
          <div className="space-y-4">
            <Field label="Crop">
              <select className="input" value={inp.crop} onChange={(e) => setInp((p) => ({ ...p, crop: e.target.value }))}>
                {CROPS.map((c) => (
                  <option key={c.name}>{c.name}</option>
                ))}
              </select>
            </Field>
            <div className="grid grid-cols-2 gap-4">
              <Field label="Soil type">
                <select className="input" value={inp.soilType} onChange={(e) => setInp((p) => ({ ...p, soilType: e.target.value }))}>
                  {SOILS.map((s) => (
                    <option key={s}>{s}</option>
                  ))}
                </select>
              </Field>
              <Field label="Growth stage">
                <select
                  className="input"
                  value={inp.growthStage}
                  onChange={(e) => setInp((p) => ({ ...p, growthStage: e.target.value as IrrigationInputs['growthStage'] }))}
                >
                  {STAGES.map((s) => (
                    <option key={s}>{s}</option>
                  ))}
                </select>
              </Field>
              <Field label="Soil moisture (%)">
                <input className="input" type="number" value={inp.moisture} onChange={(e) => setInp((p) => ({ ...p, moisture: parseFloat(e.target.value) || 0 }))} />
              </Field>
              <Field label="Temperature (°C)">
                <input className="input" type="number" value={inp.temperature} onChange={(e) => setInp((p) => ({ ...p, temperature: parseFloat(e.target.value) || 0 }))} />
              </Field>
            </div>
            <Field label="Recent rainfall, last 7 days (mm)">
              <input className="input" type="number" value={inp.recentRainfall} onChange={(e) => setInp((p) => ({ ...p, recentRainfall: parseFloat(e.target.value) || 0 }))} />
            </Field>
          </div>

          {error && (
            <div className="mt-4">
              <Notice kind="error">{error}</Notice>
            </div>
          )}

          <button className="btn-primary mt-5 w-full" onClick={analyze}>
            <Droplet size={16} /> Get Recommendation
          </button>
        </div>

        <div className="xl:col-span-3">
          {!result ? (
            <div className="card grid h-full min-h-72 place-items-center p-8 text-center text-slate-400">
              <div>
                <Droplets size={40} className="mx-auto text-sky-300 dark:text-sky-700" />
                <p className="mt-3 max-w-xs text-sm">
                  Enter your field conditions to get an irrigation recommendation with water
                  estimate and schedule.
                </p>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              <div
                className={`card border-2 p-6 ${
                  result.urgency === 'High'
                    ? 'border-rose-300 dark:border-rose-500/40'
                    : result.urgency === 'Medium'
                      ? 'border-amber-300 dark:border-amber-500/40'
                      : result.urgency === 'Low'
                        ? 'border-lime-300 dark:border-lime-500/40'
                        : 'border-emerald-300 dark:border-emerald-500/40'
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="text-xs font-bold uppercase tracking-widest text-slate-400">Irrigation recommendation</p>
                    <h2 className="mt-1 text-2xl font-bold">
                      {result.irrigate ? `Irrigate now — priority: ${result.urgency}` : 'No irrigation needed now'}
                    </h2>
                    <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{result.schedule}</p>
                  </div>
                  {result.waterLitersPerAcre !== null && (
                    <div className="rounded-2xl bg-sky-50 px-5 py-3 text-center dark:bg-sky-500/10">
                      <p className="text-2xl font-bold text-sky-600 dark:text-sky-400">
                        {result.waterLitersPerAcre.toLocaleString('en-IN')}
                      </p>
                      <p className="text-xs text-slate-500 dark:text-slate-400">litres per acre (est.)</p>
                    </div>
                  )}
                </div>
              </div>

              <div className="card p-5">
                <h3 className="font-bold">Soil moisture status</h3>
                <div className="mt-3 flex items-center gap-4">
                  <div className="flex-1">
                    <div className="h-3 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                      <div
                        className={`h-full rounded-full transition-all duration-700 ${
                          result.moisturePct < 30 ? 'bg-rose-500' : result.moisturePct < 45 ? 'bg-amber-500' : 'bg-emerald-500'
                        }`}
                        style={{ width: `${result.moisturePct}%` }}
                      />
                    </div>
                    <div className="mt-1 flex justify-between text-[10px] text-slate-400">
                      <span>0%</span>
                      <span>50%</span>
                      <span>100%</span>
                    </div>
                  </div>
                  <p className="text-sm font-semibold">{result.moistureStatus}</p>
                </div>
              </div>

              {result.notes.length > 0 && (
                <div className="card p-5">
                  <h3 className="font-bold">Field-specific notes</h3>
                  <ul className="mt-2 space-y-1.5">
                    {result.notes.map((n, i) => (
                      <li key={i} className="flex gap-2 text-sm text-slate-600 dark:text-slate-300">
                        <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-sky-500" />
                        {n}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              <div className="card p-5">
                <h3 className="font-bold">Water-saving suggestions</h3>
                <ul className="mt-2 grid gap-1.5 sm:grid-cols-2">
                  {result.waterSavingTips.map((t, i) => (
                    <li key={i} className="flex gap-2 text-sm text-slate-600 dark:text-slate-300">
                      <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-500" />
                      {t}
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
