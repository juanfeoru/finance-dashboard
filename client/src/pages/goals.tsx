import { Pencil, Plus, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { EmptyState } from '@/components/empty-state';
import { ErrorState } from '@/components/error-state';
import { GoalSheet } from '@/components/goal-sheet';
import { LoadingState } from '@/components/loading-state';
import { PageHeader } from '@/components/page-header';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { useApiQuery } from '@/hooks/use-api-query';
import type { ApiQueryResult } from '@/hooks/use-api-query';
import { deleteGoal, getGoals } from '@/lib/api';
import type { SavingsGoal } from '@/lib/api';
import { formatCurrency, formatDate, formatPercentage } from '@/lib/format';

type GoalCardProps = {
  goal: SavingsGoal;
  isPending: boolean;
  isDeleting: boolean;
  onEdit: (goal: SavingsGoal) => void;
  onRequestDelete: (goal: SavingsGoal) => void;
  onCancelDelete: () => void;
  onConfirmDelete: () => void;
};

function GoalCard({
  goal,
  isPending,
  isDeleting,
  onEdit,
  onRequestDelete,
  onCancelDelete,
  onConfirmDelete,
}: GoalCardProps) {
  const rawPercent = Math.round((goal.currentAmount / goal.targetAmount) * 100);
  const barPercent = Math.min(rawPercent, 100);
  const isCompleted = goal.currentAmount >= goal.targetAmount;
  const remaining = Math.max(goal.targetAmount - goal.currentAmount, 0);

  return (
    <Card>
      <CardHeader>
        <CardTitle>{goal.name}</CardTitle>
        <CardDescription>
          {goal.targetDate === null
            ? 'Sin fecha límite'
            : `Meta para ${formatDate(goal.targetDate)}`}
        </CardDescription>
        <CardAction>
          <div className="flex items-center gap-1">
            <Button
              variant="ghost"
              size="icon-sm"
              aria-label={`Editar ${goal.name}`}
              onClick={() => onEdit(goal)}
              disabled={isDeleting && isPending}
            >
              <Pencil className="size-4" aria-hidden="true" />
            </Button>
            <Button
              variant="ghost"
              size="icon-sm"
              aria-label={`Eliminar ${goal.name}`}
              onClick={() => onRequestDelete(goal)}
              disabled={isDeleting && isPending}
            >
              <Trash2 className="size-4" aria-hidden="true" />
            </Button>
          </div>
        </CardAction>
      </CardHeader>
      <CardContent>
        <div className="space-y-1.5">
          <div className="flex items-baseline justify-between gap-2">
            <span className="text-lg font-semibold tabular-nums">
              {formatCurrency(goal.currentAmount)}
            </span>
            <span className="text-xs text-muted-foreground tabular-nums">
              de {formatCurrency(goal.targetAmount)}
            </span>
          </div>
          <div
            role="progressbar"
            aria-label={`Progreso de ${goal.name}`}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={barPercent}
            aria-valuetext={formatPercentage(rawPercent)}
            className="h-2 overflow-hidden rounded-full bg-muted"
          >
            <div className="h-full rounded-full bg-primary" style={{ width: `${barPercent}%` }} />
          </div>
          <div className="flex items-center justify-between gap-2 text-xs text-muted-foreground">
            <span>{formatPercentage(rawPercent)}</span>
            {isCompleted ? (
              <span className="font-medium text-success">Meta completada</span>
            ) : (
              <span>Faltan {formatCurrency(remaining)}</span>
            )}
          </div>
        </div>

        {isPending ? (
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-md border border-border bg-muted/40 p-3">
            <p className="text-xs text-muted-foreground">¿Eliminar esta meta?</p>
            <div className="flex items-center gap-1">
              <Button
                variant="destructive"
                size="xs"
                onClick={onConfirmDelete}
                disabled={isDeleting}
              >
                {isDeleting ? 'Eliminando…' : 'Eliminar'}
              </Button>
              <Button variant="ghost" size="xs" onClick={onCancelDelete} disabled={isDeleting}>
                Cancelar
              </Button>
            </div>
          </div>
        ) : null}
      </CardContent>
    </Card>
  );
}

type GoalsSectionProps = {
  query: ApiQueryResult<SavingsGoal[]>;
  onEdit: (goal: SavingsGoal) => void;
};

function GoalsSection({ query, onEdit }: GoalsSectionProps) {
  const [pendingDeleteId, setPendingDeleteId] = useState<number | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | undefined>(undefined);

  if (query.loading) {
    return <LoadingState label="Cargando metas…" />;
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
    return (
      <EmptyState message="Todavía no tienes metas de ahorro. Crea la primera para seguir su progreso." />
    );
  }

  const goals = query.data;

  function handleConfirmDelete() {
    if (pendingDeleteId === null) {
      return;
    }

    setIsDeleting(true);
    setDeleteError(undefined);

    deleteGoal(pendingDeleteId).then(
      () => {
        setIsDeleting(false);
        setPendingDeleteId(null);
        query.retry();
      },
      (caught: unknown) => {
        setIsDeleting(false);
        setDeleteError(caught instanceof Error ? caught.message : 'No se pudo eliminar la meta.');
      },
    );
  }

  function handleCancelDelete() {
    setPendingDeleteId(null);
    setDeleteError(undefined);
  }

  return (
    <div className="space-y-4">
      {deleteError !== undefined ? (
        <p role="alert" className="text-sm text-danger">
          {deleteError}
        </p>
      ) : null}
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {goals.map((goal) => (
          <GoalCard
            key={goal.id}
            goal={goal}
            isPending={pendingDeleteId === goal.id}
            isDeleting={isDeleting}
            onEdit={onEdit}
            onRequestDelete={(nextGoal) => {
              setPendingDeleteId(nextGoal.id);
              setDeleteError(undefined);
            }}
            onCancelDelete={handleCancelDelete}
            onConfirmDelete={handleConfirmDelete}
          />
        ))}
      </div>
    </div>
  );
}

export function GoalsPage() {
  const goalsQuery = useApiQuery(getGoals);
  const [isCreating, setIsCreating] = useState(false);
  const [editingGoal, setEditingGoal] = useState<SavingsGoal | null>(null);

  const sheetOpen = isCreating || editingGoal !== null;

  function closeSheet() {
    setIsCreating(false);
    setEditingGoal(null);
  }

  return (
    <div className="space-y-6">
      <PageHeader title="Metas de ahorro" description="Define objetivos y sigue su progreso.">
        <Button size="sm" onClick={() => setIsCreating(true)}>
          <Plus aria-hidden="true" />
          Nueva meta
        </Button>
      </PageHeader>

      <GoalsSection query={goalsQuery} onEdit={setEditingGoal} />

      {sheetOpen ? (
        <GoalSheet
          open
          onOpenChange={(open) => {
            if (!open) {
              closeSheet();
            }
          }}
          goal={editingGoal}
          onSaved={() => goalsQuery.retry()}
        />
      ) : null}
    </div>
  );
}
