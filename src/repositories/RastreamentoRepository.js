'use strict';

const BaseRepository = require('../kernel/BaseRepository');

class RastreamentoRepository extends BaseRepository {
  constructor(db) {
    super(db, 'rastreamento', 'id_rastreamento');
  }

  /** Linha do tempo completa de uma carga, do mais antigo ao mais recente. */
  async findByCarga(idCarga) {
    return this.findAll({ where: { id_carga: idCarga }, orderBy: 'data_hora ASC' });
  }

  async findUltimoStatus(idCarga) {
    const rows = await this.db.query(
      'SELECT * FROM rastreamento WHERE id_carga = ? ORDER BY data_hora DESC LIMIT 1',
      [idCarga]
    );
    return rows[0] || null;
  }
}

module.exports = RastreamentoRepository;
