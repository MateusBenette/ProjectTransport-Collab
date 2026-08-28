'use strict';

const BaseRepository = require('../kernel/BaseRepository');

class RotaParadaRepository extends BaseRepository {
  constructor(db) {
    super(db, 'rota_paradas', 'id_parada');
  }

  async findByRota(idRota) {
    return this.findAll({ where: { id_rota: idRota }, orderBy: 'ordem ASC' });
  }

  async deleteByRota(idRota) {
    await this.db.query('DELETE FROM rota_paradas WHERE id_rota = ?', [idRota]);
    return true;
  }
}

module.exports = RotaParadaRepository;
