'use strict';

const { Router } = require('express');

const clientesRoutes = require('./clientes.routes');
const motoristasRoutes = require('./motoristas.routes');
const veiculosRoutes = require('./veiculos.routes');
const rotasRoutes = require('./rotas.routes');
const cargasRoutes = require('./cargas.routes');
const agendaRoutes = require('./agenda.routes');
const dashboardRoutes = require('./dashboard.routes');
const rastreioRoutes = require('./rastreio.routes');

/**
 * Monta todas as rotas de /api a partir dos controllers ja resolvidos pelo Kernel.
 * @param {import('../kernel/Kernel')} kernel
 */
module.exports = function buildRoutes(kernel) {
  const router = Router();
  const { controllers } = kernel;

  router.use('/clientes', clientesRoutes(controllers.cliente));
  router.use('/motoristas', motoristasRoutes(controllers.motorista));
  router.use('/veiculos', veiculosRoutes(controllers.veiculo));
  router.use('/rotas', rotasRoutes(controllers.rota));
  router.use('/cargas', cargasRoutes(controllers.carga, controllers.comprovante));
  router.use('/agenda', agendaRoutes(controllers.agenda));
  router.use('/dashboard', dashboardRoutes(controllers.dashboard));
  router.use('/rastreio', rastreioRoutes(controllers.rastreio));

  return router;
};
