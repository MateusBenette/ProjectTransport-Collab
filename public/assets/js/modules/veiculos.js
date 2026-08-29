import { renderResourcePage, statusBadge, fmtKg } from '../style.js';

const TIPO_OPTIONS = [
  { value:'CAMINHAO', label:'Caminhão' },
  { value:'VAN', label:'Van' },
  { value:'UTILITARIO', label:'Utilitário' },
  { value:'CAMINHONETE', label:'Caminhonete' },
];
const STATUS_OPTIONS = [
  { value:'DISPONIVEL', label:'Disponível' },
  { value:'EM_VIAGEM', label:'Em viagem' },
  { value:'MANUTENCAO', label:'Manutenção' },
  { value:'INATIVO', label:'Inativo' },
];

export async function render(container){
  const page = renderResourcePage(container, {
    title: 'Veículos',
    breadcrumb: 'Cadastros',
    resource: 'veiculos',
    pk: 'id_veiculo',
    emptyText: 'Nenhum veículo cadastrado ainda.',
    columns: [
      { key:'placa', label:'Placa' },
      { key:'tipo', label:'Tipo' },
      { key:'modelo', label:'Marca/Modelo', render:(r) => `${r.marca} ${r.modelo}` },
      { key:'capacidade_carga_kg', label:'Capacidade', numeric:true, render:(r) => fmtKg(r.capacidade_carga_kg) },
      { key:'status', label:'Status', render:(r) => statusBadge(r.status) },
    ],
    fields: [
      { name:'placa', label:'Placa', required:true },
      { name:'tipo', label:'Tipo', type:'select', required:true, options: TIPO_OPTIONS },
      { name:'marca', label:'Marca', required:true },
      { name:'modelo', label:'Modelo', required:true },
      { name:'ano_fabricacao', label:'Ano de fabricação', type:'number' },
      { name:'renavam', label:'RENAVAM' },
      { name:'tara_kg', label:'Tara (kg)', type:'number', step:'0.01' },
      { name:'capacidade_carga_kg', label:'Capacidade de carga (kg)', type:'number', step:'0.01', required:true },
      { name:'comprimento_m', label:'Comprimento (m)', type:'number', step:'0.01' },
      { name:'altura_m', label:'Altura (m)', type:'number', step:'0.01' },
      { name:'largura_m', label:'Largura (m)', type:'number', step:'0.01' },
      { name:'status', label:'Status', type:'select', options: STATUS_OPTIONS },
    ],
  });
  return { destroy(){} };
}
