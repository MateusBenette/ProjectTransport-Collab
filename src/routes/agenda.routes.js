'use strict';

const { Router } = require('express');

module.exports = function agendaRoutes(controller) {
  const router = Router();
  router.get('/por-data', controller.porData);
  router.get('/motorista/:idMotorista', controller.porMotorista);
  router.get('/', controller.list);
  router.get('/:id', controller.getById);
  router.post('/', controller.create);
  router.put('/:id', controller.update);
  router.patch('/:id/concluir', controller.concluir);
  router.delete('/:id', controller.remove);
  return router;
};
