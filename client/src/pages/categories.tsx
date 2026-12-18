import { EmptyState } from '@/components/empty-state';
import { ErrorState } from '@/components/error-state';
import { LoadingState } from '@/components/loading-state';
import { PageHeader } from '@/components/page-header';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useApiQuery } from '@/hooks/use-api-query';
import type { ApiQueryResult } from '@/hooks/use-api-query';
import { getCategories } from '@/lib/api';
import type { Category } from '@/lib/api';

function CategoryGroup({ title, categories }: { title: string; categories: Category[] }) {
  const countLabel = categories.length === 1 ? 'categoría' : 'categorías';

  return (
    <Card>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
        <CardDescription>
          {categories.length} {countLabel}
        </CardDescription>
      </CardHeader>
      <CardContent>
        {categories.length === 0 ? (
          <p className="text-sm text-muted-foreground">No hay categorías en este grupo.</p>
        ) : (
          <ul className="divide-y divide-border">
            {categories.map((category) => (
              <li key={category.id} className="py-2 text-sm first:pt-0 last:pb-0">
                {category.name}
              </li>
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  );
}

function CategoriesSection({ query }: { query: ApiQueryResult<Category[]> }) {
  if (query.loading) {
    return <LoadingState label="Cargando categorías…" />;
  }

  if (query.error !== undefined) {
    return (
      <Card>
        <CardContent>
          <ErrorState message={query.error.message} onRetry={query.retry} />
        </CardContent>
      </Card>
    );
  }

  if (query.data === undefined) {
    return null;
  }

  if (query.data.length === 0) {
    return <EmptyState message="Todavía no hay categorías registradas." />;
  }

  const incomeCategories = query.data.filter((category) => category.type === 'income');
  const expenseCategories = query.data.filter((category) => category.type === 'expense');

  return (
    <div className="grid gap-4 md:grid-cols-2">
      <CategoryGroup title="Ingresos" categories={incomeCategories} />
      <CategoryGroup title="Gastos" categories={expenseCategories} />
    </div>
  );
}

export function CategoriesPage() {
  const query = useApiQuery(getCategories);

  return (
    <div className="space-y-6">
      <PageHeader title="Categorías" description="Organiza tus movimientos por categorías." />

      <CategoriesSection query={query} />
    </div>
  );
}
