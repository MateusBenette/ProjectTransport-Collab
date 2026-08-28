'use strict';

const { Router } = require('express');

module.exports = function rastreioRoutes(controller) {
  const router = Router();
  // Endpoint publico: consulta por id da carga (pode evoluir para um codigo proprio de rastreio)
  router.get('/:codigo', controller.buscar);
  return router;
};
