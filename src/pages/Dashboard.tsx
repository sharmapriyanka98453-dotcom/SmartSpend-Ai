import { useMemo } from 'react';
import {
  TrendingUp,
  TrendingDown,
  Wallet,
  PiggyBank,
  Plus,
  ArrowUpRight,
  ArrowDownRight,
} from 'lucide-react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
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
  currentMonthKey,
  formatCurrency,
  formatDate,
  monthlySeries,
  sumBy,
  transactionsForMonth,
} from '../lib/finance';

interface Props {
  transactions: Transaction[];
  onAddExpense: () => void;
  onAddIncome: () => void;
  loading: boolean;
}

function StatCard({
  label,
  value,
  icon: Icon,
  tone,
  sub,
}: {
  label: string;
  value: string;
  icon: typeof Wallet;
  tone: string;
  sub?: string;
}) {
  return (
    <div className="card p-5">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm font-medium text-slate-500 dark:text-slate-400">
            {label}
          </p>
          <p className="mt-2 text-2xl font-bold tracking-tight">{value}</p>
          {sub && <p className="mt-1 text-xs text-slate-400">{sub}</p>}
        </div>
        <div className={`rounded-xl p-2.5 ${tone}`}>
          <Icon size={20} />
        </div>
      </div>
    </div>
  );
}

const tooltipStyle = {
  backgroundColor: 'rgba(15,23,42,0.92)',
  border: 'none',
  borderRadius: '0.75rem',
  color: '#f8fafc',
  fontSize: '0.8rem',
  padding: '0.5rem 0.75rem',
};

