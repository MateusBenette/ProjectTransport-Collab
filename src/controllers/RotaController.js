'use strict';

const BaseController = require('../kernel/BaseController');
const asyncHandler = require('../kernel/asyncHandler');

class RotaController extends BaseController {
  constructor(rotaService) {
    super(rotaService);
    this.substituirParadas = asyncHandler(this.substituirParadas.bind(this));
  }

  async substituirParadas(req, res) {
    const data = await this.service.substituirParadas(req.params.id, req.body.paradas || []);
    res.json(data);
  }
}

module.exports = RotaController;
