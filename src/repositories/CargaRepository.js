'use strict';

const BaseRepository = require('../kernel/BaseRepository');

class CargaRepository extends BaseRepository {
  constructor(db) {
    super(db, 'cargas', 'id_carga');
  }

  /** Carga com dados relacionados de cliente/rota/motorista/veiculo. */
  async findWithDetails(idCarga) {
    const rows = await this.db.query(
      `SELECT
          c.*,
          cl.razao_social  AS cliente_nome,
          cl.telefone      AS cliente_telefone,
          r.origem_cidade, r.origem_estado,
          r.destino_cidade, r.destino_estado,
          m.nome_completo  AS motorista_nome,
          v.placa          AS veiculo_placa
       FROM cargas c
       JOIN clientes cl ON c.id_cliente = cl.id_cliente
       JOIN rotas r ON c.id_rota = r.id_rota
       LEFT JOIN motoristas m ON c.id_motorista = m.id_motorista
       LEFT JOIN veiculos v ON c.id_veiculo = v.id_veiculo
       WHERE c.id_carga = ?
       LIMIT 1`,
      [idCarga]
    );
    return rows[0] || null;
  }

  async findEmTransporte() {
    return this.raw('SELECT * FROM vw_cargas_em_transporte');
  }

  async findAtrasadas() {
    return this.raw('SELECT * FROM vw_atrasos');
  }

  async findRealizadasPorMes() {
    return this.raw('SELECT * FROM vw_cargas_realizadas');
  }
}

module.exports = CargaRepository;
