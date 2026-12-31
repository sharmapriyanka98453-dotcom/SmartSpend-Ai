import { useState } from 'react';
import { Sprout, Info } from 'lucide-react';
import { PageHeader, Notice, Field } from '../components/ui';
import { fertilizerGuidance, type FertilizerInputs } from '../lib/fertilizer';
import { CROPS } from '../lib/crops';

const SOILS = ['Sandy', 'Sandy Loam', 'Loamy', 'Clay Loam', 'Clay', 'Black'];
const STAGES: FertilizerInputs['growthStage'][] = [
  'Sowing / Basal',
  'Vegetative',
  'Flowering',
  'Fruiting / Grain filling',
  'After harvest',
];

export default function FertilizerAssistant() {
  const [inp, setInp] = useState<FertilizerInputs>({
    crop: 'Wheat',
    soilType: 'Loamy',
    growthStage: 'Sowing / Basal',
    soilTested: false,
  });
  const [result, setResult] = useState<ReturnType<typeof fertilizerGuidance> | null>(null);

  return (
    <div className="space-y-6">
      <PageHeader title="Fertilizer & Nutrient Assistant" subtitle="Guidance by crop, soil and growth stage" icon={Sprout} />

      <Notice kind="warning">
        <span className="flex items-start gap-2">
          <Info size={16} className="mt-0.5 shrink-0" />
          Exact fertilizer quantities must come from a <strong>soil test report</strong> plus
          local agricultural university / KVK guidance for your district. The guidance here is
          educational and general — it deliberately avoids prescribing exact chemical doses.
        </span>
      </Notice>

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-5">
        <div className="card p-5 xl:col-span-2">
          <h2 className="mb-4 font-bold">Your Crop Setup</h2>
          <div className="space-y-4">
            <Field label="Crop">
              <select className="input" value={inp.crop} onChange={(e) => setInp((p) => ({ ...p, crop: e.target.value }))}>
                {CROPS.map((c) => (
                  <option key={c.name}>{c.name}</option>
                ))}
              </select>
            </Field>
            <Field label="Soil type">
              <select className="input" value={inp.soilType} onChange={(e) => setInp((p) => ({ ...p, soilType: e.target.value }))}>
                {SOILS.map((s) => (
                  <option key={s}>{s}</option>
                ))}
              </select>
            </Field>
            <Field label="Current growth stage">
              <select
                className="input"
                value={inp.growthStage}
                onChange={(e) => setInp((p) => ({ ...p, growthStage: e.target.value as FertilizerInputs['growthStage'] }))}
              >
                {STAGES.map((s) => (
                  <option key={s}>{s}</option>
                ))}
              </select>
            </Field>
            <label className="flex cursor-pointer items-center gap-3 rounded-xl bg-slate-50 p-3.5 dark:bg-slate-800">
              <input
                type="checkbox"
                className="h-4 w-4 accent-emerald-600"
                checked={inp.soilTested}
                onChange={(e) => setInp((p) => ({ ...p, soilTested: e.target.checked }))}
              />
              <span className="text-sm">I have a soil test report for this field</span>
            </label>
            {!inp.soilTested && (
              <p className="text-xs text-amber-600 dark:text-amber-400">
                Without a soil test, any dose is a guess. Get a soil health card first — it is
                the cheapest yield investment you can make.
              </p>
            )}
          </div>
          <button className="btn-primary mt-5 w-full" onClick={() => setResult(fertilizerGuidance(inp))}>
            <Sprout size={16} /> Get Guidance
          </button>
        </div>

        <div className="xl:col-span-3">
          {!result ? (
            <div className="card grid h-full min-h-72 place-items-center p-8 text-center text-slate-400">
              <div>
                <Sprout size={40} className="mx-auto text-emerald-300 dark:text-emerald-700" />
                <p className="mt-3 max-w-xs text-sm">
                  Choose your crop, soil and growth stage to see nutrient guidance, a schedule,
                  organic alternatives and deficiency symptoms.
                </p>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="card p-5">
                <h3 className="font-bold">Key nutrients for {inp.crop}</h3>
                <div className="mt-3 space-y-3">
                  {result.nutrients.map((n) => (
                    <div key={n.name} className="rounded-xl border border-slate-200 p-4 dark:border-slate-700">
                      <p className="text-sm font-bold text-emerald-700 dark:text-emerald-400">{n.name}</p>
                      <p className="mt-0.5 text-xs text-slate-400">
                        Role: {n.role} · {n.when}
                      </p>
                      <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">{n.guidance}</p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="card p-5">
                <h3 className="font-bold">Now / next steps ({inp.growthStage})</h3>
                <ul className="mt-2 space-y-1.5">
                  {result.schedule.map((s, i) => (
                    <li key={i} className="flex gap-2 text-sm text-slate-600 dark:text-slate-300">
                      <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-500" />
                      {s}
                    </li>
                  ))}
                </ul>
              </div>

              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <div className="card p-5">
                  <h3 className="font-bold">Organic alternatives</h3>
                  <ul className="mt-2 space-y-1.5">
                    {result.organicAlternatives.map((s, i) => (
                      <li key={i} className="text-xs leading-relaxed text-slate-600 dark:text-slate-300">• {s}</li>
                    ))}
                  </ul>
                </div>
                <div className="card p-5">
                  <h3 className="font-bold">Deficiency symptoms to watch</h3>
                  <ul className="mt-2 space-y-2">
                    {result.deficiencySigns.map((d) => (
                      <li key={d.nutrient} className="text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                        <strong className="text-slate-700 dark:text-slate-200">{d.nutrient}:</strong> {d.signs}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="card p-5">
                <h3 className="font-bold">Nutrient management tips</h3>
                <ul className="mt-2 space-y-1.5">
                  {result.tips.map((t, i) => (
                    <li key={i} className="flex gap-2 text-sm text-slate-600 dark:text-slate-300">
                      <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-lime-500" />
                      {t}
                    </li>
                  ))}
                </ul>
                <p className="mt-3 rounded-xl bg-amber-50 p-3 text-xs leading-relaxed text-amber-800 dark:bg-amber-500/10 dark:text-amber-300">
                  {result.disclaimer}
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
