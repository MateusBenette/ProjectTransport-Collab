'use strict';

const asyncHandler = require('../kernel/asyncHandler');

class ComprovanteController {
  constructor(comprovanteService) {
    this.service = comprovanteService;
    this.registrar = asyncHandler(this.registrar.bind(this));
    this.buscarPorCarga = asyncHandler(this.buscarPorCarga.bind(this));
  }

  async registrar(req, res) {
    const data = await this.service.registrar(req.params.idCarga, req.body);
    res.status(201).json(data);
  }

  async buscarPorCarga(req, res) {
    const data = await this.service.repository.findByCarga(req.params.idCarga);
    res.json(data);
  }
}

module.exports = ComprovanteController;
