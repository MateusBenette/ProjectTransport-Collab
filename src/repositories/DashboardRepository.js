'use strict';

/**
 * DashboardRepository
 * Nao representa uma unica tabela: agrega leituras das views de
 * relatorio ja definidas no schema SQL (vw_dashboard_resumo, etc).
 */
class DashboardRepository {
  constructor(db) {
    this.db = db;
  }

  async resumo() {
    const rows = await this.db.query('SELECT * FROM vw_dashboard_resumo');
    return rows[0];
  }

  async emTransporte() {
    return this.db.query('SELECT * FROM vw_cargas_em_transporte');
  }

  async atrasos() {
    return this.db.query('SELECT * FROM vw_atrasos');
  }

  async realizadasPorMes() {
    return this.db.query('SELECT * FROM vw_cargas_realizadas');
  }

  async ultimasMovimentacoes(limite = 10) {
    return this.db.query(
      `SELECT r.id_rastreamento, r.id_carga, r.status, r.localizacao, r.data_hora,
              c.descricao, cl.razao_social AS cliente
         FROM rastreamento r
         JOIN cargas c ON r.id_carga = c.id_carga
         JOIN clientes cl ON c.id_cliente = cl.id_cliente
        ORDER BY r.data_hora DESC
        LIMIT ?`,
      [Number(limite)]
    );
  }
}

module.exports = DashboardRepository;
