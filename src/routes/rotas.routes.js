'use strict';

const { Router } = require('express');

module.exports = function rotasRoutes(controller) {
  const router = Router();
  router.get('/', controller.list);
  router.get('/:id', controller.getById);
  router.post('/', controller.create);
  router.put('/:id', controller.update);
  router.put('/:id/paradas', controller.substituirParadas);
  router.delete('/:id', controller.remove);
  return router;
};
