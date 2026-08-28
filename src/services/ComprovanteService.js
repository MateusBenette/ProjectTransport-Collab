'use strict';

const BaseService = require('../kernel/BaseService');
const ApiError = require('../kernel/ApiError');

/**
 * ComprovanteService
 * Registrar o comprovante de entrega e o gatilho que fecha o ciclo de
 * vida de uma carga: ao ser criado, a carga e automaticamente movida
 * para o status ENTREGUE (via CargaService.updateStatus), que por sua
 * vez ja gera o evento final de rastreamento.
 */
class ComprovanteService extends BaseService {
  constructor(comprovanteRepository, cargaService) {
    super(comprovanteRepository);
    this.cargaService = cargaService;
  }

  async registrar(idCarga, data) {
    if (!data.nome_recebedor || !data.data_hora_entrega) {
      throw ApiError.badRequest('nome_recebedor e data_hora_entrega sao obrigatorios');
    }

    const existente = await this.repository.findByCarga(idCarga);
    if (existente) throw ApiError.conflict('Esta carga ja possui um comprovante de entrega');

    const comprovante = await this.repository.create({
      id_carga: idCarga,
      nome_recebedor: data.nome_recebedor,
      documento_recebedor: data.documento_recebedor || null,
      assinatura: data.assinatura || null,
      foto_comprovante: data.foto_comprovante || null,
      data_hora_entrega: data.data_hora_entrega,
      observacao: data.observacao || null,
    });

    await this.cargaService.updateStatus(idCarga, 'ENTREGUE', {
      observacao: `Entrega confirmada e assinada por ${data.nome_recebedor}`,
    });

    return comprovante;
  }
}

module.exports = ComprovanteService;
