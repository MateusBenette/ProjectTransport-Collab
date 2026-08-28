'use strict';

const BaseService = require('../kernel/BaseService');
const ApiError = require('../kernel/ApiError');
const { CARGA_STATUS } = require('../kernel/constants');

/**
 * RastreamentoService
 * Permite registrar eventos "soltos" de rastreamento (ex: ping de GPS,
 * atualizacao manual de localizacao) sem necessariamente mudar o status
 * oficial da carga (isso e responsabilidade do CargaService.updateStatus).
 */
class RastreamentoService extends BaseService {
  constructor(rastreamentoRepository, cargaRepository) {
    super(rastreamentoRepository);
    this.cargaRepository = cargaRepository;
  }

  async validateCreate(data) {
    if (!data.id_carga || !data.status) {
      throw ApiError.badRequest('id_carga e status sao obrigatorios');
    }
    if (!CARGA_STATUS.includes(data.status)) {
      throw ApiError.badRequest(`Status invalido. Use um dos: ${CARGA_STATUS.join(', ')}`);
    }
    const carga = await this.cargaRepository.findById(data.id_carga);
    if (!carga) throw ApiError.badRequest('id_carga informado nao existe');
    return data;
  }

  async timeline(idCarga) {
    const carga = await this.cargaRepository.findById(idCarga);
    if (!carga) throw ApiError.notFound('Carga nao encontrada');
    return this.repository.findByCarga(idCarga);
  }
}

module.exports = RastreamentoService;
