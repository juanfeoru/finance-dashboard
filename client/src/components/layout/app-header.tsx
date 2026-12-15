import { CalendarDays, Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { MobileNav } from './mobile-nav';

export function AppHeader() {
  const rawMonth = new Intl.DateTimeFormat('es-CO', {
    month: 'long',
    year: 'numeric',
  }).format(new Date());
  const monthLabel = rawMonth.charAt(0).toUpperCase() + rawMonth.slice(1);

  return (
    <header className="sticky top-0 z-10 flex h-16 shrink-0 items-center justify-between gap-2 border-b bg-background px-4 md:px-8">
      <MobileNav />

      <div className="flex items-center gap-2 ml-auto">
        <Button variant="outline" aria-label={`Mes visible: ${monthLabel}`}>
          <CalendarDays className="size-4" aria-hidden="true" />
          <span className="hidden sm:inline">{monthLabel}</span>
        </Button>

        <Button disabled title="Disponible cuando exista el formulario de transacciones">
          <Plus className="size-4" aria-hidden="true" />
          <span className="hidden sm:inline">Nueva transacción</span>
        </Button>
      </div>
    </header>
  );
}
