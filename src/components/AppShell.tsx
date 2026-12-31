import { useEffect, useRef, useState } from 'react';
import {
  Wallet,
  LayoutDashboard,
  ArrowLeftRight,
  Sparkles,
  Target,
  FileBarChart,
  Sun,
  Moon,
  Menu,
  X,
  Database,
  RotateCcw,
  ChevronDown,
} from 'lucide-react';
import { useTheme } from '../lib/theme';

export type Page =
  | 'dashboard'
  | 'transactions'
  | 'insights'
  | 'budgets'
  | 'reports';

interface Props {
  page: Page;
  onNavigate: (p: Page) => void;
  hasData: boolean;
  onSeedDemo: () => Promise<void>;
  onReset: () => Promise<void>;
  busy: boolean;
  children: React.ReactNode;
}

const NAV: { id: Page; label: string; icon: typeof LayoutDashboard }[] = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'transactions', label: 'Transactions', icon: ArrowLeftRight },
  { id: 'insights', label: 'AI Insights', icon: Sparkles },
  { id: 'budgets', label: 'Budgets', icon: Target },
  { id: 'reports', label: 'Reports', icon: FileBarChart },
];

export default function AppShell({
  page,
  onNavigate,
  hasData,
  onSeedDemo,
  onReset,
  busy,
  children,
}: Props) {
  const { theme, toggle } = useTheme();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [dataMenuOpen, setDataMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setDataMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', onClick);
    return () => document.removeEventListener('mousedown', onClick);
  }, []);

  const nav = (p: Page) => {
    onNavigate(p);
    setSidebarOpen(false);
  };

  const sidebar = (
    <div className="flex h-full flex-col">
      <div className="flex items-center gap-3 px-6 py-6">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-500 to-sky-600 text-white shadow-lg shadow-emerald-500/25">
          <Wallet size={20} />
        </div>
        <div>
          <p className="text-base font-bold tracking-tight">SmartSpend AI</p>
          <p className="text-[11px] text-slate-500 dark:text-slate-400">
            Spend Smarter. Save Better.
          </p>
        </div>
      </div>

      <nav className="flex-1 space-y-1 px-3 py-2">
        {NAV.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            onClick={() => nav(id)}
            className={`flex w-full items-center gap-3 rounded-xl px-4 py-2.5 text-sm font-medium transition ${
              page === id
                ? 'bg-emerald-600 text-white shadow-md shadow-emerald-600/20'
                : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white'
            }`}
          >
            <Icon size={18} />
            {label}
          </button>
        ))}
      </nav>

      <div className="border-t border-slate-200 px-4 py-4 dark:border-slate-800">
        <p className="px-1 pb-2 text-[11px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">
          Data
        </p>
        <div className="space-y-1">
          <button
            onClick={() => {
              void onSeedDemo();
              setSidebarOpen(false);
            }}
            disabled={busy}
            className="flex w-full items-center gap-3 rounded-xl px-3 py-2 text-sm text-slate-600 transition hover:bg-slate-100 disabled:opacity-50 dark:text-slate-400 dark:hover:bg-slate-800"
          >
            <Database size={16} />
            Load demo data
          </button>
          <button
            onClick={() => {
              void onReset();
              setSidebarOpen(false);
            }}
            disabled={busy}
            className="flex w-full items-center gap-3 rounded-xl px-3 py-2 text-sm text-rose-600 transition hover:bg-rose-50 disabled:opacity-50 dark:text-rose-400 dark:hover:bg-rose-500/10"
          >
            <RotateCcw size={16} />
            Reset all data
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen">
      {/* Desktop sidebar */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 border-r border-slate-200 bg-white transition-colors duration-300 dark:border-slate-800 dark:bg-slate-900 lg:block">
        {sidebar}
      </aside>

      {/* Mobile sidebar */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <div
            className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"
            onClick={() => setSidebarOpen(false)}
          />
          <aside className="absolute inset-y-0 left-0 w-72 bg-white shadow-2xl dark:bg-slate-900">
            <button
              onClick={() => setSidebarOpen(false)}
              className="absolute right-3 top-5 rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
              aria-label="Close menu"
            >
              <X size={18} />
            </button>
            {sidebar}
          </aside>
        </div>
      )}

      {/* Main column */}
      <div className="flex min-h-screen flex-1 flex-col lg:pl-64">
        <header className="sticky top-0 z-20 border-b border-slate-200 bg-white/80 backdrop-blur-md transition-colors duration-300 dark:border-slate-800 dark:bg-slate-900/80">
          <div className="flex items-center justify-between gap-3 px-4 py-3 sm:px-6">
            <div className="flex items-center gap-3">
              <button
                onClick={() => setSidebarOpen(true)}
                className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 lg:hidden"
                aria-label="Open menu"
              >
                <Menu size={20} />
              </button>
              <div className="lg:hidden flex items-center gap-2">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-emerald-500 to-sky-600 text-white">
                  <Wallet size={16} />
                </div>
                <span className="font-bold">SmartSpend AI</span>
              </div>
            </div>

            <div className="flex items-center gap-2">
              {/* Data menu */}
              <div className="relative" ref={menuRef}>
                <button
                  onClick={() => setDataMenuOpen((o) => !o)}
                  className="btn-secondary !px-3 !py-2"
                  aria-label="Data options"
                >
                  <Database size={16} />
                  <span className="hidden sm:inline">Data</span>
                  <ChevronDown size={14} />
                </button>
                {dataMenuOpen && (
                  <div className="card absolute right-0 top-full z-30 mt-2 w-56 overflow-hidden p-1.5 shadow-xl">
                    <button
                      onClick={() => {
                        setDataMenuOpen(false);
                        void onSeedDemo();
                      }}
                      disabled={busy}
                      className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-sm transition hover:bg-slate-100 disabled:opacity-50 dark:hover:bg-slate-800"
                    >
                      <Database size={15} />
                      Load demo data
                    </button>
                    <button
                      onClick={() => {
                        setDataMenuOpen(false);
                        void onReset();
                      }}
                      disabled={busy}
                      className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-rose-600 transition hover:bg-rose-50 disabled:opacity-50 dark:text-rose-400 dark:hover:bg-rose-500/10"
                    >
                      <RotateCcw size={15} />
                      Reset all data
                    </button>
                    {!hasData && (
                      <p className="px-3 pb-2 pt-2 text-xs text-slate-400">
                        Tip: load demo data to explore every feature.
                      </p>
                    )}
                  </div>
                )}
              </div>

              <button
                onClick={toggle}
                className="rounded-xl border border-slate-300 bg-white p-2 text-slate-600 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
                aria-label="Toggle theme"
              >
                {theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
              </button>
            </div>
          </div>
        </header>

        <main className="flex-1 px-4 py-6 sm:px-6 lg:px-8">
          {children}
        </main>
      </div>
    </div>
  );
}
