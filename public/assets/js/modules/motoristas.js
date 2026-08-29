import { renderResourcePage, statusBadge } from '../style.js';

const STATUS_OPTIONS = [
  { value:'DISPONIVEL', label:'Disponível' },
  { value:'EM_VIAGEM', label:'Em viagem' },
  { value:'FERIAS', label:'Férias' },
  { value:'AFASTADO', label:'Afastado' },
];

export async function render(container){
  const page = renderResourcePage(container, {
    title: 'Motoristas',
    breadcrumb: 'Cadastros',
    resource: 'motoristas',
    pk: 'id_motorista',
    emptyText: 'Nenhum motorista cadastrado ainda.',
    columns: [
      { key:'nome_completo', label:'Nome' },
      { key:'cpf', label:'CPF' },
      { key:'cnh', label:'CNH', render:(r) => `${r.cnh} (Cat. ${r.categoria_cnh})` },
      { key:'telefone', label:'Telefone' },
      { key:'status', label:'Status', render:(r) => statusBadge(r.status) },
    ],
    fields: [
      { name:'nome_completo', label:'Nome completo', required:true, full:true },
      { name:'cpf', label:'CPF', required:true },
      { name:'rg', label:'RG' },
      { name:'cnh', label:'Número da CNH', required:true },
      { name:'categoria_cnh', label:'Categoria CNH', required:true },
      { name:'validade_cnh', label:'Validade da CNH', type:'date', required:true },
      { name:'certificado_antt', label:'Certificado ANTT' },
      { name:'telefone', label:'Telefone', required:true },
      { name:'endereco', label:'Endereço', full:true },
      { name:'cidade', label:'Cidade' },
      { name:'estado', label:'UF' },
      { name:'cep', label:'CEP' },
      { name:'status', label:'Status', type:'select', options: STATUS_OPTIONS },
    ],
  });
  return { destroy(){} };
}
