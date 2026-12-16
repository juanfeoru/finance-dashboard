import express from 'express';
import { db } from '../db.js';
import { getCurrentMonth, getMonthRange, parseOptionalMonth, shiftMonth } from '../validation.js';

type TotalsRow = {
  income: number;
  expenses: number;
  transaction_count: number;
};

type CategoryExpenseRow = {
  category_id: number;
  category_name: string;
  amount: number;
};

type TrendRow = {
  month: string;
  income: number;
  expenses: number;
};

const trendMonths = 6;

const totalsSql = `
  SELECT
    COALESCE(SUM(CASE WHEN type = 'income' THEN amount ELSE 0 END), 0) AS income,
    COALESCE(SUM(CASE WHEN type = 'expense' THEN amount ELSE 0 END), 0) AS expenses,
    COUNT(*) AS transaction_count
  FROM transactions
  WHERE transaction_date >= ? AND transaction_date < ?
`;

const expensesByCategorySql = `
  SELECT
    c.id AS category_id,
    c.name AS category_name,
    SUM(t.amount) AS amount
  FROM transactions t
  INNER JOIN categories c ON c.id = t.category_id
  WHERE t.type = 'expense'
    AND t.transaction_date >= ?
    AND t.transaction_date < ?
  GROUP BY c.id
  ORDER BY amount DESC, c.name COLLATE NOCASE
`;

const trendSql = `
  SELECT
    substr(transaction_date, 1, 7) AS month,
    COALESCE(SUM(CASE WHEN type = 'income' THEN amount ELSE 0 END), 0) AS income,
    COALESCE(SUM(CASE WHEN type = 'expense' THEN amount ELSE 0 END), 0) AS expenses
  FROM transactions
  WHERE transaction_date >= ? AND transaction_date < ?
  GROUP BY substr(transaction_date, 1, 7)
  ORDER BY month
`;

function roundOneDecimal(value: number): number {
  return Math.round(value * 10) / 10;
}

export const summaryRouter = express.Router();

summaryRouter.get('/', (req, res) => {
  const month = parseOptionalMonth(req.query.month) ?? getCurrentMonth();
  const { start, end } = getMonthRange(month);

  const totals = db.prepare<[string, string], TotalsRow>(totalsSql).get(start, end) ?? {
    income: 0,
    expenses: 0,
    transaction_count: 0,
  };

  const categoryRows = db
    .prepare<[string, string], CategoryExpenseRow>(expensesByCategorySql)
    .all(start, end);

  const trendStartMonth = shiftMonth(month, -(trendMonths - 1));
  const trendEndMonth = shiftMonth(month, 1);
  const trendRows = db
    .prepare<[string, string], TrendRow>(trendSql)
    .all(`${trendStartMonth}-01`, `${trendEndMonth}-01`);

  const trendByMonth = new Map(trendRows.map((row) => [row.month, row]));
  const monthlyTrend = Array.from({ length: trendMonths }, (_, index) => {
    const trendMonth = shiftMonth(trendStartMonth, index);
    const row = trendByMonth.get(trendMonth);

    return {
      month: trendMonth,
      income: row?.income ?? 0,
      expenses: row?.expenses ?? 0,
    };
  });

  const balance = totals.income - totals.expenses;
  const savingsRate = totals.income > 0 ? roundOneDecimal((balance / totals.income) * 100) : 0;

  res.json({
    data: {
      month,
      income: totals.income,
      expenses: totals.expenses,
      balance,
      savingsRate,
      transactionCount: totals.transaction_count,
      expensesByCategory: categoryRows.map((row) => ({
        categoryId: row.category_id,
        categoryName: row.category_name,
        amount: row.amount,
        percentage: totals.expenses > 0 ? roundOneDecimal((row.amount / totals.expenses) * 100) : 0,
      })),
      monthlyTrend,
    },
  });
});
