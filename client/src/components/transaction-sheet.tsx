import { useState } from 'react';
import type { ChangeEvent, ComponentProps, SubmitEvent } from 'react';
import { SelectField } from '@/components/select-field';
import { Button } from '@/components/ui/button';
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet';
import { createTransaction, updateTransaction } from '@/lib/api';
import type { Account, Category, Transaction, TransactionInput, TransactionType } from '@/lib/api';
import { getTodayIsoDate } from '@/lib/format';

const inputClassName =
  'h-9 w-full rounded-md border border-input bg-background px-3 text-sm shadow-xs outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50';

type TextFieldProps = ComponentProps<'input'> & {
  id: string;
  label: string;
};

function TextField({ id, label, ...props }: TextFieldProps) {
  return (
    <div className="space-y-1.5 text-sm">
      <label htmlFor={id} className="font-medium">
        {label}
      </label>
      <input id={id} className={inputClassName} {...props} />
    </div>
  );
}

type TransactionSheetProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  transaction: Transaction | null;
  accounts: Account[];
  categories: Category[];
  onSaved: () => void;
};

export function TransactionSheet({
  open,
  onOpenChange,
  transaction,
  accounts,
  categories,
  onSaved,
}: TransactionSheetProps) {
  const [type, setType] = useState<TransactionType>(transaction?.type ?? 'expense');
  const [amount, setAmount] = useState(transaction === null ? '' : String(transaction.amount));
  const [accountId, setAccountId] = useState(
    transaction === null ? '' : String(transaction.accountId),
  );
  const [categoryId, setCategoryId] = useState(
    transaction === null ? '' : String(transaction.categoryId),
  );
  const [transactionDate, setTransactionDate] = useState(
    transaction?.transactionDate ?? getTodayIsoDate(),
  );
  const [description, setDescription] = useState(transaction?.description ?? '');
  const [formError, setFormError] = useState<string | undefined>(undefined);
  const [isSaving, setIsSaving] = useState(false);

  const isEditing = transaction !== null;

  const visibleCategories = categories.filter((category) => category.type === type);

  function handleTypeChange(event: ChangeEvent<HTMLSelectElement>) {
    const nextType: TransactionType = event.target.value === 'income' ? 'income' : 'expense';
    setType(nextType);

    const selectedCategory = categories.find((category) => String(category.id) === categoryId);

    if (selectedCategory !== undefined && selectedCategory.type !== nextType) {
      setCategoryId('');
    }
  }

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();

    const amountValue = Number(amount);

    if (amount.trim() === '' || !Number.isSafeInteger(amountValue) || amountValue <= 0) {
      setFormError('El monto debe ser un entero positivo en pesos.');
      return;
    }

    if (accountId === '') {
      setFormError('Selecciona una cuenta.');
      return;
    }

    if (categoryId === '') {
      setFormError('Selecciona una categoría.');
      return;
    }

    if (transactionDate === '') {
      setFormError('Selecciona una fecha.');
      return;
    }

    const input: TransactionInput = {
      accountId: Number(accountId),
      categoryId: Number(categoryId),
      type,
      amount: amountValue,
      description: description.trim(),
      transactionDate,
    };

    setIsSaving(true);
    setFormError(undefined);

    const request =
      transaction === null ? createTransaction(input) : updateTransaction(transaction.id, input);

    request.then(
      () => {
        setIsSaving(false);
        onSaved();
        onOpenChange(false);
      },
      (caught: unknown) => {
        setIsSaving(false);
        setFormError(
          caught instanceof Error ? caught.message : 'No se pudo guardar la transacción.',
        );
      },
    );
  }

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="right" className="data-[side=right]:w-full data-[side=right]:sm:max-w-md">
        <SheetHeader>
          <SheetTitle>{isEditing ? 'Editar transacción' : 'Nueva transacción'}</SheetTitle>
          <SheetDescription>
            {isEditing ? 'Actualiza los datos del movimiento.' : 'Registra un ingreso o un gasto.'}
          </SheetDescription>
        </SheetHeader>

        <form
          onSubmit={handleSubmit}
          className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto p-4 pt-0"
        >
          <div className="grid gap-4 sm:grid-cols-2">
            <SelectField
              id="transaction-type"
              label="Tipo"
              value={type}
              onChange={handleTypeChange}
            >
              <option value="income">Ingreso</option>
              <option value="expense">Gasto</option>
            </SelectField>

            <TextField
              id="transaction-amount"
              label="Monto (COP)"
              type="number"
              min={1}
              step={1}
              inputMode="numeric"
              placeholder="0"
              value={amount}
              onChange={(event) => setAmount(event.target.value)}
            />

            <SelectField
              id="transaction-account"
              label="Cuenta"
              value={accountId}
              onChange={(event) => setAccountId(event.target.value)}
            >
              <option value="">Selecciona una cuenta</option>
              {accounts.map((account) => (
                <option key={account.id} value={String(account.id)}>
                  {account.name}
                </option>
              ))}
            </SelectField>

            <SelectField
              id="transaction-category"
              label="Categoría"
              value={categoryId}
              onChange={(event) => setCategoryId(event.target.value)}
            >
              <option value="">Selecciona una categoría</option>
              {visibleCategories.map((category) => (
                <option key={category.id} value={String(category.id)}>
                  {category.name}
                </option>
              ))}
            </SelectField>

            <TextField
              id="transaction-date"
              label="Fecha"
              type="date"
              value={transactionDate}
              onChange={(event) => setTransactionDate(event.target.value)}
            />

            <div className="sm:col-span-2">
              <TextField
                id="transaction-description"
                label="Descripción"
                type="text"
                maxLength={200}
                placeholder="Opcional"
                value={description}
                onChange={(event) => setDescription(event.target.value)}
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
