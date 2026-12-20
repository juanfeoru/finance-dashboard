import { AppError } from './errors.js';

export type TransactionType = 'income' | 'expense';

export type TransactionInput = {
  accountId: number;
  categoryId: number;
  type: TransactionType;
  amount: number;
  description: string;
  transactionDate: string;
};

export type GoalInput = {
  name: string;
  targetAmount: number;
  currentAmount: number;
  targetDate: string | null;
};

const monthPattern = /^\d{4}-(0[1-9]|1[0-2])$/;
const isoDatePattern = /^(19|20)\d{2}-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/;

export function parseOptionalMonth(value: unknown): string | undefined {
  if (value === undefined) {
    return undefined;
  }

  if (typeof value !== 'string' || !monthPattern.test(value)) {
    throw new AppError(400, 'INVALID_MONTH', 'El parámetro month debe tener formato YYYY-MM.');
  }

  return value;
}

export function getCurrentMonth(): string {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
}

export function shiftMonth(month: string, delta: number): string {
  const year = Number(month.slice(0, 4));
  const monthIndex = Number(month.slice(5, 7)) - 1;
  const date = new Date(year, monthIndex + delta, 1);
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
}

export function getMonthRange(month: string): { start: string; end: string } {
  return {
    start: `${month}-01`,
    end: `${shiftMonth(month, 1)}-01`,
  };
}

export function parseOptionalId(value: unknown, field: string): number | undefined {
  if (value === undefined) {
    return undefined;
  }

  if (typeof value !== 'string' || !/^[1-9]\d*$/.test(value)) {
    throw new AppError(400, 'INVALID_QUERY', `El parámetro ${field} debe ser un entero positivo.`);
  }

  return Number(value);
}

export function parseIdParam(value: string | undefined, field: string): number {
  if (value === undefined || !/^[1-9]\d*$/.test(value)) {
    throw new AppError(400, 'INVALID_ID', `El parámetro ${field} debe ser un entero positivo.`);
  }

  return Number(value);
}

export function parseOptionalTransactionType(value: unknown): TransactionType | undefined {
  if (value === undefined) {
    return undefined;
  }

  if (value !== 'income' && value !== 'expense') {
    throw new AppError(400, 'INVALID_QUERY', 'El parámetro type debe ser income o expense.');
  }

  return value;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isValidIsoDate(value: string): boolean {
  if (!isoDatePattern.test(value)) {
    return false;
  }

  const year = Number(value.slice(0, 4));
  const month = Number(value.slice(5, 7));
  const day = Number(value.slice(8, 10));
  const date = new Date(Date.UTC(year, month - 1, day));

  return (
    date.getUTCFullYear() === year && date.getUTCMonth() === month - 1 && date.getUTCDate() === day
  );
}

export function parseTransactionInput(value: unknown): TransactionInput {
  if (!isRecord(value)) {
    throw new AppError(400, 'VALIDATION_ERROR', 'El cuerpo debe ser un objeto JSON.');
  }

  const accountId = value.accountId;
  if (typeof accountId !== 'number' || !Number.isInteger(accountId) || accountId <= 0) {
    throw new AppError(400, 'VALIDATION_ERROR', 'accountId debe ser un entero positivo.');
  }

  const categoryId = value.categoryId;
  if (typeof categoryId !== 'number' || !Number.isInteger(categoryId) || categoryId <= 0) {
    throw new AppError(400, 'VALIDATION_ERROR', 'categoryId debe ser un entero positivo.');
  }

  const type = value.type;
  if (type !== 'income' && type !== 'expense') {
    throw new AppError(400, 'VALIDATION_ERROR', 'type debe ser income o expense.');
  }

  const amount = value.amount;
  if (typeof amount !== 'number' || !Number.isSafeInteger(amount) || amount <= 0) {
    throw new AppError(400, 'VALIDATION_ERROR', 'amount debe ser un entero positivo en pesos.');
  }

  let description = '';
  if (value.description !== undefined) {
    if (typeof value.description !== 'string') {
      throw new AppError(400, 'VALIDATION_ERROR', 'description debe ser texto.');
    }

    description = value.description.trim();
    if (description.length > 200) {
      throw new AppError(
        400,
        'VALIDATION_ERROR',
        'description no puede superar los 200 caracteres.',
      );
    }
  }

  const transactionDate = value.transactionDate;
  if (typeof transactionDate !== 'string' || !isValidIsoDate(transactionDate)) {
    throw new AppError(
      400,
      'VALIDATION_ERROR',
      'transactionDate debe ser una fecha válida con formato YYYY-MM-DD.',
    );
  }

  return { accountId, categoryId, type, amount, description, transactionDate };
}

export function parseGoalInput(value: unknown): GoalInput {
  if (!isRecord(value)) {
    throw new AppError(400, 'VALIDATION_ERROR', 'El cuerpo debe ser un objeto JSON.');
  }

  const name = value.name;
  if (typeof name !== 'string' || name.trim() === '') {
    throw new AppError(400, 'VALIDATION_ERROR', 'name debe ser texto no vacío.');
  }

  const trimmedName = name.trim();
  if (trimmedName.length > 100) {
    throw new AppError(400, 'VALIDATION_ERROR', 'name no puede superar los 100 caracteres.');
  }

  const targetAmount = value.targetAmount;
  if (
    typeof targetAmount !== 'number' ||
    !Number.isSafeInteger(targetAmount) ||
    targetAmount <= 0
  ) {
    throw new AppError(400, 'VALIDATION_ERROR', 'targetAmount debe ser un entero positivo.');
  }

  let currentAmount = 0;
  if (value.currentAmount !== undefined) {
    if (
      typeof value.currentAmount !== 'number' ||
      !Number.isSafeInteger(value.currentAmount) ||
      value.currentAmount < 0
    ) {
      throw new AppError(
        400,
        'VALIDATION_ERROR',
        'currentAmount debe ser un entero mayor o igual a 0.',
      );
    }

    currentAmount = value.currentAmount;
  }

  let targetDate: string | null = null;
  if (value.targetDate !== undefined && value.targetDate !== null && value.targetDate !== '') {
    if (typeof value.targetDate !== 'string' || !isValidIsoDate(value.targetDate)) {
      throw new AppError(
        400,
        'VALIDATION_ERROR',
        'targetDate debe ser una fecha válida con formato YYYY-MM-DD o null.',
      );
    }

    targetDate = value.targetDate;
  }

  return { name: trimmedName, targetAmount, currentAmount, targetDate };
}
