import {
  categoryTotals,
  currentMonthKey,
  monthKey,
  monthLabel,
  monthlySeries,
  sumBy,
  transactionsForMonth,
} from './finance';
import type { Transaction } from './types';

export interface Insight {
  kind: 'info' | 'positive' | 'warning' | 'danger';
  title: string;
  body: string;
}

export interface ForecastPoint {
  label: string;
  expense: number | null; // historical actuals
  actual: number | null;
  forecast?: number;
}

export function generateInsights(
  transactions: Transaction[],
  budgets: { category: string; monthly_limit: number }[],
): Insight[] {
  const insights: Insight[] = [];
  if (transactions.length === 0) {
    return [
      {
        kind: 'info',
        title: 'No data yet',
        body: 'Add some transactions to unlock personalized spending insights and forecasts.',
      },
    ];
  }

  const expenses = transactions.filter((t) => t.type === 'expense');
  const thisMonth = currentMonthKey();
  const monthRows = transactionsForMonth(transactions, thisMonth);
  const monthExpense = sumBy(monthRows, 'expense');
  const monthIncome = sumBy(monthRows, 'income');

  // 1. Highest spending category (all-time and this month)
  const allTotals = categoryTotals(transactions, 'expense');
  if (allTotals.length > 0) {
    const top = allTotals[0];
    const share =
      sumBy(transactions, 'expense') > 0
        ? Math.round((top.total / sumBy(transactions, 'expense')) * 100)
        : 0;
    insights.push({
      kind: share > 40 ? 'warning' : 'info',
      title: `Top spending category: ${top.category}`,
      body:
        `${top.category} accounts for ${share}% of your total spending. ` +
        (share > 40
          ? 'That is a large share — trimming it even slightly would free up real money each month.'
          : 'Keeping it under 40% of total spending is a healthy balance.'),
    });
  }

  // 2. Savings rate this month
  if (monthExpense > 0 || monthIncome > 0) {
    if (monthIncome === 0) {
      insights.push({
        kind: 'warning',
        title: 'No income recorded this month',
        body: 'You have expenses this month but no income logged. Add your income so the app can measure your real savings rate.',
      });
    } else {
      const rate = ((monthIncome - monthExpense) / monthIncome) * 100;
      if (rate >= 20) {
        insights.push({
          kind: 'positive',
          title: `Strong savings rate: ${rate.toFixed(0)}%`,
          body: `You kept ${rate.toFixed(0)}% of your income this month — above the 20% benchmark. Consider automating the surplus into savings.`,
        });
      } else if (rate >= 0) {
        insights.push({
          kind: 'info',
          title: `Savings rate: ${rate.toFixed(0)}%`,
          body: `You are saving ${rate.toFixed(0)}% of income this month. Aim for 20%: review the largest expense category below for easy cuts.`,
        });
      } else {
        insights.push({
          kind: 'danger',
          title: 'Spending exceeds income',
          body: `This month you spent more than you earned by the difference shown on your dashboard. Look for one-off costs you can avoid repeating.`,
        });
      }
    }
  }

  // 3. Category concentration vs prior month (pattern analysis)
  const prev = new Date();
  prev.setMonth(prev.getMonth() - 1);
  const prevKey = `${prev.getFullYear()}-${String(prev.getMonth() + 1).padStart(2, '0')}`;
  const prevRows = transactionsForMonth(transactions, prevKey);
  if (prevRows.length > 0 && monthRows.length > 0) {
    const prevExpense = sumBy(prevRows, 'expense');
    const diff = prevExpense > 0 ? ((monthExpense - prevExpense) / prevExpense) * 100 : 0;
    if (diff > 15) {
      insights.push({
        kind: 'warning',
        title: `Spending up ${diff.toFixed(0)}% vs last month`,
        body: `You spent ${monthExpense.toFixed(2)} this month versus ${prevExpense.toFixed(2)} last month. Compare the two in Reports to find what grew.`,
      });
    } else if (diff < -15) {
      insights.push({
        kind: 'positive',
        title: `Spending down ${Math.abs(diff).toFixed(0)}% vs last month`,
        body: `Nice work — you cut spending by ${Math.abs(diff).toFixed(0)}% compared to last month. Keep the habit going.`,
      });
    } else {
      insights.push({
        kind: 'info',
        title: 'Stable spending pattern',
        body: 'Your spending this month is close to last month — steady patterns are easier to budget around.',
      });
    }
  }

  // 4. Recurring-looking expense detection (same description, 2+ months)
  const descMonths = new Map<string, Set<string>>();
  for (const t of expenses) {
    if (!t.description) continue;
    const key = t.description.trim().toLowerCase();
    if (key.length < 3) continue;
    if (!descMonths.has(key)) descMonths.set(key, new Set());
    descMonths.get(key)!.add(monthKey(t.date));
  }
  const recurring = [...descMonths.entries()].filter(([, m]) => m.size >= 2);
  if (recurring.length > 0) {
    const example = recurring[0][0];
    insights.push({
      kind: 'info',
      title: `${recurring.length} recurring expense${recurring.length > 1 ? 's' : ''} detected`,
      body: `Items like "${example}" appear in multiple months. Recurring costs are the best candidates for switching to a cheaper plan or canceling.`,
    });
  }

  // 5. Small frequent purchases (latte-factor)
  const small = expenses.filter((t) => t.amount < 15);
  if (small.length >= 8) {
    const total = small.reduce((s, t) => s + t.amount, 0);
    insights.push({
      kind: 'warning',
      title: `${small.length} small purchases under $15`,
      body: `Small frequent purchases add up to ${total.toFixed(2)} so far. Batch them or set a weekly cap to reclaim a chunk of your budget.`,
    });
  }

  // 6. Budget-driven suggestions
  for (const b of budgets) {
    const spent = monthRows
      .filter((t) => t.type === 'expense' && t.category === b.category)
      .reduce((s, t) => s + t.amount, 0);
    if (spent > b.monthly_limit) {
      insights.push({
        kind: 'danger',
        title: `${b.category} budget exceeded`,
        body: `You are over your ${b.category} budget. Pausing this category for the rest of the month gets you back on track.`,
      });
    } else if (b.monthly_limit > 0 && spent > b.monthly_limit * 0.8) {
      insights.push({
        kind: 'warning',
        title: `${b.category} budget almost used`,
        body: `You have used ${((spent / b.monthly_limit) * 100).toFixed(0)}% of your ${b.category} budget with the month still running. Slow spending here.`,
      });
    }
  }

  // 7. Simple actionable saving suggestion from biggest category
  if (allTotals.length > 0) {
    const top = allTotals[0];
    const suggestion = top.total * 0.15;
    insights.push({
      kind: 'info',
      title: 'AI saving suggestion',
      body: `Trimming ${top.category} by 15% would save about ${suggestion.toFixed(2)} so far — roughly ${suggestion.toFixed(2)} per comparable period. Try cooking at home, using student discounts, or sharing subscriptions.`,
    });
  }

  return insights;
}

