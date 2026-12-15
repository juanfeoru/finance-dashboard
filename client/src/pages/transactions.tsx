import { EmptyState } from '@/components/empty-state';
import { PageHeader } from '@/components/page-header';

export function TransactionsPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        title="Transacciones"
        description="Registra, edita y filtra tus ingresos y gastos."
      />
      <EmptyState message="El listado de transacciones se conectará al API en la siguiente fase." />
    </div>
  );
}
