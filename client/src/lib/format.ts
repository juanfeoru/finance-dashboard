const currencyFormatter = new Intl.NumberFormat('es-CO', {
  style: 'currency',
  currency: 'COP',
  maximumFractionDigits: 0,
});

const percentageFormatter = new Intl.NumberFormat('es-CO', {
  style: 'percent',
  maximumFractionDigits: 1,
});

const compactCurrencyFormatter = new Intl.NumberFormat('es-CO', {
  style: 'currency',
  currency: 'COP',
  notation: 'compact',
  maximumFractionDigits: 1,
});

const monthOnlyFormatter = new Intl.DateTimeFormat('es-CO', {
  month: 'short',
});

const dateFormatter = new Intl.DateTimeFormat('es-CO', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
});

const monthFormatter = new Intl.DateTimeFormat('es-CO', {
  month: 'long',
  year: 'numeric',
});

const shortMonthFormatter = new Intl.DateTimeFormat('es-CO', {
  month: 'short',
  year: 'numeric',
});

export function formatCurrency(value: number): string {
  return currencyFormatter.format(value);
}

export function formatPercentage(value: number): string {
  return percentageFormatter.format(value / 100);
}

export function formatCompactCurrency(value: number): string {
  return compactCurrencyFormatter.format(value);
}

export function formatCompactMonthLabel(month: string): string {
  const [year, monthNumber] = month.split('-').map(Number);

  if (year === undefined || monthNumber === undefined) {
    return month;
  }

  const monthLabel = monthOnlyFormatter.format(new Date(year, monthNumber - 1, 1)).replace('.', '');
  return `${monthLabel} ${String(year).slice(-2)}`;
}

export function formatDate(isoDate: string): string {
  const [year, month, day] = isoDate.split('-').map(Number);

  if (year === undefined || month === undefined || day === undefined) {
    return isoDate;
  }

  return dateFormatter.format(new Date(year, month - 1, day));
}

export function getCurrentMonth(): string {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
}

export function getTodayIsoDate(): string {
  const now = new Date();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${now.getFullYear()}-${month}-${day}`;
}

export function formatMonthLabel(month: string): string {
  const [year, monthNumber] = month.split('-').map(Number);

  if (year === undefined || monthNumber === undefined) {
    return month;
  }

  return monthFormatter.format(new Date(year, monthNumber - 1, 1));
}

export function formatShortMonthLabel(month: string): string {
  const [year, monthNumber] = month.split('-').map(Number);

  if (year === undefined || monthNumber === undefined) {
    return month;
  }

  return shortMonthFormatter.format(new Date(year, monthNumber - 1, 1));
}

export function shiftMonth(month: string, delta: number): string {
  const [year, monthNumber] = month.split('-').map(Number);

  if (year === undefined || monthNumber === undefined) {
    return month;
  }

  const date = new Date(year, monthNumber - 1 + delta, 1);
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
}
