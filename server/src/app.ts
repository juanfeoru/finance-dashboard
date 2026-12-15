import express from 'express';
import { errorHandler } from './middleware/error-handler.js';
import { notFoundHandler } from './middleware/not-found.js';
import { healthRouter } from './routes/health.js';

// app es la aplicación Express; todavía no abre ningún puerto.
export const app = express();

// Evita revelar el framework en las cabeceras HTTP.
app.disable('x-powered-by');

// Permite leer cuerpos JSON y limita su tamaño.
app.use(express.json({ limit: '100kb' }));

// Rutas de la API.
app.use('/api/health', healthRouter);

// Si ninguna ruta coincidió, generamos un 404.
app.use(notFoundHandler);

// El manejador de errores siempre va al final.
app.use(errorHandler);
