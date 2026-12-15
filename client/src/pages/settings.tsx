import { EmptyState } from '@/components/empty-state';
import { PageHeader } from '@/components/page-header';

export function SettingsPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        title="Ajustes"
        description="Configuración general de la aplicación."
      />
      <EmptyState message="Aquí podrás ajustar preferencias como la moneda o el formato de fecha." />
    </div>
  );
}
