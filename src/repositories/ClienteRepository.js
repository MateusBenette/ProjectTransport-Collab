'use strict';

const BaseRepository = require('../kernel/BaseRepository');

class ClienteRepository extends BaseRepository {
  constructor(db) {
    super(db, 'clientes', 'id_cliente');
  }

  async findByCnpj(cnpj) {
    return this.findOneBy('cnpj', cnpj);
  }
}

module.exports = ClienteRepository;
