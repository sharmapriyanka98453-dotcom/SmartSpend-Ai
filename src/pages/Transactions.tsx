import { useMemo, useState } from 'react';
import {
  Plus,
  Search,
  Pencil,
  Trash2,
  ArrowUpRight,
  ArrowDownRight,
  Download,
} from 'lucide-react';
import type { Transaction, TransactionType } from '../lib/types';
import { EXPENSE_CATEGORIES, INCOME_CATEGORIES, categoryColor } from '../lib/types';
import { downloadCSV, formatCurrency, formatDate, transactionsToCSV } from '../lib/finance';
import TransactionFormModal from '../components/TransactionFormModal';
import Modal from '../components/Modal';

interface Props {
  transactions: Transaction[];
  loading: boolean;
  onAdd: (t: Omit<Transaction, 'id' | 'created_at'>) => Promise<string | null>;
  onUpdate: (id: string, t: Omit<Transaction, 'id' | 'created_at'>) => Promise<string | null>;
  onDelete: (id: string) => Promise<string | null>;
}

type TypeFilter = 'all' | 'income' | 'expense';

export default function Transactions({
  transactions,
  loading,
  onAdd,
  onUpdate,
  onDelete,
}: Props) {
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState<TypeFilter>('all');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Transaction | null>(null);
  const [defaultType, setDefaultType] = useState<TransactionType>('expense');
  const [confirmDelete, setConfirmDelete] = useState<Transaction | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return transactions.filter((t) => {
      if (typeFilter !== 'all' && t.type !== typeFilter) return false;
      if (categoryFilter !== 'all' && t.category !== categoryFilter)
        return false;
      if (
        q &&
        !(
          (t.description ?? '').toLowerCase().includes(q) ||
          t.category.toLowerCase().includes(q)
        )
      )
        return false;
      return true;
    });
  }, [transactions, search, typeFilter, categoryFilter]);

  const filteredTotal = filtered.reduce(
    (s, t) => s + (t.type === 'income' ? t.amount : -t.amount),
    0,
  );

  const openAdd = (type: TransactionType) => {
    setEditing(null);
    setDefaultType(type);
    setModalOpen(true);
  };

  const openEdit = (t: Transaction) => {
    setEditing(t);
    setModalOpen(true);
  };

  const handleSave = async (t: Omit<Transaction, 'id' | 'created_at'>) => {
    const err = editing
      ? await onUpdate(editing.id, t)
      : await onAdd(t);
    if (err) return err;
    return null;
  };

  const handleDelete = async () => {
    if (!confirmDelete) return;
    const err = await onDelete(confirmDelete.id);
    if (err) setActionError(err);
    setConfirmDelete(null);
  };

  const exportCSV = () => {
    downloadCSV(
      'smartspend-transactions.csv',
      transactionsToCSV(filtered),
    );
  };

  const allCategories = [...EXPENSE_CATEGORIES, ...INCOME_CATEGORIES];

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Transactions</h1>
          <p className="mt-0.5 text-sm text-slate-500 dark:text-slate-400">
            Manage all income and expenses
          </p>
        </div>
        <div className="flex gap-3">
          <button className="btn-secondary" onClick={() => openAdd('income')}>
            <Plus size={16} /> Income
          </button>
          <button className="btn-primary" onClick={() => openAdd('expense')}>
            <Plus size={16} /> Expense
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="card flex flex-col gap-3 p-4 md:flex-row md:items-center">
        <div className="relative flex-1">
          <Search
            size={16}
            className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
          />
          <input
            className="input pl-10"
            placeholder="Search description or category…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <div className="flex gap-3">
          <select
            className="input md:w-36"
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value as TypeFilter)}
          >
            <option value="all">All types</option>
            <option value="income">Income</option>
            <option value="expense">Expense</option>
          </select>
          <select
            className="input md:w-44"
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
          >
            <option value="all">All categories</option>
            {allCategories.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
          <button
            className="btn-secondary !px-3"
            onClick={exportCSV}
            title="Export filtered transactions as CSV"
          >
            <Download size={16} />
          </button>
        </div>
      </div>

      {actionError && (
        <p className="rounded-xl bg-rose-50 px-3.5 py-2.5 text-sm text-rose-600 dark:bg-rose-500/10 dark:text-rose-400">
          {actionError}
        </p>
      )}

      {/* List */}
      <div className="card overflow-hidden">
        {loading ? (
          <div className="grid h-48 place-items-center text-slate-400">
            Loading…
          </div>
        ) : filtered.length === 0 ? (
          <div className="grid h-48 place-items-center text-sm text-slate-400">
            {transactions.length === 0
              ? 'No transactions yet. Add one with the buttons above.'
              : 'No transactions match your filters.'}
          </div>
        ) : (
          <>
            <div className="flex items-center justify-between border-b border-slate-200 px-5 py-3 text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400">
              <span>
                {filtered.length} transaction{filtered.length !== 1 && 's'}
              </span>
              <span>
                Net:{' '}
                <strong
                  className={
                    filteredTotal >= 0
                      ? 'text-emerald-600 dark:text-emerald-400'
                      : 'text-rose-600 dark:text-rose-400'
                  }
                >
                  {formatCurrency(filteredTotal)}
                </strong>
              </span>
            </div>
            <ul className="divide-y divide-slate-100 dark:divide-slate-800">
              {filtered.map((t) => (
                <li
                  key={t.id}
                  className="flex items-center gap-3 px-5 py-3 transition hover:bg-slate-50 dark:hover:bg-slate-800/50"
                >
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
                    <div className="flex flex-wrap items-center gap-1.5 text-xs text-slate-400">
                      <span
                        className="rounded-full px-1.5 py-0.5 font-medium"
                        style={{
                          backgroundColor: `${categoryColor(t.category)}1f`,
                          color: categoryColor(t.category),
                        }}
                      >
                        {t.category}
                      </span>
                      <span>·</span>
                      <span>{formatDate(t.date)}</span>
                    </div>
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
                  <div className="flex gap-1">
                    <button
                      onClick={() => openEdit(t)}
                      className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-slate-700 dark:hover:text-slate-200"
                      aria-label={`Edit ${t.description || t.category}`}
                    >
                      <Pencil size={15} />
                    </button>
                    <button
                      onClick={() => setConfirmDelete(t)}
                      className="rounded-lg p-2 text-slate-400 transition hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-500/10 dark:hover:text-rose-400"
                      aria-label={`Delete ${t.description || t.category}`}
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          </>
        )}
      </div>

      <TransactionFormModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        onSave={handleSave}
        editing={editing}
        defaultType={defaultType}
      />

      <Modal
        open={confirmDelete !== null}
        onClose={() => setConfirmDelete(null)}
        title="Delete transaction?"
      >
        <p className="text-sm text-slate-500 dark:text-slate-400">
          This will permanently remove{' '}
          <strong className="text-slate-700 dark:text-slate-200">
            {confirmDelete?.description || confirmDelete?.category}
          </strong>{' '}
          ({formatCurrency(confirmDelete?.amount ?? 0)}). This action cannot be
          undone.
        </p>
        <div className="mt-5 flex justify-end gap-3">
          <button className="btn-secondary" onClick={() => setConfirmDelete(null)}>
            Cancel
          </button>
          <button className="btn-danger" onClick={() => void handleDelete()}>
            Delete
          </button>
        </div>
      </Modal>
    </div>
  );
}
