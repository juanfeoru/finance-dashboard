import { closeDatabase, db } from './db.js';

type AccountType = 'cash' | 'bank' | 'savings';
type TransactionType = 'income' | 'expense';

type SeedAccount = {
  name: string;
  type: AccountType;
  initialBalance: number;
};

type SeedCategory = {
  name: string;
  type: TransactionType;
};

type SeedTransaction = {
  day: number;
  account: string;
  category: string;
  type: TransactionType;
  amount: number;
  description: string;
};

type SeedGoal = {
  name: string;
  targetAmount: number;
  currentAmount: number;
  monthsAhead: number;
};

const accounts: SeedAccount[] = [
  { name: 'Efectivo', type: 'cash', initialBalance: 1_200_000 },
  { name: 'Cuenta bancaria', type: 'bank', initialBalance: 2_500_000 },
  { name: 'Ahorros de emergencia', type: 'savings', initialBalance: 3_800_000 },
];

const categories: SeedCategory[] = [
  { name: 'Salario', type: 'income' },
  { name: 'Freelance', type: 'income' },
  { name: 'Rendimientos', type: 'income' },
  { name: 'Arriendo', type: 'expense' },
  { name: 'Alimentación', type: 'expense' },
  { name: 'Transporte', type: 'expense' },
  { name: 'Servicios', type: 'expense' },
  { name: 'Ocio', type: 'expense' },
  { name: 'Salud', type: 'expense' },
  { name: 'Educación', type: 'expense' },
  { name: 'Compras', type: 'expense' },
  { name: 'Otros', type: 'expense' },
];

const baseTransactions: SeedTransaction[] = [
  {
    day: 1,
    account: 'Cuenta bancaria',
    category: 'Salario',
    type: 'income',
    amount: 4_800_000,
    description: 'Salario mensual',
  },
  {
    day: 2,
    account: 'Cuenta bancaria',
    category: 'Arriendo',
    type: 'expense',
    amount: 1_450_000,
    description: 'Arriendo del apartamento',
  },
  {
    day: 3,
    account: 'Cuenta bancaria',
    category: 'Alimentación',
    type: 'expense',
    amount: 420_000,
    description: 'Mercado semanal',
  },
  {
    day: 5,
    account: 'Cuenta bancaria',
    category: 'Servicios',
    type: 'expense',
    amount: 320_000,
    description: 'Servicios públicos',
  },
  {
    day: 8,
    account: 'Efectivo',
    category: 'Transporte',
    type: 'expense',
    amount: 160_000,
    description: 'Transporte y taxis',
  },
  {
    day: 9,
    account: 'Cuenta bancaria',
    category: 'Ocio',
    type: 'expense',
    amount: 220_000,
    description: 'Cine y salida',
  },
  {
    day: 12,
    account: 'Cuenta bancaria',
    category: 'Alimentación',
    type: 'expense',
    amount: 180_000,
    description: 'Almuerzos',
  },
  {
    day: 14,
    account: 'Cuenta bancaria',
    category: 'Salud',
    type: 'expense',
    amount: 140_000,
    description: 'Medicamentos',
  },
  {
    day: 18,
    account: 'Cuenta bancaria',
    category: 'Educación',
    type: 'expense',
    amount: 180_000,
    description: 'Curso en línea',
  },
  {
    day: 20,
    account: 'Cuenta bancaria',
    category: 'Alimentación',
    type: 'expense',
    amount: 380_000,
    description: 'Mercado semanal',
  },
  {
    day: 23,
    account: 'Cuenta bancaria',
    category: 'Transporte',
    type: 'expense',
    amount: 210_000,
    description: 'Combustible',
  },
  {
    day: 26,
    account: 'Cuenta bancaria',
    category: 'Compras',
    type: 'expense',
    amount: 310_000,
    description: 'Compra en línea',
  },
  {
    day: 28,
    account: 'Cuenta bancaria',
    category: 'Ocio',
    type: 'expense',
    amount: 90_000,
    description: 'Suscripciones',
  },
];

