import { useMemo } from 'react';
import {
  Sparkles,
  Info,
  CheckCircle2,
  AlertTriangle,
  OctagonAlert,
  TrendingUp,
} from 'lucide-react';
import {
  CartesianGrid,
  ComposedChart,
  Line,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import type { Budget, Transaction } from '../lib/types';
import { formatCurrency } from '../lib/finance';
import { forecastNextMonths, generateInsights, type Insight } from '../lib/insights';

interface Props {
  transactions: Transaction[];
  budgets: Budget[];
  loading: boolean;
}

const TONE_STYLES: Record<Insight['kind'], string> = {
  info: 'border-sky-200 bg-sky-50 text-sky-900 dark:border-sky-500/30 dark:bg-sky-500/10 dark:text-sky-200',
  positive:
    'border-emerald-200 bg-emerald-50 text-emerald-900 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-200',
  warning:
    'border-amber-200 bg-amber-50 text-amber-900 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-200',
  danger:
    'border-rose-200 bg-rose-50 text-rose-900 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-200',
};

const TONE_ICONS: Record<Insight['kind'], typeof Info> = {
  info: Info,
  positive: CheckCircle2,
  warning: AlertTriangle,
  danger: OctagonAlert,
};

const tooltipStyle = {
  backgroundColor: 'rgba(15,23,42,0.92)',
  border: 'none',
  borderRadius: '0.75rem',
  color: '#f8fafc',
  fontSize: '0.8rem',
  padding: '0.5rem 0.75rem',
};

export default function Insights({ transactions, budgets, loading }: Props) {
  const insights = useMemo(
    () => generateInsights(transactions, budgets),
    [transactions, budgets],
  );

  const { series, nextMonthEstimate } = useMemo(
    () => forecastNextMonths(transactions),
    [transactions],
  );

  const chartData = series.map((p) => ({
    label: p.label,
    actual: p.actual,
    forecast: p.forecast ?? null,
  }));

  if (loading) {
    return (
      <div className="grid h-64 place-items-center text-slate-400">
        Analyzing your finances…
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="flex items-center gap-2 text-2xl font-bold tracking-tight">
          AI Insights
          <span className="rounded-full bg-gradient-to-r from-emerald-500 to-sky-500 px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider text-white">
            Smart
          </span>
        </h1>
        <p className="mt-0.5 text-sm text-slate-500 dark:text-slate-400">
          Personalized analysis of your spending patterns, generated on-device
        </p>
      </div>

      {/* Forecast chart */}
      <div className="card p-5">
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h2 className="flex items-center gap-2 font-bold">
              <TrendingUp size={18} className="text-emerald-500" />
              Spending Forecast
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Historical spending with a weighted-average projection for the
              next 3 months
            </p>
          </div>
          {nextMonthEstimate != null && (
            <div className="hidden text-right sm:block">
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Projected next month
              </p>
              <p className="text-lg font-bold text-emerald-600 dark:text-emerald-400">
                {formatCurrency(nextMonthEstimate)}
              </p>
            </div>
          )}
        </div>
        {series.every((p) => !p.actual && !p.forecast) ? (
          <div className="grid h-64 place-items-center text-sm text-slate-400">
            Add transactions across at least one month to see a forecast.
          </div>
        ) : (
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart data={chartData}>
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="currentColor"
                  opacity={0.12}
                  vertical={false}
                />
                <XAxis dataKey="label" tickLine={false} axisLine={false} />
                <YAxis tickLine={false} axisLine={false} width={56} />
                <Tooltip
                  contentStyle={tooltipStyle}
                  formatter={(v: number | string) => formatCurrency(Number(v))}
                />
                <Line
                  type="monotone"
                  dataKey="actual"
                  name="Actual spending"
                  stroke="#0ea5e9"
                  strokeWidth={2.5}
                  dot={{ r: 4 }}
                  connectNulls={false}
                />
                <Line
                  type="monotone"
                  dataKey="forecast"
                  name="Forecast"
                  stroke="#10b981"
                  strokeWidth={2.5}
                  strokeDasharray="6 4"
                  dot={{ r: 4 }}
                  connectNulls
                />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>

      {/* Insight cards */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {insights.map((ins, i) => {
          const Icon = TONE_ICONS[ins.kind];
          return (
            <div key={i} className={`rounded-2xl border p-5 ${TONE_STYLES[ins.kind]}`}>
              <div className="flex items-start gap-3">
                <Icon size={20} className="mt-0.5 shrink-0" />
                <div>
                  <h3 className="font-semibold">{ins.title}</h3>
                  <p className="mt-1 text-sm leading-relaxed opacity-90">
                    {ins.body}
                  </p>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <p className="flex items-center justify-center gap-1.5 text-center text-xs text-slate-400">
        <Sparkles size={13} />
        Insights are generated locally from your transaction data using rule-based
        analysis — no external AI service needed.
      </p>
    </div>
  );
}
