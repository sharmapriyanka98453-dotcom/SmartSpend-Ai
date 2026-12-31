import { useMemo } from 'react';
import {
  Tractor,
  Ruler,
  Sprout,
  HeartPulse,
  CloudSun,
  Layers,
  Droplets,
  Bot,
  ArrowRight,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useApp } from '../lib/context';
import { PageHeader, Notice, Spinner, EmptyState } from '../components/ui';
import { categoryColorFrom } from '../lib/colors';
import { CROPS } from '../lib/crops';
import { weatherCode } from '../lib/weather';
import type { Page } from '../components/AppShell';

const tooltipStyle = {
  backgroundColor: 'rgba(15,23,42,0.92)',
  border: 'none',
  borderRadius: '0.75rem',
  color: '#f8fafc',
  fontSize: '0.8rem',
  padding: '0.5rem 0.75rem',
};

const ACTIVITY_COLORS: Record<string, string> = {
  Irrigation: '#0ea5e9',
  Fertilizer: '#10b981',
  Pesticide: '#f59e0b',
  Sowing: '#84cc16',
  Harvest: '#d97706',
  Inspection: '#8b5cf6',
  Other: '#64748b',
};

export default function Dashboard({ onNavigate }: { onNavigate: (p: Page) => void }) {
  const { farms, crops, activities, loading, error } = useApp();

  const activeCrops = crops.filter((c) => c.status !== 'Harvested');

  const growth = useMemo(() => {
    const rows = activeCrops
      .filter((c) => c.sowing_date)
      .map((c) => {
        const start = new Date(c.sowing_date!).getTime();
        const end = c.expected_harvest_date
          ? new Date(c.expected_harvest_date).getTime()
          : start + 110 * 86400000;
        const now = Date.now();
        const pct = Math.round(Math.min(100, Math.max(0, ((now - start) / (end - start)) * 100)));
        return { name: c.name, pct, status: c.status };
      });
    return rows;
  }, [activeCrops]);

  const cropDistribution = useMemo(() => {
    const map = new Map<string, number>();
    for (const c of crops) {
      if (c.status === 'Harvested') continue;
      map.set(c.name, (map.get(c.name) ?? 0) + Number(c.area_acres));
    }
    return [...map.entries()].map(([name, value]) => ({ name, value }));
  }, [crops]);

  const activityByType = useMemo(() => {
    const map = new Map<string, number>();
    for (const a of activities) map.set(a.type, (map.get(a.type) ?? 0) + 1);
    return [...map.entries()]
      .map(([type, count]) => ({ type, count }))
      .sort((a, b) => b.count - a.count);
  }, [activities]);

  if (loading) return <Spinner label="Loading your farm data…" />;

  const totalArea = farms.reduce((s, f) => s + Number(f.area_acres), 0);
  const healthScore =
    growth.length > 0
      ? Math.round(growth.reduce((s, g) => s + g.pct, 0) / growth.length)
      : 0;

  const recommendations = [
    {
      title: 'Run a crop recommendation',
      body: 'Enter your soil NPK, pH and weather conditions to see which crops fit best this season.',
      page: 'crop' as Page,
      icon: Bot,
    },
    {
      title: 'Check irrigation needs',
      body: 'Soil moisture, temperature and recent rainfall determine when to water next.',
      page: 'irrigation' as Page,
      icon: Droplets,
    },
    {
      title: 'Scan for diseases',
      body: 'Upload a leaf photo to get a labeled demo analysis of possible diseases.',
      page: 'disease' as Page,
      icon: Bot,
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Smart Farm Dashboard"
        subtitle="Your farm at a glance"
        icon={LayoutDashboardOrTractor}
      />

      {error && <Notice kind="error">{error}</Notice>}

      {farms.length === 0 ? (
        <EmptyState
          icon={Tractor}
          title="No farms registered yet"
          body="Register your first farm to unlock the dashboard, activity logs, and analytics. Or load demo data from the Data menu to explore."
          action={
            <div className="flex justify-center gap-3">
              <button className="btn-primary" onClick={() => onNavigate('farms')}>
                <Tractor size={16} /> Register a farm
              </button>
              <button className="btn-secondary" onClick={() => onNavigate('crop')}>
                Try crop recommendation
              </button>
            </div>
          }
        />
      ) : (
        <>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard label="Registered Farms" value={String(farms.length)} icon={Tractor} tone="bg-emerald-100 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-400" />
            <StatCard label="Total Area" value={`${totalArea} acres`} icon={Ruler} tone="bg-lime-100 text-lime-600 dark:bg-lime-500/15 dark:text-lime-400" />
            <StatCard label="Active Crops" value={String(activeCrops.length)} icon={Sprout} tone="bg-green-100 text-green-600 dark:bg-green-500/15 dark:text-green-400" />
            <StatCard label="Avg. Growth Progress" value={`${healthScore}%`} icon={HeartPulse} tone="bg-sky-100 text-sky-600 dark:bg-sky-500/15 dark:text-sky-400" />
          </div>

          <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
            <div className="card p-5 xl:col-span-2">
              <h2 className="font-bold">Crop Growth Progress</h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Estimated from sowing date to expected harvest
              </p>
              <div className="mt-4 space-y-4">
                {growth.length === 0 && (
                  <p className="py-6 text-center text-sm text-slate-400">
                    No growing crops with sowing dates yet — add crops in Farm Management.
                  </p>
                )}
                {growth.map((g) => (
                  <div key={g.name}>
                    <div className="mb-1 flex items-center justify-between text-sm">
                      <span className="font-medium">{g.name}</span>
                      <span className="text-slate-400">{g.pct}%</span>
                    </div>
                    <div className="h-2.5 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-lime-400 to-emerald-600 transition-all duration-700"
                        style={{ width: `${g.pct}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="card p-5">
              <h2 className="flex items-center gap-2 font-bold">
                <CloudSun size={17} className="text-sky-500" />
                Latest Weather
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">Demo snapshot — check Weather Advisory for live data</p>
              <div className="mt-4 grid grid-cols-2 gap-3">
                <div className="rounded-xl bg-slate-50 p-3 dark:bg-slate-800">
                  <p className="text-xs text-slate-400">Condition</p>
                  <p className="mt-1 text-lg font-semibold">🌤️ Partly cloudy</p>
                </div>
                <div className="rounded-xl bg-slate-50 p-3 dark:bg-slate-800">
                  <p className="text-xs text-slate-400">Temperature</p>
                  <p className="mt-1 text-lg font-semibold">28°C</p>
                </div>
                <div className="rounded-xl bg-slate-50 p-3 dark:bg-slate-800">
                  <p className="text-xs text-slate-400">Rain chance</p>
                  <p className="mt-1 text-lg font-semibold">35%</p>
                </div>
                <div className="rounded-xl bg-slate-50 p-3 dark:bg-slate-800">
                  <p className="text-xs text-slate-400">Humidity</p>
                  <p className="mt-1 text-lg font-semibold">62%</p>
                </div>
              </div>
              <button
                onClick={() => onNavigate('weather')}
                className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 py-2 text-sm font-medium text-slate-600 transition hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
              >
                Open live weather <ArrowRight size={15} />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
            <div className="card p-5">
              <h2 className="flex items-center gap-2 font-bold">
                <Layers size={17} className="text-amber-600" />
                Soil Overview
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">Based on registered farm soil types</p>
              <div className="mt-3 space-y-2">
                {farms.map((f) => (
                  <div key={f.id} className="flex items-center justify-between rounded-xl bg-slate-50 px-3.5 py-2.5 dark:bg-slate-800">
                    <span className="truncate text-sm font-medium">{f.name}</span>
                    <span className="ml-2 shrink-0 rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-semibold text-amber-700 dark:bg-amber-500/15 dark:text-amber-400">
                      {f.soil_type}
                    </span>
                  </div>
                ))}
              </div>
              <button
                onClick={() => onNavigate('soil')}
                className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 py-2 text-sm font-medium text-slate-600 transition hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
              >
                Analyze soil health <ArrowRight size={15} />
              </button>
            </div>

            <div className="card p-5">
              <h2 className="font-bold">Active Crop Area</h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">Acres by crop</p>
              {cropDistribution.length === 0 ? (
                <p className="grid h-48 place-items-center text-sm text-slate-400">No active crops</p>
              ) : (
                <div className="h-48">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={cropDistribution}
                        dataKey="value"
                        nameKey="name"
                        innerRadius="52%"
                        outerRadius="85%"
                        paddingAngle={3}
                        strokeWidth={0}
                      >
                        {cropDistribution.map((d, i) => (
                          <Cell key={d.name} fill={categoryColorFrom(d.name, i)} />
                        ))}
                      </Pie>
                      <Tooltip contentStyle={tooltipStyle} formatter={(v: number | string) => `${v} acres`} />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              )}
            </div>

            <div className="card p-5">
              <h2 className="font-bold">Farm Activities</h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">By type, all time</p>
              {activityByType.length === 0 ? (
                <p className="grid h-48 place-items-center text-sm text-slate-400">No activities logged</p>
              ) : (
                <div className="h-48">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={activityByType} layout="vertical">
                      <XAxis type="number" hide />
                      <YAxis dataKey="type" type="category" tickLine={false} axisLine={false} width={80} />
                      <Tooltip contentStyle={tooltipStyle} cursor={{ fill: 'currentColor', opacity: 0.06 }} />
                      <Bar dataKey="count" radius={[0, 6, 6, 0]} maxBarSize={18}>
                        {activityByType.map((d) => (
                          <Cell key={d.type} fill={ACTIVITY_COLORS[d.type] ?? '#64748b'} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
            <div className="card p-5">
              <div className="mb-3 flex items-center justify-between">
                <h2 className="font-bold">Recent Activities</h2>
                <button onClick={() => onNavigate('farms')} className="flex items-center gap-1 text-sm font-medium text-emerald-600 hover:underline dark:text-emerald-400">
                  View all <ArrowRight size={14} />
                </button>
              </div>
              {activities.length === 0 ? (
                <p className="py-8 text-center text-sm text-slate-400">No activities logged yet.</p>
              ) : (
                <ul className="divide-y divide-slate-100 dark:divide-slate-800">
                  {activities.slice(0, 5).map((a) => (
                    <li key={a.id} className="flex items-center gap-3 py-2.5">
                      <span
                        className="h-2.5 w-2.5 shrink-0 rounded-full"
                        style={{ backgroundColor: ACTIVITY_COLORS[a.type] ?? '#64748b' }}
                      />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-medium">{a.title}</p>
                        <p className="text-xs text-slate-400">
                          {a.type} · {a.activity_date}
                        </p>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div className="card p-5">
              <h2 className="flex items-center gap-2 font-bold">
                <Bot size={17} className="text-emerald-600" />
                AI Recommendations
              </h2>
              <div className="mt-3 space-y-3">
                {recommendations.map((r) => (
                  <button
                    key={r.title}
                    onClick={() => onNavigate(r.page)}
                    className="flex w-full items-start gap-3 rounded-xl border border-slate-200 p-3.5 text-left transition hover:border-emerald-300 hover:bg-emerald-50/50 dark:border-slate-700 dark:hover:border-emerald-500/40 dark:hover:bg-emerald-500/5"
                  >
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-100 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-400">
                      <r.icon size={17} />
                    </div>
                    <div>
                      <p className="text-sm font-semibold">{r.title}</p>
                      <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">{r.body}</p>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </div>

          <Notice kind="info">
            Dashboard weather and soil figures shown above are illustrative samples for orientation.
            Open <strong>Weather Advisory</strong> for live conditions, and <strong>Soil Health</strong> to
            analyze your actual soil test values.
          </Notice>
        </>
      )}
    </div>
  );
}

function LayoutDashboardOrTractor(props: { size?: number }) {
  return <Tractor {...props} />;
}

function StatCard({
  label,
  value,
  icon: Icon,
  tone,
}: {
  label: string;
  value: string;
  icon: typeof Tractor;
  tone: string;
}) {
  return (
    <div className="card p-5">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm font-medium text-slate-500 dark:text-slate-400">{label}</p>
          <p className="mt-2 text-2xl font-bold tracking-tight">{value}</p>
        </div>
        <div className={`rounded-xl p-2.5 ${tone}`}>
          <Icon size={20} />
        </div>
      </div>
    </div>
  );
}

// referenced by CROPS import to keep tree-shaking simple
void CROPS;
void weatherCode;
