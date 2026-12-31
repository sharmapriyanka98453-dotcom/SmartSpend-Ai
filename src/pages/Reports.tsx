import { useMemo, useState } from 'react';
import { Download } from 'lucide-react';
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
import type { Transaction } from '../lib/types';
import { categoryColor } from '../lib/types';
import {
  downloadCSV,
  formatCurrency,
  monthLabel,
  monthKey,
  sumBy,
  todayISO,
  transactionsToCSV,
} from '../lib/finance';

interface Props {
  transactions: Transaction[];
  loading: boolean;
}

const tooltipStyle = {
  backgroundColor: 'rgba(15,23,42,0.92)',
  border: 'none',
  borderRadius: '0.75rem',
  color: '#f8fafc',
  fontSize: '0.8rem',
  padding: '0.5rem 0.75rem',
};

export default function Reports({ transactions, loading }: Props) {
  const [mode, setMode] = useState<'month' | 'year'>('month');
  const [month, setMonth] = useState(todayISO().slice(0, 7));
  const [year, setYear] = useState(String(new Date().getFullYear()));

  const years = useMemo(() => {
    const set = new Set<string>(
      transactions.map((t) => t.date.slice(0, 4)),
    );
    set.add(String(new Date().getFullYear()));
    return [...set].sort().reverse();
  }, [transactions]);

  const months = useMemo(() => {
    const set = new Set<string>(transactions.map((t) => t.date.slice(0, 7)));
    set.add(todayISO().slice(0, 7));
    return [...set].sort().reverse();
  }, [transactions]);

  const rows = useMemo(() => {
    return transactions.filter((t) =>
      mode === 'month' ? monthKey(t.date) === month : t.date.startsWith(year),
    );
  }, [transactions, mode, month, year]);

  const income = sumBy(rows, 'income');
  const expense = sumBy(rows, 'expense');

  const categoryData = useMemo(() => {
    const map = new Map<string, number>();
    for (const t of rows) {
      if (t.type !== 'expense') continue;
      map.set(t.category, (map.get(t.category) ?? 0) + t.amount);
    }
    return [...map.entries()]
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value);
  }, [rows]);

  // Bar chart: income vs expense over the months of the selected period
  const barData = useMemo(() => {
    if (mode === 'month') {
      const buckets = new Map<number, { income: number; expense: number }>();
      for (const t of rows) {
        const day = Number(t.date.slice(8, 10));
        const weekBucket = Math.ceil(day / 7);
        if (!buckets.has(weekBucket))
          buckets.set(weekBucket, { income: 0, expense: 0 });
        const b = buckets.get(weekBucket)!;
        if (t.type === 'income') b.income += t.amount;
        else b.expense += t.amount;
      }
      return [...buckets.entries()]
        .sort((a, b) => a[0] - b[0])
        .map(([w, v]) => ({
          label: `Week ${w}`,
          income: Math.round(v.income * 100) / 100,
          expense: Math.round(v.expense * 100) / 100,
        }));
    }
    const map = new Map<string, { income: number; expense: number }>();
    for (const t of rows) {
      const k = t.date.slice(0, 7);
      if (!map.has(k)) map.set(k, { income: 0, expense: 0 });
      const b = map.get(k)!;
      if (t.type === 'income') b.income += t.amount;
      else b.expense += t.amount;
    }
    return [...map.entries()]
      .sort((a, b) => a[0].localeCompare(b[0]))
      .map(([k, v]) => ({
        label: monthLabel(k),
        income: Math.round(v.income * 100) / 100,
        expense: Math.round(v.expense * 100) / 100,
      }));
  }, [rows, mode]);

  const exportCSV = () => {
    const scope = mode === 'month' ? `month-${month}` : `year-${year}`;
    downloadCSV(`smartspend-report-${scope}.csv`, transactionsToCSV(rows));
  };

  if (loading) {
    return (
      <div className="grid h-64 place-items-center text-slate-400">
        Preparing reports…
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Reports</h1>
          <p className="mt-0.5 text-sm text-slate-500 dark:text-slate-400">
            Interactive charts and downloadable summaries
          </p>
        </div>
        <div className="flex gap-3">
          <div className="flex rounded-xl bg-slate-200/70 p-1 dark:bg-slate-800">
            {(['month', 'year'] as const).map((m) => (
              <button
                key={m}
                onClick={() => setMode(m)}
                className={`rounded-lg px-4 py-1.5 text-sm font-semibold capitalize transition ${
                  mode === m
                    ? 'bg-white text-slate-900 shadow dark:bg-slate-700 dark:text-white'
                    : 'text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200'
                }`}
              >
                {m === 'month' ? 'Monthly' : 'Yearly'}
              </button>
            ))}
          </div>
          {mode === 'month' ? (
            <select
              className="input md:w-40"
              value={month}
              onChange={(e) => setMonth(e.target.value)}
            >
              {months.map((m) => (
                <option key={m} value={m}>
                  {monthLabel(m)}
                </option>
              ))}
            </select>
          ) : (
            <select
              className="input md:w-32"
              value={year}
              onChange={(e) => setYear(e.target.value)}
            >
              {years.map((y) => (
                <option key={y} value={y}>
                  {y}
                </option>
              ))}
            </select>
          )}
          <button
            className="btn-secondary !px-3"
            onClick={exportCSV}
            title="Download this report as CSV"
            disabled={rows.length === 0}
          >
            <Download size={16} />
          </button>
        </div>
      </div>

      {/* Summary strip */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="card p-5">
          <p className="text-sm text-slate-500 dark:text-slate-400">Income</p>
          <p className="mt-1 text-xl font-bold text-emerald-600 dark:text-emerald-400">
            {formatCurrency(income)}
          </p>
        </div>
        <div className="card p-5">
          <p className="text-sm text-slate-500 dark:text-slate-400">Expenses</p>
          <p className="mt-1 text-xl font-bold text-rose-600 dark:text-rose-400">
            {formatCurrency(expense)}
          </p>
        </div>
        <div className="card p-5">
          <p className="text-sm text-slate-500 dark:text-slate-400">Net</p>
          <p
            className={`mt-1 text-xl font-bold ${
              income - expense >= 0
                ? 'text-emerald-600 dark:text-emerald-400'
                : 'text-rose-600 dark:text-rose-400'
            }`}
          >
            {formatCurrency(income - expense)}
          </p>
        </div>
      </div>

      {rows.length === 0 ? (
        <div className="card grid h-56 place-items-center text-sm text-slate-400">
          No transactions for this period.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
          <div className="card p-5 xl:col-span-2">
            <h2 className="font-bold">
              {mode === 'month' ? 'Weekly Breakdown' : 'Monthly Breakdown'}
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Income vs expenses
            </p>
            <div className="mt-3 h-72">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={barData} barGap={6}>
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
                    cursor={{ fill: 'currentColor', opacity: 0.06 }}
                  />
                  <Legend />
                  <Bar
                    dataKey="income"
                    name="Income"
                    fill="#10b981"
                    radius={[6, 6, 0, 0]}
                    maxBarSize={32}
                  />
                  <Bar
                    dataKey="expense"
                    name="Expense"
                    fill="#f43f5e"
                    radius={[6, 6, 0, 0]}
                    maxBarSize={32}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="card p-5">
            <h2 className="font-bold">Expense Share by Category</h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {mode === 'month' ? monthLabel(month) : year}
            </p>
            {categoryData.length === 0 ? (
              <div className="grid h-72 place-items-center text-sm text-slate-400">
                No expenses in this period
              </div>
            ) : (
              <>
                <div className="h-60">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={categoryData}
                        dataKey="value"
                        nameKey="name"
                        innerRadius="52%"
                        outerRadius="88%"
                        paddingAngle={3}
                        strokeWidth={0}
                      >
                        {categoryData.map((d) => (
                          <Cell key={d.name} fill={categoryColor(d.name)} />
                        ))}
                      </Pie>
                      <Tooltip
                        contentStyle={tooltipStyle}
                        formatter={(v: number | string) =>
                          formatCurrency(Number(v))
                        }
                      />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                <ul className="mt-2 space-y-1.5">
                  {categoryData.map((d) => (
                    <li
                      key={d.name}
                      className="flex items-center justify-between text-sm"
                    >
                      <span className="flex items-center gap-2 text-slate-500 dark:text-slate-400">
                        <span
                          className="h-2.5 w-2.5 rounded-full"
                          style={{ backgroundColor: categoryColor(d.name) }}
                        />
                        {d.name}
                      </span>
                      <span className="font-medium tabular-nums">
                        {formatCurrency(d.value)}
                      </span>
                    </li>
                  ))}
                </ul>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
