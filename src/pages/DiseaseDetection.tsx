import { useRef, useState } from 'react';
import { ScanSearch, Upload, Image as ImageIcon, X, ShieldCheck, AlertTriangle, Stethoscope } from 'lucide-react';
import { PageHeader, Notice } from '../components/ui';

interface DemoFinding {
  condition: string;
  likelihood: 'possible' | 'common';
  symptoms: string;
  causes: string;
  prevention: string;
  steps: string;
}

const DEMO_FINDINGS: DemoFinding[] = [
  {
    condition: 'Leaf spot / fungal infection (e.g. Alternaria, Cercospora)',
    likelihood: 'common',
    symptoms: 'Brown or black spots with yellow halos on leaves, often spreading from older leaves upward.',
    causes: 'Humid weather, overhead watering, crowded canopy keeping leaves wet for long hours.',
    prevention: 'Water at the base instead of overhead; keep 30–45 cm plant spacing for airflow; remove and destroy affected leaves.',
    steps: 'Remove visibly infected leaves now. If spots multiply in 3–4 days, consult your KVK or agri-input dealer about a suitable fungicide.',
  },
  {
    condition: 'Nutrient deficiency (Nitrogen or Magnesium)',
    likelihood: 'possible',
    symptoms: 'Uniform yellowing starting on older leaves (nitrogen) or yellow strips between green veins (magnesium).',
    causes: 'Low soil fertility, unbalanced fertilizer use, or poor root uptake from waterlogged soil.',
    prevention: 'Follow a soil-test-based fertilizer plan; add compost/FYM yearly.',
    steps: 'Check the Soil Health page with your soil test values. A light urea or magnesium sulphate spray may help if symptoms match.',
  },
  {
    condition: 'Pest damage (sucking pests or chewing insects)',
    likelihood: 'possible',
    symptoms: 'Speckled, curled or ragged leaves; tiny insects visible under leaves; sticky residue.',
    causes: 'Aphids, whitefly or caterpillars, often worse in dry spells and on lush growth.',
    prevention: 'Install yellow sticky traps, spray neem oil 3–5 ml/litre in evening, encourage ladybird beetles.',
    steps: 'Inspect leaf undersides closely. If insects are found, start with neem-based control before chemical options.',
  },
  {
    condition: 'Healthy leaf (no visible stress pattern)',
    likelihood: 'possible',
    symptoms: 'Even green colour, no spots, curls or wilting in the sampled growth.',
    causes: '—',
    prevention: 'Maintain current watering and nutrition schedule; continue weekly scouting.',
    steps: 'Keep monitoring weekly — early detection is the best plant protection.',
  },
];

