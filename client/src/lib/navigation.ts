import { ArrowLeftRight, LayoutDashboard, Settings, Tags, Target, Wallet } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';

export type NavigationItem = {
  to: string;
  label: string;
  icon: LucideIcon;
};

export const monthScopedPaths = new Set(['/', '/transacciones']);

export const navigation: NavigationItem[] = [
  { to: '/', label: 'Resumen', icon: LayoutDashboard },
  { to: '/transacciones', label: 'Transacciones', icon: ArrowLeftRight },
  { to: '/cuentas', label: 'Cuentas', icon: Wallet },
  { to: '/categorias', label: 'Categorías', icon: Tags },
  { to: '/metas', label: 'Metas de ahorro', icon: Target },
  { to: '/ajustes', label: 'Ajustes', icon: Settings },
];
