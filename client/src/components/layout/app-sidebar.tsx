import { SidebarContent } from './sidebar-content';

export function AppSidebar() {
  return (
    <aside className="sticky top-0 hidden h-dvh w-64 shrink-0 flex-col border-r bg-sidebar md:flex">
      <SidebarContent />
    </aside>
  );
}
