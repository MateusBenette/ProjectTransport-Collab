'use strict';

const BaseRepository = require('../kernel/BaseRepository');

class MotoristaRepository extends BaseRepository {
  constructor(db) {
    super(db, 'motoristas', 'id_motorista');
  }

  async findByCpf(cpf) {
    return this.findOneBy('cpf', cpf);
  }

  async findDisponiveis() {
    return this.findAll({ where: { status: 'DISPONIVEL' }, orderBy: 'nome_completo' });
  }
}

module.exports = MotoristaRepository;
