'use strict';

/**
 * MockDatabase.js
 * ------------------------------------------------------------
 * Um banco de dados FALSO, 100% em memória, com a MESMA interface pública
 * de `Database.js` (`.query()`, `.transaction()`, `.ping()`, `.close()`).
 * Repositórios, services e controllers não sabem (e não precisam saber)
 * que estão falando com isto em vez de um MySQL/MariaDB de verdade.
 *
 * Existe só para demonstração (ex.: rodar o projeto no GitHub/CodeSandbox
 * sem precisar instalar banco nenhum). Os dados vivem só na memória do
 * processo Node e são perdidos ao reiniciar o servidor.
 *
 * COMO LIGAR O "INTERRUPTOR":
 *   - No .env:            DB_MODE=mock
 *   - Ou direto no shell:  DB_MODE=mock npm start
 * Sem essa variável (ou com DB_MODE=mysql), o Kernel usa o Database.js
 * de verdade, exatamente como antes.
 *
 * COMO FUNCIONA POR DENTRO:
 * Os repositórios (BaseRepository e as consultas customizadas) sempre
 * geram SQL a partir de um punhado de "formatos" bem conhecidos
 * (SELECT * FROM tabela [WHERE ...] [ORDER BY ...] [LIMIT ...],
 * INSERT INTO tabela (...) VALUES (...), UPDATE ... SET ... WHERE pk = ?,
 * DELETE FROM tabela WHERE coluna = ?, mais um punhado de JOINs fixos
 * para os detalhes de carga e para as views do dashboard). Em vez de
 * embutir um parser de SQL genérico, este arquivo reconhece esses
 * formatos e responde consultando os arrays em memória — é um "SQL
 * router" bem pequeno, não um banco de dados de verdade.
 */

