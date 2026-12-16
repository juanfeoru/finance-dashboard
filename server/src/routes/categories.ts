import express from 'express';
import { db } from '../db.js';

type CategoryRow = {
  id: number;
  name: string;
  type: 'income' | 'expense';
  created_at: string;
};

const listCategoriesSql = `
  SELECT id, name, type, created_at
  FROM categories
  ORDER BY CASE type WHEN 'income' THEN 0 ELSE 1 END, name COLLATE NOCASE
`;

export const categoriesRouter = express.Router();

categoriesRouter.get('/', (_req, res) => {
  const rows = db.prepare<[], CategoryRow>(listCategoriesSql).all();

  res.json({
    data: rows.map((row) => ({
      id: row.id,
      name: row.name,
      type: row.type,
      createdAt: row.created_at,
    })),
  });
});
