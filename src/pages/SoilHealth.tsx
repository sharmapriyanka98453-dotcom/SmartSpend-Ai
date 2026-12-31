import { useState } from 'react';
import { Layers, FlaskConical, Leaf } from 'lucide-react';
import { PageHeader, Notice, Field, Gauge } from '../components/ui';
import { assessSoil, type SoilAssessment, type SoilInputs } from '../lib/soil';

const SOILS = ['Sandy', 'Sandy Loam', 'Loamy', 'Clay Loam', 'Clay', 'Black'];

export default function SoilHealth() {
  const [inp, setInp] = useState<SoilInputs>({
    ph: 6.8,
    nitrogen: 140,
    phosphorus: 18,
    potassium: 160,
    organicMatter: 0.6,
    soilType: 'Loamy',
  });
  const [result, setResult] = useState<SoilAssessment | null>(null);
  const [error, setError] = useState<string | null>(null);

  const analyze = () => {
    if (inp.ph < 3.5 || inp.ph > 10) {
      setError('Soil pH must be between 3.5 and 10.');
      return;
    }
    if (inp.nitrogen < 0 || inp.nitrogen > 1000) {
      setError('Nitrogen must be between 0 and 1000 kg/ha.');
      return;
    }
    if (inp.phosphorus < 0 || inp.phosphorus > 200) {
      setError('Phosphorus must be between 0 and 200 kg/ha.');
      return;
    }
    if (inp.potassium < 0 || inp.potassium > 1000) {
      setError('Potassium must be between 0 and 1000 kg/ha.');
      return;
    }
    if (inp.organicMatter < 0 || inp.organicMatter > 15) {
      setError('Organic matter must be between 0 and 15 percent.');
      return;
    }
    setError(null);
    setResult(assessSoil(inp));
  };

  const toneClass = (tone: 'good' | 'warn' | 'bad') =>
    tone === 'good'
      ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-400'
      : tone === 'warn'
        ? 'bg-amber-100 text-amber-700 dark:bg-amber-500/15 dark:text-amber-400'
        : 'bg-rose-100 text-rose-700 dark:bg-rose-500/15 dark:text-rose-400';

  return (
    <div className="space-y-6">
      <PageHeader title="Soil Health Analyzer" subtitle="Understand your soil test report" icon={Layers} />

      <Notice kind="info">
        <span className="flex items-start gap-2">
          <FlaskConical size={16} className="mt-0.5 shrink-0" />
          Enter values from your <strong>laboratory soil health card</strong> for reliable results.
          If you haven't tested yet, visit your nearest Krishi Vigyan Kendra (KVK) or soil
          testing lab — testing is often free or low-cost for farmers.
        </span>
      </Notice>

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-5">
        <div className="card p-5 xl:col-span-2">
          <h2 className="mb-4 font-bold">Soil Test Values</h2>
          <div className="grid grid-cols-2 gap-4">
            <Field label="Soil pH" hint="3.5–10">
              <input className="input" type="number" step="0.1" value={inp.ph} onChange={(e) => setInp((p) => ({ ...p, ph: parseFloat(e.target.value) || 0 }))} />
            </Field>
            <Field label="Soil type">
              <select className="input" value={inp.soilType} onChange={(e) => setInp((p) => ({ ...p, soilType: e.target.value }))}>
                {SOILS.map((s) => (
                  <option key={s}>{s}</option>
                ))}
              </select>
            </Field>
            <Field label="Nitrogen (kg/ha)">
              <input className="input" type="number" value={inp.nitrogen} onChange={(e) => setInp((p) => ({ ...p, nitrogen: parseFloat(e.target.value) || 0 }))} />
            </Field>
            <Field label="Phosphorus (kg/ha)">
              <input className="input" type="number" value={inp.phosphorus} onChange={(e) => setInp((p) => ({ ...p, phosphorus: parseFloat(e.target.value) || 0 }))} />
            </Field>
            <Field label="Potassium (kg/ha)">
              <input className="input" type="number" value={inp.potassium} onChange={(e) => setInp((p) => ({ ...p, potassium: parseFloat(e.target.value) || 0 }))} />
            </Field>
            <Field label="Organic matter (%)">
              <input className="input" type="number" step="0.1" value={inp.organicMatter} onChange={(e) => setInp((p) => ({ ...p, organicMatter: parseFloat(e.target.value) || 0 }))} />
            </Field>
          </div>

          {error && (
            <div className="mt-4">
              <Notice kind="error">{error}</Notice>
            </div>
          )}

          <button className="btn-primary mt-5 w-full" onClick={analyze}>
            <Leaf size={16} /> Analyze Soil
          </button>
        </div>

        <div className="xl:col-span-3">
          {!result ? (
            <div className="card grid h-full min-h-72 place-items-center p-8 text-center text-slate-400">
              <div>
                <Layers size={40} className="mx-auto text-amber-300 dark:text-amber-700" />
                <p className="mt-3 max-w-xs text-sm">
                  Enter your soil health card values to see pH assessment, nutrient status,
                  improvements and suitable crops.
                </p>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="card flex flex-wrap items-center justify-between gap-4 p-6">
                <div>
                  <p className="text-xs font-bold uppercase tracking-widest text-slate-400">Overall soil health</p>
                  <p className="mt-1 max-w-md text-sm text-slate-600 dark:text-slate-300">{result.summary}</p>
                </div>
                <Gauge value={result.score} label="Health score / 100" />
              </div>

              <div className="card p-5">
                <h3 className="font-bold">Parameter status</h3>
                <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3">
                  <StatusChip label={`pH: ${inp.ph}`} value={result.phStatus.label} tone={result.phStatus.tone} toneClass={toneClass} />
                  <StatusChip label={`Nitrogen: ${inp.nitrogen}`} value={result.nStatus.label} tone={result.nStatus.tone} toneClass={toneClass} />
                  <StatusChip label={`Phosphorus: ${inp.phosphorus}`} value={result.pStatus.label} tone={result.pStatus.tone} toneClass={toneClass} />
                  <StatusChip label={`Potassium: ${inp.potassium}`} value={result.kStatus.label} tone={result.kStatus.tone} toneClass={toneClass} />
                  <StatusChip label={`Organic matter: ${inp.organicMatter}%`} value={result.omStatus.label} tone={result.omStatus.tone} toneClass={toneClass} />
                  <div className="rounded-xl bg-slate-50 p-3 dark:bg-slate-800">
                    <p className="text-xs text-slate-400">Soil texture</p>
                    <p className="mt-0.5 text-sm font-semibold">{inp.soilType}</p>
                  </div>
                </div>
                {result.phStatus.tone !== 'good' && (
                  <p className="mt-3 rounded-xl bg-slate-50 p-3 text-sm text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                    {result.phStatus.note}
                  </p>
                )}
              </div>

              <div className="card p-5">
                <h3 className="font-bold">Improvement suggestions</h3>
                <ul className="mt-2 space-y-1.5">
                  {result.improvements.map((s, i) => (
                    <li key={i} className="flex gap-2 text-sm text-slate-600 dark:text-slate-300">
                      <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-500" />
                      {s}
                    </li>
                  ))}
                </ul>
              </div>

              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <div className="card p-5">
                  <h3 className="font-bold">Crops suited to this soil</h3>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {result.suitableCrops.map((c) => (
                      <span key={c} className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-400">
                        {c}
                      </span>
                    ))}
                  </div>
                </div>
                <div className="card p-5">
                  <h3 className="font-bold">Organic farming tips</h3>
                  <ul className="mt-2 space-y-1.5">
                    {result.organicTips.slice(0, 4).map((t, i) => (
                      <li key={i} className="text-xs leading-relaxed text-slate-600 dark:text-slate-300">• {t}</li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function StatusChip({
  label,
  value,
  tone,
  toneClass,
}: {
  label: string;
  value: string;
  tone: 'good' | 'warn' | 'bad';
  toneClass: (t: 'good' | 'warn' | 'bad') => string;
}) {
  return (
    <div className="rounded-xl bg-slate-50 p-3 dark:bg-slate-800">
      <p className="truncate text-xs text-slate-400">{label}</p>
      <span className={`mt-1 inline-block rounded-full px-2.5 py-0.5 text-xs font-bold ${toneClass(tone)}`}>{value}</span>
    </div>
  );
}
