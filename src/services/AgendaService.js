'use strict';

const BaseService = require('../kernel/BaseService');
const ApiError = require('../kernel/ApiError');
const { AGENDA_TIPOS } = require('../kernel/constants');

class AgendaService extends BaseService {
  constructor(agendaRepository, cargaRepository) {
    super(agendaRepository);
    this.cargaRepository = cargaRepository;
  }

  async validateCreate(data) {
    if (!data.data || !data.id_carga || !data.tipo || !data.horario_previsto) {
      throw ApiError.badRequest('data, id_carga, tipo e horario_previsto sao obrigatorios');
    }
    if (!AGENDA_TIPOS.includes(data.tipo)) {
      throw ApiError.badRequest(`tipo invalido. Use um dos: ${AGENDA_TIPOS.join(', ')}`);
    }
    const carga = await this.cargaRepository.findById(data.id_carga);
    if (!carga) throw ApiError.badRequest('id_carga informado nao existe');
    return data;
  }

  async porData(data) {
    return this.repository.findByData(data);
  }

  async porMotorista(idMotorista, data = null) {
    return this.repository.findByMotorista(idMotorista, data);
  }

  async concluir(id, horarioReal) {
    await this.getById(id);
    return this.repository.update(id, {
      concluido: true,
      horario_real: horarioReal || new Date().toTimeString().slice(0, 8),
    });
  }
}

module.exports = AgendaService;
