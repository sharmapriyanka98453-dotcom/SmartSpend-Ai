import { useEffect, useState } from 'react';
import {
  EXPENSE_CATEGORIES,
  INCOME_CATEGORIES,
  type Transaction,
  type TransactionType,
} from '../lib/types';
import { todayISO } from '../lib/finance';
import Modal from './Modal';

interface Props {
  open: boolean;
  onClose: () => void;
  onSave: (
    t: Omit<Transaction, 'id' | 'created_at'>,
  ) => Promise<string | null>;
  editing: Transaction | null;
  defaultType?: TransactionType;
}

export default function TransactionFormModal({
  open,
  onClose,
  onSave,
  editing,
  defaultType = 'expense',
}: Props) {
  const [type, setType] = useState<TransactionType>(defaultType);
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState<string>('Food');
  const [description, setDescription] = useState('');
  const [date, setDate] = useState(todayISO());
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!open) return;
    if (editing) {
      setType(editing.type);
      setAmount(String(editing.amount));
      setCategory(editing.category);
      setDescription(editing.description ?? '');
      setDate(editing.date);
    } else {
      setType(defaultType);
      setAmount('');
      setCategory(defaultType === 'expense' ? 'Food' : 'Salary');
      setDescription('');
      setDate(todayISO());
    }
    setError(null);
  }, [open, editing, defaultType]);

  const categories = type === 'expense' ? EXPENSE_CATEGORIES : INCOME_CATEGORIES;

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const amt = parseFloat(amount);
    if (!Number.isFinite(amt) || amt <= 0) {
      setError('Please enter a valid positive amount.');
      return;
    }
    if (amt > 99999999) {
      setError('Amount is too large.');
      return;
    }
    if (!date) {
      setError('Please pick a date.');
      return;
    }
    if (date > todayISO()) {
      setError('Date cannot be in the future.');
      return;
    }
    setSaving(true);
    const err = await onSave({
      type,
      amount: Math.round(amt * 100) / 100,
      category,
      description: description.trim() || null,
      date,
    });
    setSaving(false);
    if (err) {
      setError(err);
      return;
    }
    onClose();
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={editing ? 'Edit Transaction' : 'New Transaction'}
    >
      <form onSubmit={submit} className="space-y-4">
        <div className="grid grid-cols-2 gap-2 rounded-xl bg-slate-100 p-1 dark:bg-slate-800">
          {(['expense', 'income'] as const).map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => {
                setType(t);
                setCategory(t === 'expense' ? 'Food' : 'Salary');
              }}
              className={`rounded-lg py-2 text-sm font-semibold capitalize transition ${
                type === t
                  ? t === 'expense'
                    ? 'bg-rose-500 text-white shadow'
                    : 'bg-emerald-500 text-white shadow'
                  : 'text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200'
              }`}
            >
              {t}
            </button>
          ))}
        </div>

        <div>
          <label className="mb-1.5 block text-sm font-medium">Amount</label>
          <div className="relative">
            <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-sm text-slate-400">
              $
            </span>
            <input
              className="input pl-7"
              type="number"
              step="0.01"
              min="0.01"
              placeholder="0.00"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              required
              autoFocus
            />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-sm font-medium">Category</label>
            <select
              className="input"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
            >
              {categories.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-medium">Date</label>
            <input
              className="input"
              type="date"
              value={date}
              max={todayISO()}
              onChange={(e) => setDate(e.target.value)}
              required
            />
          </div>
        </div>

        <div>
          <label className="mb-1.5 block text-sm font-medium">
            Description <span className="text-slate-400">(optional)</span>
          </label>
          <input
            className="input"
            type="text"
            maxLength={120}
            placeholder={
              type === 'expense' ? 'e.g. Grocery run' : 'e.g. Monthly salary'
            }
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
        </div>

        {error && (
          <p className="rounded-xl bg-rose-50 px-3.5 py-2.5 text-sm text-rose-600 dark:bg-rose-500/10 dark:text-rose-400">
            {error}
          </p>
        )}

        <div className="flex justify-end gap-3 pt-2">
          <button type="button" className="btn-secondary" onClick={onClose}>
            Cancel
          </button>
          <button type="submit" className="btn-primary" disabled={saving}>
            {saving ? 'Saving…' : editing ? 'Save Changes' : 'Add Transaction'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
