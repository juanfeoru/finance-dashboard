import { ChevronDown } from 'lucide-react';
import { useCallback, useState } from 'react';
import type { ChangeEvent, ReactNode } from 'react';
import { EmptyState } from '@/components/empty-state';
import { ErrorState } from '@/components/error-state';
import { LoadingState } from '@/components/loading-state';
import { PageHeader } from '@/components/page-header';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useApiQuery } from '@/hooks/use-api-query';
import type { ApiQueryResult } from '@/hooks/use-api-query';
import { useMonthParam } from '@/hooks/use-month-param';
import { getAccounts, getCategories, getTransactions } from '@/lib/api';
import type { Transaction, TransactionType } from '@/lib/api';
import { formatCurrency, formatDate, formatMonthLabel } from '@/lib/format';
import { cn } from '@/lib/utils';

const selectClassName =
  'h-9 w-full cursor-pointer appearance-none rounded-md border border-input bg-background py-0 pr-9 pl-3 text-sm shadow-xs outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50';

type FilterSelectProps = {
  id: string;
  label: string;
  value: string;
  onChange: (event: ChangeEvent<HTMLSelectElement>) => void;
  children: ReactNode;
};

function FilterSelect({ id, label, value, onChange, children }: FilterSelectProps) {
  return (
    <div className="space-y-1.5 text-sm">
      <label htmlFor={id} className="font-medium">
        {label}
      </label>
      <div className="relative">
        <select id={id} value={value} onChange={onChange} className={selectClassName}>
          {children}
        </select>
        <ChevronDown
          className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-muted-foreground"
          aria-hidden="true"
        />
      </div>
    </div>
  );
}

