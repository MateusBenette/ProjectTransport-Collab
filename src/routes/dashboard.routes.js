'use strict';

const { Router } = require('express');

module.exports = function dashboardRoutes(controller) {
  const router = Router();
  router.get('/resumo', controller.resumo);
  router.get('/em-transporte', controller.emTransporte);
  router.get('/atrasos', controller.atrasos);
  router.get('/realizadas', controller.realizadas);
  router.get('/movimentacoes', controller.movimentacoes);
  return router;
};
