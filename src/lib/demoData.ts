import { supabase } from './supabase';
import type { TransactionType } from './types';

interface Seed {
  type: TransactionType;
  category: string;
  amount: number;
  description: string;
  monthsAgo: number;
  day: number;
}

function isoDate(monthsAgo: number, day: number): string {
  const d = new Date();
  d.setDate(1);
  d.setMonth(d.getMonth() - monthsAgo);
  const maxDay = new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate();
  const dayClamped = Math.min(day, maxDay);
  const today = new Date();
  // don't seed future dates in the current month
  const safeDay =
    monthsAgo === 0 && dayClamped > today.getDate()
      ? Math.max(1, today.getDate() - 1)
      : dayClamped;
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(safeDay).padStart(2, '0')}`;
}

function buildRows(): { date: string; type: TransactionType; category: string; amount: number; description: string }[] {
  const rows: Seed[] = [];

  for (let m = 5; m >= 0; m--) {
    const push = (s: Omit<Seed, 'monthsAgo'>) =>
      rows.push({ ...s, monthsAgo: m });

    // Income
    push({
      type: 'income',
      category: 'Salary',
      amount: 1400,
      description: 'Part-time job paycheck',
      day: 2,
    });
    if (m % 2 === 0) {
      push({
        type: 'income',
        category: 'Freelancing',
        amount: m % 4 === 0 ? 320 : 260,
        description: 'Web design freelance gig',
        day: 14,
      });
    }
    if (m === 3) {
      push({
        type: 'income',
        category: 'Scholarship',
        amount: 900,
        description: 'Merit scholarship disbursement',
        day: 10,
      });
    }

    // Recurring bills
    push({ type: 'expense', category: 'Bills', amount: 65 + (m % 3) * 4, description: 'Internet bill', day: 3 });
    push({ type: 'expense', category: 'Bills', amount: 28, description: 'Phone plan', day: 5 });
    push({ type: 'expense', category: 'Bills', amount: 18, description: 'Streaming subscriptions', day: 8 });

    // Groceries: weekly-ish
    const groceryRuns = ['Grocery run', 'Groceries weekly', 'Supermarket'];
    for (let w = 0; w < 4; w++) {
      push({
        type: 'expense',
        category: 'Food',
        amount: 42 + ((w * 7 + m * 3) % 18),
        description: groceryRuns[(w + m) % groceryRuns.length],
        day: 4 + w * 7,
      });
    }
    push({ type: 'expense', category: 'Food', amount: 9 + ((m * 5) % 8), description: 'Campus coffee', day: 12 });
    push({ type: 'expense', category: 'Food', amount: 16, description: 'Takeout dinner', day: 19 });

    // Travel
    push({ type: 'expense', category: 'Travel', amount: m % 2 === 0 ? 46 : 30, description: 'Bus pass', day: 2 });

    // Shopping
    push({
      type: 'expense',
      category: 'Shopping',
      amount: m === 2 ? 145 : m === 4 ? 88 : 35,
      description: m === 2 ? 'Winter jacket' : 'Household supplies',
      day: 16,
    });

    // Education (mostly)
    if (m <= 4) {
      push({ type: 'expense', category: 'Education', amount: 60, description: 'Textbooks and supplies', day: 22 });
    }

    // Health
    push({ type: 'expense', category: 'Health', amount: 25, description: 'Pharmacy', day: 9 });

    // Occasional other
    if (m % 3 === 0) {
      push({ type: 'expense', category: 'Other', amount: 22, description: 'Gift for friend', day: 25 });
    }
  }

  return rows.map((r) => ({
    date: isoDate(r.monthsAgo, r.day),
    type: r.type,
    category: r.category,
    amount: r.amount,
    description: r.description,
  }));
}

export async function seedDemoData(): Promise<string | null> {
  const rows = buildRows();
  const { error } = await supabase.from('transactions').insert(rows);
  return error ? error.message : null;
}

export async function resetAllData(): Promise<string | null> {
  const del = async (table: 'transactions' | 'budgets') => {
    const { error } = await supabase.from(table).delete().neq('id', '00000000-0000-0000-0000-000000000000');
    return error ? error.message : null;
  };
  const tErr = await del('transactions');
  if (tErr) return tErr;
  const bErr = await del('budgets');
  if (bErr) return bErr;
  return null;
}
