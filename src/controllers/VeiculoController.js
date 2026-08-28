'use strict';

const BaseController = require('../kernel/BaseController');
const asyncHandler = require('../kernel/asyncHandler');

class VeiculoController extends BaseController {
  constructor(veiculoService) {
    super(veiculoService);
    this.disponiveis = asyncHandler(this.disponiveis.bind(this));
  }

  async disponiveis(req, res) {
    const data = await this.service.disponiveis();
    res.json(data);
  }
}

module.exports = VeiculoController;
