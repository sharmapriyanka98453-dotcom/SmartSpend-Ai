import { useMemo, useState } from 'react';
import { Target, Pencil, Trash2, Plus } from 'lucide-react';
import type { Budget, Transaction } from '../lib/types';
import { EXPENSE_CATEGORIES, categoryColor } from '../lib/types';
import {
  currentMonthKey,
  formatCurrency,
  monthLabel,
  transactionsForMonth,
} from '../lib/finance';
import Modal from '../components/Modal';

interface Props {
  transactions: Transaction[];
  budgets: Budget[];
  loading: boolean;
  onSetBudget: (category: string, limit: number) => Promise<string | null>;
  onDeleteBudget: (category: string) => Promise<string | null>;
}

function statusFor(spent: number, limit: number) {
  const pct = limit > 0 ? (spent / limit) * 100 : 0;
  if (pct >= 100)
    return {
      label: 'Over budget',
      bar: 'bg-rose-500',
      text: 'text-rose-600 dark:text-rose-400',
      ring: 'border-rose-200 dark:border-rose-500/30',
    };
  if (pct >= 80)
    return {
      label: 'Almost there',
      bar: 'bg-amber-500',
      text: 'text-amber-600 dark:text-amber-400',
      ring: 'border-amber-200 dark:border-amber-500/30',
    };
  return {
    label: 'On track',
    bar: 'bg-emerald-500',
    text: 'text-emerald-600 dark:text-emerald-400',
    ring: 'border-emerald-200 dark:border-emerald-500/30',
  };
}

