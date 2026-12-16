import express from 'express';
import { db } from '../db.js';
import { AppError } from '../errors.js';
import {
  getMonthRange,
  parseIdParam,
  parseOptionalId,
  parseOptionalMonth,
  parseOptionalTransactionType,
  parseTransactionInput,
} from '../validation.js';
import type { TransactionInput, TransactionType } from '../validation.js';

type TransactionRow = {
  id: number;
  account_id: number;
  account_name: string;
  category_id: number;
  category_name: string;
  type: TransactionType;
  amount: number;
  description: string;
  transaction_date: string;
  created_at: string;
  updated_at: string;
};

type AccountReferenceRow = {
  id: number;
};

type CategoryReferenceRow = {
  id: number;
  name: string;
  type: TransactionType;
};

const transactionSelectSql = `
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
`;

export const transactionsRouter = express.Router();

function mapTransaction(row: TransactionRow) {
  return {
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
  };
}

function getTransactionRow(id: number): TransactionRow | undefined {
  return db.prepare<[number], TransactionRow>(`${transactionSelectSql} WHERE t.id = ?`).get(id);
}

function assertTransactionReferences(input: TransactionInput): void {
  const account = db
    .prepare<[number], AccountReferenceRow>('SELECT id FROM accounts WHERE id = ?')
    .get(input.accountId);

  if (account === undefined) {
    throw new AppError(400, 'ACCOUNT_NOT_FOUND', `La cuenta ${input.accountId} no existe.`);
  }

  const category = db
    .prepare<[number], CategoryReferenceRow>('SELECT id, name, type FROM categories WHERE id = ?')
    .get(input.categoryId);

  if (category === undefined) {
    throw new AppError(400, 'CATEGORY_NOT_FOUND', `La categoría ${input.categoryId} no existe.`);
  }

  if (category.type !== input.type) {
    throw new AppError(
      400,
      'CATEGORY_TYPE_MISMATCH',
      `La categoría "${category.name}" no corresponde al tipo ${input.type}.`,
    );
  }
}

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
    ${transactionSelectSql}
    ${whereClause}
    ORDER BY t.transaction_date DESC, t.id DESC
  `;

  const rows = db.prepare<Array<string | number>, TransactionRow>(listSql).all(...params);

  res.json({ data: rows.map(mapTransaction) });
});

transactionsRouter.post('/', (req, res) => {
  const input = parseTransactionInput(req.body);
  assertTransactionReferences(input);

  const result = db
    .prepare<[number, number, TransactionType, number, string, string]>(
      `
      INSERT INTO transactions (account_id, category_id, type, amount, description, transaction_date)
      VALUES (?, ?, ?, ?, ?, ?)
    `,
    )
    .run(
      input.accountId,
      input.categoryId,
      input.type,
      input.amount,
      input.description,
      input.transactionDate,
    );

  const created = getTransactionRow(Number(result.lastInsertRowid));

  if (created === undefined) {
    throw new AppError(500, 'INTERNAL_ERROR', 'No se pudo recuperar la transacción creada.');
  }

  res.status(201).json({ data: mapTransaction(created) });
});

transactionsRouter.put('/:id', (req, res) => {
  const id = parseIdParam(req.params.id, 'id');
  const existing = db
    .prepare<[number], { id: number }>('SELECT id FROM transactions WHERE id = ?')
    .get(id);

  if (existing === undefined) {
    throw new AppError(404, 'TRANSACTION_NOT_FOUND', `La transacción ${id} no existe.`);
  }

  const input = parseTransactionInput(req.body);
  assertTransactionReferences(input);

  db.prepare<[number, number, TransactionType, number, string, string, number]>(
    `
    UPDATE transactions
    SET account_id = ?,
        category_id = ?,
        type = ?,
        amount = ?,
        description = ?,
        transaction_date = ?,
        updated_at = datetime('now')
    WHERE id = ?
  `,
  ).run(
    input.accountId,
    input.categoryId,
    input.type,
    input.amount,
    input.description,
    input.transactionDate,
    id,
  );

  const updated = getTransactionRow(id);

  if (updated === undefined) {
    throw new AppError(404, 'TRANSACTION_NOT_FOUND', `La transacción ${id} no existe.`);
  }

  res.json({ data: mapTransaction(updated) });
});

transactionsRouter.delete('/:id', (req, res) => {
  const id = parseIdParam(req.params.id, 'id');
  const result = db.prepare<[number]>('DELETE FROM transactions WHERE id = ?').run(id);

  if (result.changes === 0) {
    throw new AppError(404, 'TRANSACTION_NOT_FOUND', `La transacción ${id} no existe.`);
  }

  res.status(204).send();
});
