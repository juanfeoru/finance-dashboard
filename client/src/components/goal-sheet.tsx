import { useState } from 'react';
import type { SubmitEvent } from 'react';
import { TextField } from '@/components/text-field';
import { Button } from '@/components/ui/button';
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet';
import { createGoal, updateGoal } from '@/lib/api';
import type { SavingsGoal, SavingsGoalInput } from '@/lib/api';

type GoalSheetProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  goal: SavingsGoal | null;
  onSaved: () => void;
};

export function GoalSheet({ open, onOpenChange, goal, onSaved }: GoalSheetProps) {
  const [name, setName] = useState(goal?.name ?? '');
  const [targetAmount, setTargetAmount] = useState(goal === null ? '' : String(goal.targetAmount));
  const [currentAmount, setCurrentAmount] = useState(
    goal === null ? '' : String(goal.currentAmount),
  );
  const [targetDate, setTargetDate] = useState(goal?.targetDate ?? '');
  const [formError, setFormError] = useState<string | undefined>(undefined);
  const [isSaving, setIsSaving] = useState(false);

  const isEditing = goal !== null;

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();

    const trimmedName = name.trim();

    if (trimmedName === '') {
      setFormError('Escribe un nombre para la meta.');
      return;
    }

    const targetValue = Number(targetAmount);

    if (targetAmount.trim() === '' || !Number.isSafeInteger(targetValue) || targetValue <= 0) {
      setFormError('El objetivo debe ser un entero positivo en pesos.');
      return;
    }

    const currentValue = currentAmount.trim() === '' ? 0 : Number(currentAmount);

    if (!Number.isSafeInteger(currentValue) || currentValue < 0) {
      setFormError('Lo ahorrado debe ser un entero mayor o igual a 0.');
      return;
    }

    const input: SavingsGoalInput = {
      name: trimmedName,
      targetAmount: targetValue,
      currentAmount: currentValue,
      targetDate: targetDate === '' ? null : targetDate,
    };

    setIsSaving(true);
    setFormError(undefined);

    const request = goal === null ? createGoal(input) : updateGoal(goal.id, input);

    request.then(
      () => {
        setIsSaving(false);
        onSaved();
        onOpenChange(false);
      },
      (caught: unknown) => {
        setIsSaving(false);
        setFormError(caught instanceof Error ? caught.message : 'No se pudo guardar la meta.');
      },
    );
  }

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="right" className="data-[side=right]:w-full data-[side=right]:sm:max-w-md">
        <SheetHeader>
          <SheetTitle>{isEditing ? 'Editar meta' : 'Nueva meta'}</SheetTitle>
          <SheetDescription>
            {isEditing ? 'Actualiza el objetivo y su avance.' : 'Define un objetivo de ahorro.'}
          </SheetDescription>
        </SheetHeader>

        <form
          onSubmit={handleSubmit}
          className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto p-4 pt-0"
        >
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <TextField
                id="goal-name"
                label="Nombre"
                type="text"
                maxLength={100}
                placeholder="Ej. Viaje a Japón"
                value={name}
                onChange={(event) => setName(event.target.value)}
              />
            </div>

            <TextField
              id="goal-target-amount"
              label="Objetivo (COP)"
              type="number"
              min={1}
              step={1}
              inputMode="numeric"
              placeholder="0"
              value={targetAmount}
              onChange={(event) => setTargetAmount(event.target.value)}
            />

            <TextField
              id="goal-current-amount"
              label="Ahorrado (COP)"
              type="number"
              min={0}
              step={1}
              inputMode="numeric"
              placeholder="0"
              value={currentAmount}
              onChange={(event) => setCurrentAmount(event.target.value)}
            />

            <div className="sm:col-span-2">
              <TextField
                id="goal-target-date"
                label="Fecha límite (opcional)"
                type="date"
                value={targetDate}
                onChange={(event) => setTargetDate(event.target.value)}
              />
            </div>
          </div>

          {formError !== undefined ? (
            <p role="alert" className="text-sm text-danger">
              {formError}
            </p>
          ) : null}

          <SheetFooter className="mt-auto px-0 pb-0">
            <Button type="submit" disabled={isSaving}>
              {isSaving ? 'Guardando…' : 'Guardar'}
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={isSaving}
            >
              Cancelar
            </Button>
          </SheetFooter>
        </form>
      </SheetContent>
    </Sheet>
  );
}