function TransactionsTable({ transactions }: { transactions: Transaction[] }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b text-left text-xs uppercase tracking-wide text-muted-foreground">
            <th scope="col" className="pb-2 pr-4 font-medium">
              Fecha
            </th>
            <th scope="col" className="pb-2 pr-4 font-medium">
              Descripción
            </th>
            <th scope="col" className="hidden pb-2 pr-4 font-medium md:table-cell">
              Categoría
            </th>
            <th scope="col" className="hidden pb-2 pr-4 font-medium md:table-cell">
              Cuenta
            </th>
            <th scope="col" className="pb-2 text-right font-medium">
              Monto
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-border">
          {transactions.map((transaction) => (
            <tr key={transaction.id}>
              <td className="py-3 pr-4 whitespace-nowrap text-muted-foreground">
                <time dateTime={transaction.transactionDate}>
                  {formatDate(transaction.transactionDate)}
                </time>
              </td>
              <td className="py-3 pr-4">
                <p className="font-medium">{transaction.description || transaction.categoryName}</p>
                <p className="text-xs text-muted-foreground md:hidden">
                  {transaction.categoryName} · {transaction.accountName}
                </p>
              </td>
              <td className="hidden py-3 pr-4 md:table-cell">{transaction.categoryName}</td>
              <td className="hidden py-3 pr-4 md:table-cell">{transaction.accountName}</td>
              <td
                className={cn(
                  'py-3 text-right font-medium whitespace-nowrap tabular-nums',
                  transaction.type === 'income' ? 'text-success' : 'text-danger',
                )}
              >
                <span className="sr-only">
                  {transaction.type === 'income' ? 'Ingreso' : 'Gasto'}:{' '}
                </span>
                {transaction.type === 'income' ? '+' : '−'}
                {formatCurrency(transaction.amount)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

type TransactionsSectionProps = {
  query: ApiQueryResult<Transaction[]>;
  hasFilters: boolean;
  month: string;
};

function TransactionsSection({ query, hasFilters, month }: TransactionsSectionProps) {
  if (query.loading) {
    return <LoadingState label="Cargando movimientos…" />;
  }

  if (query.error !== undefined) {
    return (
      <Card>
        <CardContent>
          <ErrorState message={query.error.message} onRetry={query.retry} />
        </CardContent>
      </Card>
    );
  }

  if (query.data === undefined) {
    return null;
  }

  if (query.data.length === 0) {
    return (
      <EmptyState
        message={
          hasFilters
            ? 'No hay movimientos que coincidan con los filtros.'
            : 'Todavía no hay movimientos registrados en este mes.'
        }
      />
    );
  }

  const countLabel = query.data.length === 1 ? 'movimiento' : 'movimientos';

  return (
    <Card>
      <CardHeader>
        <CardTitle>Movimientos</CardTitle>
        <CardDescription>
          {query.data.length} {countLabel} en {formatMonthLabel(month)}.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <TransactionsTable transactions={query.data} />
      </CardContent>
    </Card>
  );
}

export function TransactionsPage() {
  const { month } = useMonthParam();

  const [typeFilter, setTypeFilter] = useState<TransactionType | 'all'>('all');
  const [accountFilter, setAccountFilter] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');

  const accountsQuery = useApiQuery(getAccounts);
  const categoriesQuery = useApiQuery(getCategories);

  const accounts = accountsQuery.data ?? [];
  const categories = categoriesQuery.data ?? [];

  const visibleCategories = categories.filter(
    (category) => typeFilter === 'all' || category.type === typeFilter,
  );

  const hasFilters = typeFilter !== 'all' || accountFilter !== '' || categoryFilter !== '';

  const loadTransactions = useCallback(
    (signal: AbortSignal) =>
      getTransactions(
        {
          month,
          type: typeFilter === 'all' ? undefined : typeFilter,
          accountId: accountFilter === '' ? undefined : Number(accountFilter),
          categoryId: categoryFilter === '' ? undefined : Number(categoryFilter),
        },
        signal,
      ),
    [month, typeFilter, accountFilter, categoryFilter],
  );

  const transactionsQuery = useApiQuery(loadTransactions);

  function handleTypeChange(event: ChangeEvent<HTMLSelectElement>) {
    const rawValue = event.target.value;
    const nextType: TransactionType | 'all' =
      rawValue === 'income' || rawValue === 'expense' ? rawValue : 'all';

    setTypeFilter(nextType);

    if (nextType !== 'all' && categoryFilter !== '') {
      const selectedCategory = categories.find(
        (category) => String(category.id) === categoryFilter,
      );

      if (selectedCategory !== undefined && selectedCategory.type !== nextType) {
        setCategoryFilter('');
      }
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Transacciones"
        description="Consulta y filtra tus ingresos y gastos del mes."
      />

      <Card>
        <CardHeader>
          <CardTitle>Filtros</CardTitle>
          <CardDescription>Filtra los movimientos de {formatMonthLabel(month)}.</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <FilterSelect
              id="filter-type"
              label="Tipo"
              value={typeFilter}
              onChange={handleTypeChange}
            >
              <option value="all">Todos</option>
              <option value="income">Ingresos</option>
              <option value="expense">Gastos</option>
            </FilterSelect>

            <FilterSelect
              id="filter-account"
              label="Cuenta"
              value={accountFilter}
              onChange={(event) => setAccountFilter(event.target.value)}
            >
              <option value="">Todas las cuentas</option>
              {accounts.map((account) => (
                <option key={account.id} value={String(account.id)}>
                  {account.name}
                </option>
              ))}
            </FilterSelect>

            <FilterSelect
              id="filter-category"
              label="Categoría"
              value={categoryFilter}
              onChange={(event) => setCategoryFilter(event.target.value)}
            >
              <option value="">Todas las categorías</option>
              {visibleCategories.map((category) => (
                <option key={category.id} value={String(category.id)}>
                  {category.name}
                </option>
              ))}
            </FilterSelect>
          </div>
        </CardContent>
      </Card>

      <TransactionsSection query={transactionsQuery} hasFilters={hasFilters} month={month} />
    </div>
  );
}
