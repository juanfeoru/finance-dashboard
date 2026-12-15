import { app } from './app.js';
import { config } from './config.js';

// Aquí sí abrimos el puerto y empezamos a escuchar.
const server = app.listen(config.port, () => {
  console.log(`API escuchando en http://localhost:${config.port} (${config.nodeEnv})`);
});

// Cierre ordenado al recibir Ctrl+C (SIGINT) o SIGTERM.
function shutdown(signal: NodeJS.Signals): void {
  console.log(`\n${signal} recibido. Cerrando servidor...`);

  server.close((error) => {
    if (error) {
      console.error('Error al cerrar el servidor:', error);
      process.exit(1);
    }

    process.exit(0);
  });
}

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));
