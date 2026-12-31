/*
# Create transactions and budgets tables (single-tenant, no auth)

1. New Tables
- `transactions`: every income or expense entry.
  - `id` (uuid, primary key, auto-generated)
  - `type` (text, 'income' or 'expense', not null)
  - `amount` (numeric(12,2), positive, not null)
  - `category` (text, not null) - for expenses: Food, Shopping, Travel, Education, Bills, Health, Other; for income: Salary, Scholarship, Freelancing, Other
  - `description` (text, optional)
  - `date` (date, not null) - the transaction date
  - `created_at` (timestamptz, default now())
- `budgets`: one monthly spending budget per category.
  - `id` (uuid, primary key, auto-generated)
  - `category` (text, not null, unique) - expense category
  - `monthly_limit` (numeric(12,2), positive, not null)
  - `created_at` (timestamptz, default now())
  - `updated_at` (timestamptz, default now())

2. Security
- Enable RLS on both tables.
- Grant SELECT/INSERT/UPDATE/DELETE to anon + authenticated: this is a
  single-tenant personal finance demo app with no sign-in screen, so all
  data is intentionally shared and writable by anyone using the app.
- Policies use USING(true)/WITH CHECK(true) for that reason.

3. Notes
- A CHECK constraint keeps `type` limited to income/expense and keeps
  amounts positive.
- A unique index on budgets.category makes upsert-style budget setting
  safe (one budget row per category).
*/

CREATE TABLE IF NOT EXISTS transactions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  type text NOT NULL CHECK (type IN ('income', 'expense')),
  amount numeric(12,2) NOT NULL CHECK (amount > 0),
  category text NOT NULL,
  description text,
  date date NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS budgets (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  category text NOT NULL UNIQUE,
  monthly_limit numeric(12,2) NOT NULL CHECK (monthly_limit > 0),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE budgets ENABLE ROW LEVEL SECURITY;

GRANT SELECT, INSERT, UPDATE, DELETE ON transactions TO anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON budgets TO anon, authenticated;

DROP POLICY IF EXISTS "Public read transactions" ON transactions;
CREATE POLICY "Public read transactions" ON transactions
  FOR SELECT TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "Public insert transactions" ON transactions;
CREATE POLICY "Public insert transactions" ON transactions
  FOR INSERT TO anon, authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "Public update transactions" ON transactions;
CREATE POLICY "Public update transactions" ON transactions
  FOR UPDATE TO anon, authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Public delete transactions" ON transactions;
CREATE POLICY "Public delete transactions" ON transactions
  FOR DELETE TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "Public read budgets" ON budgets;
CREATE POLICY "Public read budgets" ON budgets
  FOR SELECT TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "Public insert budgets" ON budgets;
CREATE POLICY "Public insert budgets" ON budgets
  FOR INSERT TO anon, authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "Public update budgets" ON budgets;
CREATE POLICY "Public update budgets" ON budgets
  FOR UPDATE TO anon, authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Public delete budgets" ON budgets;
CREATE POLICY "Public delete budgets" ON budgets
  FOR DELETE TO anon, authenticated USING (true);
