import type { ErrorRequestHandler } from 'express';
import { AppError } from '../errors.js';

// Express reconoce un manejador de errores porque recibe cuatro parámetros.
export const errorHandler: ErrorRequestHandler = (error: unknown, _req, res, _next) => {
  // Errores que lanzamos nosotros deliberadamente.
  if (error instanceof AppError) {
    res.status(error.statusCode).json({
      error: {
        code: error.code,
        message: error.message,
      },
    });
    return;
  }

  // express.json() lanza un SyntaxError con status 400
  // cuando el cuerpo no es JSON válido.
  const isInvalidJson = error instanceof SyntaxError && 'status' in error && error.status === 400;

  if (isInvalidJson) {
    res.status(400).json({
      error: {
        code: 'INVALID_JSON',
        message: 'El cuerpo de la petición no es JSON válido.',
      },
    });
    return;
  }

  // Error inesperado: lo registramos en el servidor,
  // pero no exponemos detalles internos al cliente.
  console.error('Error no controlado:', error);

  res.status(500).json({
    error: {
      code: 'INTERNAL_ERROR',
      message: 'Error interno del servidor.',
    },
  });
};
