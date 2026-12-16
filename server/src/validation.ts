import { AppError } from './errors.js';

export type TransactionType = 'income' | 'expense';

const monthPattern = /^\d{4}-(0[1-9]|1[0-2])$/;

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

export function parseOptionalTransactionType(value: unknown): TransactionType | undefined {
  if (value === undefined) {
    return undefined;
  }

  if (value !== 'income' && value !== 'expense') {
    throw new AppError(400, 'INVALID_QUERY', 'El parámetro type debe ser income o expense.');
  }

  return value;
}
