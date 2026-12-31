import { useMemo, useState } from 'react';
import { BarChart3, Download } from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { PageHeader, Notice, Spinner, EmptyState } from '../components/ui';
import { useApp } from '../lib/context';
import { categoryColorFrom } from '../lib/colors';
import { downloadCSV, rowsToCSV } from '../lib/csv';
import { monthKey, monthLabel } from '../lib/dates';

const tooltipStyle = {
  backgroundColor: 'rgba(15,23,42,0.92)',
  border: 'none',
  borderRadius: '0.75rem',
  color: '#f8fafc',
  fontSize: '0.8rem',
  padding: '0.5rem 0.75rem',
};

export default function Analytics() {
  const { farms, crops, activities, loading } = useApp();
  const [farmFilter, setFarmFilter] = useState('all');

  const filteredActs = useMemo(
    () => activities.filter((a) => farmFilter === 'all' || a.farm_id === farmFilter),
    [activities, farmFilter],
  );
  const filteredCrops = useMemo(
    () => crops.filter((c) => farmFilter === 'all' || c.farm_id === farmFilter),
    [crops, farmFilter],
  );

  const monthlyActivity = useMemo(() => {
    const map = new Map<string, number>();
    for (const a of filteredActs) {
      const k = monthKey(a.activity_date);
      map.set(k, (map.get(k) ?? 0) + 1);
    }
    return [...map.entries()]
      .sort((a, b) => a[0].localeCompare(b[0]))
      .slice(-6)
      .map(([k, count]) => ({ month: monthLabel(k), activities: count }));
  }, [filteredActs]);

  const cropDistribution = useMemo(() => {
    const map = new Map<string, number>();
    for (const c of filteredCrops) map.set(c.name, (map.get(c.name) ?? 0) + Number(c.area_acres));
    return [...map.entries()].map(([name, value]) => ({ name, value })).sort((a, b) => b.value - a.value);
  }, [filteredCrops]);

  const irrigationHistory = useMemo(() => {
    const map = new Map<string, number>();
    for (const a of filteredActs) {
      if (a.type !== 'Irrigation') continue;
      const k = monthKey(a.activity_date);
      map.set(k, (map.get(k) ?? 0) + 1);
    }
    return [...map.entries()]
      .sort((a, b) => a[0].localeCompare(b[0]))
      .slice(-6)
      .map(([k, count]) => ({ month: monthLabel(k), irrigations: count }));
  }, [filteredActs]);

  const yieldCompare = useMemo(
    () =>
      filteredCrops
        .filter((c) => c.status === 'Harvested')
        .map((c) => ({
          name: c.name,
          harvested: c.area_acres,
        })),
    [filteredCrops],
  );

  const exportActivities = () => {
    const csv = rowsToCSV(
      ['Date', 'Farm', 'Type', 'Title', 'Notes'],
      filteredActs.map((a) => [
        a.activity_date,
        farms.find((f) => f.id === a.farm_id)?.name ?? 'General',
        a.type,
        a.title,
        a.notes ?? '',
      ]),
    );
    downloadCSV('agrismart-activities.csv', csv);
  };

  const exportCrops = () => {
    const csv = rowsToCSV(
      ['Crop', 'Variety', 'Farm', 'Area (acres)', 'Sowing date', 'Expected harvest', 'Status'],
      filteredCrops.map((c) => [
        c.name,
        c.variety ?? '',
        farms.find((f) => f.id === c.farm_id)?.name ?? '',
        c.area_acres,
        c.sowing_date ?? '',
        c.expected_harvest_date ?? '',
        c.status,
      ]),
    );
    downloadCSV('agrismart-crops.csv', csv);
  };

  if (loading) return <Spinner label="Preparing analytics…" />;

  if (activities.length === 0 && crops.length === 0) {
    return (
      <div className="space-y-6">
        <PageHeader title="Farm Analytics & Reports" subtitle="Charts and CSV downloads from your farm records" icon={BarChart3} />
        <EmptyState
          icon={BarChart3}
          title="Nothing to analyze yet"
          body="Register farms, add crops and log activities — analytics and reports build themselves from your records."
        />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Farm Analytics & Reports"
        subtitle="Charts and CSV downloads from your farm records"
        icon={BarChart3}
        actions={
          <>
            <button className="btn-secondary" onClick={exportCrops}>
              <Download size={16} /> Crops CSV
            </button>
            <button className="btn-secondary" onClick={exportActivities}>
              <Download size={16} /> Activities CSV
            </button>
          </>
        }
      />

      <div className="card flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex gap-2 overflow-x-auto">
          <button
            onClick={() => setFarmFilter('all')}
            className={`shrink-0 rounded-full px-4 py-1.5 text-sm font-medium transition ${
              farmFilter === 'all'
                ? 'bg-emerald-600 text-white'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300'
            }`}
          >
            All farms
          </button>
          {farms.map((f) => (
            <button
              key={f.id}
              onClick={() => setFarmFilter(f.id)}
              className={`shrink-0 rounded-full px-4 py-1.5 text-sm font-medium transition ${
                farmFilter === f.id
                  ? 'bg-emerald-600 text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300'
              }`}
            >
              {f.name}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
        <div className="card p-5">
          <h2 className="font-bold">Monthly Farm Activity</h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">Activities logged per month (last 6)</p>
          <div className="mt-3 h-64">
            {monthlyActivity.length === 0 ? (
              <p className="grid h-full place-items-center text-sm text-slate-400">No activities yet</p>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={monthlyActivity}>
                  <CartesianGrid strokeDasharray="3 3" stroke="currentColor" opacity={0.12} vertical={false} />
                  <XAxis dataKey="month" tickLine={false} axisLine={false} />
                  <YAxis tickLine={false} axisLine={false} allowDecimals={false} width={36} />
                  <Tooltip contentStyle={tooltipStyle} cursor={{ fill: 'currentColor', opacity: 0.06 }} />
                  <Bar dataKey="activities" name="Activities" fill="#10b981" radius={[6, 6, 0, 0]} maxBarSize={36} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        <div className="card p-5">
          <h2 className="font-bold">Crop Distribution</h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">Area (acres) by crop</p>
          {cropDistribution.length === 0 ? (
            <p className="grid h-64 place-items-center text-sm text-slate-400">No crops yet</p>
          ) : (
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={cropDistribution} dataKey="value" nameKey="name" innerRadius="50%" outerRadius="85%" paddingAngle={3} strokeWidth={0}>
                    {cropDistribution.map((d, i) => (
                      <Cell key={d.name} fill={categoryColorFrom(d.name, i)} />
                    ))}
                  </Pie>
                  <Tooltip contentStyle={tooltipStyle} formatter={(v: number | string) => `${v} acres`} />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        <div className="card p-5">
          <h2 className="font-bold">Irrigation History</h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">Irrigation events per month</p>
          <div className="mt-3 h-64">
            {irrigationHistory.length === 0 ? (
              <p className="grid h-full place-items-center text-sm text-slate-400">No irrigation logged yet</p>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={irrigationHistory}>
                  <CartesianGrid strokeDasharray="3 3" stroke="currentColor" opacity={0.12} vertical={false} />
                  <XAxis dataKey="month" tickLine={false} axisLine={false} />
                  <YAxis tickLine={false} axisLine={false} allowDecimals={false} width={36} />
                  <Tooltip contentStyle={tooltipStyle} />
                  <Line type="monotone" dataKey="irrigations" name="Irrigations" stroke="#0ea5e9" strokeWidth={2.5} dot={{ r: 4 }} />
                </LineChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        <div className="card p-5">
          <h2 className="font-bold">Harvested Area by Crop</h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">Acres harvested — your recorded history</p>
          {yieldCompare.length === 0 ? (
            <p className="grid h-64 place-items-center text-sm text-slate-400">
              Mark crops as "Harvested" in Farm Management to build this chart.
            </p>
          ) : (
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={yieldCompare}>
                  <CartesianGrid strokeDasharray="3 3" stroke="currentColor" opacity={0.12} vertical={false} />
                  <XAxis dataKey="name" tickLine={false} axisLine={false} />
                  <YAxis tickLine={false} axisLine={false} width={36} />
                  <Tooltip contentStyle={tooltipStyle} cursor={{ fill: 'currentColor', opacity: 0.06 }} />
                  <Bar dataKey="harvested" name="Acres" fill="#d97706" radius={[6, 6, 0, 0]} maxBarSize={40} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
      </div>

      <Notice kind="info">
        Charts and CSV reports are generated from the records you enter in Farm Management.
        Yield figures shown here are recorded areas, not predictions — use the
        Yield Prediction tool for estimates.
      </Notice>
    </div>
  );
}
