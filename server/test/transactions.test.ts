import assert from 'node:assert/strict';
import { once } from 'node:events';
import { mkdtempSync, rmSync } from 'node:fs';
import type { Server } from 'node:http';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { after, before, describe, it } from 'node:test';

const tempDir = mkdtempSync(join(tmpdir(), 'finance-api-test-'));
process.env.DATABASE_PATH = join(tempDir, 'test.db');

const { app } = await import('../src/app.js');
const { closeDatabase, db } = await import('../src/db.js');

type TransactionDto = {
  id: number;
  accountId: number;
  accountName: string;
  categoryId: number;
  categoryName: string;
  type: 'income' | 'expense';
  amount: number;
  description: string;
  transactionDate: string;
};

type HttpOptions = {
  method?: string;
  headers?: Record<string, string>;
  body?: string;
};

type ApiResult = {
  status: number;
  body: unknown;
};

type ErrorBody = {
  error: {
    code: string;
    message: string;
  };
};

type SummaryBody = {
  data: {
    income: number;
    expenses: number;
    transactionCount: number;
  };
};

const month = '2026-03';

let baseUrl = '';
let server: Server | undefined;
let bankAccountId = 0;
let cashAccountId = 0;
let incomeCategoryId = 0;
let expenseCategoryId = 0;
let createdId = 0;

async function api(path: string, options?: HttpOptions): Promise<ApiResult> {
  const response = await fetch(`${baseUrl}/api${path}`, options);
  const text = await response.text();

  return {
    status: response.status,
    body: text === '' ? null : (JSON.parse(text) as unknown),
  };
}

function jsonRequest(method: string, body: unknown): HttpOptions {
  return {
    method,
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  };
}

function errorCode(result: ApiResult): string {
  return (result.body as ErrorBody).error.code;
}

function transactionBody(overrides: Partial<TransactionDto> = {}) {
  return {
    accountId: bankAccountId,
    categoryId: incomeCategoryId,
    type: 'income',
    amount: 1_234_500,
    description: 'Ingreso de prueba',
    transactionDate: `${month}-10`,
    ...overrides,
  };
}

before(async () => {
  const insertAccount = db.prepare<[string, string, number]>(
    'INSERT INTO accounts (name, type, initial_balance) VALUES (?, ?, ?)',
  );
  const insertCategory = db.prepare<[string, string]>(
    'INSERT INTO categories (name, type) VALUES (?, ?)',
  );

  bankAccountId = Number(insertAccount.run('Banco', 'bank', 0).lastInsertRowid);
  cashAccountId = Number(insertAccount.run('Efectivo', 'cash', 0).lastInsertRowid);
  incomeCategoryId = Number(insertCategory.run('Salario', 'income').lastInsertRowid);
  expenseCategoryId = Number(insertCategory.run('Alimentación', 'expense').lastInsertRowid);

  const httpServer = app.listen(0, '127.0.0.1');
  await once(httpServer, 'listening');

  const address = httpServer.address();

  if (address === null || typeof address === 'string') {
    throw new Error('No se pudo obtener el puerto de prueba.');
  }

  server = httpServer;
  baseUrl = `http://127.0.0.1:${address.port}`;
});

after(async () => {
  if (server !== undefined) {
    const httpServer = server;

    await new Promise<void>((resolve, reject) => {
      httpServer.close((error) => {
        if (error) {
          reject(error);
          return;
        }

        resolve();
      });
    });
  }

  closeDatabase();
  rmSync(tempDir, { recursive: true, force: true });
});

