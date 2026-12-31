import { useCallback, useEffect, useState } from 'react';
import { supabase } from './supabase';
import type { Budget, NewTransaction, Transaction } from './types';

function message(err: unknown): string {
  if (err instanceof Error) return err.message;
  return 'Something went wrong. Please try again.';
}

export function useTransactions() {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    const { data, error: err } = await supabase
      .from('transactions')
      .select('*')
      .order('date', { ascending: false })
      .order('created_at', { ascending: false });
    if (err) {
      setError(err.message);
      setTransactions([]);
    } else {
      setTransactions((data ?? []) as Transaction[]);
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const addTransaction = useCallback(
    async (t: NewTransaction): Promise<string | null> => {
      const { error: err } = await supabase.from('transactions').insert({
        type: t.type,
        amount: t.amount,
        category: t.category,
        description: t.description || null,
        date: t.date,
      });
      if (err) {
        return message(err);
      }
      await load();
      return null;
    },
    [load],
  );

  const updateTransaction = useCallback(
    async (id: string, t: NewTransaction): Promise<string | null> => {
      const { error: err } = await supabase
        .from('transactions')
        .update({
          type: t.type,
          amount: t.amount,
          category: t.category,
          description: t.description || null,
          date: t.date,
        })
        .eq('id', id);
      if (err) {
        return message(err);
      }
      await load();
      return null;
    },
    [load],
  );

  const deleteTransaction = useCallback(
    async (id: string): Promise<string | null> => {
      const { error: err } = await supabase
        .from('transactions')
        .delete()
        .eq('id', id);
      if (err) {
        return message(err);
      }
      await load();
      return null;
    },
    [load],
  );

  return {
    transactions,
    loading,
    error,
    reload: load,
    addTransaction,
    updateTransaction,
    deleteTransaction,
  };
}

export function useBudgets() {
  const [budgets, setBudgets] = useState<Budget[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    const { data, error: err } = await supabase
      .from('budgets')
      .select('*')
      .order('category');
    if (err) {
      setError(err.message);
      setBudgets([]);
    } else {
      setBudgets((data ?? []) as Budget[]);
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const setBudget = useCallback(
    async (category: string, monthlyLimit: number): Promise<string | null> => {
      const { error: err } = await supabase
        .from('budgets')
        .upsert(
          { category, monthly_limit: monthlyLimit },
          { onConflict: 'category' },
        );
      if (err) {
        return message(err);
      }
      await load();
      return null;
    },
    [load],
  );

  const deleteBudget = useCallback(
    async (category: string): Promise<string | null> => {
      const { error: err } = await supabase
        .from('budgets')
        .delete()
        .eq('category', category);
      if (err) {
        return message(err);
      }
      await load();
      return null;
    },
    [load],
  );

  return { budgets, loading, error, reload: load, setBudget, deleteBudget };
}