export default function Dashboard({
  transactions,
  onAddExpense,
  onAddIncome,
  loading,
}: Props) {
  const stats = useMemo(() => {
    const monthRows = transactionsForMonth(transactions, currentMonthKey());
    const income = sumBy(transactions, 'income');
    const expense = sumBy(transactions, 'expense');
    const mIncome = sumBy(monthRows, 'income');
    const mExpense = sumBy(monthRows, 'expense');
    return {
      income,
      expense,
      balance: income - expense,
      savings: mIncome - mExpense,
      monthRows,
      mIncome,
      mExpense,
    };
  }, [transactions]);

  const series = useMemo(() => monthlySeries(transactions, 6), [transactions]);

  const pieData = useMemo(() => {
    const map = new Map<string, number>();
    for (const t of transactions) {
      if (t.type !== 'expense') continue;
      map.set(t.category, (map.get(t.category) ?? 0) + t.amount);
    }
    return [...map.entries()]
      .map(([category, value]) => ({ name: category, value }))
      .sort((a, b) => b.value - a.value);
  }, [transactions]);

  const recent = transactions.slice(0, 6);

  if (loading) {
    return (
      <div className="grid h-64 place-items-center text-slate-400">
        Loading your finances…
      </div>
    );
  }

  const empty = transactions.length === 0;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Dashboard</h1>
          <p className="mt-0.5 text-sm text-slate-500 dark:text-slate-400">
            Your financial overview at a glance
          </p>
        </div>
        <div className="flex gap-3">
          <button className="btn-secondary" onClick={onAddIncome}>
            <Plus size={16} /> Income
          </button>
          <button className="btn-primary" onClick={onAddExpense}>
            <Plus size={16} /> Expense
          </button>
        </div>
      </div>

      {empty && (
        <div className="card border-emerald-200 bg-emerald-50 p-5 text-sm text-emerald-800 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-300">
          No transactions yet. Use the buttons above to add your first entry, or
          load demo data from the Data menu in the top bar.
        </div>
      )}

      {/* Stat cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Total Income"
          value={formatCurrency(stats.income)}
          icon={TrendingUp}
          tone="bg-emerald-100 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-400"
        />
        <StatCard
          label="Total Expenses"
          value={formatCurrency(stats.expense)}
          icon={TrendingDown}
          tone="bg-rose-100 text-rose-600 dark:bg-rose-500/15 dark:text-rose-400"
        />
        <StatCard
          label="Current Balance"
          value={formatCurrency(stats.balance)}
          icon={Wallet}
          tone="bg-sky-100 text-sky-600 dark:bg-sky-500/15 dark:text-sky-400"
        />
        <StatCard
          label="Monthly Savings"
          value={formatCurrency(stats.savings)}
          icon={PiggyBank}
          tone="bg-amber-100 text-amber-600 dark:bg-amber-500/15 dark:text-amber-400"
          sub="Income minus expenses this month"
        />
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
        <div className="card p-5 xl:col-span-2">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="font-bold">Monthly Overview</h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Income vs expenses, last 6 months
              </p>
            </div>
          </div>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={series} barGap={6}>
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
                <Bar
                  dataKey="income"
                  name="Income"
                  fill="#10b981"
                  radius={[6, 6, 0, 0]}
                  maxBarSize={28}
                />
                <Bar
                  dataKey="expense"
                  name="Expense"
                  fill="#f43f5e"
                  radius={[6, 6, 0, 0]}
                  maxBarSize={28}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card p-5">
          <h2 className="font-bold">Expenses by Category</h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            All time
          </p>
          {pieData.length === 0 ? (
            <div className="grid h-72 place-items-center text-sm text-slate-400">
              No expenses yet
            </div>
          ) : (
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={pieData}
                    dataKey="value"
                    nameKey="name"
                    innerRadius="55%"
                    outerRadius="85%"
                    paddingAngle={3}
                    strokeWidth={0}
                  >
                    {pieData.map((d) => (
                      <Cell key={d.name} fill={categoryColor(d.name)} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={tooltipStyle}
                    formatter={(v: number | string) => formatCurrency(Number(v))}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
          )}
          <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1.5">
            {pieData.slice(0, 5).map((d) => (
              <span
                key={d.name}
                className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400"
              >
                <span
                  className="h-2 w-2 rounded-full"
                  style={{ backgroundColor: categoryColor(d.name) }}
                />
                {d.name}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Savings trend + recent transactions */}
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
        <div className="card p-5">
          <h2 className="font-bold">Net Savings Trend</h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Income minus expenses per month
          </p>
          <div className="mt-3 h-48">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart
                data={series.map((m) => ({
                  label: m.label,
                  net: Math.round((m.income - m.expense) * 100) / 100,
                }))}
              >
                <defs>
                  <linearGradient id="netGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#0ea5e9" stopOpacity={0.4} />
                    <stop offset="100%" stopColor="#0ea5e9" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="currentColor"
                  opacity={0.12}
                  vertical={false}
                />
                <XAxis dataKey="label" tickLine={false} axisLine={false} />
                <YAxis tickLine={false} axisLine={false} width={48} />
                <Tooltip
                  contentStyle={tooltipStyle}
                  formatter={(v: number | string) => formatCurrency(Number(v))}
                />
                <Area
                  type="monotone"
                  dataKey="net"
                  name="Net savings"
                  stroke="#0ea5e9"
                  strokeWidth={2}
                  fill="url(#netGrad)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card p-5 xl:col-span-2">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="font-bold">Recent Transactions</h2>
          </div>
          {recent.length === 0 ? (
            <p className="py-8 text-center text-sm text-slate-400">
              Nothing here yet — add a transaction to get started.
            </p>
          ) : (
            <ul className="divide-y divide-slate-100 dark:divide-slate-800">
              {recent.map((t) => (
                <li key={t.id} className="flex items-center gap-3 py-2.5">
                  <div
                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full ${
                      t.type === 'income'
                        ? 'bg-emerald-100 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-400'
                        : 'bg-rose-100 text-rose-600 dark:bg-rose-500/15 dark:text-rose-400'
                    }`}
                  >
                    {t.type === 'income' ? (
                      <ArrowUpRight size={16} />
                    ) : (
                      <ArrowDownRight size={16} />
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium">
                      {t.description || t.category}
                    </p>
                    <p className="text-xs text-slate-400">
                      {t.category} · {formatDate(t.date)}
                    </p>
                  </div>
                  <span
                    className={`text-sm font-semibold tabular-nums ${
                      t.type === 'income'
                        ? 'text-emerald-600 dark:text-emerald-400'
                        : 'text-rose-600 dark:text-rose-400'
                    }`}
                  >
                    {t.type === 'income' ? '+' : '-'}
                    {formatCurrency(t.amount)}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