describe('API de transacciones', () => {
  it('responde el estado de salud', async () => {
    const result = await api('/health');

    assert.equal(result.status, 200);
  });

  it('crea una transacción válida', async () => {
    const result = await api('/transactions', jsonRequest('POST', transactionBody()));

    assert.equal(result.status, 201);

    const created = (result.body as { data: TransactionDto }).data;

    assert.equal(created.accountId, bankAccountId);
    assert.equal(created.accountName, 'Banco');
    assert.equal(created.categoryId, incomeCategoryId);
    assert.equal(created.categoryName, 'Salario');
    assert.equal(created.type, 'income');
    assert.equal(created.amount, 1_234_500);
    assert.equal(created.description, 'Ingreso de prueba');
    assert.equal(created.transactionDate, `${month}-10`);
    assert.ok(Number.isInteger(created.id) && created.id > 0);

    createdId = created.id;
  });

  it('refleja la transacción en el listado y en el resumen', async () => {
    const list = await api(`/transactions?month=${month}`);

    assert.equal(list.status, 200);

    const rows = (list.body as { data: TransactionDto[] }).data;

    assert.equal(rows.length, 1);
    assert.equal(rows[0]?.id, createdId);

    const summary = await api(`/summary?month=${month}`);

    assert.equal(summary.status, 200);

    const data = (summary.body as SummaryBody).data;

    assert.equal(data.income, 1_234_500);
    assert.equal(data.expenses, 0);
    assert.equal(data.transactionCount, 1);
  });

  it('rechaza cuerpos inválidos', async () => {
    const invalidBodies: unknown[] = [
      {},
      [],
      transactionBody({ accountId: 0 }),
      transactionBody({ categoryId: 0 }),
      transactionBody({ type: 'otro' as unknown as 'income' }),
      transactionBody({ amount: 0 }),
      transactionBody({ amount: 10.5 }),
      transactionBody({ amount: '1000' as unknown as number }),
      transactionBody({ description: 'x'.repeat(201) }),
      transactionBody({ transactionDate: `${month}-32` }),
      transactionBody({ transactionDate: '2026-02-30' }),
      transactionBody({ transactionDate: '2026-3-10' }),
    ];

    for (const body of invalidBodies) {
      const result = await api('/transactions', jsonRequest('POST', body));

      assert.equal(result.status, 400);
      assert.equal(errorCode(result), 'VALIDATION_ERROR');
    }
  });

  it('rechaza referencias inexistentes', async () => {
    const missingAccount = await api(
      '/transactions',
      jsonRequest('POST', transactionBody({ accountId: 999_999 })),
    );

    assert.equal(missingAccount.status, 400);
    assert.equal(errorCode(missingAccount), 'ACCOUNT_NOT_FOUND');

    const missingCategory = await api(
      '/transactions',
      jsonRequest('POST', transactionBody({ categoryId: 999_999 })),
    );

    assert.equal(missingCategory.status, 400);
    assert.equal(errorCode(missingCategory), 'CATEGORY_NOT_FOUND');
  });

  it('rechaza una categoría de tipo distinto', async () => {
    const result = await api(
      '/transactions',
      jsonRequest('POST', transactionBody({ categoryId: expenseCategoryId })),
    );

    assert.equal(result.status, 400);
    assert.equal(errorCode(result), 'CATEGORY_TYPE_MISMATCH');
  });

  it('rechaza JSON mal formado', async () => {
    const result = await api('/transactions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: '{',
    });

    assert.equal(result.status, 400);
    assert.equal(errorCode(result), 'INVALID_JSON');
  });

  it('actualiza la transacción completa', async () => {
    const result = await api(
      `/transactions/${createdId}`,
      jsonRequest(
        'PUT',
        transactionBody({
          accountId: cashAccountId,
          amount: 222_000,
          description: 'Ingreso actualizado',
          transactionDate: `${month}-11`,
        }),
      ),
    );

    assert.equal(result.status, 200);

    const updated = (result.body as { data: TransactionDto }).data;

    assert.equal(updated.id, createdId);
    assert.equal(updated.accountId, cashAccountId);
    assert.equal(updated.accountName, 'Efectivo');
    assert.equal(updated.amount, 222_000);
    assert.equal(updated.description, 'Ingreso actualizado');
    assert.equal(updated.transactionDate, `${month}-11`);

    const summary = await api(`/summary?month=${month}`);
    const data = (summary.body as SummaryBody).data;

    assert.equal(data.income, 222_000);
    assert.equal(data.expenses, 0);
    assert.equal(data.transactionCount, 1);
  });

  it('no modifica nada si el PUT es inválido', async () => {
    const result = await api(
      `/transactions/${createdId}`,
      jsonRequest(
        'PUT',
        transactionBody({
          categoryId: expenseCategoryId,
          amount: 999_000,
        }),
      ),
    );

    assert.equal(result.status, 400);
    assert.equal(errorCode(result), 'CATEGORY_TYPE_MISMATCH');

    const list = await api(`/transactions?month=${month}`);
    const rows = (list.body as { data: TransactionDto[] }).data;
    const current = rows.find((row) => row.id === createdId);

    assert.equal(current?.amount, 222_000);
  });

  it('devuelve 404 al actualizar una transacción inexistente', async () => {
    const result = await api('/transactions/999999', jsonRequest('PUT', transactionBody()));

    assert.equal(result.status, 404);
    assert.equal(errorCode(result), 'TRANSACTION_NOT_FOUND');
  });

  it('rechaza identificadores inválidos', async () => {
    const putResult = await api('/transactions/abc', jsonRequest('PUT', transactionBody()));

    assert.equal(putResult.status, 400);
    assert.equal(errorCode(putResult), 'INVALID_ID');

    const deleteResult = await api('/transactions/0', { method: 'DELETE' });

    assert.equal(deleteResult.status, 400);
    assert.equal(errorCode(deleteResult), 'INVALID_ID');
  });

  it('elimina la transacción y responde 204', async () => {
    const result = await api(`/transactions/${createdId}`, { method: 'DELETE' });

    assert.equal(result.status, 204);
    assert.equal(result.body, null);
  });

  it('devuelve 404 al eliminar de nuevo', async () => {
    const result = await api(`/transactions/${createdId}`, { method: 'DELETE' });

    assert.equal(result.status, 404);
    assert.equal(errorCode(result), 'TRANSACTION_NOT_FOUND');
  });

  it('deja los totales del mes en cero', async () => {
    const list = await api(`/transactions?month=${month}`);

    assert.deepEqual((list.body as { data: TransactionDto[] }).data, []);

    const summary = await api(`/summary?month=${month}`);
    const data = (summary.body as SummaryBody).data;

    assert.equal(data.income, 0);
    assert.equal(data.expenses, 0);
    assert.equal(data.transactionCount, 0);
  });
});
