'use strict';

const BaseRepository = require('../kernel/BaseRepository');

class VeiculoRepository extends BaseRepository {
  constructor(db) {
    super(db, 'veiculos', 'id_veiculo');
  }

  async findByPlaca(placa) {
    return this.findOneBy('placa', placa);
  }

  async findDisponiveis() {
    return this.findAll({ where: { status: 'DISPONIVEL' }, orderBy: 'placa' });
  }
}

module.exports = VeiculoRepository;
