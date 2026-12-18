export type TransactionType = 'income' | 'expense';

export type AccountType = 'cash' | 'bank' | 'savings';

export type CategoryExpense = {
  categoryId: number;
  categoryName: string;
  amount: number;
  percentage: number;
};

export type TrendPoint = {
  month: string;
  income: number;
  expenses: number;
};

export type Summary = {
  month: string;
  income: number;
  expenses: number;
  balance: number;
  savingsRate: number;
  transactionCount: number;
  expensesByCategory: CategoryExpense[];
  monthlyTrend: TrendPoint[];
};

export type Transaction = {
  id: number;
  accountId: number;
  accountName: string;
  categoryId: number;
  categoryName: string;
  type: TransactionType;
  amount: number;
  description: string;
  transactionDate: string;
  createdAt: string;
  updatedAt: string;
};

export type Account = {
  id: number;
  name: string;
  type: AccountType;
  initialBalance: number;
  balance: number;
  createdAt: string;
  updatedAt: string;
};

export type Category = {
  id: number;
  name: string;
  type: TransactionType;
  createdAt: string;
};

export type TransactionFilters = {
  month?: string;
  type?: TransactionType;
  accountId?: number;
  categoryId?: number;
};

type ApiErrorPayload = {
  code: string;
  message: string;
};

export class ApiError extends Error {
  readonly status: number;
  readonly code: string;

  constructor(status: number, code: string, message: string) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function parseApiErrorPayload(value: unknown): ApiErrorPayload | undefined {
  if (!isRecord(value) || !isRecord(value.error)) {
    return undefined;
  }

  const { code, message } = value.error;

  if (typeof code !== 'string' || typeof message !== 'string') {
    return undefined;
  }

  return { code, message };
}

async function getData<T>(path: string, signal?: AbortSignal): Promise<T> {
  let response: Response;

  try {
    response = await fetch(`/api${path}`, { signal });
  } catch (error) {
    if (error instanceof Error && error.name === 'AbortError') {
      throw error;
    }

    throw new ApiError(
      0,
      'NETWORK_ERROR',
      'No se pudo conectar con el servidor. Inténtalo de nuevo.',
    );
  }

  const text = await response.text();

  let payload: unknown;

  if (text !== '') {
    try {
      payload = JSON.parse(text) as unknown;
    } catch {
      payload = undefined;
    }
  }

  if (!response.ok) {
    const apiError = parseApiErrorPayload(payload);

    if (apiError !== undefined) {
      throw new ApiError(response.status, apiError.code, apiError.message);
    }

    throw new ApiError(
      response.status,
      'HTTP_ERROR',
      `La solicitud falló con estado ${response.status}.`,
    );
  }

  if (!isRecord(payload) || !('data' in payload)) {
    throw new ApiError(
      response.status,
      'INVALID_RESPONSE',
      'La respuesta de la API no tiene el formato esperado.',
    );
  }

  return payload.data as T;
}

export function getSummary(month: string, signal?: AbortSignal): Promise<Summary> {
  return getData<Summary>(`/summary?month=${encodeURIComponent(month)}`, signal);
}

export function getTransactions(
  filters: TransactionFilters = {},
  signal?: AbortSignal,
): Promise<Transaction[]> {
  const params = new URLSearchParams();

  if (filters.month !== undefined) {
    params.set('month', filters.month);
  }

  if (filters.type !== undefined) {
    params.set('type', filters.type);
  }

  if (filters.accountId !== undefined) {
    params.set('accountId', String(filters.accountId));
  }

  if (filters.categoryId !== undefined) {
    params.set('categoryId', String(filters.categoryId));
  }

  const query = params.toString();

  return getData<Transaction[]>(`/transactions${query === '' ? '' : `?${query}`}`, signal);
}

export function getAccounts(signal?: AbortSignal): Promise<Account[]> {
  return getData<Account[]>('/accounts', signal);
}

export function getCategories(signal?: AbortSignal): Promise<Category[]> {
  return getData<Category[]>('/categories', signal);
}
