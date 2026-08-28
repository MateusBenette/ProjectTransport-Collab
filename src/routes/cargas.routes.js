'use strict';

const { Router } = require('express');

module.exports = function cargasRoutes(cargaController, comprovanteController) {
  const router = Router();

  router.get('/em-transporte', cargaController.emTransporte);
  router.get('/atrasadas', cargaController.atrasadas);

  router.get('/', cargaController.list);
  router.post('/', cargaController.create);
  router.get('/:id', cargaController.getById);
  router.put('/:id', cargaController.update);
  router.delete('/:id', cargaController.remove);

  router.get('/:id/timeline', cargaController.timeline);
  router.patch('/:id/status', cargaController.updateStatus);

  router.get('/:idCarga/comprovante', comprovanteController.buscarPorCarga);
  router.post('/:idCarga/comprovante', comprovanteController.registrar);

  return router;
};
