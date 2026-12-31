export type TransactionType = 'income' | 'expense';

export const EXPENSE_CATEGORIES = [
  'Food',
  'Shopping',
  'Travel',
  'Education',
  'Bills',
  'Health',
  'Other',
] as const;

export const INCOME_CATEGORIES = [
  'Salary',
  'Scholarship',
  'Freelancing',
  'Other',
] as const;

export type ExpenseCategory = (typeof EXPENSE_CATEGORIES)[number];
export type IncomeCategory = (typeof INCOME_CATEGORIES)[number];
export type Category = ExpenseCategory | IncomeCategory;

export interface Transaction {
  id: string;
  type: TransactionType;
  amount: number;
  category: string;
  description: string | null;
  date: string; // YYYY-MM-DD
  created_at: string;
}

export interface Budget {
  id: string;
  category: string;
  monthly_limit: number;
  created_at: string;
  updated_at: string;
}

export interface NewTransaction {
  type: TransactionType;
  amount: number;
  category: string;
  description?: string | null;
  date: string;
}

export const CATEGORY_COLORS: Record<string, string> = {
  Food: '#10b981',
  Shopping: '#3b82f6',
  Travel: '#f59e0b',
  Education: '#8b5cf6',
  Bills: '#ef4444',
  Health: '#14b8a6',
  Other: '#64748b',
  // income categories
  Salary: '#059669',
  Scholarship: '#0ea5e9',
  Freelancing: '#d97706',
};

export const categoryColor = (c: string) => CATEGORY_COLORS[c] ?? '#64748b';
