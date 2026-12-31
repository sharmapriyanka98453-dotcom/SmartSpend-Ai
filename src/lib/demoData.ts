import { supabase } from './supabase';
import type { NewActivity, NewCrop, NewFarm } from './context';

function iso(monthsAgo: number, day: number): string {
  const d = new Date();
  d.setDate(1);
  d.setMonth(d.getMonth() - monthsAgo);
  const maxDay = new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate();
  const today = new Date();
  const safeDay =
    monthsAgo === 0 && Math.min(day, maxDay) > today.getDate()
      ? Math.max(1, today.getDate() - 1)
      : Math.min(day, maxDay);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(safeDay).padStart(2, '0')}`;
}

export async function seedDemoData(): Promise<string | null> {
  const farms: NewFarm[] = [
    {
      name: 'Green Fields Farm',
      location: 'Nashik, Maharashtra',
      area_acres: 12,
      soil_type: 'Black',
      notes: 'Main farm near the canal — good water access.',
    },
    {
      name: 'Sunrise Orchard',
      location: 'Nashik, Maharashtra',
      area_acres: 5,
      soil_type: 'Loamy',
      notes: 'Vegetables and horticulture plots.',
    },
  ];

  const { data: farmRows, error: fErr } = await supabase
    .from('farms')
    .insert(farms)
    .select('id, name');
  if (fErr) return fErr.message;

  const main = farmRows![0];
  const orchard = farmRows![1];

  const crops: (NewCrop & { farm_id: string })[] = [
    {
      farm_id: main.id,
      name: 'Wheat',
      variety: 'HD-2967',
      area_acres: 8,
      sowing_date: iso(2, 18),
      expected_harvest_date: iso(-1, 30),
      status: 'Growing',
    },
    {
      farm_id: main.id,
      name: 'Mustard',
      variety: null,
      area_acres: 4,
      sowing_date: iso(3, 5),
      expected_harvest_date: iso(0, 20),
      status: 'Ready',
    },
    {
      farm_id: orchard.id,
      name: 'Tomato',
      variety: 'Abhinav',
      area_acres: 3,
      sowing_date: iso(1, 12),
      expected_harvest_date: iso(-1, 15),
      status: 'Growing',
    },
    {
      farm_id: orchard.id,
      name: 'Onion',
      variety: null,
      area_acres: 2,
      sowing_date: iso(4, 25),
      expected_harvest_date: iso(0, 10),
      status: 'Harvested',
    },
  ];
  const { error: cErr } = await supabase.from('crops').insert(crops);
  if (cErr) return cErr.message;

  const acts: (NewActivity & { farm_id: string })[] = [
    { farm_id: main.id, type: 'Sowing', title: 'Sowed wheat HD-2967', notes: 'Seed rate 40 kg/acre, treated seed', activity_date: iso(2, 18) },
    { farm_id: main.id, type: 'Irrigation', title: 'First irrigation to wheat', notes: '21 days after sowing, canal water', activity_date: iso(1, 12) },
    { farm_id: main.id, type: 'Fertilizer', title: 'Urea top-dress on wheat', notes: 'Half bag per acre, followed by irrigation', activity_date: iso(1, 13) },
    { farm_id: main.id, type: 'Inspection', title: 'Scouted for yellow rust', notes: 'No symptoms found, humidity high after rain', activity_date: iso(0, 8) },
    { farm_id: main.id, type: 'Pesticide', title: 'Neem spray on mustard', notes: 'Aphid pressure noticed on border rows', activity_date: iso(0, 15) },
    { farm_id: orchard.id, type: 'Sowing', title: 'Transplanted tomato seedlings', notes: '4-5 leaf stage, drip lines opened', activity_date: iso(1, 12) },
    { farm_id: orchard.id, type: 'Irrigation', title: 'Drip irrigation check', notes: 'Emitters cleaned, 90 min cycle', activity_date: iso(0, 5) },
    { farm_id: orchard.id, type: 'Harvest', title: 'Onion harvest completed', notes: 'Cured in shade, ~90 q total', activity_date: iso(0, 10) },
    { farm_id: orchard.id, type: 'Fertilizer', title: 'Vermicompost applied', notes: '1.5 t spread on tomato beds', activity_date: iso(0, 18) },
    { farm_id: main.id, type: 'Other', title: 'Soil sample sent for testing', notes: 'Waiting for NPK + pH report from KVK', activity_date: iso(0, 22) },
  ];
  const { error: aErr } = await supabase.from('activities').insert(acts);
  if (aErr) return aErr.message;

  return null;
}

export async function resetAllData(): Promise<string | null> {
  const del = async (table: 'activities' | 'crops' | 'farms') => {
    const { error } = await supabase.from(table).delete().neq('id', '00000000-0000-0000-0000-000000000000');
    return error ? error.message : null;
  };
  const a = await del('activities');
  if (a) return a;
  const c = await del('crops');
  if (c) return c;
  const f = await del('farms');
  return f;
}
