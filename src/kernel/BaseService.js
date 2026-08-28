'use strict';

const ApiError = require('./ApiError');

/**
 * BaseService
 * Camada de regras de negocio basica em cima de um repositorio.
 * Services concretos estendem e sobrescrevem os hooks/validacoes
 * necessarias (ex: CargaService adiciona logica de transacao).
 */
class BaseService {
  constructor(repository) {
    this.repository = repository;
  }

  async list(options = {}) {
    return this.repository.findAll(options);
  }

  async getById(id) {
    const record = await this.repository.findById(id);
    if (!record) throw ApiError.notFound();
    return record;
  }

  /** Hook de validacao antes de criar. Sobrescreva nas subclasses. */
  async validateCreate(data) {
    return data;
  }

  /** Hook de validacao antes de atualizar. Sobrescreva nas subclasses. */
  async validateUpdate(id, data) {
    return data;
  }

  async create(data) {
    const payload = await this.validateCreate(data);
    return this.repository.create(payload);
  }

  async update(id, data) {
    await this.getById(id);
    const payload = await this.validateUpdate(id, data);
    return this.repository.update(id, payload);
  }

  async remove(id) {
    await this.getById(id);
    return this.repository.delete(id);
  }
}

module.exports = BaseService;
