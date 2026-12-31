import { useCallback, useMemo, useState } from 'react';
import AppShell, { type Page } from './components/AppShell';
import Dashboard from './pages/Dashboard';
import Transactions from './pages/Transactions';
import Insights from './pages/Insights';
import Budgets from './pages/Budgets';
import Reports from './pages/Reports';
import TransactionFormModal from './components/TransactionFormModal';
import Modal from './components/Modal';
import { ThemeProvider } from './lib/theme';
import { useBudgets, useTransactions } from './lib/hooks';
import { resetAllData, seedDemoData } from './lib/demoData';
import type { TransactionType } from './lib/types';

function Shell() {
  const [page, setPage] = useState<Page>('dashboard');
  const [quickModal, setQuickModal] = useState(false);
  const [quickType, setQuickType] = useState<TransactionType>('expense');
  const [confirmReset, setConfirmReset] = useState(false);
  const [busy, setBusy] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);

  const tx = useTransactions();
  const budgets = useBudgets();

  const handleSeed = useCallback(async () => {
    setBusy(true);
    setActionError(await seedDemoData());
    setBusy(false);
  }, []);

  const handleReset = useCallback(async () => {
    setBusy(true);
    setActionError(await resetAllData());
    setBusy(false);
    setConfirmReset(false);
  }, []);

  const loading = tx.loading || budgets.loading;

  const content = useMemo(() => {
    switch (page) {
      case 'dashboard':
        return (
          <Dashboard
            transactions={tx.transactions}
            loading={tx.loading}
            onAddExpense={() => {
              setQuickType('expense');
              setQuickModal(true);
            }}
            onAddIncome={() => {
              setQuickType('income');
              setQuickModal(true);
            }}
          />
        );
      case 'transactions':
        return (
          <Transactions
            transactions={tx.transactions}
            loading={tx.loading}
            onAdd={tx.addTransaction}
            onUpdate={tx.updateTransaction}
            onDelete={tx.deleteTransaction}
          />
        );
      case 'insights':
        return (
          <Insights
            transactions={tx.transactions}
            budgets={budgets.budgets}
            loading={loading}
          />
        );
      case 'budgets':
        return (
          <Budgets
            transactions={tx.transactions}
            budgets={budgets.budgets}
            loading={budgets.loading}
            onSetBudget={budgets.setBudget}
            onDeleteBudget={budgets.deleteBudget}
          />
        );
      case 'reports':
        return (
          <Reports transactions={tx.transactions} loading={tx.loading} />
        );
    }
  }, [page, tx, budgets, loading]);

  return (
    <>
      <AppShell
        page={page}
        onNavigate={setPage}
        hasData={tx.transactions.length > 0}
        onSeedDemo={handleSeed}
        onReset={() => {
          setConfirmReset(true);
          return Promise.resolve();
        }}
        busy={busy}
      >
        {content}
      </AppShell>

      <TransactionFormModal
        open={quickModal}
        onClose={() => setQuickModal(false)}
        onSave={tx.addTransaction}
        editing={null}
        defaultType={quickType}
      />

      <Modal
        open={confirmReset}
        onClose={() => setConfirmReset(false)}
        title="Reset all data?"
      >
        <p className="text-sm text-slate-500 dark:text-slate-400">
          This permanently deletes every transaction and budget. Consider
          exporting a CSV first. This action cannot be undone.
        </p>
        <div className="mt-5 flex justify-end gap-3">
          <button
            className="btn-secondary"
            onClick={() => setConfirmReset(false)}
          >
            Cancel
          </button>
          <button
            className="btn-danger"
            disabled={busy}
            onClick={() => void handleReset()}
          >
            {busy ? 'Deleting…' : 'Delete everything'}
          </button>
        </div>
      </Modal>

      {actionError && (
        <div
          className="fixed bottom-4 right-4 z-50 max-w-sm rounded-xl bg-rose-600 px-4 py-3 text-sm text-white shadow-xl"
          role="alert"
        >
          <div className="flex items-start gap-2">
            <span className="flex-1">{actionError}</span>
            <button
              onClick={() => setActionError(null)}
              className="shrink-0 font-semibold opacity-80 hover:opacity-100"
              aria-label="Dismiss error"
            >
              ✕
            </button>
          </div>
        </div>
      )}
    </>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <Shell />
    </ThemeProvider>
  );
}