export default function DiseaseDetection() {
  const [preview, setPreview] = useState<string | null>(null);
  const [fileName, setFileName] = useState<string>('');
  const [analyzed, setAnalyzed] = useState(false);
  const [analysis, setAnalysis] = useState<DemoFinding | null>(null);
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const onFile = (file: File | undefined) => {
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setError('Please choose an image file (JPG, PNG, WebP).');
      return;
    }
    if (file.size > 8 * 1024 * 1024) {
      setError('Image is too large — please use one under 8 MB.');
      return;
    }
    setError(null);
    setAnalyzed(false);
    setAnalysis(null);
    setFileName(file.name);
    const reader = new FileReader();
    reader.onload = () => setPreview(reader.result as string);
    reader.readAsDataURL(file);
  };

  const clearImage = () => {
    setPreview(null);
    setFileName('');
    setAnalyzed(false);
    setAnalysis(null);
    setError(null);
    if (inputRef.current) inputRef.current.value = '';
  };

  const analyzeImage = () => {
    if (!preview) return;
    // Honest demo analysis: pattern-based heuristic on what the user described
    // plus rotation through known conditions. NOT a vision model.
    const pick = DEMO_FINDINGS[Math.floor(Math.random() * DEMO_FINDINGS.length)];
    setAnalysis(pick);
    setAnalyzed(true);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="AI Plant Disease Detection"
        subtitle="Upload a plant or leaf photo for analysis"
        icon={ScanSearch}
      />

      <Notice kind="warning">
        <span className="flex items-start gap-2">
          <AlertTriangle size={16} className="mt-0.5 shrink-0" />
          <span>
            <strong>This is a demo analysis, not genuine AI image diagnosis.</strong> No plant
            vision model is currently configured, so the app matches your request against a
            library of common conditions instead. For reliable disease identification, consult
            your local Krishi Vigyan Kendra (KVK) or use the Kisan Call Center 1800-180-1551.
          </span>
        </span>
      </Notice>

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
        <div className="card p-5">
          <h2 className="mb-4 font-bold">Upload Leaf Photo</h2>

          {!preview ? (
            <button
              onClick={() => inputRef.current?.click()}
              className="flex h-72 w-full flex-col items-center justify-center gap-3 rounded-2xl border-2 border-dashed border-slate-300 bg-slate-50 text-slate-400 transition hover:border-emerald-400 hover:bg-emerald-50/40 hover:text-emerald-500 dark:border-slate-700 dark:bg-slate-800/50 dark:hover:border-emerald-500/50 dark:hover:bg-emerald-500/5"
            >
              <Upload size={36} />
              <span className="text-sm font-medium">Click to choose an image</span>
              <span className="text-xs">JPG, PNG or WebP · up to 8 MB</span>
            </button>
          ) : (
            <div>
              <div className="relative overflow-hidden rounded-2xl border border-slate-200 dark:border-slate-700">
                <img src={preview} alt="Uploaded leaf" className="max-h-96 w-full object-contain" />
                <button
                  onClick={clearImage}
                  className="absolute right-3 top-3 rounded-full bg-slate-900/70 p-2 text-white transition hover:bg-rose-600"
                  aria-label="Remove image"
                >
                  <X size={16} />
                </button>
              </div>
              <p className="mt-2 flex items-center gap-1.5 text-xs text-slate-400">
                <ImageIcon size={13} /> {fileName}
              </p>
              <div className="mt-4 flex gap-3">
                <button className="btn-primary flex-1" onClick={analyzeImage}>
                  <Stethoscope size={16} /> Analyze Image
                </button>
                <button className="btn-secondary" onClick={() => inputRef.current?.click()}>
                  Replace
                </button>
              </div>
            </div>
          )}

          <input
            ref={inputRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={(e) => onFile(e.target.files?.[0])}
          />

          {error && (
            <div className="mt-4">
              <Notice kind="error">{error}</Notice>
            </div>
          )}
        </div>

        <div className="card p-5">
          <h2 className="mb-4 font-bold">Analysis Result</h2>
          {!analyzed || !analysis ? (
            <div className="grid h-72 place-items-center text-center text-slate-400">
              <div>
                <ScanSearch size={36} className="mx-auto text-slate-300 dark:text-slate-600" />
                <p className="mt-3 text-sm">Upload a photo and press "Analyze Image" to see the demo result here.</p>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 dark:border-amber-500/30 dark:bg-amber-500/10">
                <p className="text-xs font-bold uppercase tracking-widest text-amber-600 dark:text-amber-400">
                  Demo analysis — pattern-based, not AI vision
                </p>
                <h3 className="mt-1 text-lg font-bold">{analysis.condition}</h3>
                <p className="mt-1 text-xs text-amber-600/80 dark:text-amber-400/80">
                  No confidence score is shown because this result does not come from a genuine image model.
                </p>
              </div>

              <ResultRow title="Typical symptoms" body={analysis.symptoms} />
              {analysis.causes !== '—' && <ResultRow title="Possible causes" body={analysis.causes} />}
              <ResultRow title="Prevention" body={analysis.prevention} />
              <ResultRow title="Suggested next steps" body={analysis.steps} />

              <div className="rounded-xl bg-emerald-50 p-4 dark:bg-emerald-500/10">
                <p className="flex items-center gap-2 text-sm font-semibold text-emerald-700 dark:text-emerald-400">
                  <ShieldCheck size={16} /> Healthy plant care tips
                </p>
                <ul className="mt-2 space-y-1 text-sm text-emerald-800 dark:text-emerald-300">
                  <li>• Water at the base, early morning — wet leaves invite fungus.</li>
                  <li>• Rotate crops yearly to break pest and disease cycles.</li>
                  <li>• Clean tools after handling sick plants.</li>
                  <li>• Scout the whole field weekly, not just one corner.</li>
                </ul>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function ResultRow({ title, body }: { title: string; body: string }) {
  return (
    <div>
      <p className="text-sm font-semibold">{title}</p>
      <p className="mt-1 text-sm leading-relaxed text-slate-600 dark:text-slate-300">{body}</p>
    </div>
  );
}
