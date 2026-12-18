import { EmptyState } from '@/components/empty-state';
import { ErrorState } from '@/components/error-state';
import { LoadingState } from '@/components/loading-state';
import { PageHeader } from '@/components/page-header';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useApiQuery } from '@/hooks/use-api-query';
import type { ApiQueryResult } from '@/hooks/use-api-query';
import { getAccounts } from '@/lib/api';
import type { Account, AccountType } from '@/lib/api';
import { formatCurrency } from '@/lib/format';

const accountTypeLabels: Record<AccountType, string> = {
  cash: 'Efectivo',
  bank: 'Cuenta bancaria',
  savings: 'Ahorros',
};

function AccountCard({ account }: { account: Account }) {
  return (
    <Card>
      <CardHeader>
        <CardDescription>{accountTypeLabels[account.type]}</CardDescription>
        <CardTitle>{account.name}</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-1">
          <p className="text-2xl font-semibold tabular-nums">{formatCurrency(account.balance)}</p>
          <p className="text-xs text-muted-foreground">Saldo actual</p>
        </div>
        <p className="text-xs text-muted-foreground">
          Saldo inicial: {formatCurrency(account.initialBalance)}
        </p>
      </CardContent>
    </Card>
  );
}

function AccountsSection({ query }: { query: ApiQueryResult<Account[]> }) {
  if (query.loading) {
    return <LoadingState label="Cargando cuentas…" />;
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
    return <EmptyState message="Todavía no hay cuentas registradas." />;
  }

  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
      {query.data.map((account) => (
        <AccountCard key={account.id} account={account} />
      ))}
    </div>
  );
}

export function AccountsPage() {
  const query = useApiQuery(getAccounts);

  return (
    <div className="space-y-6">
      <PageHeader title="Cuentas" description="Consulta el saldo de tus cuentas y tarjetas." />

      <AccountsSection query={query} />
    </div>
  );
}
