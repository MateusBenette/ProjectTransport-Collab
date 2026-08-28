'use strict';

const BaseService = require('../kernel/BaseService');
const ApiError = require('../kernel/ApiError');

class VeiculoService extends BaseService {
  constructor(veiculoRepository) {
    super(veiculoRepository);
  }

  async validateCreate(data) {
    if (!data.placa || !data.tipo || !data.marca || !data.modelo || !data.capacidade_carga_kg) {
      throw ApiError.badRequest(
        'placa, tipo, marca, modelo e capacidade_carga_kg sao obrigatorios'
      );
    }
    const existente = await this.repository.findByPlaca(data.placa);
    if (existente) throw ApiError.conflict('Ja existe um veiculo com esta placa');
    return data;
  }

  async disponiveis() {
    return this.repository.findDisponiveis();
  }
}

module.exports = VeiculoService;