const extrasByMonth: SeedTransaction[][] = [
  [
    {
      day: 15,
      account: 'Cuenta bancaria',
      category: 'Freelance',
      type: 'income',
      amount: 900_000,
      description: 'Proyecto freelance',
    },
    {
      day: 21,
      account: 'Cuenta bancaria',
      category: 'Compras',
      type: 'expense',
      amount: 220_000,
      description: 'Ropa y calzado',
    },
  ],
  [
    {
      day: 15,
      account: 'Cuenta bancaria',
      category: 'Freelance',
      type: 'income',
      amount: 650_000,
      description: 'Proyecto freelance',
    },
    {
      day: 24,
      account: 'Cuenta bancaria',
      category: 'Salud',
      type: 'expense',
      amount: 85_000,
      description: 'Cita médica',
    },
  ],
  [
    {
      day: 15,
      account: 'Cuenta bancaria',
      category: 'Freelance',
      type: 'income',
      amount: 1_100_000,
      description: 'Proyecto freelance',
    },
    {
      day: 19,
      account: 'Cuenta bancaria',
      category: 'Otros',
      type: 'expense',
      amount: 150_000,
      description: 'Regalo de cumpleaños',
    },
  ],
  [
    {
      day: 15,
      account: 'Cuenta bancaria',
      category: 'Freelance',
      type: 'income',
      amount: 780_000,
      description: 'Proyecto freelance',
    },
    {
      day: 22,
      account: 'Cuenta bancaria',
      category: 'Compras',
      type: 'expense',
      amount: 190_000,
      description: 'Accesorios',
    },
  ],
  [
    {
      day: 15,
      account: 'Cuenta bancaria',
      category: 'Freelance',
      type: 'income',
      amount: 950_000,
      description: 'Proyecto freelance',
    },
    {
      day: 25,
      account: 'Cuenta bancaria',
      category: 'Salud',
      type: 'expense',
      amount: 260_000,
      description: 'Examen médico',
    },
  ],
  [
    {
      day: 15,
      account: 'Cuenta bancaria',
      category: 'Freelance',
      type: 'income',
      amount: 800_000,
      description: 'Proyecto freelance',
    },
    {
      day: 17,
      account: 'Cuenta bancaria',
      category: 'Otros',
      type: 'expense',
      amount: 120_000,
      description: 'Regalo',
    },
  ],
];

const goals: SeedGoal[] = [
  {
    name: 'Fondo de emergencia',
    targetAmount: 12_000_000,
    currentAmount: 4_500_000,
    monthsAhead: 6,
  },
  {
    name: 'Viaje a Cartagena',
    targetAmount: 3_000_000,
    currentAmount: 1_200_000,
    monthsAhead: 4,
  },
];

const settings = [
  { key: 'currency', value: 'COP' },
  { key: 'locale', value: 'es-CO' },
];

function toIsoDate(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function endOfMonth(date: Date, monthsAhead: number): Date {
  return new Date(date.getFullYear(), date.getMonth() + monthsAhead + 1, 0);
}

function seed(): void {
  const insertAccount = db.prepare(
    'INSERT INTO accounts (name, type, initial_balance) VALUES (?, ?, ?)',
  );
  const insertCategory = db.prepare('INSERT INTO categories (name, type) VALUES (?, ?)');
  const insertTransaction = db.prepare(`
    INSERT INTO transactions (account_id, category_id, type, amount, description, transaction_date)
    VALUES (?, ?, ?, ?, ?, ?)
  `);
  const insertGoal = db.prepare(`
    INSERT INTO savings_goals (name, target_amount, current_amount, target_date)
    VALUES (?, ?, ?, ?)
  `);
  const insertSetting = db.prepare('INSERT INTO app_settings (key, value) VALUES (?, ?)');

  let transactionCount = 0;

  const runSeed = db.transaction(() => {
    db.exec(`
      DELETE FROM transactions;
      DELETE FROM savings_goals;
      DELETE FROM categories;
      DELETE FROM accounts;
      DELETE FROM app_settings;
      DELETE FROM sqlite_sequence
      WHERE name IN ('accounts', 'categories', 'transactions', 'savings_goals');
    `);

    const accountIds = new Map<string, number>();
    for (const account of accounts) {
      const result = insertAccount.run(account.name, account.type, account.initialBalance);
      accountIds.set(account.name, Number(result.lastInsertRowid));
    }

    const categoryIds = new Map<string, number>();
    for (const category of categories) {
      const result = insertCategory.run(category.name, category.type);
      categoryIds.set(`${category.type}:${category.name}`, Number(result.lastInsertRowid));
    }

    const today = new Date();
    const todayStart = new Date(today.getFullYear(), today.getMonth(), today.getDate());
    const currentMonthIndex = extrasByMonth.length - 1;

    for (let monthIndex = 0; monthIndex <= currentMonthIndex; monthIndex += 1) {
      const monthOffset = monthIndex - currentMonthIndex;
      const entries = [...baseTransactions, ...(extrasByMonth[monthIndex] ?? [])];

      for (const entry of entries) {
        const date = new Date(today.getFullYear(), today.getMonth() + monthOffset, entry.day);

        if (date > todayStart) {
          continue;
        }

        const accountId = accountIds.get(entry.account);
        const categoryId = categoryIds.get(`${entry.type}:${entry.category}`);

        if (accountId === undefined || categoryId === undefined) {
          throw new Error(`Referencia inválida en el seed: ${entry.account} / ${entry.category}`);
        }

        insertTransaction.run(
          accountId,
          categoryId,
          entry.type,
          entry.amount,
          entry.description,
          toIsoDate(date),
        );
        transactionCount += 1;
      }
    }

    for (const goal of goals) {
      insertGoal.run(
        goal.name,
        goal.targetAmount,
        goal.currentAmount,
        toIsoDate(endOfMonth(today, goal.monthsAhead)),
      );
    }

    for (const setting of settings) {
      insertSetting.run(setting.key, setting.value);
    }
  });

  runSeed();

  console.log(
    `Seed listo: ${accounts.length} cuentas, ${categories.length} categorías, ${transactionCount} transacciones y ${goals.length} metas.`,
  );
}

seed();
closeDatabase();
