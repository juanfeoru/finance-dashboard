import { PageHeader } from '@/components/page-header';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

const metrics = [
  { label: 'Balance', hint: 'Ingresos menos gastos del mes' },
  { label: 'Ingresos', hint: 'Dinero recibido en el mes' },
  { label: 'Gastos', hint: 'Dinero gastado en el mes' },
  { label: 'Tasa de ahorro', hint: 'Porcentaje de ingresos que no gastaste' },
];

export function DashboardPage() {
  return (
    <div className="space-y-6">
      <PageHeader title="Resumen" description="Tu situación financiera del mes." />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {metrics.map((metric) => (
          <Card key={metric.label}>
            <CardHeader>
              <CardDescription>{metric.label}</CardDescription>
              <CardTitle className="text-2xl tabular-nums">—</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-xs text-muted-foreground">{metric.hint}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Actividad reciente</CardTitle>
          <CardDescription>
            Aquí aparecerán los últimos movimientos cuando conectemos las transacciones.
          </CardDescription>
        </CardHeader>
        <CardContent className="py-10 text-center text-sm text-muted-foreground">
          Todavía no hay datos.
        </CardContent>
      </Card>
    </div>
  );
}
