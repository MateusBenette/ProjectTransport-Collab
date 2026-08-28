'use strict';

const BaseService = require('../kernel/BaseService');
const ApiError = require('../kernel/ApiError');

class ClienteService extends BaseService {
  constructor(clienteRepository) {
    super(clienteRepository);
  }

  async validateCreate(data) {
    if (!data.razao_social || !data.cnpj || !data.endereco || !data.cidade || !data.estado) {
      throw ApiError.badRequest(
        'razao_social, cnpj, endereco, cidade e estado sao obrigatorios'
      );
    }
    const existente = await this.repository.findByCnpj(data.cnpj);
    if (existente) throw ApiError.conflict('Ja existe um cliente com este CNPJ');
    return data;
  }

  async validateUpdate(id, data) {
    if (data.cnpj) {
      const existente = await this.repository.findByCnpj(data.cnpj);
      if (existente && String(existente.id_cliente) !== String(id)) {
        throw ApiError.conflict('CNPJ ja utilizado por outro cliente');
      }
    }
    return data;
  }
}

module.exports = ClienteService;
