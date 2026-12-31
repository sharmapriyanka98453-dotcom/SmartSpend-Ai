# SmartSpend AI

**Spend Smarter. Save Better. Live Financially Free.**

SmartSpend AI is a modern, AI-powered personal finance manager built with React, TypeScript, and Supabase. Track income and expenses, set monthly budgets, visualize spending with interactive charts, and get personalized rule-based AI insights and spending forecasts — no external AI API key required.

## Features

- **Dashboard** — total income, total expenses, current balance, and monthly savings at a glance, with an interactive 6-month income-vs-expense chart, category breakdown donut, net savings trend, and recent transactions.
- **Expense & Income Management** — add, edit, and delete transactions with amount, date, category (Food, Shopping, Travel, Education, Bills, Health, Other — plus Salary, Scholarship, Freelancing for income), and description. Search and filter by type or category.
- **Smart AI Insights** — rule-based analysis that runs entirely in the browser: identifies your highest spending category, tracks your savings rate, compares month-over-month patterns, detects recurring expenses, flags small frequent purchases, suggests concrete savings, and forecasts the next 3 months of spending with a weighted moving average.
- **Budget Management** — set monthly limits per category, with progress bars and on-track / almost-there / over-budget warnings.
- **Reports** — monthly and yearly views with interactive bar and pie charts, plus CSV download of any report period.
- **Dark & light themes**, responsive layout, and demo data with a full reset option.

## Tech Stack

- [React 18](https://react.dev) + [TypeScript](https://www.typescriptlang.org)
- [Vite](https://vitejs.dev) for the dev server and builds
- [Tailwind CSS](https://tailwindcss.com) for styling
- [Recharts](https://recharts.org) for interactive charts
- [Lucide React](https://lucide.dev) for icons
- [Supabase](https://supabase.com) (Postgres) for persistent data storage, with Row Level Security enabled

## Getting Started

### 1. Set up the database

Create a free project at [supabase.com](https://supabase.com), then run the migration SQL found in `supabase/migrations/` in the Supabase SQL editor (or via the Supabase CLI). It creates the `transactions` and `budgets` tables with Row Level Security policies.

### 2. Configure environment variables

Copy `.env.example` to `.env` and fill in your project values from the Supabase dashboard (Settings → API):

```
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key
```

### 3. Install and run

```bash
npm install
npm run dev
```

Open the printed local URL (usually http://localhost:5173). Use the **Data** menu to load demo data and explore every feature.

### 4. Build for production

```bash
npm run build
npm run preview
```

## Project Structure

```
smartspend-ai/
├── index.html
├── package.json
├── tailwind.config.js
├── vite.config.ts
├── .env.example
├── supabase/
│   └── migrations/          # Database schema + RLS policies
└── src/
    ├── main.tsx             # Entry point
    ├── App.tsx              # App shell + page routing
    ├── index.css            # Tailwind + design tokens
    ├── components/          # Reusable UI (modal, form, shell)
    ├── lib/                 # Supabase client, hooks, types,
    │                        # finance helpers, insights engine,
    │                        # demo data, theme
    └── pages/               # Dashboard, Transactions, AI Insights,
                             # Budgets, Reports
```

## Security Notes

- All tables have Row Level Security enabled with explicit policies.
- Input is validated client-side (positive amounts, no future dates) and constrained in the database (positive amounts, transaction type check).
- Only the anon key is used in the browser — no service keys are exposed.

## License

MIT — free to use for learning and portfolios.
