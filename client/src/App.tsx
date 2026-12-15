import { Route, Routes } from 'react-router';
import { AppLayout } from '@/components/layout/app-layout';
import { AccountsPage } from '@/pages/accounts';
import { CategoriesPage } from '@/pages/categories';
import { DashboardPage } from '@/pages/dashboard';
import { GoalsPage } from '@/pages/goals';
import { NotFoundPage } from '@/pages/not-found';
import { SettingsPage } from '@/pages/settings';
import { TransactionsPage } from '@/pages/transactions';

export default function App() {
  return (
    <Routes>
      {/* Ruta sin path: agrupa las páginas dentro del mismo layout. */}
      <Route element={<AppLayout />}>
        <Route index element={<DashboardPage />} />
        <Route path="transacciones" element={<TransactionsPage />} />
        <Route path="cuentas" element={<AccountsPage />} />
        <Route path="categorias" element={<CategoriesPage />} />
        <Route path="metas" element={<GoalsPage />} />
        <Route path="ajustes" element={<SettingsPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
}
