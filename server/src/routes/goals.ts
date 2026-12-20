import express from 'express';
import { db } from '../db.js';
import { AppError } from '../errors.js';
import { parseGoalInput, parseIdParam } from '../validation.js';

type GoalRow = {
  id: number;
  name: string;
  target_amount: number;
  current_amount: number;
  target_date: string | null;
  created_at: string;
  updated_at: string;
};

const goalSelectSql = `
  SELECT
    id,
    name,
    target_amount,
    current_amount,
    target_date,
    created_at,
    updated_at
  FROM savings_goals
`;

export const goalsRouter = express.Router();

function mapGoal(row: GoalRow) {
  return {
    id: row.id,
    name: row.name,
    targetAmount: row.target_amount,
    currentAmount: row.current_amount,
    targetDate: row.target_date,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function getGoalRow(id: number): GoalRow | undefined {
  return db.prepare<[number], GoalRow>(`${goalSelectSql} WHERE id = ?`).get(id);
}

goalsRouter.get('/', (_req, res) => {
  const rows = db
    .prepare<[], GoalRow>(
      `
      ${goalSelectSql}
      ORDER BY (target_date IS NULL), target_date ASC, id ASC
    `,
    )
    .all();

  res.json({ data: rows.map(mapGoal) });
});

goalsRouter.post('/', (req, res) => {
  const input = parseGoalInput(req.body);

  const result = db
    .prepare<[string, number, number, string | null]>(
      `
      INSERT INTO savings_goals (name, target_amount, current_amount, target_date)
      VALUES (?, ?, ?, ?)
    `,
    )
    .run(input.name, input.targetAmount, input.currentAmount, input.targetDate);

  const created = getGoalRow(Number(result.lastInsertRowid));

  if (created === undefined) {
    throw new AppError(500, 'INTERNAL_ERROR', 'No se pudo recuperar la meta creada.');
  }

  res.status(201).json({ data: mapGoal(created) });
});

goalsRouter.put('/:id', (req, res) => {
  const id = parseIdParam(req.params.id, 'id');
  const existing = db
    .prepare<[number], { id: number }>('SELECT id FROM savings_goals WHERE id = ?')
    .get(id);

  if (existing === undefined) {
    throw new AppError(404, 'GOAL_NOT_FOUND', `La meta ${id} no existe.`);
  }

  const input = parseGoalInput(req.body);

  db.prepare<[string, number, number, string | null, number]>(
    `
    UPDATE savings_goals
    SET name = ?,
        target_amount = ?,
        current_amount = ?,
        target_date = ?,
        updated_at = datetime('now')
    WHERE id = ?
  `,
  ).run(input.name, input.targetAmount, input.currentAmount, input.targetDate, id);

  const updated = getGoalRow(id);

  if (updated === undefined) {
    throw new AppError(404, 'GOAL_NOT_FOUND', `La meta ${id} no existe.`);
  }

  res.json({ data: mapGoal(updated) });
});

goalsRouter.delete('/:id', (req, res) => {
  const id = parseIdParam(req.params.id, 'id');
  const result = db.prepare<[number]>('DELETE FROM savings_goals WHERE id = ?').run(id);

  if (result.changes === 0) {
    throw new AppError(404, 'GOAL_NOT_FOUND', `La meta ${id} no existe.`);
  }

  res.status(204).send();
});
