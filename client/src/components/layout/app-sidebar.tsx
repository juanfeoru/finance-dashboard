import { WalletCards } from 'lucide-react';
import { NavLink } from 'react-router';
import { cn } from 'cn';
import { navigation } from '@/lib/navigation';

export function AppSidebar() {
  return (
    <aside className="sticky top-0 hidden h-dvh w-64 shrink-0 flex-col border-r bg-sidebar md:flex">
      <div className="flex h-16 items-center gap-2.5 border-b px-5">
        <span className="flex size-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
          <WalletCards className="size-4" aria-hidden="true" />
        </span>
        <span className="text-sm font-semibold">Finance Dashboard</span>
      </div>

      <nav className="flex flex-1 flex-col gap-1 p-3" aria-label="Navegación principal">
        {navigation.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            // "end" evita que "/" se marque activo en todas las rutas.
            end={to === '/'}
            className={({ isActive }) =>
              cn(
                'flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-muted-foreground transition-colors',
                'hover:bg-sidebar-accent hover:text-foreground',
                isActive && 'bg-sidebar-accent text-foreground',
              )
            }
          >
            <Icon className="size-4" aria-hidden="true" />
            {label}
          </NavLink>
        ))}
      </nav>

      <div className="border-t p-4">
        <p className="text-xs font-medium">Modo demostración</p>
        <p className="text-xs text-muted-foreground">Datos locales, sin autenticación.</p>
      </div>
    </aside>
  );
}
