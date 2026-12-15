import { Outlet } from 'react-router';
import { AppHeader } from './app-header';
import { AppSidebar } from './app-sidebar';

export function AppLayout() {
  return (
    <div className="flex min-h-dvh bg-background">
      <AppSidebar />

      {/* min-w-0 permite que el contenido se encoja dentro del flex. */}
      <div className="flex min-w-0 flex-1 flex-col">
        <AppHeader />
        <main className="flex-1 p-4 md:p-8">
          <div className="mx-auto w-full max-w-7xl">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}
