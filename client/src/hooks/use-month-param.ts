import { useCallback } from 'react';
import { useSearchParams } from 'react-router';
import { getCurrentMonth } from '@/lib/format';

const monthPattern = /^\d{4}-(0[1-9]|1[0-2])$/;

export function isMonthParam(value: string | null): value is string {
  return value !== null && monthPattern.test(value);
}

export function useMonthParam(): { month: string; setMonth: (month: string) => void } {
  const [searchParams, setSearchParams] = useSearchParams();
  const rawMonth = searchParams.get('month');
  const month = isMonthParam(rawMonth) ? rawMonth : getCurrentMonth();

  const setMonth = useCallback(
    (nextMonth: string) => {
      const nextParams = new URLSearchParams(searchParams);
      nextParams.set('month', nextMonth);
      setSearchParams(nextParams);
    },
    [searchParams, setSearchParams],
  );

  return { month, setMonth };
}
