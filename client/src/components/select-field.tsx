import { ChevronDown } from 'lucide-react';
import type { ChangeEvent, ReactNode } from 'react';

const selectClassName =
  'h-9 w-full cursor-pointer appearance-none rounded-md border border-input bg-background py-0 pr-9 pl-3 text-sm shadow-xs outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50';

type SelectFieldProps = {
  id: string;
  label: string;
  value: string;
  onChange: (event: ChangeEvent<HTMLSelectElement>) => void;
  children: ReactNode;
};

export function SelectField({ id, label, value, onChange, children }: SelectFieldProps) {
  return (
    <div className="space-y-1.5 text-sm">
      <label htmlFor={id} className="font-medium">
        {label}
      </label>
      <div className="relative">
        <select id={id} value={value} onChange={onChange} className={selectClassName}>
          {children}
        </select>
        <ChevronDown
          className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-muted-foreground"
          aria-hidden="true"
        />
      </div>
    </div>
  );
}
