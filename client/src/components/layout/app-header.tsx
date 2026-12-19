import { ChevronLeft, ChevronRight, Plus } from 'lucide-react';
import { Link, useLocation } from 'react-router';
import { Button, buttonVariants } from '@/components/ui/button';
import { useMonthParam } from '@/hooks/use-month-param';
import { formatMonthLabel, formatShortMonthLabel, shiftMonth } from '@/lib/format';
import { monthScopedPaths } from '@/lib/navigation';
import { MobileNav } from './mobile-nav';

function capitalize(value: string): string {
  return value.charAt(0).toUpperCase() + value.slice(1);
}

export function AppHeader() {
  const location = useLocation();
  const { month, setMonth } = useMonthParam();
  const showMonthSelector = monthScopedPaths.has(location.pathname);
  const fullMonthLabel = capitalize(formatMonthLabel(month));
  const shortMonthLabel = capitalize(formatShortMonthLabel(month));

  return (
    <header className="sticky top-0 z-10 flex h-16 shrink-0 items-center justify-between gap-2 border-b bg-background px-4 md:px-8">
      <MobileNav />

      <div className="ml-auto flex items-center gap-2">
        {showMonthSelector ? (
          <div
            className="flex items-center rounded-md border bg-background shadow-xs"
            role="group"
            aria-label="Selector de mes"
          >
            <Button
              variant="ghost"
              size="icon-sm"
              aria-label="Mes anterior"
              onClick={() => setMonth(shiftMonth(month, -1))}
            >
              <ChevronLeft aria-hidden="true" />
            </Button>
            <span
              className="min-w-24 text-center text-sm font-medium whitespace-nowrap sm:min-w-36"
              aria-live="polite"
            >
              <span className="sm:hidden">{shortMonthLabel}</span>
              <span className="hidden sm:inline">{fullMonthLabel}</span>
            </span>
            <Button
              variant="ghost"
              size="icon-sm"
              aria-label="Mes siguiente"
              onClick={() => setMonth(shiftMonth(month, 1))}
            >
              <ChevronRight aria-hidden="true" />
            </Button>
          </div>
        ) : null}

        <Link
          to={`/transacciones?month=${encodeURIComponent(month)}&nueva=1`}
          className={buttonVariants()}
        >
          <Plus className="size-4" aria-hidden="true" />
          <span className="hidden sm:inline">Nueva transacción</span>
          <span className="sr-only sm:hidden">Nueva transacción</span>
        </Link>
      </div>
    </header>
  );
}
