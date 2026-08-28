'use strict';

const BaseController = require('../kernel/BaseController');
const asyncHandler = require('../kernel/asyncHandler');

class MotoristaController extends BaseController {
  constructor(motoristaService) {
    super(motoristaService);
    this.disponiveis = asyncHandler(this.disponiveis.bind(this));
  }

  async disponiveis(req, res) {
    const data = await this.service.disponiveis();
    res.json(data);
  }
}

module.exports = MotoristaController;
