import Database from 'better-sqlite3';
import { mkdirSync, readFileSync } from 'node:fs';
import { dirname } from 'node:path';
import { config } from './config.js';

const schemaUrl = new URL('../sql/schema.sql', import.meta.url);

mkdirSync(dirname(config.databasePath), { recursive: true });

export const db = new Database(config.databasePath);

db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');
db.exec(readFileSync(schemaUrl, 'utf8'));

export function closeDatabase(): void {
  db.close();
}
