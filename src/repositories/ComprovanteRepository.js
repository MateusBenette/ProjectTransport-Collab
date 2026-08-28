'use strict';

const BaseRepository = require('../kernel/BaseRepository');

class ComprovanteRepository extends BaseRepository {
  constructor(db) {
    super(db, 'comprovante_entrega', 'id_comprovante');
  }

  async findByCarga(idCarga) {
    return this.findOneBy('id_carga', idCarga);
  }
}

module.exports = ComprovanteRepository;
