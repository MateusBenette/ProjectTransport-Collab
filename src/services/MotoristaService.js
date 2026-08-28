'use strict';

const BaseService = require('../kernel/BaseService');
const ApiError = require('../kernel/ApiError');

class MotoristaService extends BaseService {
  constructor(motoristaRepository) {
    super(motoristaRepository);
  }

  async validateCreate(data) {
    if (!data.nome_completo || !data.cpf || !data.cnh || !data.categoria_cnh || !data.validade_cnh) {
      throw ApiError.badRequest(
        'nome_completo, cpf, cnh, categoria_cnh e validade_cnh sao obrigatorios'
      );
    }
    const existente = await this.repository.findByCpf(data.cpf);
    if (existente) throw ApiError.conflict('Ja existe um motorista com este CPF');

    if (new Date(data.validade_cnh) < new Date()) {
      throw ApiError.unprocessable('A CNH informada ja esta vencida');
    }
    return data;
  }

  async disponiveis() {
    return this.repository.findDisponiveis();
  }
}

module.exports = MotoristaService;
