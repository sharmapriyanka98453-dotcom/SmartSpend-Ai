# Project memory

## Product intent & audience

- **SmartSpend AI** — AI-powered personal finance management web app (expenses, income, budgets, insights, reports).
- Tagline: "Spend Smarter. Save Better. Live Financially Free."
- Built as a college-student portfolio piece: must be fully functional (no mockups/fake buttons), production-worthy, and GitHub-ready.
- Audience: the student developer (demo/portfolio) and end users tracking personal finances; must work instantly via seeded demo data.

## Brand personality & voice

- Professional, trustworthy fintech tone — clean, confident, helpful.
- AI features framed as smart but transparent (rule-based insights, not black-box AI).
- Encouraging financial-wellness messaging (warnings framed as guidance).

## Visual design & UX direction

- Modern fintech dashboard aesthetic; green/blue/white professional palette.
- Dark and light themes with a theme toggle; smooth transitions and polish.
- Clean sidebar navigation (collapsible; adapts to mobile) plus topbar with theme toggle and Data menu.
- Card-based layout: stat cards (income, expenses, balance, monthly savings), interactive charts (income-vs-expense bars, category donut, savings trend line, forecast chart, weekly/monthly bars, category pie).
- Color-coded budget progress bars with on-track / near-limit / over-budget states.
- Shared transaction modal for income and expense CRUD; search + type/category filters on transactions.
- Destructive actions (reset all data) require confirmation.
- Responsive desktop/mobile; accessible labeled controls; Lucide icons for logos/imagery.

## Decisions, constraints & rationale

- Stack: Vite + React + TypeScript; Tailwind classes; `@/` path alias; lucide-react icons (per `.bolt/prompt` global instructions — no extra UI/icon packages).
- Persistence: Supabase database (single-tenant, anon-accessible schema) with row-level security enabled; no sign-in required.
- AI insights are rule-based (no paid API keys required): top category, savings rate, month-over-month comparison, recurring-expense detection, small-purchase flagging, saving suggestions, 3-month spending forecast from historical data.
- CSV download for transactions and reports; monthly and yearly report views.
- Demo data: 6 months of realistic seed data, loadable via Data menu; reset option clears everything.
- Input validation on amounts and dates; avoid exposing sensitive financial info.
- Delivery requirements met: README, .env.example, .gitignore, package.json, clean folder structure; passes type-check, lint, and production build with no errors.
- Keep the `.env.example` pattern (credentials in env vars, never hardcoded).

## Open questions & assumptions

- Single-user/no-auth is intentional for the portfolio scope; multi-user auth would be needed for real deployment.
- Forecast accuracy is limited by rule-based linear extrapolation; swapping in a real AI API later is possible but must keep the app functional without paid keys.
- Assumed category sets are fixed (expense: Food, Shopping, Travel, Education, Bills, Health, Other; income: Salary, Scholarship, Freelancing, Other); custom categories are not yet supported.