export function forecastNextMonths(
  transactions: Transaction[],
  monthsBack = 6,
  monthsAhead = 3,
): { series: ForecastPoint[]; nextMonthEstimate: number | null } {
  const series = monthlySeries(transactions, monthsBack);
  const past = series.filter((m) => m.expense > 0 || m.income > 0);

  let estimate: number | null = null;
  if (past.length >= 2) {
    // Weighted moving average: recent months matter more (rule-based AI)
    const weights = past.map((_, i) => i + 1);
    const wSum = weights.reduce((a, b) => a + b, 0);
    estimate = past.reduce((s, m, i) => s + m.expense * weights[i], 0) / wSum;
  } else if (past.length === 1) {
    estimate = past[0].expense;
  }

  const out: ForecastPoint[] = series.map((m) => ({
    label: m.label,
    expense: m.expense,
    actual: m.expense,
  }));

  if (estimate != null) {
    const now = new Date();
    for (let i = 1; i <= monthsAhead; i++) {
      const d = new Date(now.getFullYear(), now.getMonth() + i, 1);
      const label = monthLabel(
        `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`,
      );
      out.push({
        label,
        expense: null,
        actual: null,
        forecast: Math.max(0, Math.round(estimate * 100) / 100),
      });
    }
  }

  return { series: out, nextMonthEstimate: estimate };
}
