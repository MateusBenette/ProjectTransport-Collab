'use strict';

const asyncHandler = require('../kernel/asyncHandler');

class DashboardController {
  constructor(dashboardService) {
    this.service = dashboardService;
    this.resumo = asyncHandler(this.resumo.bind(this));
    this.emTransporte = asyncHandler(this.emTransporte.bind(this));
    this.atrasos = asyncHandler(this.atrasos.bind(this));
    this.realizadas = asyncHandler(this.realizadas.bind(this));
    this.movimentacoes = asyncHandler(this.movimentacoes.bind(this));
  }

  async resumo(req, res) {
    res.json(await this.service.resumo());
  }

  async emTransporte(req, res) {
    res.json(await this.service.emTransporte());
  }

  async atrasos(req, res) {
    res.json(await this.service.atrasos());
  }

  async realizadas(req, res) {
    res.json(await this.service.realizadasPorMes());
  }

  async movimentacoes(req, res) {
    res.json(await this.service.ultimasMovimentacoes(req.query.limite));
  }
}

module.exports = DashboardController;
