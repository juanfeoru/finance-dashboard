import assert from 'node:assert/strict';
import { once } from 'node:events';
import { mkdtempSync, rmSync } from 'node:fs';
import type { Server } from 'node:http';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { after, before, describe, it } from 'node:test';

const tempDir = mkdtempSync(join(tmpdir(), 'finance-goals-test-'));
process.env.DATABASE_PATH = join(tempDir, 'test.db');

const { app } = await import('../src/app.js');
const { closeDatabase } = await import('../src/db.js');

type GoalDto = {
  id: number;
  name: string;
  targetAmount: number;
  currentAmount: number;
  targetDate: string | null;
  createdAt: string;
  updatedAt: string;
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

let baseUrl = '';
let server: Server | undefined;
let firstGoalId = 0;
let secondGoalId = 0;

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

before(async () => {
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

describe('API de metas de ahorro', () => {
  it('empieza con la lista vacía', async () => {
    const result = await api('/goals');

    assert.equal(result.status, 200);
    assert.deepEqual(result.body, { data: [] });
  });

  it('crea una meta sin fecha ni ahorro previo', async () => {
    const result = await api(
      '/goals',
      jsonRequest('POST', { name: 'Fondo de emergencia', targetAmount: 5_000_000 }),
    );

    assert.equal(result.status, 201);

    const created = (result.body as { data: GoalDto }).data;

    assert.equal(created.name, 'Fondo de emergencia');
    assert.equal(created.targetAmount, 5_000_000);
    assert.equal(created.currentAmount, 0);
    assert.equal(created.targetDate, null);
    assert.ok(Number.isInteger(created.id) && created.id > 0);

    firstGoalId = created.id;
  });

  it('crea una meta con ahorro y fecha límite', async () => {
    const result = await api(
      '/goals',
      jsonRequest('POST', {
        name: '  Viaje a Japón  ',
        targetAmount: 8_000_000,
        currentAmount: 1_500_000,
        targetDate: '2027-06-30',
      }),
    );

    assert.equal(result.status, 201);

    const created = (result.body as { data: GoalDto }).data;

    assert.equal(created.name, 'Viaje a Japón');
    assert.equal(created.targetAmount, 8_000_000);
    assert.equal(created.currentAmount, 1_500_000);
    assert.equal(created.targetDate, '2027-06-30');

    secondGoalId = created.id;
  });

  it('lista las metas y deja primero las que tienen fecha', async () => {
    const result = await api('/goals');
    const goals = (result.body as { data: GoalDto[] }).data;

    assert.equal(result.status, 200);
    assert.equal(goals.length, 2);
    assert.equal(goals[0]?.id, secondGoalId);
    assert.equal(goals[1]?.id, firstGoalId);
  });

  it('rechaza cuerpos inválidos', async () => {
    const invalidBodies: Array<{ label: string; body: unknown }> = [
      { label: 'cuerpo arreglo', body: [] },
      { label: 'nombre vacío', body: { name: '   ', targetAmount: 1_000_000 } },
      { label: 'nombre demasiado largo', body: { name: 'x'.repeat(101), targetAmount: 1_000_000 } },
      { label: 'objetivo cero', body: { name: 'Meta', targetAmount: 0 } },
      { label: 'objetivo decimal', body: { name: 'Meta', targetAmount: 1.5 } },
      { label: 'ahorro negativo', body: { name: 'Meta', targetAmount: 1, currentAmount: -1 } },
      { label: 'ahorro decimal', body: { name: 'Meta', targetAmount: 1, currentAmount: 2.5 } },
      {
        label: 'fecha imposible',
        body: { name: 'Meta', targetAmount: 1, targetDate: '2027-02-30' },
      },
      {
        label: 'fecha no texto',
        body: { name: 'Meta', targetAmount: 1, targetDate: 20270630 },
      },
    ];

    for (const { label, body } of invalidBodies) {
      const result = await api('/goals', jsonRequest('POST', body));

      assert.equal(result.status, 400, label);
      assert.equal(errorCode(result), 'VALIDATION_ERROR', label);
    }
  });

  it('responde INVALID_JSON cuando el cuerpo no es un objeto JSON válido', async () => {
    const nullBody = await api('/goals', jsonRequest('POST', null));
    const malformed = await api('/goals', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: '{',
    });

    assert.equal(nullBody.status, 400);
    assert.equal(errorCode(nullBody), 'INVALID_JSON');
    assert.equal(malformed.status, 400);
    assert.equal(errorCode(malformed), 'INVALID_JSON');
  });

  it('actualiza una meta existente', async () => {
    const result = await api(
      `/goals/${secondGoalId}`,
      jsonRequest('PUT', {
        name: 'Viaje a Cartagena',
        targetAmount: 6_000_000,
        currentAmount: 2_500_000,
        targetDate: '2027-12-31',
      }),
    );

    assert.equal(result.status, 200);

    const updated = (result.body as { data: GoalDto }).data;

    assert.equal(updated.id, secondGoalId);
    assert.equal(updated.name, 'Viaje a Cartagena');
    assert.equal(updated.targetAmount, 6_000_000);
    assert.equal(updated.currentAmount, 2_500_000);
    assert.equal(updated.targetDate, '2027-12-31');
  });

  it('permite quitar la fecha límite al actualizar', async () => {
    const result = await api(
      `/goals/${firstGoalId}`,
      jsonRequest('PUT', {
        name: 'Fondo de emergencia',
        targetAmount: 5_000_000,
        currentAmount: 500_000,
        targetDate: null,
      }),
    );

    assert.equal(result.status, 200);

    const updated = (result.body as { data: GoalDto }).data;

    assert.equal(updated.targetDate, null);
    assert.equal(updated.currentAmount, 500_000);
  });

  it('devuelve 404 al actualizar una meta inexistente', async () => {
    const result = await api(
      '/goals/9999',
      jsonRequest('PUT', { name: 'Meta', targetAmount: 1_000_000 }),
    );

    assert.equal(result.status, 404);
    assert.equal(errorCode(result), 'GOAL_NOT_FOUND');
  });

  it('rechaza identificadores inválidos', async () => {
    const invalidIds = ['abc', '0', '-1', '1.5'];

    for (const id of invalidIds) {
      const update = await api(
        `/goals/${id}`,
        jsonRequest('PUT', { name: 'Meta', targetAmount: 1 }),
      );
      const removal = await api(`/goals/${id}`, { method: 'DELETE' });

      assert.equal(update.status, 400, `PUT ${id}`);
      assert.equal(removal.status, 400, `DELETE ${id}`);
      assert.equal(errorCode(update), 'INVALID_ID', `PUT ${id}`);
      assert.equal(errorCode(removal), 'INVALID_ID', `DELETE ${id}`);
    }
  });

  it('elimina una meta y responde 204', async () => {
    const result = await api(`/goals/${secondGoalId}`, { method: 'DELETE' });

    assert.equal(result.status, 204);
    assert.equal(result.body, null);

    const list = await api('/goals');
    const goals = (list.body as { data: GoalDto[] }).data;

    assert.equal(goals.length, 1);
    assert.equal(goals[0]?.id, firstGoalId);
  });

  it('devuelve 404 al eliminar de nuevo', async () => {
    const result = await api(`/goals/${secondGoalId}`, { method: 'DELETE' });

    assert.equal(result.status, 404);
    assert.equal(errorCode(result), 'GOAL_NOT_FOUND');
  });
});
