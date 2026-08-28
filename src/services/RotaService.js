'use strict';

const BaseService = require('../kernel/BaseService');
const ApiError = require('../kernel/ApiError');
const RotaRepository = require('../repositories/RotaRepository');
const RotaParadaRepository = require('../repositories/RotaParadaRepository');

class RotaService extends BaseService {
  /**
   * @param {RotaRepository} rotaRepository
   * @param {RotaParadaRepository} rotaParadaRepository
   * @param {import('../kernel/Database')} db
   */
  constructor(rotaRepository, rotaParadaRepository, db) {
    super(rotaRepository);
    this.rotaParadaRepository = rotaParadaRepository;
    this.db = db;
  }

  async validateCreate(data) {
    const required = ['origem_endereco', 'origem_cidade', 'origem_estado', 'destino_endereco', 'destino_cidade', 'destino_estado'];
    const faltando = required.filter((campo) => !data[campo]);
    if (faltando.length) {
      throw ApiError.badRequest(`Campos obrigatorios ausentes: ${faltando.join(', ')}`);
    }
    return data;
  }

  /** Cria a rota e, opcionalmente, suas paradas intermediarias em uma unica transacao. */
  async create(data) {
    const { paradas = [], ...rotaData } = data;
    await this.validateCreate(rotaData);

    return this.db.transaction(async (trx) => {
      const rotaRepo = new RotaRepository(trx);
      const paradaRepo = new RotaParadaRepository(trx);

      const rota = await rotaRepo.create(rotaData);

      for (let i = 0; i < paradas.length; i += 1) {
        await paradaRepo.create({
          id_rota: rota.id_rota,
          ordem: paradas[i].ordem ?? i + 1,
          endereco: paradas[i].endereco,
          bairro: paradas[i].bairro || null,
          cidade: paradas[i].cidade,
          estado: paradas[i].estado,
          cep: paradas[i].cep || null,
          observacao: paradas[i].observacao || null,
        });
      }

      return rotaRepo.findWithParadas(rota.id_rota);
    });
  }

  async getById(id) {
    const rota = await this.repository.findWithParadas(id);
    if (!rota) throw ApiError.notFound();
    return rota;
  }

  async substituirParadas(idRota, paradas = []) {
    await this.getById(idRota);
    await this.rotaParadaRepository.deleteByRota(idRota);
    for (let i = 0; i < paradas.length; i += 1) {
      await this.rotaParadaRepository.create({
        id_rota: idRota,
        ordem: paradas[i].ordem ?? i + 1,
        endereco: paradas[i].endereco,
        bairro: paradas[i].bairro || null,
        cidade: paradas[i].cidade,
        estado: paradas[i].estado,
        cep: paradas[i].cep || null,
        observacao: paradas[i].observacao || null,
      });
    }
    return this.repository.findWithParadas(idRota);
  }
}

module.exports = RotaService;
