import { EmptyState } from '@/components/empty-state';
import { PageHeader } from '@/components/page-header';

export function CategoriesPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        title="Categorías"
        description="Organiza tus movimientos por categorías."
      />
      <EmptyState message="Las categorías de ingresos y gastos aparecerán aquí." />
    </div>
  );
}
