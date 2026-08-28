'use strict';

/**
 * DashboardService
 * Fina camada sobre DashboardRepository; existe principalmente para manter
 * a mesma forma (service -> controller) usada pelo resto do sistema, mesmo
 * sem um "dono" unico de tabela.
 */
class DashboardService {
  constructor(dashboardRepository) {
    this.repository = dashboardRepository;
  }

  async resumo() {
    return this.repository.resumo();
  }

  async emTransporte() {
    return this.repository.emTransporte();
  }

  async atrasos() {
    return this.repository.atrasos();
  }

  async realizadasPorMes() {
    return this.repository.realizadasPorMes();
  }

  async ultimasMovimentacoes(limite) {
    return this.repository.ultimasMovimentacoes(limite);
  }
}

module.exports = DashboardService;
