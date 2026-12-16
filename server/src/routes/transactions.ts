import express from 'express';
import { db } from '../db.js';
import {
  getMonthRange,
  parseOptionalId,
  parseOptionalMonth,
  parseOptionalTransactionType,
} from '../validation.js';

type TransactionRow = {
  id: number;
  account_id: number;
  account_name: string;
  category_id: number;
  category_name: string;
  type: 'income' | 'expense';
  amount: number;
  description: string;
  transaction_date: string;
  created_at: string;
  updated_at: string;
};

export const transactionsRouter = express.Router();

transactionsRouter.get('/', (req, res) => {
  const month = parseOptionalMonth(req.query.month);
  const type = parseOptionalTransactionType(req.query.type);
  const accountId = parseOptionalId(req.query.accountId, 'accountId');
  const categoryId = parseOptionalId(req.query.categoryId, 'categoryId');

  const conditions: string[] = [];
  const params: Array<string | number> = [];

  if (month !== undefined) {
    const { start, end } = getMonthRange(month);
    conditions.push('t.transaction_date >= ? AND t.transaction_date < ?');
    params.push(start, end);
  }

  if (type !== undefined) {
    conditions.push('t.type = ?');
    params.push(type);
  }

  if (accountId !== undefined) {
    conditions.push('t.account_id = ?');
    params.push(accountId);
  }

  if (categoryId !== undefined) {
    conditions.push('t.category_id = ?');
    params.push(categoryId);
  }

  const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';

  const listSql = `
    SELECT
      t.id,
      t.account_id,
      a.name AS account_name,
      t.category_id,
      c.name AS category_name,
      t.type,
      t.amount,
      t.description,
      t.transaction_date,
      t.created_at,
      t.updated_at
    FROM transactions t
    INNER JOIN accounts a ON a.id = t.account_id
    INNER JOIN categories c ON c.id = t.category_id
    ${whereClause}
    ORDER BY t.transaction_date DESC, t.id DESC
  `;

  const rows = db.prepare<Array<string | number>, TransactionRow>(listSql).all(...params);

  res.json({
    data: rows.map((row) => ({
      id: row.id,
      accountId: row.account_id,
      accountName: row.account_name,
      categoryId: row.category_id,
      categoryName: row.category_name,
      type: row.type,
      amount: row.amount,
      description: row.description,
      transactionDate: row.transaction_date,
      createdAt: row.created_at,
      updatedAt: row.updated_at,
    })),
  });
});
