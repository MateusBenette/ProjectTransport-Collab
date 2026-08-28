'use strict';

const express = require('express');
const cors = require('cors');
const morgan = require('morgan');

const buildRoutes = require('./routes');
const errorHandler = require('./middlewares/errorHandler');

/**
 * Monta o app Express a partir de um Kernel ja inicializado.
 * @param {import('./kernel/Kernel')} kernel
 */
function createApp(kernel) {
  const app = express();

  app.use(cors());
  app.use(express.json({ limit: '5mb' }));
  app.use(morgan('dev'));

  app.get('/api/health', async (req, res) => {
    await kernel.db.ping();
    res.json({ status: 'ok', service: 'TRACK API', timestamp: new Date().toISOString() });
  });

  app.use('/api', buildRoutes(kernel));

  app.use((req, res) => {
    res.status(404).json({ error: 'Rota nao encontrada' });
  });

  app.use(errorHandler);

  return app;
}

module.exports = createApp;
