'use strict';

const asyncHandler = require('../kernel/asyncHandler');

/**
 * RastreioController
 * Endpoint publico de consulta (o "Rastreio" do modulo original):
 * dado o codigo/id da carga, devolve status atual + linha do tempo.
 */
class RastreioController {
  constructor(cargaService) {
    this.cargaService = cargaService;
    this.buscar = asyncHandler(this.buscar.bind(this));
  }

  async buscar(req, res) {
    const data = await this.cargaService.getTimeline(req.params.codigo);
    res.json(data);
  }
}

module.exports = RastreioController;
