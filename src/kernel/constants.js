'use strict';

/**
 * Catalogos centralizados de status/enum.
 * O banco usa ENUM nativo do MySQL nas colunas; este modulo espelha os
 * mesmos valores para que toda a camada de aplicacao (validacao, docs,
 * frontend) trabalhe a partir de uma unica fonte de verdade, como sugerido
 * no modulo "Status" do levantamento original.
 */
const CARGA_STATUS = [
  'SOLICITADO',
  'COLETADO',
  'EM_TRANSPORTE',
  'ENTREGUE',
  'CANCELADO',
  'ATRASADO',
];

const MOTORISTA_STATUS = ['DISPONIVEL', 'EM_VIAGEM', 'FERIAS', 'AFASTADO'];

const VEICULO_STATUS = ['DISPONIVEL', 'EM_VIAGEM', 'MANUTENCAO', 'INATIVO'];

const VEICULO_TIPOS = ['CAMINHAO', 'VAN', 'UTILITARIO', 'CAMINHONETE'];

const AGENDA_TIPOS = ['COLETA', 'ENTREGA', 'TRAJETO'];

module.exports = {
  CARGA_STATUS,
  MOTORISTA_STATUS,
  VEICULO_STATUS,
  VEICULO_TIPOS,
  AGENDA_TIPOS,
};
