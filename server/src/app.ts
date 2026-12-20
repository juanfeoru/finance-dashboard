import express from 'express';
import { errorHandler } from './middleware/error-handler.js';
import { notFoundHandler } from './middleware/not-found.js';
import { accountsRouter } from './routes/accounts.js';
import { categoriesRouter } from './routes/categories.js';
import { goalsRouter } from './routes/goals.js';
import { healthRouter } from './routes/health.js';
import { summaryRouter } from './routes/summary.js';
import { transactionsRouter } from './routes/transactions.js';

// app es la aplicación Express; todavía no abre ningún puerto.
export const app = express();

// Evita revelar el framework en las cabeceras HTTP.
app.disable('x-powered-by');

// Permite leer cuerpos JSON y limita su tamaño.
app.use(express.json({ limit: '100kb' }));

// Rutas de la API.
app.use('/api/health', healthRouter);
app.use('/api/accounts', accountsRouter);
app.use('/api/categories', categoriesRouter);
app.use('/api/transactions', transactionsRouter);
app.use('/api/goals', goalsRouter);
app.use('/api/summary', summaryRouter);

// Si ninguna ruta coincidió, generamos un 404.
app.use(notFoundHandler);

// El manejador de errores siempre va al final.
app.use(errorHandler);
