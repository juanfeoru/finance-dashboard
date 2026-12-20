import { Pencil, Trash2 } from 'lucide-react';
import { useCallback, useState } from 'react';
import type { ChangeEvent } from 'react';
import { useSearchParams } from 'react-router';
import { EmptyState } from '@/components/empty-state';
import { ErrorState } from '@/components/error-state';
import { LoadingState } from '@/components/loading-state';
import { PageHeader } from '@/components/page-header';
import { SelectField } from '@/components/select-field';
import { TransactionSheet } from '@/components/transaction-sheet';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useApiQuery } from '@/hooks/use-api-query';
import type { ApiQueryResult } from '@/hooks/use-api-query';
import { useMonthParam } from '@/hooks/use-month-param';
import { deleteTransaction, getAccounts, getCategories, getTransactions } from '@/lib/api';
import type { Transaction, TransactionType } from '@/lib/api';
import { formatCurrency, formatDate, formatMonthLabel } from '@/lib/format';
import { cn } from '@/lib/utils';

type TransactionsViewProps = {
  transactions: Transaction[];
  pendingDeleteId: number | null;
  isDeleting: boolean;
  onEdit: (transaction: Transaction) => void;
  onRequestDelete: (transaction: Transaction) => void;
  onCancelDelete: () => void;
  onConfirmDelete: () => void;
};

type DeleteControlsProps = {
  isDeleting: boolean;
  onCancelDelete: () => void;
  onConfirmDelete: () => void;
};

function DeleteControls({ isDeleting, onCancelDelete, onConfirmDelete }: DeleteControlsProps) {
  return (
    <>
      <Button variant="destructive" size="xs" onClick={onConfirmDelete} disabled={isDeleting}>
        {isDeleting ? 'Eliminando…' : 'Eliminar'}
      </Button>
      <Button variant="ghost" size="xs" onClick={onCancelDelete} disabled={isDeleting}>
        Cancelar
      </Button>
    </>
  );
}

function TransactionsList({
  transactions,
  pendingDeleteId,
  isDeleting,
  onEdit,
  onRequestDelete,
  onCancelDelete,
  onConfirmDelete,
}: TransactionsViewProps) {
  return (
    <ul className="divide-y divide-border lg:hidden">
      {transactions.map((transaction) => {
        const isPending = pendingDeleteId === transaction.id;
        const label = transaction.description || transaction.categoryName;

        return (
          <li key={transaction.id} className="py-3 first:pt-0 last:pb-0">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="font-medium break-words">{label}</p>
                <p className="mt-0.5 text-xs text-muted-foreground">
                  {transaction.categoryName} · {transaction.accountName}
                </p>
                <time
                  dateTime={transaction.transactionDate}
                  className="mt-1 block text-xs text-muted-foreground"
                >
                  {formatDate(transaction.transactionDate)}
                </time>
              </div>
              <p
                className={cn(
                  'shrink-0 text-right font-medium whitespace-nowrap tabular-nums',
                  transaction.type === 'income' ? 'text-success' : 'text-danger',
                )}
              >
                <span className="sr-only">
                  {transaction.type === 'income' ? 'Ingreso' : 'Gasto'}:{' '}
                </span>
                {transaction.type === 'income' ? '+' : '−'}
                {formatCurrency(transaction.amount)}
              </p>
            </div>

            {isPending ? (
              <div className="mt-2 flex flex-col items-end gap-1.5">
                <p className="text-xs text-muted-foreground">¿Eliminar este movimiento?</p>
                <div className="flex items-center gap-1">
                  <DeleteControls
                    isDeleting={isDeleting}
                    onCancelDelete={onCancelDelete}
                    onConfirmDelete={onConfirmDelete}
                  />
                </div>
              </div>
            ) : (
              <div className="mt-2 flex items-center justify-end gap-1">
                <Button
                  variant="ghost"
                  size="xs"
                  aria-label={`Editar ${label}`}
                  onClick={() => onEdit(transaction)}
                >
                  <Pencil className="size-3.5" aria-hidden="true" />
                  Editar
                </Button>
                <Button
                  variant="ghost"
                  size="xs"
                  aria-label={`Eliminar ${label}`}
                  onClick={() => onRequestDelete(transaction)}
                >
                  <Trash2 className="size-3.5" aria-hidden="true" />
                  Eliminar
                </Button>
              </div>
            )}
          </li>
        );
      })}
    </ul>
  );
}

