import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import type { CategoryExpense, Summary } from '@/lib/api';
import {
  formatCompactCurrency,
  formatCompactMonthLabel,
  formatCurrency,
  formatMonthLabel,
  formatPercentage,
} from '@/lib/format';

type CategorySlice = {
  name: string;
  value: number;
  percentage: number;
  color: string;
};

const categoryColors = [
  'var(--chart-1)',
  'var(--chart-2)',
  'var(--chart-3)',
  'var(--chart-4)',
  'var(--chart-5)',
];

const otherCategoryColor = 'var(--muted-foreground)';

const tooltipContentStyle = {
  backgroundColor: 'var(--popover)',
  borderColor: 'var(--border)',
  borderRadius: 'var(--radius)',
  color: 'var(--popover-foreground)',
  fontSize: '12px',
};

const tooltipItemStyle = {
  color: 'var(--popover-foreground)',
  padding: 0,
};

function buildCategorySlices(expensesByCategory: CategoryExpense[]): CategorySlice[] {
  const top = expensesByCategory.slice(0, categoryColors.length);
  const rest = expensesByCategory.slice(categoryColors.length);

  const slices: CategorySlice[] = top.map((category, index) => ({
    name: category.categoryName,
    value: category.amount,
    percentage: category.percentage,
    color: categoryColors[index] ?? otherCategoryColor,
  }));

  if (rest.length > 0) {
    const value = rest.reduce((total, category) => total + category.amount, 0);
    const rawPercentage = rest.reduce((total, category) => total + category.percentage, 0);

    slices.push({
      name: 'Otras',
      value,
      percentage: Math.round(rawPercentage * 10) / 10,
      color: otherCategoryColor,
    });
  }

  return slices;
}

function MonthlyTrendCard({ summary }: { summary: Summary }) {
  const hasData = summary.monthlyTrend.some((point) => point.income > 0 || point.expenses > 0);

  return (
    <Card>
      <CardHeader>
        <CardTitle>Tendencia mensual</CardTitle>
        <CardDescription>Ingresos y gastos de los últimos 6 meses.</CardDescription>
      </CardHeader>
      <CardContent>
        {hasData ? (
          <>
            <div className="flex items-center gap-4 text-xs text-muted-foreground">
              <span className="flex items-center gap-1.5">
                <span className="size-2.5 rounded-full bg-success" aria-hidden="true" />
                Ingresos
              </span>
              <span className="flex items-center gap-1.5">
                <span className="size-2.5 rounded-full bg-danger" aria-hidden="true" />
                Gastos
              </span>
            </div>
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={summary.monthlyTrend}
                  margin={{ top: 8, right: 4, bottom: 0, left: 0 }}
                  barGap={4}
                  accessibilityLayer
                >
                  <CartesianGrid vertical={false} stroke="var(--border)" />
                  <XAxis
                    dataKey="month"
                    tickFormatter={formatCompactMonthLabel}
                    tickLine={false}
                    axisLine={false}
                    tickMargin={8}
                    tick={{ fill: 'var(--muted-foreground)', fontSize: 12 }}
                  />
                  <YAxis
                    tickFormatter={(value) => formatCompactCurrency(Number(value))}
                    tickLine={false}
                    axisLine={false}
                    width={60}
                    tick={{ fill: 'var(--muted-foreground)', fontSize: 12 }}
                  />
                  <Tooltip
                    cursor={{ fill: 'var(--muted)', opacity: 0.6 }}
                    contentStyle={tooltipContentStyle}
                    labelStyle={{ color: 'var(--foreground)', fontWeight: 500 }}
                    itemStyle={tooltipItemStyle}
                    labelFormatter={(label) => formatMonthLabel(String(label))}
                    formatter={(value) =>
                      typeof value === 'number' ? formatCurrency(value) : String(value ?? '')
                    }
                  />
                  <Bar
                    dataKey="income"
                    name="Ingresos"
                    fill="var(--success)"
                    radius={[4, 4, 0, 0]}
                    maxBarSize={28}
                  />
                  <Bar
                    dataKey="expenses"
                    name="Gastos"
                    fill="var(--danger)"
                    radius={[4, 4, 0, 0]}
                    maxBarSize={28}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
            <div className="sr-only">
              <table>
                <caption>Ingresos y gastos de los últimos 6 meses</caption>
                <thead>
                  <tr>
                    <th scope="col">Mes</th>
                    <th scope="col">Ingresos</th>
                    <th scope="col">Gastos</th>
                  </tr>
                </thead>
                <tbody>
                  {summary.monthlyTrend.map((point) => (
                    <tr key={point.month}>
                      <th scope="row">{formatMonthLabel(point.month)}</th>
                      <td>{formatCurrency(point.income)}</td>
                      <td>{formatCurrency(point.expenses)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        ) : (
          <p className="py-16 text-center text-sm text-muted-foreground">
            Todavía no hay movimientos en los últimos 6 meses.
          </p>
        )}
      </CardContent>
    </Card>
  );
}

function CategoryExpenseCard({ summary }: { summary: Summary }) {
  const slices = buildCategorySlices(summary.expensesByCategory);

  return (
    <Card>
      <CardHeader>
        <CardTitle>Gasto por categoría</CardTitle>
        <CardDescription>
          {summary.expenses > 0
            ? `Total del mes: ${formatCurrency(summary.expenses)}.`
            : `Distribución de ${formatMonthLabel(summary.month)}.`}
        </CardDescription>
      </CardHeader>
      <CardContent>
        {slices.length === 0 ? (
          <p className="py-16 text-center text-sm text-muted-foreground">
            Sin gastos registrados en {formatMonthLabel(summary.month)}.
          </p>
        ) : (
          <div className="grid items-center gap-4 sm:grid-cols-[minmax(0,3fr)_minmax(0,4fr)]">
            <div className="h-56 min-w-0">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart accessibilityLayer>
                  <Pie
                    data={slices}
                    dataKey="value"
                    nameKey="name"
                    innerRadius="58%"
                    outerRadius="88%"
                    paddingAngle={2}
                    stroke="var(--card)"
                    strokeWidth={2}
                  >
                    {slices.map((slice) => (
                      <Cell key={slice.name} fill={slice.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={tooltipContentStyle}
                    itemStyle={tooltipItemStyle}
                    formatter={(value) =>
                      typeof value === 'number' ? formatCurrency(value) : String(value ?? '')
                    }
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <ul className="space-y-2">
              {slices.map((slice) => (
                <li key={slice.name} className="flex items-center justify-between gap-3 text-sm">
                  <span className="flex min-w-0 items-center gap-2">
                    <span
                      className="size-2.5 shrink-0 rounded-full"
                      style={{ backgroundColor: slice.color }}
                      aria-hidden="true"
                    />
                    <span className="truncate">{slice.name}</span>
                  </span>
                  <span className="shrink-0 text-right tabular-nums">
                    <span className="block font-medium">{formatCurrency(slice.value)}</span>
                    <span className="block text-xs text-muted-foreground">
                      {formatPercentage(slice.percentage)}
                    </span>
                  </span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

export function DashboardCharts({ summary }: { summary: Summary }) {
  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <MonthlyTrendCard summary={summary} />
      <CategoryExpenseCard summary={summary} />
    </div>
  );
}
