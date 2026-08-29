'use strict';

const MockDatabase = require('./MockDatabase'); // MOCK - Injeção de banco de dados simulado
const Database = require('./Database');

// Repositories
const ClienteRepository = require('../repositories/ClienteRepository');
const MotoristaRepository = require('../repositories/MotoristaRepository');
const VeiculoRepository = require('../repositories/VeiculoRepository');
const RotaRepository = require('../repositories/RotaRepository');
const RotaParadaRepository = require('../repositories/RotaParadaRepository');
const CargaRepository = require('../repositories/CargaRepository');
const RastreamentoRepository = require('../repositories/RastreamentoRepository');
const ComprovanteRepository = require('../repositories/ComprovanteRepository');
const AgendaRepository = require('../repositories/AgendaRepository');
const DashboardRepository = require('../repositories/DashboardRepository');

// Services
const ClienteService = require('../services/ClienteService');
const MotoristaService = require('../services/MotoristaService');
const VeiculoService = require('../services/VeiculoService');
const RotaService = require('../services/RotaService');
const CargaService = require('../services/CargaService');
const RastreamentoService = require('../services/RastreamentoService');
const ComprovanteService = require('../services/ComprovanteService');
const AgendaService = require('../services/AgendaService');
const DashboardService = require('../services/DashboardService');

// Controllers
const ClienteController = require('../controllers/ClienteController');
const MotoristaController = require('../controllers/MotoristaController');
const VeiculoController = require('../controllers/VeiculoController');
const RotaController = require('../controllers/RotaController');
const CargaController = require('../controllers/CargaController');
const ComprovanteController = require('../controllers/ComprovanteController');
const AgendaController = require('../controllers/AgendaController');
const DashboardController = require('../controllers/DashboardController');
const RastreioController = require('../controllers/RastreioController');

/**
 * Kernel
 * Pequeno container de injecao de dependencias "estilo enterprise":
 * conecta ao banco, instancia todos os repositorios, encadeia os
 * services sobre eles e por fim os controllers sobre os services.
 * A aplicacao (app.js/routes) so enxerga `kernel.controllers.*`.
 */
class Kernel {
  /* KELNEL WITH REAL DATABASE
  constructor(config) {
    this.config = config;
    this.db = Database.getInstance(config.database);

    this.repositories = this._buildRepositories(this.db);
    this.services = this._buildServices(this.repositories, this.db);
    this.controllers = this._buildControllers(this.services);
  }*/

    constructor(config) {
    this.config = config;
    // LINHA TROCADA: usa banco falso se useMockDb for true
    this.db = config.useMockDb ? new MockDatabase() : Database.getInstance(config.database);
    this.repositories = this._buildRepositories(this.db);
    this.services = this._buildServices(this.repositories, this.db);
    this.controllers = this._buildControllers(this.services);
  }

  _buildRepositories(db) {
    return {
      cliente: new ClienteRepository(db),
      motorista: new MotoristaRepository(db),
      veiculo: new VeiculoRepository(db),
      rota: new RotaRepository(db),
      rotaParada: new RotaParadaRepository(db),
      carga: new CargaRepository(db),
      rastreamento: new RastreamentoRepository(db),
      comprovante: new ComprovanteRepository(db),
      agenda: new AgendaRepository(db),
      dashboard: new DashboardRepository(db),
    };
  }

  _buildServices(repositories, db) {
    const cliente = new ClienteService(repositories.cliente);
    const motorista = new MotoristaService(repositories.motorista);
    const veiculo = new VeiculoService(repositories.veiculo);
    const rota = new RotaService(repositories.rota, repositories.rotaParada, db);

    const carga = new CargaService({
      cargaRepository: repositories.carga,
      agendaRepository: repositories.agenda,
      rastreamentoRepository: repositories.rastreamento,
      comprovanteRepository: repositories.comprovante,
      clienteRepository: repositories.cliente,
      rotaRepository: repositories.rota,
      db,
    });

    const rastreamento = new RastreamentoService(repositories.rastreamento, repositories.carga);
    const comprovante = new ComprovanteService(repositories.comprovante, carga);
    const agenda = new AgendaService(repositories.agenda, repositories.carga);
    const dashboard = new DashboardService(repositories.dashboard);

    return { cliente, motorista, veiculo, rota, carga, rastreamento, comprovante, agenda, dashboard };
  }

  _buildControllers(services) {
    return {
      cliente: new ClienteController(services.cliente),
      motorista: new MotoristaController(services.motorista),
      veiculo: new VeiculoController(services.veiculo),
      rota: new RotaController(services.rota),
      carga: new CargaController(services.carga),
      comprovante: new ComprovanteController(services.comprovante),
      agenda: new AgendaController(services.agenda),
      dashboard: new DashboardController(services.dashboard),
      rastreio: new RastreioController(services.carga),
    };
  }
}

module.exports = Kernel;
