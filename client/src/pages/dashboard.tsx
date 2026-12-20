import { ArrowRight } from 'lucide-react';
import { useCallback } from 'react';
import { Link } from 'react-router';
import { DashboardCharts } from '@/components/dashboard-charts';
import { ErrorState } from '@/components/error-state';
import { PageHeader } from '@/components/page-header';
import { buttonVariants } from '@/components/ui/button';
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { useApiQuery } from '@/hooks/use-api-query';
import type { ApiQueryResult } from '@/hooks/use-api-query';
import { useMonthParam } from '@/hooks/use-month-param';
import { getSummary, getTransactions } from '@/lib/api';
import type { Summary, Transaction } from '@/lib/api';
import { formatCurrency, formatDate, formatMonthLabel, formatPercentage } from '@/lib/format';
import { cn } from '@/lib/utils';

const recentLimit = 5;

type Metric = {
  label: string;
  value: string;
  hint: string;
  tone?: 'success' | 'danger';
};

function SummarySkeleton() {
  return (
    <div role="status" className="space-y-6">
      <span className="sr-only">Cargando resumen…</span>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }, (_, index) => (
          <Card key={index}>
            <CardHeader>
              <div className="h-4 w-20 animate-pulse rounded bg-muted" />
              <div className="h-8 w-32 animate-pulse rounded bg-muted" />
            </CardHeader>
            <CardContent>
              <div className="h-3 w-40 animate-pulse rounded bg-muted" />
            </CardContent>
          </Card>
        ))}
      </div>
      <div className="grid gap-4 lg:grid-cols-2">
        {Array.from({ length: 2 }, (_, index) => (
          <Card key={index}>
            <CardHeader>
              <div className="h-4 w-32 animate-pulse rounded bg-muted" />
              <div className="h-3 w-48 animate-pulse rounded bg-muted" />
            </CardHeader>
            <CardContent>
              <div className="h-64 w-full animate-pulse rounded bg-muted" />
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}

function SummarySection({ query }: { query: ApiQueryResult<Summary> }) {
  if (query.loading) {
    return <SummarySkeleton />;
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

  const summary = query.data;

  const metrics: Metric[] = [
    {
      label: 'Balance',
      value: formatCurrency(summary.balance),
      hint: 'Ingresos menos gastos del mes',
    },
    {
      label: 'Ingresos',
      value: formatCurrency(summary.income),
      hint: 'Dinero recibido en el mes',
      tone: 'success',
    },
    {
      label: 'Gastos',
      value: formatCurrency(summary.expenses),
      hint: 'Dinero gastado en el mes',
      tone: 'danger',
    },
    {
      label: 'Tasa de ahorro',
      value: formatPercentage(summary.savingsRate),
      hint: 'Porcentaje de ingresos que no gastaste',
    },
  ];

  return (
    <>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {metrics.map((metric) => (
          <Card key={metric.label}>
            <CardHeader>
              <CardDescription>{metric.label}</CardDescription>
              <CardTitle
                className={cn(
                  'text-2xl tabular-nums',
                  metric.tone === 'success' && 'text-success',
                  metric.tone === 'danger' && 'text-danger',
                )}
              >
                {metric.value}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-xs text-muted-foreground">{metric.hint}</p>
            </CardContent>
          </Card>
        ))}
      </div>
      <DashboardCharts summary={summary} />
    </>
  );
}

function ActivitySkeleton() {
  return (
    <div role="status" className="space-y-4 py-1">
      <span className="sr-only">Cargando actividad reciente…</span>
      {Array.from({ length: 3 }, (_, index) => (
        <div key={index} className="flex items-center justify-between gap-4">
          <div className="space-y-2">
            <div className="h-4 w-40 animate-pulse rounded bg-muted" />
            <div className="h-3 w-56 animate-pulse rounded bg-muted" />
          </div>
          <div className="h-4 w-24 animate-pulse rounded bg-muted" />
        </div>
      ))}
    </div>
  );
}

function ActivityList({ transactions }: { transactions: Transaction[] }) {
  const recent = transactions.slice(0, recentLimit);

  return (
    <ul className="divide-y divide-border">
      {recent.map((transaction) => (
        <li
          key={transaction.id}
          className="flex items-start justify-between gap-4 py-3 first:pt-0 last:pb-0"
        >
          <div className="min-w-0 space-y-0.5">
            <p className="truncate font-medium">
              {transaction.description || transaction.categoryName}
            </p>
            <p className="text-xs text-muted-foreground">
              {transaction.categoryName} · {transaction.accountName} ·{' '}
              <time dateTime={transaction.transactionDate}>
                {formatDate(transaction.transactionDate)}
              </time>
            </p>
          </div>
          <p
            className={cn(
              'shrink-0 font-medium tabular-nums',
              transaction.type === 'income' ? 'text-success' : 'text-danger',
            )}
          >
            <span className="sr-only">{transaction.type === 'income' ? 'Ingreso' : 'Gasto'}: </span>
            {transaction.type === 'income' ? '+' : '−'}
            {formatCurrency(transaction.amount)}
          </p>
        </li>
      ))}
    </ul>
  );
}

function ActivityBody({ query }: { query: ApiQueryResult<Transaction[]> }) {
  if (query.loading) {
    return <ActivitySkeleton />;
  }

  if (query.error !== undefined) {
    return <ErrorState message={query.error.message} onRetry={query.retry} />;
  }

  if (query.data === undefined) {
    return null;
  }

  if (query.data.length === 0) {
    return (
      <p className="py-10 text-center text-sm text-muted-foreground">
        Todavía no hay movimientos registrados en este mes.
      </p>
    );
  }

  return <ActivityList transactions={query.data} />;
}

export function DashboardPage() {
  const { month } = useMonthParam();

  const loadSummary = useCallback((signal: AbortSignal) => getSummary(month, signal), [month]);

  const loadTransactions = useCallback(
    (signal: AbortSignal) => getTransactions({ month }, signal),
    [month],
  );

  const summaryQuery = useApiQuery(loadSummary);
  const transactionsQuery = useApiQuery(loadTransactions);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Resumen"
        description={`Tu situación financiera de ${formatMonthLabel(month)}.`}
      />

      <SummarySection query={summaryQuery} />

      <Card>
        <CardHeader>
          <CardTitle>Actividad reciente</CardTitle>
          <CardDescription>
            Últimos movimientos registrados en {formatMonthLabel(month)}.
          </CardDescription>
          <CardAction>
            <Link
              to={`/transacciones?month=${encodeURIComponent(month)}`}
              className={buttonVariants({ variant: 'ghost', size: 'sm' })}
            >
              Ver todas
              <ArrowRight aria-hidden="true" />
            </Link>
          </CardAction>
        </CardHeader>
        <CardContent>
          <ActivityBody query={transactionsQuery} />
        </CardContent>
      </Card>
    </div>
  );
}