export default function Budgets({
  transactions,
  budgets,
  loading,
  onSetBudget,
  onDeleteBudget,
}: Props) {
  const [modalOpen, setModalOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<string | null>(null);
  const [category, setCategory] = useState<string>('Food');
  const [limit, setLimit] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = useState<Budget | null>(null);

  const monthRows = useMemo(
    () => transactionsForMonth(transactions, currentMonthKey()),
    [transactions],
  );

  const spentByCategory = useMemo(() => {
    const map = new Map<string, number>();
    for (const t of monthRows) {
      if (t.type !== 'expense') continue;
      map.set(t.category, (map.get(t.category) ?? 0) + t.amount);
    }
    return map;
  }, [monthRows]);

  const totalBudget = budgets.reduce((s, b) => s + b.monthly_limit, 0);
  const totalSpent = budgets.reduce(
    (s, b) => s + (spentByCategory.get(b.category) ?? 0),
    0,
  );

  const openSet = (b?: Budget) => {
    if (b) {
      setEditingCategory(b.category);
      setCategory(b.category);
      setLimit(String(b.monthly_limit));
    } else {
      setEditingCategory(null);
      const nextFree =
        EXPENSE_CATEGORIES.find((c) => !budgets.some((b2) => b2.category === c)) ??
        'Food';
      setCategory(nextFree);
      setLimit('');
    }
    setError(null);
    setModalOpen(true);
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const amt = parseFloat(limit);
    if (!Number.isFinite(amt) || amt <= 0) {
      setError('Please enter a valid positive limit.');
      return;
    }
    const err = await onSetBudget(category, Math.round(amt * 100) / 100);
    if (err) {
      setError(err);
      return;
    }
    setModalOpen(false);
  };

  const availableCategories = editingCategory
    ? [editingCategory, ...EXPENSE_CATEGORIES.filter((c) => c !== editingCategory)]
    : EXPENSE_CATEGORIES;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Budgets</h1>
          <p className="mt-0.5 text-sm text-slate-500 dark:text-slate-400">
            Monthly spending limits per category · {monthLabel(currentMonthKey())}
          </p>
        </div>
        <button className="btn-primary" onClick={() => openSet()}>
          <Plus size={16} /> Set budget
        </button>
      </div>

      {/* Summary */}
      {budgets.length > 0 && (
        <div className="card p-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-slate-500 dark:text-slate-400">
                Total budget usage this month
              </p>
              <p className="mt-1 text-xl font-bold">
                {formatCurrency(totalSpent)}{' '}
                <span className="text-sm font-normal text-slate-400">
                  of {formatCurrency(totalBudget)}
                </span>
              </p>
            </div>
            <div
              className={`rounded-xl px-3 py-1.5 text-sm font-semibold ${
                totalSpent > totalBudget
                  ? 'bg-rose-100 text-rose-600 dark:bg-rose-500/15 dark:text-rose-400'
                  : totalSpent > totalBudget * 0.8
                    ? 'bg-amber-100 text-amber-600 dark:bg-amber-500/15 dark:text-amber-400'
                    : 'bg-emerald-100 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-400'
              }`}
            >
              {totalBudget > 0
                ? Math.round((totalSpent / totalBudget) * 100)
                : 0}
              % used
            </div>
          </div>
          <div className="mt-3 h-2.5 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
            <div
              className={`h-full rounded-full transition-all duration-500 ${
                totalSpent > totalBudget
                  ? 'bg-rose-500'
                  : totalSpent > totalBudget * 0.8
                    ? 'bg-amber-500'
                    : 'bg-emerald-500'
              }`}
              style={{
                width: `${Math.min(100, totalBudget > 0 ? (totalSpent / totalBudget) * 100 : 0)}%`,
              }}
            />
          </div>
        </div>
      )}

      {loading ? (
        <div className="grid h-48 place-items-center text-slate-400">Loading…</div>
      ) : budgets.length === 0 ? (
        <div className="card grid h-56 place-items-center">
          <div className="text-center">
            <Target size={36} className="mx-auto text-slate-300 dark:text-slate-600" />
            <p className="mt-3 text-sm text-slate-400">
              No budgets set yet. Create one to track category spending.
            </p>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {budgets.map((b) => {
            const spent = spentByCategory.get(b.category) ?? 0;
            const st = statusFor(spent, b.monthly_limit);
            const pct = Math.min(
              100,
              b.monthly_limit > 0 ? (spent / b.monthly_limit) * 100 : 0,
            );
            const over = spent > b.monthly_limit;
            return (
              <div key={b.id} className={`card p-5 ${st.ring}`}>
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-2.5">
                    <span
                      className="flex h-9 w-9 items-center justify-center rounded-xl text-sm font-bold"
                      style={{
                        backgroundColor: `${categoryColor(b.category)}1f`,
                        color: categoryColor(b.category),
                      }}
                    >
                      {b.category.charAt(0)}
                    </span>
                    <div>
                      <p className="font-semibold">{b.category}</p>
                      <p className={`text-xs font-medium ${st.text}`}>
                        {st.label}
                      </p>
                    </div>
                  </div>
                  <div className="flex gap-1">
                    <button
                      onClick={() => openSet(b)}
                      className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-slate-700 dark:hover:text-slate-200"
                      aria-label={`Edit ${b.category} budget`}
                    >
                      <Pencil size={14} />
                    </button>
                    <button
                      onClick={() => setConfirmDelete(b)}
                      className="rounded-lg p-2 text-slate-400 transition hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-500/10 dark:hover:text-rose-400"
                      aria-label={`Remove ${b.category} budget`}
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>

                <div className="mt-4">
                  <div className="flex items-baseline justify-between text-sm">
                    <span className="font-semibold tabular-nums">
                      {formatCurrency(spent)}
                    </span>
                    <span className="text-slate-400">
                      of {formatCurrency(b.monthly_limit)}
                    </span>
                  </div>
                  <div className="mt-2 h-2.5 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${st.bar}`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                  <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
                    {over
                      ? `Over by ${formatCurrency(spent - b.monthly_limit)}`
                      : `${formatCurrency(b.monthly_limit - spent)} remaining`}
                    {' · '}
                    {b.monthly_limit > 0
                      ? Math.round((spent / b.monthly_limit) * 100)
                      : 0}
                    % used
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Set budget modal */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingCategory ? `Edit ${editingCategory} budget` : 'Set monthly budget'}
      >
        <form onSubmit={submit} className="space-y-4">
          {!editingCategory && (
            <div>
              <label className="mb-1.5 block text-sm font-medium">Category</label>
              <select
                className="input"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
              >
                {availableCategories.map((c) => (
                  <option key={c} value={c}>
                    {c}
                    {budgets.some((b) => b.category === c) && c !== editingCategory
                      ? ' (updates existing)'
                      : ''}
                  </option>
                ))}
              </select>
            </div>
          )}
          <div>
            <label className="mb-1.5 block text-sm font-medium">
              Monthly limit
            </label>
            <div className="relative">
              <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-sm text-slate-400">
                $
              </span>
              <input
                className="input pl-7"
                type="number"
                step="0.01"
                min="0.01"
                placeholder="e.g. 300"
                value={limit}
                onChange={(e) => setLimit(e.target.value)}
                required
                autoFocus
              />
            </div>
          </div>

          {error && (
            <p className="rounded-xl bg-rose-50 px-3.5 py-2.5 text-sm text-rose-600 dark:bg-rose-500/10 dark:text-rose-400">
              {error}
            </p>
          )}

          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              className="btn-secondary"
              onClick={() => setModalOpen(false)}
            >
              Cancel
            </button>
            <button type="submit" className="btn-primary">
              Save budget
            </button>
          </div>
        </form>
      </Modal>

      {/* Delete confirm */}
      <Modal
        open={confirmDelete !== null}
        onClose={() => setConfirmDelete(null)}
        title="Remove budget?"
      >
        <p className="text-sm text-slate-500 dark:text-slate-400">
          The {confirmDelete?.category} budget will be removed. Your
          transactions are not affected.
        </p>
        <div className="mt-5 flex justify-end gap-3">
          <button className="btn-secondary" onClick={() => setConfirmDelete(null)}>
            Cancel
          </button>
          <button
            className="btn-danger"
            onClick={() => {
              if (confirmDelete) void onDeleteBudget(confirmDelete.category);
              setConfirmDelete(null);
            }}
          >
            Remove
          </button>
        </div>
      </Modal>
    </div>
  );
}
