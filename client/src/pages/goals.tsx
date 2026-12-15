import { EmptyState } from '@/components/empty-state';
import { PageHeader } from '@/components/page-header';

export function GoalsPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        title="Metas de ahorro"
        description="Define objetivos y sigue su progreso."
      />
      <EmptyState message="Cuando crees una meta verás aquí su avance." />
    </div>
  );
}
