'use strict';

const BaseRepository = require('../kernel/BaseRepository');

class RotaRepository extends BaseRepository {
  constructor(db) {
    super(db, 'rotas', 'id_rota');
  }

  async findWithParadas(idRota) {
    const rota = await this.findById(idRota);
    if (!rota) return null;
    const paradas = await this.db.query(
      'SELECT * FROM rota_paradas WHERE id_rota = ? ORDER BY ordem ASC',
      [idRota]
    );
    return { ...rota, paradas };
  }
}

module.exports = RotaRepository;
