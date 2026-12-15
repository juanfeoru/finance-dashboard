import type { RequestHandler } from 'express';
import { AppError } from '../errors.js';

// Si ninguna ruta coincide, creamos un 404 y lo pasamos a next().
// No respondemos aquí: el formato final lo decide errorHandler.
export const notFoundHandler: RequestHandler = (req, _res, next) => {
  next(new AppError(404, 'NOT_FOUND', `Ruta no encontrada: ${req.method} ${req.originalUrl}`));
};