function TransactionsTable({
  transactions,
  pendingDeleteId,
  isDeleting,
  onEdit,
  onRequestDelete,
  onCancelDelete,
  onConfirmDelete,
}: TransactionsViewProps) {
  return (
    <div className="relative hidden overflow-x-auto lg:block">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b text-left text-xs uppercase tracking-wide text-muted-foreground">
            <th scope="col" className="pb-2 pr-4 font-medium">
              Fecha
            </th>
            <th scope="col" className="pb-2 pr-4 font-medium">
              Descripción
            </th>
            <th scope="col" className="pb-2 pr-4 font-medium">
              Categoría
            </th>
            <th scope="col" className="pb-2 pr-4 font-medium">
              Cuenta
            </th>
            <th scope="col" className="pb-2 text-right font-medium">
              Monto
            </th>
            <th scope="col" className="pb-2 pl-2 text-right font-medium">
              Acciones
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-border">
          {transactions.map((transaction) => {
            const isPending = pendingDeleteId === transaction.id;
            const label = transaction.description || transaction.categoryName;

            return (
              <tr key={transaction.id}>
                <td className="py-3 pr-4 whitespace-nowrap text-muted-foreground">
                  <time dateTime={transaction.transactionDate}>
                    {formatDate(transaction.transactionDate)}
                  </time>
                </td>
                <td className="py-3 pr-4">
                  <p className="font-medium">
                    {transaction.description || transaction.categoryName}
                  </p>
                </td>
                <td className="py-3 pr-4">{transaction.categoryName}</td>
                <td className="py-3 pr-4">{transaction.accountName}</td>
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
                <td className="py-3 pl-2 text-right whitespace-nowrap">
                  {isPending ? (
                    <div className="flex items-center justify-end gap-1">
                      <DeleteControls
                        isDeleting={isDeleting}
                        onCancelDelete={onCancelDelete}
                        onConfirmDelete={onConfirmDelete}
                      />
                    </div>
                  ) : (
                    <div className="flex items-center justify-end gap-1">
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        aria-label={`Editar ${label}`}
                        onClick={() => onEdit(transaction)}
                      >
                        <Pencil className="size-4" aria-hidden="true" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        aria-label={`Eliminar ${label}`}
                        onClick={() => onRequestDelete(transaction)}
                      >
                        <Trash2 className="size-4" aria-hidden="true" />
                      </Button>
                    </div>
                  )}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

type TransactionsCardProps = {
  query: ApiQueryResult<Transaction[]>;
  hasFilters: boolean;
  month: string;
  onEdit: (transaction: Transaction) => void;
};

function TransactionsCard({ query, hasFilters, month, onEdit }: TransactionsCardProps) {
  const [pendingDeleteId, setPendingDeleteId] = useState<number | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | undefined>(undefined);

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

  const transactions = query.data;
  const countLabel = transactions.length === 1 ? 'movimiento' : 'movimientos';

  function handleConfirmDelete() {
    if (pendingDeleteId === null) {
      return;
    }

    setIsDeleting(true);
    setDeleteError(undefined);

    deleteTransaction(pendingDeleteId).then(
      () => {
        setIsDeleting(false);
        setPendingDeleteId(null);
        query.retry();
      },
      (caught: unknown) => {
        setIsDeleting(false);
        setDeleteError(
          caught instanceof Error ? caught.message : 'No se pudo eliminar la transacción.',
        );
      },
    );
  }

  function handleCancelDelete() {
    setPendingDeleteId(null);
    setDeleteError(undefined);
  }

  const viewProps: TransactionsViewProps = {
    transactions,
    pendingDeleteId,
    isDeleting,
    onEdit,
    onRequestDelete: (transaction) => {
      setPendingDeleteId(transaction.id);
      setDeleteError(undefined);
    },
    onCancelDelete: handleCancelDelete,
    onConfirmDelete: handleConfirmDelete,
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Movimientos</CardTitle>
        <CardDescription>
          {transactions.length} {countLabel} en {formatMonthLabel(month)}.
        </CardDescription>
      </CardHeader>
      <CardContent>
        {deleteError !== undefined ? (
          <p role="alert" className="text-sm text-danger">
            {deleteError}
          </p>
        ) : null}
        <TransactionsList {...viewProps} />
        <TransactionsTable {...viewProps} />
      </CardContent>
    </Card>
  );
}

export function TransactionsPage() {
  const { month } = useMonthParam();
  const [searchParams, setSearchParams] = useSearchParams();

  const [typeFilter, setTypeFilter] = useState<TransactionType | 'all'>('all');
  const [accountFilter, setAccountFilter] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [editingTransaction, setEditingTransaction] = useState<Transaction | null>(null);

  const accountsQuery = useApiQuery(getAccounts);
  const categoriesQuery = useApiQuery(getCategories);

  const accounts = accountsQuery.data ?? [];
  const categories = categoriesQuery.data ?? [];

  const createOpen = searchParams.get('nueva') === '1';
  const sheetOpen = createOpen || editingTransaction !== null;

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

  function closeForm() {
    setEditingTransaction(null);

    if (createOpen) {
      const nextParams = new URLSearchParams(searchParams);
      nextParams.delete('nueva');
      setSearchParams(nextParams);
    }
  }

  function handleSaved() {
    transactionsQuery.retry();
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
            <SelectField
              id="filter-type"
              label="Tipo"
              value={typeFilter}
              onChange={handleTypeChange}
            >
              <option value="all">Todos</option>
              <option value="income">Ingresos</option>
              <option value="expense">Gastos</option>
            </SelectField>

            <SelectField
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
            </SelectField>

            <SelectField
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
            </SelectField>
          </div>
        </CardContent>
      </Card>

      <TransactionsCard
        query={transactionsQuery}
        hasFilters={hasFilters}
        month={month}
        onEdit={setEditingTransaction}
      />

      {sheetOpen ? (
        <TransactionSheet
          open
          onOpenChange={(open) => {
            if (!open) {
              closeForm();
            }
          }}
          transaction={editingTransaction}
          accounts={accounts}
          categories={categories}
          onSaved={handleSaved}
        />
      ) : null}
    </div>
  );
}
