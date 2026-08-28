'use strict';

const BaseController = require('../kernel/BaseController');
const asyncHandler = require('../kernel/asyncHandler');

class AgendaController extends BaseController {
  constructor(agendaService) {
    super(agendaService);
    this.porData = asyncHandler(this.porData.bind(this));
    this.porMotorista = asyncHandler(this.porMotorista.bind(this));
    this.concluir = asyncHandler(this.concluir.bind(this));
  }

  async porData(req, res) {
    res.json(await this.service.porData(req.query.data));
  }

  async porMotorista(req, res) {
    res.json(await this.service.porMotorista(req.params.idMotorista, req.query.data));
  }

  async concluir(req, res) {
    res.json(await this.service.concluir(req.params.id, req.body.horario_real));
  }
}

module.exports = AgendaController;
