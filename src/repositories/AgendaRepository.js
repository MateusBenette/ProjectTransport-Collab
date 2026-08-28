'use strict';

const BaseRepository = require('../kernel/BaseRepository');

class AgendaRepository extends BaseRepository {
  constructor(db) {
    super(db, 'agenda', 'id_agenda');
  }

  async findByData(data) {
    return this.findAll({ where: { data }, orderBy: 'horario_previsto ASC' });
  }

  async findByMotorista(idMotorista, data = null) {
    const where = { id_motorista: idMotorista };
    if (data) where.data = data;
    return this.findAll({ where, orderBy: 'data ASC, horario_previsto ASC' });
  }

  async findByCarga(idCarga) {
    return this.findAll({ where: { id_carga: idCarga }, orderBy: 'horario_previsto ASC' });
  }
}

module.exports = AgendaRepository;
