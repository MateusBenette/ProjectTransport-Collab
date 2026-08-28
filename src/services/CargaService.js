'use strict';

const BaseService = require('../kernel/BaseService');
const ApiError = require('../kernel/ApiError');
const { CARGA_STATUS } = require('../kernel/constants');

const CargaRepository = require('../repositories/CargaRepository');
const AgendaRepository = require('../repositories/AgendaRepository');
const RastreamentoRepository = require('../repositories/RastreamentoRepository');

/**
 * CargaService
 * Coracao do dominio: uma carga nasce, gera compromissos de agenda,
 * acumula uma linha do tempo de rastreamento e transiciona de status
 * ate ser entregue (ou cancelada). Tudo isso e feito dentro de
 * transacoes para manter as tabelas consistentes entre si.
 */
class CargaService extends BaseService {
  constructor({ cargaRepository, agendaRepository, rastreamentoRepository, comprovanteRepository, clienteRepository, rotaRepository, db }) {
    super(cargaRepository);
    this.agendaRepository = agendaRepository;
    this.rastreamentoRepository = rastreamentoRepository;
    this.comprovanteRepository = comprovanteRepository;
    this.clienteRepository = clienteRepository;
    this.rotaRepository = rotaRepository;
    this.db = db;
  }

  async validateCreate(data) {
    const required = [
      'id_cliente', 'id_rota', 'descricao', 'peso_kg', 'quantidade_volume',
      'data_coleta_solicitada', 'horario_coleta_solicitada',
      'endereco_coleta', 'data_entrega_prevista',
    ];
    const faltando = required.filter((campo) => data[campo] === undefined || data[campo] === null || data[campo] === '');
    if (faltando.length) {
      throw ApiError.badRequest(`Campos obrigatorios ausentes: ${faltando.join(', ')}`);
    }

    const cliente = await this.clienteRepository.findById(data.id_cliente);
    if (!cliente) throw ApiError.badRequest('id_cliente informado nao existe');

    const rota = await this.rotaRepository.findById(data.id_rota);
    if (!rota) throw ApiError.badRequest('id_rota informado nao existe');

    return data;
  }

  /**
   * Cria a carga e, na mesma transacao, ja gera:
   *  - o primeiro evento de rastreamento (status SOLICITADO)
   *  - os compromissos de agenda (coleta e entrega)
   */
  async create(data) {
    await this.validateCreate(data);

    return this.db.transaction(async (trx) => {
      const cargaRepo = new CargaRepository(trx);
      const agendaRepo = new AgendaRepository(trx);
      const rastreamentoRepo = new RastreamentoRepository(trx);

      const carga = await cargaRepo.create({
        id_cliente: data.id_cliente,
        id_rota: data.id_rota,
        id_motorista: data.id_motorista || null,
        id_veiculo: data.id_veiculo || null,
        descricao: data.descricao,
        peso_kg: data.peso_kg,
        quantidade_volume: data.quantidade_volume,
        comprimento_cm: data.comprimento_cm || null,
        altura_cm: data.altura_cm || null,
        largura_cm: data.largura_cm || null,
        valor_nota_fiscal: data.valor_nota_fiscal || null,
        numero_nota_fiscal: data.numero_nota_fiscal || null,
        data_coleta_solicitada: data.data_coleta_solicitada,
        horario_coleta_solicitada: data.horario_coleta_solicitada,
        endereco_coleta: data.endereco_coleta,
        data_entrega_prevista: data.data_entrega_prevista,
        horario_entrega_prevista: data.horario_entrega_prevista || null,
        status: 'SOLICITADO',
        observacoes: data.observacoes || null,
      });

      await rastreamentoRepo.create({
        id_carga: carga.id_carga,
        status: 'SOLICITADO',
        localizacao: data.endereco_coleta,
        observacao: 'Carga registrada no sistema, aguardando coleta.',
      });

      await agendaRepo.create({
        data: data.data_coleta_solicitada,
        id_carga: carga.id_carga,
        tipo: 'COLETA',
        horario_previsto: data.horario_coleta_solicitada,
        id_motorista: data.id_motorista || null,
        id_veiculo: data.id_veiculo || null,
      });

      await agendaRepo.create({
        data: data.data_entrega_prevista,
        id_carga: carga.id_carga,
        tipo: 'ENTREGA',
        horario_previsto: data.horario_entrega_prevista || '00:00:00',
        id_motorista: data.id_motorista || null,
        id_veiculo: data.id_veiculo || null,
      });

      return carga;
    });
  }

  async getById(id) {
    const carga = await this.repository.findWithDetails(id);
    if (!carga) throw ApiError.notFound('Carga nao encontrada');
    return carga;
  }

  /** Linha do tempo completa: dados da carga + eventos de rastreamento + comprovante (se houver). */
  async getTimeline(id) {
    const carga = await this.getById(id);
    const eventos = await this.rastreamentoRepository.findByCarga(id);
    const comprovante = await this.comprovanteRepository.findByCarga(id);
    return { carga, eventos, comprovante };
  }

  /**
   * Transiciona o status da carga, registrando um novo evento de
   * rastreamento na mesma transacao. Ajusta automaticamente
   * data_coleta_real / data_entrega_real quando aplicavel.
   */
  async updateStatus(id, novoStatus, { localizacao, latitude, longitude, observacao } = {}) {
    if (!CARGA_STATUS.includes(novoStatus)) {
      throw ApiError.badRequest(`Status invalido. Use um dos: ${CARGA_STATUS.join(', ')}`);
    }

    const cargaAtual = await this.repository.findById(id);
    if (!cargaAtual) throw ApiError.notFound('Carga nao encontrada');

    if (['ENTREGUE', 'CANCELADO'].includes(cargaAtual.status)) {
      throw ApiError.conflict(`Carga ja esta com status final (${cargaAtual.status}) e nao pode ser alterada`);
    }

    return this.db.transaction(async (trx) => {
      const cargaRepo = new CargaRepository(trx);
      const rastreamentoRepo = new RastreamentoRepository(trx);

      const patch = { status: novoStatus };
      if (novoStatus === 'COLETADO') patch.data_coleta_real = new Date();
      if (novoStatus === 'ENTREGUE') patch.data_entrega_real = new Date();

      const cargaAtualizada = await cargaRepo.update(id, patch);

      await rastreamentoRepo.create({
        id_carga: id,
        status: novoStatus,
        localizacao: localizacao || null,
        latitude: latitude || null,
        longitude: longitude || null,
        observacao: observacao || null,
      });

      return cargaAtualizada;
    });
  }
}

module.exports = CargaService;
