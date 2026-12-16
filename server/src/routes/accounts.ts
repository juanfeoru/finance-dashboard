import express from 'express';
import { db } from '../db.js';

type AccountRow = {
  id: number;
  name: string;
  type: 'cash' | 'bank' | 'savings';
  initial_balance: number;
  balance: number;
  created_at: string;
  updated_at: string;
};

const listAccountsSql = `
  SELECT
    a.id,
    a.name,
    a.type,
    a.initial_balance,
    a.initial_balance
      + COALESCE(SUM(CASE WHEN t.type = 'income' THEN t.amount ELSE 0 END), 0)
      - COALESCE(SUM(CASE WHEN t.type = 'expense' THEN t.amount ELSE 0 END), 0) AS balance,
    a.created_at,
    a.updated_at
  FROM accounts a
  LEFT JOIN transactions t ON t.account_id = a.id
  GROUP BY a.id
  ORDER BY a.id
`;

export const accountsRouter = express.Router();

accountsRouter.get('/', (_req, res) => {
  const rows = db.prepare<[], AccountRow>(listAccountsSql).all();

  res.json({
    data: rows.map((row) => ({
      id: row.id,
      name: row.name,
      type: row.type,
      initialBalance: row.initial_balance,
      balance: row.balance,
      createdAt: row.created_at,
      updatedAt: row.updated_at,
    })),
  });
});
