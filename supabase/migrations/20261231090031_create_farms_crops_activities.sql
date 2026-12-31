/*
# AgriSmart AI — farms, crops, activities schema (single-tenant, no auth)

1. Migration Type
- DROP legacy finance tables (transactions, budgets) from the previous
  project that used this database. No longer needed by any app code.

2. New Tables
- `farms`: user-registered farms.
  - `id` uuid PK
  - `name` text not null — farm name
  - `location` text not null — village/district/state
  - `area_acres` numeric(10,2) not null — farm size in acres
  - `soil_type` text not null — e.g. Loamy, Clay, Sandy
  - `notes` text — optional
  - `created_at` timestamptz
- `crops`: crops planted on farms.
  - `id` uuid PK
  - `farm_id` uuid not null references farms(id) on delete cascade
  - `name` text not null — e.g. Wheat
  - `variety` text — optional
  - `area_acres` numeric(10,2) not null
  - `sowing_date` date
  - `expected_harvest_date` date
  - `status` text not null default 'Growing' — Growing|Ready|Harvested
  - `created_at` timestamptz
- `activities`: farm activity log entries.
  - `id` uuid PK
  - `farm_id` uuid references farms(id) on delete cascade
  - `type` text not null — Irrigation|Fertilizer|Pesticide|Sowing|Harvest|Inspection|Other
  - `title` text not null
  - `notes` text
  - `activity_date` date not null
  - `created_at` timestamptz

3. Security
- Enable RLS on all three tables.
- Grant SELECT/INSERT/UPDATE/DELETE to anon + authenticated: single-tenant
  app with no sign-in; data intentionally shared among app users.
- Policies use USING(true)/WITH CHECK(true) for that reason.

4. Notes
- Foreign keys cascade on farm delete so removing a farm removes its
  crops and activities (app confirms first).
- Indexes on farm_id for child-table lookups.
*/

DO $$ BEGIN
  IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema='public' AND table_name='transactions') THEN
    DROP TABLE transactions;
  END IF;
  IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema='public' AND table_name='budgets') THEN
    DROP TABLE budgets;
  END IF;
END $$;

CREATE TABLE IF NOT EXISTS farms (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  location text NOT NULL,
  area_acres numeric(10,2) NOT NULL CHECK (area_acres > 0),
  soil_type text NOT NULL,
  notes text,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS crops (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  farm_id uuid NOT NULL REFERENCES farms(id) ON DELETE CASCADE,
  name text NOT NULL,
  variety text,
  area_acres numeric(10,2) NOT NULL CHECK (area_acres > 0),
  sowing_date date,
  expected_harvest_date date,
  status text NOT NULL DEFAULT 'Growing' CHECK (status IN ('Growing','Ready','Harvested')),
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS activities (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  farm_id uuid REFERENCES farms(id) ON DELETE CASCADE,
  type text NOT NULL,
  title text NOT NULL,
  notes text,
  activity_date date NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_crops_farm ON crops(farm_id);
CREATE INDEX IF NOT EXISTS idx_activities_farm ON activities(farm_id);

ALTER TABLE farms ENABLE ROW LEVEL SECURITY;
ALTER TABLE crops ENABLE ROW LEVEL SECURITY;
ALTER TABLE activities ENABLE ROW LEVEL SECURITY;

GRANT SELECT, INSERT, UPDATE, DELETE ON farms, crops, activities TO anon, authenticated;

DROP POLICY IF EXISTS "Public read farms" ON farms;
CREATE POLICY "Public read farms" ON farms FOR SELECT TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "Public insert farms" ON farms;
CREATE POLICY "Public insert farms" ON farms FOR INSERT TO anon, authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "Public update farms" ON farms;
CREATE POLICY "Public update farms" ON farms FOR UPDATE TO anon, authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "Public delete farms" ON farms;
CREATE POLICY "Public delete farms" ON farms FOR DELETE TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "Public read crops" ON crops;
CREATE POLICY "Public read crops" ON crops FOR SELECT TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "Public insert crops" ON crops;
CREATE POLICY "Public insert crops" ON crops FOR INSERT TO anon, authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "Public update crops" ON crops;
CREATE POLICY "Public update crops" ON crops FOR UPDATE TO anon, authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "Public delete crops" ON crops;
CREATE POLICY "Public delete crops" ON crops FOR DELETE TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "Public read activities" ON activities;
CREATE POLICY "Public read activities" ON activities FOR SELECT TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "Public insert activities" ON activities;
CREATE POLICY "Public insert activities" ON activities FOR INSERT TO anon, authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "Public update activities" ON activities;
CREATE POLICY "Public update activities" ON activities FOR UPDATE TO anon, authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "Public delete activities" ON activities;
CREATE POLICY "Public delete activities" ON activities FOR DELETE TO anon, authenticated USING (true);
