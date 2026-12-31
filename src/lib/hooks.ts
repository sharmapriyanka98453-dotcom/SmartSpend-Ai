import { useCallback, useEffect, useState } from 'react';
import { supabase } from './supabase';

export interface Farm {
  id: string;
  name: string;
  location: string;
  area_acres: number;
  soil_type: string;
  notes: string | null;
  created_at: string;
}

export interface Crop {
  id: string;
  farm_id: string;
  name: string;
  variety: string | null;
  area_acres: number;
  sowing_date: string | null;
  expected_harvest_date: string | null;
  status: 'Growing' | 'Ready' | 'Harvested';
  created_at: string;
}

export interface Activity {
  id: string;
  farm_id: string | null;
  type: string;
  title: string;
  notes: string | null;
  activity_date: string;
  created_at: string;
}

function msg(err: unknown): string {
  return err instanceof Error ? err.message : 'Something went wrong. Please try again.';
}

/* ---------- farms ---------- */

export function useFarms() {
  const [farms, setFarms] = useState<Farm[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    const { data, error: err } = await supabase
      .from('farms')
      .select('*')
      .order('created_at', { ascending: false });
    if (err) {
      setError(err.message);
      setFarms([]);
    } else {
      setFarms((data ?? []) as Farm[]);
      setError(null);
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const addFarm = useCallback(
    async (f: Omit<Farm, 'id' | 'created_at'>): Promise<string | null> => {
      const { error: err } = await supabase.from('farms').insert(f);
      if (err) return msg(err);
      await load();
      return null;
    },
    [load],
  );

  const updateFarm = useCallback(
    async (id: string, f: Omit<Farm, 'id' | 'created_at'>): Promise<string | null> => {
      const { error: err } = await supabase.from('farms').update(f).eq('id', id);
      if (err) return msg(err);
      await load();
      return null;
    },
    [load],
  );

  const deleteFarm = useCallback(
    async (id: string): Promise<string | null> => {
      const { error: err } = await supabase.from('farms').delete().eq('id', id);
      if (err) return msg(err);
      await load();
      return null;
    },
    [load],
  );

  return { farms, loading, error, reload: load, addFarm, updateFarm, deleteFarm };
}

/* ---------- crops ---------- */

export function useCrops() {
  const [crops, setCrops] = useState<Crop[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    const { data, error: err } = await supabase
      .from('crops')
      .select('*')
      .order('created_at', { ascending: false });
    if (err) {
      setError(err.message);
      setCrops([]);
    } else {
      setCrops((data ?? []) as Crop[]);
      setError(null);
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const addCrop = useCallback(
    async (c: Omit<Crop, 'id' | 'created_at'>): Promise<string | null> => {
      const { error: err } = await supabase.from('crops').insert(c);
      if (err) return msg(err);
      await load();
      return null;
    },
    [load],
  );

  const updateCrop = useCallback(
    async (id: string, c: Omit<Crop, 'id' | 'created_at'>): Promise<string | null> => {
      const { error: err } = await supabase.from('crops').update(c).eq('id', id);
      if (err) return msg(err);
      await load();
      return null;
    },
    [load],
  );

  const deleteCrop = useCallback(
    async (id: string): Promise<string | null> => {
      const { error: err } = await supabase.from('crops').delete().eq('id', id);
      if (err) return msg(err);
      await load();
      return null;
    },
    [load],
  );

  return { crops, loading, error, reload: load, addCrop, updateCrop, deleteCrop };
}

/* ---------- activities ---------- */

export function useActivities() {
  const [activities, setActivities] = useState<Activity[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    const { data, error: err } = await supabase
      .from('activities')
      .select('*')
      .order('activity_date', { ascending: false })
      .order('created_at', { ascending: false });
    if (err) {
      setError(err.message);
      setActivities([]);
    } else {
      setActivities((data ?? []) as Activity[]);
      setError(null);
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const addActivity = useCallback(
    async (a: Omit<Activity, 'id' | 'created_at'>): Promise<string | null> => {
      const { error: err } = await supabase.from('activities').insert(a);
      if (err) return msg(err);
      await load();
      return null;
    },
    [load],
  );

  const updateActivity = useCallback(
    async (id: string, a: Omit<Activity, 'id' | 'created_at'>): Promise<string | null> => {
      const { error: err } = await supabase.from('activities').update(a).eq('id', id);
      if (err) return msg(err);
      await load();
      return null;
    },
    [load],
  );

  const deleteActivity = useCallback(
    async (id: string): Promise<string | null> => {
      const { error: err } = await supabase.from('activities').delete().eq('id', id);
      if (err) return msg(err);
      await load();
      return null;
    },
    [load],
  );

  return { activities, loading, error, reload: load, addActivity, updateActivity, deleteActivity };
}
