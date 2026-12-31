import type { Transaction } from './types';

/* ---------- formatting helpers ---------- */

export function formatCurrency(value: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value);
}

export function formatDate(dateStr: string): string {
  const d = new Date(dateStr + 'T00:00:00');
  return d.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function monthKey(dateStr: string): string {
  return dateStr.slice(0, 7); // YYYY-MM
}

export function monthLabel(key: string): string {
  const d = new Date(key + '-01T00:00:00');
  return d.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
}

export function todayISO(): string {
  const d = new Date();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${d.getFullYear()}-${m}-${day}`;
}

/* ---------- derived selectors ---------- */

export function sumBy(
  transactions: Transaction[],
  type: 'income' | 'expense',
): number {
  return transactions
    .filter((t) => t.type === type)
    .reduce((s, t) => s + t.amount, 0);
}

export function currentMonthKey(): string {
  return todayISO().slice(0, 7);
}

export function transactionsForMonth(
  transactions: Transaction[],
  key: string,
): Transaction[] {
  return transactions.filter((t) => monthKey(t.date) === key);
}

export function monthlySeries(transactions: Transaction[], months: number) {
  const out: { key: string; label: string; income: number; expense: number }[] =
    [];
  const now = new Date();
  for (let i = months - 1; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
    const rows = transactionsForMonth(transactions, key);
    out.push({
      key,
      label: monthLabel(key),
      income: sumBy(rows, 'income'),
      expense: sumBy(rows, 'expense'),
    });
  }
  return out;
}

export function categoryTotals(
  transactions: Transaction[],
  type: 'income' | 'expense',
): { category: string; total: number }[] {
  const map = new Map<string, number>();
  for (const t of transactions) {
    if (t.type !== type) continue;
    map.set(t.category, (map.get(t.category) ?? 0) + t.amount);
  }
  return [...map.entries()]
    .map(([category, total]) => ({ category, total }))
    .sort((a, b) => b.total - a.total);
}

/* ---------- CSV export ---------- */

export function transactionsToCSV(transactions: Transaction[]): string {
  const esc = (s: string) => `"${s.replace(/"/g, '""')}"`;
  const lines = [
    'Date,Type,Category,Amount,Description',
    ...transactions.map((t) =>
      [
        t.date,
        t.type,
        esc(t.category),
        t.amount.toFixed(2),
        esc(t.description ?? ''),
      ].join(','),
    ),
  ];
  return lines.join('\n');
}

export function downloadCSV(filename: string, csv: string) {
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
