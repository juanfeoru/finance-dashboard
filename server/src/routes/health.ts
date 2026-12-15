import express from 'express';

// Router aislado para la ruta de salud.
export const healthRouter = express.Router();

healthRouter.get('/', (_req, res) => {
  res.json({
    status: 'ok',
    service: 'finance-dashboard-api',
    timestamp: new Date().toISOString(),
  });
});
