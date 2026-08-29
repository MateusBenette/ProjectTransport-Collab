import { renderResourcePage } from '../style.js';

export async function render(container){
  const page = renderResourcePage(container, {
    title: 'Clientes',
    breadcrumb: 'Cadastros',
    resource: 'clientes',
    pk: 'id_cliente',
    emptyText: 'Nenhum cliente cadastrado ainda. Clique em "+ Novo" para começar.',
    columns: [
      { key:'razao_social', label:'Razão social' },
      { key:'cnpj', label:'CNPJ' },
      { key:'cidade', label:'Cidade/UF', render:(r) => `${r.cidade}/${r.estado}` },
      { key:'telefone', label:'Telefone' },
      { key:'email', label:'E-mail' },
    ],
    fields: [
      { name:'razao_social', label:'Razão social', required:true, full:true },
      { name:'nome_fantasia', label:'Nome fantasia' },
      { name:'cnpj', label:'CNPJ', required:true },
      { name:'ie', label:'Inscrição estadual' },
      { name:'endereco', label:'Endereço', required:true, full:true },
      { name:'bairro', label:'Bairro' },
      { name:'cidade', label:'Cidade', required:true },
      { name:'estado', label:'UF', required:true },
      { name:'cep', label:'CEP' },
      { name:'telefone', label:'Telefone' },
      { name:'email', label:'E-mail', type:'email' },
      { name:'contato', label:'Pessoa de contato', full:true },
    ],
  });
  return { destroy(){} };
}
