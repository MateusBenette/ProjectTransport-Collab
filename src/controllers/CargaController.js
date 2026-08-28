'use strict';

const BaseController = require('../kernel/BaseController');
const asyncHandler = require('../kernel/asyncHandler');

class CargaController extends BaseController {
  constructor(cargaService) {
    super(cargaService);
    this.timeline = asyncHandler(this.timeline.bind(this));
    this.updateStatus = asyncHandler(this.updateStatus.bind(this));
    this.emTransporte = asyncHandler(this.emTransporte.bind(this));
    this.atrasadas = asyncHandler(this.atrasadas.bind(this));
  }

  async timeline(req, res) {
    const data = await this.service.getTimeline(req.params.id);
    res.json(data);
  }

  async updateStatus(req, res) {
    const { status, localizacao, latitude, longitude, observacao } = req.body;
    const data = await this.service.updateStatus(req.params.id, status, {
      localizacao,
      latitude,
      longitude,
      observacao,
    });
    res.json(data);
  }

  async emTransporte(req, res) {
    res.json(await this.service.repository.findEmTransporte());
  }

  async atrasadas(req, res) {
    res.json(await this.service.repository.findAtrasadas());
  }
}

module.exports = CargaController;
