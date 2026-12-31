import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { useActivities, useCrops, useFarms, type Activity, type Crop, type Farm } from './hooks';
import { resetAllData, seedDemoData } from './demoData';

export type NewFarm = Omit<Farm, 'id' | 'created_at'>;
export type NewCrop = Omit<Crop, 'id' | 'created_at'>;
export type NewActivity = Omit<Activity, 'id' | 'created_at'>;

interface AppCtx {
  farms: Farm[];
  crops: Crop[];
  activities: Activity[];
  loading: boolean;
  error: string | null;
  toast: string | null;
  showToast: (t: string) => void;
  addFarm: (f: NewFarm) => Promise<string | null>;
  updateFarm: (id: string, f: NewFarm) => Promise<string | null>;
  deleteFarm: (id: string) => Promise<string | null>;
  addCrop: (c: NewCrop) => Promise<string | null>;
  updateCrop: (id: string, c: NewCrop) => Promise<string | null>;
  deleteCrop: (id: string) => Promise<string | null>;
  addActivity: (a: NewActivity) => Promise<string | null>;
  updateActivity: (id: string, a: NewActivity) => Promise<string | null>;
  deleteActivity: (id: string) => Promise<string | null>;
  loadDemo: () => Promise<void>;
  resetAll: () => Promise<void>;
}

const Ctx = createContext<AppCtx | null>(null);

export function AppProvider({ children }: { children: ReactNode }) {
  const farmsQ = useFarms();
  const cropsQ = useCrops();
  const actsQ = useActivities();
  const [toast, setToast] = useState<string | null>(null);

  const showToast = useCallback((t: string) => {
    setToast(t);
    window.setTimeout(() => setToast(null), 3500);
  }, []);

  const value = useMemo<AppCtx>(
    () => ({
      farms: farmsQ.farms,
      crops: cropsQ.crops,
      activities: actsQ.activities,
      loading: farmsQ.loading || cropsQ.loading || actsQ.loading,
      error: farmsQ.error || cropsQ.error || actsQ.error,
      toast,
      showToast,
      addFarm: farmsQ.addFarm,
      updateFarm: farmsQ.updateFarm,
      deleteFarm: farmsQ.deleteFarm,
      addCrop: cropsQ.addCrop,
      updateCrop: cropsQ.updateCrop,
      deleteCrop: cropsQ.deleteCrop,
      addActivity: actsQ.addActivity,
      updateActivity: actsQ.updateActivity,
      deleteActivity: actsQ.deleteActivity,
      loadDemo: async () => {
        const err = await seedDemoData();
        if (err) {
          showToast(`Could not load demo data: ${err}`);
        } else {
          await Promise.all([farmsQ.reload(), cropsQ.reload(), actsQ.reload()]);
          showToast('Demo data loaded successfully');
        }
      },
      resetAll: async () => {
        const err = await resetAllData();
        if (err) {
          showToast(`Could not reset data: ${err}`);
        } else {
          await Promise.all([farmsQ.reload(), cropsQ.reload(), actsQ.reload()]);
          showToast('All data has been cleared');
        }
      },
    }),
    [farmsQ, cropsQ, actsQ, toast, showToast],
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useApp(): AppCtx {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
