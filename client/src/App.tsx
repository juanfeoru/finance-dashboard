import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

// Estados posibles de la comprobación.
type ApiStatus = 'sin-comprobar' | 'comprobando' | 'conectada' | 'error';

// Texto que mostramos para cada estado.
const statusLabels: Record<ApiStatus, string> = {
  'sin-comprobar': 'Sin comprobar',
  comprobando: 'Comprobando...',
  conectada: 'API conectada',
  error: 'No se pudo conectar',
};

export default function App() {
  const [apiStatus, setApiStatus] = useState<ApiStatus>('sin-comprobar');

  async function checkApi() {
    setApiStatus('comprobando');

    try {
      // URL relativa: la petición sale hacia Vite, que la reenvía a Express.
      const response = await fetch('/api/health');

      if (!response.ok) {
        throw new Error(`Respuesta HTTP ${response.status}`);
      }

      const data: { status?: string } = await response.json();

      setApiStatus(data.status === 'ok' ? 'conectada' : 'error');
    } catch (error) {
      console.error('Error al comprobar la API:', error);
      setApiStatus('error');
    }
  }

  return (
    <main className="flex min-h-dvh items-center justify-center bg-background p-6">
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle>Finance Dashboard</CardTitle>
          <CardDescription>Comprobación de la conexión con el backend</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-sm text-muted-foreground">
            Estado: <span className="font-medium text-foreground">{statusLabels[apiStatus]}</span>
          </p>

          <Button onClick={checkApi} disabled={apiStatus === 'comprobando'}>
            {apiStatus === 'comprobando' ? 'Comprobando...' : 'Comprobar API'}
          </Button>
        </CardContent>
      </Card>
    </main>
  );
}