/* ============ helpers de data (sempre relativos a "agora") ============ */
function pad(n) { return String(n).padStart(2, '0'); }
function toDateStr(d) { return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`; }
function toDateTimeStr(d) { return `${toDateStr(d)} ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`; }
function nowStr() { return toDateTimeStr(new Date()); }
/** Data (YYYY-MM-DD) a N dias de hoje (aceita negativo = passado). */
function dayOffset(n) { const d = new Date(); d.setDate(d.getDate() + n); return toDateStr(d); }
/** Data+hora a N dias de hoje, no horário HH:mm informado. */
function dayOffsetAt(n, hhmm) {
  const [h, m] = hhmm.split(':').map(Number);
  const d = new Date(); d.setDate(d.getDate() + n); d.setHours(h, m, 0, 0);
  return toDateTimeStr(d);
}

/* ============ dados de demonstração ============ */
function buildSeed() {
  const clientes = [
    { id_cliente:1, razao_social:'Distribuidora Alpha Ltda', nome_fantasia:'Alpha Distribuição', cnpj:'12.345.678/0001-90', ie:'123456789', endereco:'Av. Industrial, 500', bairro:'Distrito Industrial', cidade:'São Paulo', estado:'SP', cep:'04100-000', telefone:'(11) 99999-0001', email:'contato@alphadist.com.br', contato:'Renata Alves', ativo:1, data_cadastro:nowStr() },
    { id_cliente:2, razao_social:'Comércio Beta S.A.', nome_fantasia:'Beta Comercial', cnpj:'98.765.432/0001-10', ie:'987654321', endereco:'Rua das Palmeiras, 88', bairro:'Centro', cidade:'Rio de Janeiro', estado:'RJ', cep:'20040-020', telefone:'(21) 98888-0002', email:'compras@betacomercial.com.br', contato:'Diego Martins', ativo:1, data_cadastro:nowStr() },
    { id_cliente:3, razao_social:'Indústria Gama Ltda', nome_fantasia:'Gama Ind.', cnpj:'45.678.912/0001-33', ie:'456789123', endereco:'Rod. BR-040, km 12', bairro:'Distrito Industrial II', cidade:'Belo Horizonte', estado:'MG', cep:'30140-071', telefone:'(31) 97777-0003', email:'logistica@gamaind.com.br', contato:'Patrícia Nunes', ativo:1, data_cadastro:nowStr() },
  ];

  const motoristas = [
    { id_motorista:1, nome_completo:'João Pereira', cpf:'111.222.333-44', rg:'22.333.444-5', cnh:'01234567890', categoria_cnh:'E', validade_cnh:dayOffset(400), certificado_antt:'ANTT-9911', telefone:'(11) 98888-1111', endereco:'Rua A, 10', cidade:'São Paulo', estado:'SP', cep:'01000-000', status:'EM_VIAGEM', data_cadastro:nowStr() },
    { id_motorista:2, nome_completo:'Carla Souza', cpf:'222.333.444-55', rg:'33.444.555-6', cnh:'09876543210', categoria_cnh:'D', validade_cnh:dayOffset(250), certificado_antt:'ANTT-4471', telefone:'(21) 97777-2222', endereco:'Rua B, 20', cidade:'Rio de Janeiro', estado:'RJ', cep:'20000-000', status:'EM_VIAGEM', data_cadastro:nowStr() },
    { id_motorista:3, nome_completo:'Marcos Lima', cpf:'333.444.555-66', rg:'44.555.666-7', cnh:'05647382910', categoria_cnh:'E', validade_cnh:dayOffset(600), certificado_antt:'ANTT-2233', telefone:'(31) 96666-3333', endereco:'Rua C, 30', cidade:'Belo Horizonte', estado:'MG', cep:'30000-000', status:'DISPONIVEL', data_cadastro:nowStr() },
  ];

  const veiculos = [
    { id_veiculo:1, placa:'ABC1D23', tipo:'CAMINHAO', marca:'Volvo', modelo:'FH 540', ano_fabricacao:2021, renavam:'00111222333', tara_kg:'8500.00', capacidade_carga_kg:'15000.00', comprimento_m:'12.50', altura_m:'4.10', largura_m:'2.60', status:'EM_VIAGEM', data_cadastro:nowStr() },
    { id_veiculo:2, placa:'XYZ9K88', tipo:'VAN', marca:'Renault', modelo:'Master', ano_fabricacao:2022, renavam:'00444555666', tara_kg:'2100.00', capacidade_carga_kg:'1500.00', comprimento_m:'5.50', altura_m:'2.50', largura_m:'2.00', status:'EM_VIAGEM', data_cadastro:nowStr() },
    { id_veiculo:3, placa:'JKL4M56', tipo:'CAMINHAO', marca:'Scania', modelo:'R450', ano_fabricacao:2020, renavam:'00777888999', tara_kg:'9000.00', capacidade_carga_kg:'18000.00', comprimento_m:'13.00', altura_m:'4.00', largura_m:'2.60', status:'DISPONIVEL', data_cadastro:nowStr() },
  ];

  const rotas = [
    { id_rota:1, origem_endereco:'Av. Industrial, 500', origem_bairro:'Distrito Industrial', origem_cidade:'São Paulo', origem_estado:'SP', origem_cep:'04100-000', destino_endereco:'Rua Comércio, 20', destino_bairro:'Centro', destino_cidade:'Curitiba', destino_estado:'PR', destino_cep:'80010-000', distancia_km:'410.00', previsao_horas:'6.00', data_cadastro:nowStr() },
    { id_rota:2, origem_endereco:'Rua das Palmeiras, 88', origem_bairro:'Centro', origem_cidade:'Rio de Janeiro', origem_estado:'RJ', origem_cep:'20040-020', destino_endereco:'Rod. BR-040, km 12', destino_bairro:'Distrito Industrial II', destino_cidade:'Belo Horizonte', destino_estado:'MG', destino_cep:'30140-071', distancia_km:'440.00', previsao_horas:'7.00', data_cadastro:nowStr() },
  ];

  const rota_paradas = [
    { id_parada:1, id_rota:1, ordem:1, endereco:'Posto BR, km 145', bairro:null, cidade:'Itapetininga', estado:'SP', cep:null, observacao:'Parada para troca de motorista' },
  ];

  const cargas = [
    { id_carga:1, id_cliente:2, id_rota:2, id_motorista:null, id_veiculo:null, descricao:'Lote de autopeças', peso_kg:'850.00', quantidade_volume:12, comprimento_cm:null, altura_cm:null, largura_cm:null, valor_nota_fiscal:'18500.00', numero_nota_fiscal:'NF-00021', data_coleta_solicitada:dayOffset(2), horario_coleta_solicitada:'09:00:00', endereco_coleta:'Rua das Palmeiras, 88 - Rio de Janeiro/RJ', data_entrega_prevista:dayOffset(4), horario_entrega_prevista:'17:00:00', status:'SOLICITADO', data_coleta_real:null, data_entrega_real:null, observacoes:null, created_at:nowStr(), updated_at:nowStr() },
    { id_carga:2, id_cliente:3, id_rota:1, id_motorista:3, id_veiculo:3, descricao:'Máquinas industriais', peso_kg:'3200.00', quantidade_volume:4, comprimento_cm:null, altura_cm:null, largura_cm:null, valor_nota_fiscal:'92000.00', numero_nota_fiscal:'NF-00022', data_coleta_solicitada:dayOffset(-1), horario_coleta_solicitada:'08:00:00', endereco_coleta:'Rod. BR-040, km 12 - Belo Horizonte/MG', data_entrega_prevista:dayOffset(2), horario_entrega_prevista:'16:00:00', status:'COLETADO', data_coleta_real:dayOffsetAt(-1, '08:20'), data_entrega_real:null, observacoes:null, created_at:nowStr(), updated_at:nowStr() },
    { id_carga:3, id_cliente:1, id_rota:1, id_motorista:1, id_veiculo:1, descricao:'20 paletes de eletrônicos', peso_kg:'1200.50', quantidade_volume:20, comprimento_cm:null, altura_cm:null, largura_cm:null, valor_nota_fiscal:'145000.00', numero_nota_fiscal:'NF-00023', data_coleta_solicitada:dayOffset(-2), horario_coleta_solicitada:'08:00:00', endereco_coleta:'Av. Industrial, 500 - São Paulo/SP', data_entrega_prevista:dayOffset(1), horario_entrega_prevista:'14:00:00', status:'EM_TRANSPORTE', data_coleta_real:dayOffsetAt(-2, '08:10'), data_entrega_real:null, observacoes:null, created_at:nowStr(), updated_at:nowStr() },
    { id_carga:4, id_cliente:2, id_rota:2, id_motorista:2, id_veiculo:2, descricao:'Peças de reposição urgentes', peso_kg:'400.00', quantidade_volume:6, comprimento_cm:null, altura_cm:null, largura_cm:null, valor_nota_fiscal:'22000.00', numero_nota_fiscal:'NF-00024', data_coleta_solicitada:dayOffset(-6), horario_coleta_solicitada:'07:30:00', endereco_coleta:'Rua das Palmeiras, 88 - Rio de Janeiro/RJ', data_entrega_prevista:dayOffset(-3), horario_entrega_prevista:'12:00:00', status:'EM_TRANSPORTE', data_coleta_real:dayOffsetAt(-6, '07:45'), data_entrega_real:null, observacoes:'Cliente pediu prioridade máxima.', created_at:nowStr(), updated_at:nowStr() },
    { id_carga:5, id_cliente:3, id_rota:1, id_motorista:3, id_veiculo:3, descricao:'Componentes eletrônicos diversos', peso_kg:'680.00', quantidade_volume:9, comprimento_cm:null, altura_cm:null, largura_cm:null, valor_nota_fiscal:'61000.00', numero_nota_fiscal:'NF-00019', data_coleta_solicitada:dayOffset(-10), horario_coleta_solicitada:'08:00:00', endereco_coleta:'Rod. BR-040, km 12 - Belo Horizonte/MG', data_entrega_prevista:dayOffset(-8), horario_entrega_prevista:'15:00:00', status:'ENTREGUE', data_coleta_real:dayOffsetAt(-10, '08:15'), data_entrega_real:dayOffsetAt(-7, '13:40'), observacoes:null, created_at:nowStr(), updated_at:nowStr() },
  ];

  const rastreamento = [
    { id_rastreamento:1, id_carga:1, status:'SOLICITADO', localizacao:'Rua das Palmeiras, 88 - Rio de Janeiro/RJ', latitude:null, longitude:null, data_hora:dayOffsetAt(0, '08:30'), observacao:'Carga registrada no sistema, aguardando coleta.' },

    { id_rastreamento:2, id_carga:2, status:'SOLICITADO', localizacao:'Rod. BR-040, km 12 - Belo Horizonte/MG', latitude:null, longitude:null, data_hora:dayOffsetAt(-2, '09:00'), observacao:'Carga registrada no sistema, aguardando coleta.' },
    { id_rastreamento:3, id_carga:2, status:'COLETADO', localizacao:'Belo Horizonte/MG', latitude:null, longitude:null, data_hora:dayOffsetAt(-1, '08:20'), observacao:null },

    { id_rastreamento:4, id_carga:3, status:'SOLICITADO', localizacao:'Av. Industrial, 500 - São Paulo/SP', latitude:null, longitude:null, data_hora:dayOffsetAt(-3, '08:00'), observacao:'Carga registrada no sistema, aguardando coleta.' },
    { id_rastreamento:5, id_carga:3, status:'COLETADO', localizacao:'São Paulo/SP', latitude:null, longitude:null, data_hora:dayOffsetAt(-2, '08:10'), observacao:null },
    { id_rastreamento:6, id_carga:3, status:'EM_TRANSPORTE', localizacao:'Rodovia Régis Bittencourt, km 200', latitude:null, longitude:null, data_hora:dayOffsetAt(-1, '15:40'), observacao:null },

    { id_rastreamento:7, id_carga:4, status:'SOLICITADO', localizacao:'Rua das Palmeiras, 88 - Rio de Janeiro/RJ', latitude:null, longitude:null, data_hora:dayOffsetAt(-7, '07:00'), observacao:'Carga registrada no sistema, aguardando coleta.' },
    { id_rastreamento:8, id_carga:4, status:'COLETADO', localizacao:'Rio de Janeiro/RJ', latitude:null, longitude:null, data_hora:dayOffsetAt(-6, '07:45'), observacao:null },
    { id_rastreamento:9, id_carga:4, status:'EM_TRANSPORTE', localizacao:'Parada técnica em Barra Mansa/RJ', latitude:null, longitude:null, data_hora:dayOffsetAt(-5, '11:10'), observacao:'Atraso por manutenção não programada.' },

    { id_rastreamento:10, id_carga:5, status:'SOLICITADO', localizacao:'Rod. BR-040, km 12 - Belo Horizonte/MG', latitude:null, longitude:null, data_hora:dayOffsetAt(-11, '08:00'), observacao:'Carga registrada no sistema, aguardando coleta.' },
    { id_rastreamento:11, id_carga:5, status:'COLETADO', localizacao:'Belo Horizonte/MG', latitude:null, longitude:null, data_hora:dayOffsetAt(-10, '08:15'), observacao:null },
    { id_rastreamento:12, id_carga:5, status:'EM_TRANSPORTE', localizacao:'Rodovia Fernão Dias', latitude:null, longitude:null, data_hora:dayOffsetAt(-9, '10:00'), observacao:null },
    { id_rastreamento:13, id_carga:5, status:'ENTREGUE', localizacao:'São Paulo/SP', latitude:null, longitude:null, data_hora:dayOffsetAt(-7, '13:40'), observacao:'Entrega confirmada e assinada por Fernanda Costa' },
  ];

  const comprovante_entrega = [
    { id_comprovante:1, id_carga:5, nome_recebedor:'Fernanda Costa', documento_recebedor:'222.333.444-55', assinatura:null, foto_comprovante:null, data_hora_entrega:dayOffsetAt(-7, '13:40'), observacao:null },
  ];

  // Agenda gerada a partir de cada carga (mesma lógica do CargaService real: 1 compromisso de coleta + 1 de entrega)
  let agendaId = 1;
  const agenda = [];
  cargas.forEach((c) => {
    agenda.push({ id_agenda:agendaId++, data:c.data_coleta_solicitada, id_carga:c.id_carga, tipo:'COLETA', horario_previsto:c.horario_coleta_solicitada, horario_real: c.data_coleta_real ? c.data_coleta_real.slice(11) : null, id_motorista:c.id_motorista, id_veiculo:c.id_veiculo, concluido: c.data_coleta_real ? 1 : 0, observacao:null });
    agenda.push({ id_agenda:agendaId++, data:c.data_entrega_prevista, id_carga:c.id_carga, tipo:'ENTREGA', horario_previsto:c.horario_entrega_prevista || '00:00:00', horario_real: c.data_entrega_real ? c.data_entrega_real.slice(11) : null, id_motorista:c.id_motorista, id_veiculo:c.id_veiculo, concluido: c.data_entrega_real ? 1 : 0, observacao:null });
  });
  // um compromisso extra "para hoje" pra a tela de Agenda nunca abrir vazia numa demo
  agenda.push({ id_agenda:agendaId++, data:dayOffset(0), id_carga:3, tipo:'TRAJETO', horario_previsto:'13:00:00', horario_real:null, id_motorista:1, id_veiculo:1, concluido:0, observacao:'Checkpoint intermediário da rota.' });

  return { clientes, motoristas, veiculos, rotas, rota_paradas, cargas, rastreamento, comprovante_entrega, agenda };
}

/* ============ parsing das cláusulas SQL geradas pelo BaseRepository ============ */
function splitClauses(rest) {
  let where = null, order = null, limit = null, offset = null;
  let s = rest.trim();

  const limitIdx = s.search(/\bLIMIT\b/);
  let beforeLimit = s;
  if (limitIdx !== -1) {
    beforeLimit = s.slice(0, limitIdx).trim();
    const limitPart = s.slice(limitIdx);
    if (/LIMIT \?/.test(limitPart)) limit = '?';
    else { const lm = limitPart.match(/LIMIT (\d+)/); if (lm) limit = Number(lm[1]); }
    if (/OFFSET \?/.test(limitPart)) offset = '?';
  }

  const orderIdx = beforeLimit.search(/\bORDER BY\b/);
  let beforeOrder = beforeLimit;
  if (orderIdx !== -1) {
    beforeOrder = beforeLimit.slice(0, orderIdx).trim();
    order = beforeLimit.slice(orderIdx + 'ORDER BY'.length).trim();
  }

  if (beforeOrder.startsWith('WHERE ')) where = beforeOrder.slice('WHERE '.length).trim();
  return { where, order, limit, offset };
}

function applyWhere(rows, where, params) {
  if (!where) return rows;
  // Importante: usar o índice (não .shift() dentro do filter) — .shift() mutaria
  // o mesmo array a cada linha testada, esvaziando os parâmetros já na 1ª linha
  // e quebrando a comparação para todas as linhas seguintes.
  const cols = where.split(' AND ').map((c) => c.split('=')[0].trim());
  return rows.filter((row) => cols.every((col, i) => String(row[col]) === String(params[i])));
}

function applyOrder(rows, order) {
  if (!order) return rows;
  const parts = order.split(',').map((s) => s.trim());
  return [...rows].sort((a, b) => {
    for (const part of parts) {
      const [col, dir] = part.split(/\s+/);
      const desc = (dir || '').toUpperCase() === 'DESC';
      if (a[col] < b[col]) return desc ? 1 : -1;
      if (a[col] > b[col]) return desc ? -1 : 1;
    }
    return 0;
  });
}

/* ============ a classe ============ */
class MockDatabase {
  constructor() {
    this.tables = buildSeed();
    console.log('🧪 MockDatabase ativo: rodando em memória, com dados de demonstração (nada é salvo em disco).');
  }

  async query(sql, params = []) {
    return this._exec(String(sql).trim(), params || []);
  }

  async transaction(callback) {
    const snapshot = JSON.parse(JSON.stringify(this.tables));
    try {
      const trx = { query: (sql, params) => this.query(sql, params) };
      return await callback(trx);
    } catch (err) {
      this.tables = snapshot; // "rollback": restaura o estado anterior à transação
      throw err;
    }
  }

  async ping() { await this.query('SELECT 1'); return true; }
  async close() { return true; }

  _nextId(table, pkCol) {
    const max = this.tables[table].reduce((m, r) => Math.max(m, Number(r[pkCol]) || 0), 0);
    return max + 1;
  }

  _exec(sql, params) {
    // ---- consultas específicas (JOINs e views) — checadas antes das genéricas ----
    if (sql === 'SELECT 1') return [{ '1': 1 }];
    if (sql.includes('FROM vw_dashboard_resumo')) return [this._resumo()];
    if (sql.includes('FROM vw_cargas_em_transporte')) return this._emTransporte();
    if (sql.includes('FROM vw_atrasos')) return this._atrasos();
    if (sql.includes('FROM vw_cargas_realizadas')) return this._realizadasPorMes();
    if (sql.includes('FROM cargas c') && sql.includes('JOIN clientes cl')) return this._cargaComDetalhes(params[0]);
    if (sql.includes('FROM rastreamento r') && sql.includes('JOIN cargas c')) return this._ultimasMovimentacoes(params[0]);

    // ---- padrões genéricos do BaseRepository (valem para qualquer tabela) ----
    let m;
    if ((m = sql.match(/^INSERT INTO (\w+) \(([^)]+)\) VALUES/))) {
      return this._insert(m[1], m[2].split(',').map((x) => x.trim()), params);
    }
    if ((m = sql.match(/^UPDATE (\w+) SET (.+) WHERE (\w+) = \?$/))) {
      return this._update(m[1], m[2], m[3], params);
    }
    if ((m = sql.match(/^DELETE FROM (\w+) WHERE (\w+) = \?$/))) {
      return this._delete(m[1], m[2], params);
    }
    if ((m = sql.match(/^SELECT COUNT\(\*\) AS total FROM (\w+)/))) {
      const whereMatch = sql.match(/WHERE (.+)$/);
      const rows = applyWhere(this.tables[m[1]] || [], whereMatch ? whereMatch[1] : null, params);
      return [{ total: rows.length }];
    }
    if ((m = sql.match(/^SELECT \* FROM (\w+)/))) {
      return this._selectGeneric(m[1], sql, params);
    }

    throw new Error(`[MockDatabase] esta consulta não é reconhecida pelo mock: ${sql}`);
  }

  _selectGeneric(table, sql, params) {
    const rest = sql.slice(`SELECT * FROM ${table}`.length);
    const { where, order, limit, offset } = splitClauses(rest);
    const p = [...params];

    let rows = [...(this.tables[table] || [])];
    rows = applyWhere(rows, where, where ? p.splice(0, where.split(' AND ').length) : []);
    rows = applyOrder(rows, order);

    if (limit === '?') {
      const n = Number(p.shift());
      const off = offset === '?' ? Number(p.shift()) : 0;
      rows = rows.slice(off, off + n);
    } else if (typeof limit === 'number') {
      rows = rows.slice(0, limit);
    }
    return rows.map((r) => ({ ...r }));
  }

  _insert(table, cols, params) {
    const row = {};
    cols.forEach((c, i) => { row[c] = params[i]; });
    const pkCol = this._pkFor(table);
    const id = this._nextId(table, pkCol);
    row[pkCol] = id;
    this._applyDefaults(table, row);
    this.tables[table].push(row);
    return { insertId: id, affectedRows: 1 };
  }

  _update(table, setClause, pkCol, params) {
    const cols = setClause.split(',').map((c) => c.split('=')[0].trim());
    const pkValue = params[params.length - 1];
    const values = params.slice(0, params.length - 1);
    const row = this.tables[table].find((r) => String(r[pkCol]) === String(pkValue));
    if (row) {
      cols.forEach((c, i) => { row[c] = values[i]; });
      if (table === 'cargas') row.updated_at = nowStr();
    }
    return { affectedRows: row ? 1 : 0 };
  }

  _delete(table, col, params) {
    const before = this.tables[table].length;
    this.tables[table] = this.tables[table].filter((r) => String(r[col]) !== String(params[0]));
    return { affectedRows: before - this.tables[table].length };
  }

  _pkFor(table) {
    const PKS = { clientes:'id_cliente', motoristas:'id_motorista', veiculos:'id_veiculo', rotas:'id_rota', rota_paradas:'id_parada', cargas:'id_carga', rastreamento:'id_rastreamento', comprovante_entrega:'id_comprovante', agenda:'id_agenda' };
    return PKS[table] || 'id';
  }

  _applyDefaults(table, row) {
    const now = nowStr();
    if (table === 'clientes') { row.ativo = row.ativo ?? 1; row.data_cadastro = row.data_cadastro || now; }
    if (table === 'motoristas' || table === 'veiculos' || table === 'rotas') { row.status = row.status || 'DISPONIVEL'; row.data_cadastro = row.data_cadastro || now; }
    if (table === 'cargas') { row.created_at = now; row.updated_at = now; row.data_coleta_real = row.data_coleta_real ?? null; row.data_entrega_real = row.data_entrega_real ?? null; }
    if (table === 'rastreamento') { row.data_hora = row.data_hora || now; }
    if (table === 'agenda') { row.concluido = row.concluido ?? 0; row.horario_real = row.horario_real ?? null; }
  }

  /* ---- "views" calculadas na hora, espelhando as VIEWs do schema.sql ---- */
  _resumo() {
    const count = (st) => this.tables.cargas.filter((c) => c.status === st).length;
    const today = new Date(); today.setHours(0, 0, 0, 0);
    const atrasadas = this.tables.cargas.filter((c) =>
      c.status === 'ATRASADO' || (new Date(c.data_entrega_prevista) < today && !['ENTREGUE', 'CANCELADO'].includes(c.status))
    ).length;
    return {
      solicitadas: count('SOLICITADO'), coletadas: count('COLETADO'), em_transporte: count('EM_TRANSPORTE'),
      entregues: count('ENTREGUE'), atrasadas, canceladas: count('CANCELADO'),
      motoristas_disponiveis: this.tables.motoristas.filter((m) => m.status === 'DISPONIVEL').length,
      veiculos_disponiveis: this.tables.veiculos.filter((v) => v.status === 'DISPONIVEL').length,
    };
  }

  _emTransporte() {
    const today = new Date();
    return this.tables.cargas.filter((c) => c.status === 'EM_TRANSPORTE').map((c) => {
      const cliente = this.tables.clientes.find((x) => x.id_cliente === c.id_cliente);
      const rota = this.tables.rotas.find((x) => x.id_rota === c.id_rota);
      const motorista = this.tables.motoristas.find((x) => x.id_motorista === c.id_motorista);
      const veiculo = this.tables.veiculos.find((x) => x.id_veiculo === c.id_veiculo);
      const dias = Math.floor((today - new Date(c.data_entrega_prevista)) / 86400000);
      return { id_carga:c.id_carga, cliente: cliente?.razao_social ?? null, descricao:c.descricao, peso_kg:c.peso_kg, origem_cidade: rota?.origem_cidade ?? null, destino_cidade: rota?.destino_cidade ?? null, motorista: motorista?.nome_completo ?? null, veiculo: veiculo?.placa ?? null, data_entrega_prevista:c.data_entrega_prevista, dias_atraso:dias };
    });
  }

  _atrasos() {
    const today = new Date(); today.setHours(0, 0, 0, 0);
    return this.tables.cargas
      .filter((c) => ['SOLICITADO', 'COLETADO', 'EM_TRANSPORTE'].includes(c.status) && new Date(c.data_entrega_prevista) < today)
      .map((c) => {
        const cliente = this.tables.clientes.find((x) => x.id_cliente === c.id_cliente);
        const rota = this.tables.rotas.find((x) => x.id_rota === c.id_rota);
        const motorista = this.tables.motoristas.find((x) => x.id_motorista === c.id_motorista);
        const dias = Math.floor((today - new Date(c.data_entrega_prevista)) / 86400000);
        return { id_carga:c.id_carga, cliente: cliente?.razao_social ?? null, origem_cidade: rota?.origem_cidade ?? null, destino_cidade: rota?.destino_cidade ?? null, data_entrega_prevista:c.data_entrega_prevista, data_atual: toDateStr(new Date()), dias_atraso:dias, motorista: motorista?.nome_completo ?? null };
      });
  }

  _realizadasPorMes() {
    const groups = {};
    this.tables.cargas.filter((c) => c.status === 'ENTREGUE' && c.data_entrega_real).forEach((c) => {
      const d = new Date(c.data_entrega_real);
      const key = `${d.getFullYear()}-${d.getMonth() + 1}`;
      if (!groups[key]) groups[key] = { ano:d.getFullYear(), mes:d.getMonth() + 1, total_cargas:0, peso_total_kg:0, clientesSet:new Set() };
      groups[key].total_cargas += 1;
      groups[key].peso_total_kg += Number(c.peso_kg) || 0;
      groups[key].clientesSet.add(c.id_cliente);
    });
    return Object.values(groups)
      .map((g) => ({ ano:g.ano, mes:g.mes, total_cargas:g.total_cargas, peso_total_kg:g.peso_total_kg, clientes_atendidos:g.clientesSet.size }))
      .sort((a, b) => b.ano - a.ano || b.mes - a.mes);
  }

  _cargaComDetalhes(id) {
    const carga = this.tables.cargas.find((c) => String(c.id_carga) === String(id));
    if (!carga) return [];
    const cliente = this.tables.clientes.find((c) => c.id_cliente === carga.id_cliente);
    const rota = this.tables.rotas.find((r) => r.id_rota === carga.id_rota);
    const motorista = this.tables.motoristas.find((m) => m.id_motorista === carga.id_motorista);
    const veiculo = this.tables.veiculos.find((v) => v.id_veiculo === carga.id_veiculo);
    return [{
      ...carga,
      cliente_nome: cliente?.razao_social ?? null,
      cliente_telefone: cliente?.telefone ?? null,
      origem_cidade: rota?.origem_cidade ?? null,
      origem_estado: rota?.origem_estado ?? null,
      destino_cidade: rota?.destino_cidade ?? null,
      destino_estado: rota?.destino_estado ?? null,
      motorista_nome: motorista?.nome_completo ?? null,
      veiculo_placa: veiculo?.placa ?? null,
    }];
  }

  _ultimasMovimentacoes(limite) {
    const rows = [...this.tables.rastreamento].sort((a, b) => String(b.data_hora).localeCompare(String(a.data_hora)));
    return rows.slice(0, Number(limite) || 10).map((r) => {
      const carga = this.tables.cargas.find((c) => c.id_carga === r.id_carga);
      const cliente = carga ? this.tables.clientes.find((c) => c.id_cliente === carga.id_cliente) : null;
      return { id_rastreamento:r.id_rastreamento, id_carga:r.id_carga, status:r.status, localizacao:r.localizacao, data_hora:r.data_hora, descricao: carga?.descricao ?? null, cliente: cliente?.razao_social ?? null };
    });
  }
}

module.exports = MockDatabase;
