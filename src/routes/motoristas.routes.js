'use strict';

const { Router } = require('express');

module.exports = function motoristasRoutes(controller) {
  const router = Router();
  router.get('/disponiveis', controller.disponiveis);
  router.get('/', controller.list);
  router.get('/:id', controller.getById);
  router.post('/', controller.create);
  router.put('/:id', controller.update);
  router.delete('/:id', controller.remove);
  return router;
};
