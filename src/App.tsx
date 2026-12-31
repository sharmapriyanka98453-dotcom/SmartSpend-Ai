import { useState } from 'react';
import AppShell, { type Page } from './components/AppShell';
import Dashboard from './pages/Dashboard';
import CropRecommendation from './pages/CropRecommendation';
import DiseaseDetection from './pages/DiseaseDetection';
import Irrigation from './pages/Irrigation';
import Weather from './pages/Weather';
import YieldPrediction from './pages/YieldPrediction';
import SoilHealth from './pages/SoilHealth';
import FertilizerAssistant from './pages/FertilizerAssistant';
import FarmManagement from './pages/FarmManagement';
import AgriBot from './pages/AgriBot';
import Analytics from './pages/Analytics';
import Modal from './components/Modal';
import { ThemeProvider } from './lib/theme';
import { AppProvider, useApp } from './lib/context';

function Shell() {
  const [page, setPage] = useState<Page>('dashboard');
  const [confirmReset, setConfirmReset] = useState(false);
  const [busy, setBusy] = useState(false);
  const app = useApp();

  const handleSeed = async () => {
    setBusy(true);
    await app.loadDemo();
    setBusy(false);
  };

  const handleReset = async () => {
    setBusy(true);
    await app.resetAll();
    setBusy(false);
    setConfirmReset(false);
  };

  const renderPage = () => {
    switch (page) {
      case 'dashboard':
        return <Dashboard onNavigate={setPage} />;
      case 'crop':
        return <CropRecommendation />;
      case 'disease':
        return <DiseaseDetection />;
      case 'irrigation':
        return <Irrigation />;
      case 'weather':
        return <Weather />;
      case 'yield':
        return <YieldPrediction />;
      case 'soil':
        return <SoilHealth />;
      case 'fertilizer':
        return <FertilizerAssistant />;
      case 'farms':
        return <FarmManagement />;
      case 'agribot':
        return <AgriBot />;
      case 'analytics':
        return <Analytics />;
    }
  };

  return (
    <>
      <AppShell
        page={page}
        onNavigate={setPage}
        hasData={app.farms.length > 0}
        onSeedDemo={handleSeed}
        onReset={() => {
          setConfirmReset(true);
          return Promise.resolve();
        }}
        busy={busy}
      >
        {renderPage()}
      </AppShell>

      <Modal open={confirmReset} onClose={() => setConfirmReset(false)} title="Reset all data?">
        <p className="text-sm text-slate-500 dark:text-slate-400">
          This permanently deletes all farms, crops and activity logs. Export CSV reports
          first if you want to keep a copy. This action cannot be undone.
        </p>
        <div className="mt-5 flex justify-end gap-3">
          <button className="btn-secondary" onClick={() => setConfirmReset(false)}>
            Cancel
          </button>
          <button className="btn-danger" disabled={busy} onClick={() => void handleReset()}>
            {busy ? 'Deleting…' : 'Delete everything'}
          </button>
        </div>
      </Modal>

      {app.toast && (
        <div
          className="fixed bottom-4 right-4 z-50 max-w-sm rounded-xl bg-emerald-600 px-4 py-3 text-sm font-medium text-white shadow-xl"
          role="status"
        >
          {app.toast}
        </div>
      )}
    </>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <AppProvider>
        <Shell />
      </AppProvider>
    </ThemeProvider>
  );
}
