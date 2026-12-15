// Puerto por defecto para desarrollo local.
const DEFAULT_PORT = 3001;

// process.env.PORT llega como string o undefined.
// Esta función lo convierte, lo valida y falla rápido si es incorrecto.
function parsePort(value: string | undefined): number {
  if (value === undefined || value.trim() === '') {
    return DEFAULT_PORT;
  }

  const port = Number(value);

  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error(`PORT inválido: "${value}". Debe ser un entero entre 1 y 65535.`);
  }

  return port;
}

// Configuración centralizada: el resto del servidor no lee process.env directamente.
export const config = {
  port: parsePort(process.env.PORT),
  nodeEnv: process.env.NODE_ENV ?? 'development',
} as const;
