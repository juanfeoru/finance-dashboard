import { EmptyState } from '@/components/empty-state';
import { PageHeader } from '@/components/page-header';

export function AccountsPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        title="Cuentas"
        description="Consulta el saldo de tus cuentas y tarjetas."
      />
      <EmptyState message="Las cuentas y sus saldos aparecerán aquí." />
    </div>
  );
}
