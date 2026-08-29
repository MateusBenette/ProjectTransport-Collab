import { el, clear, fmtDate, fmtDateTime, fmtKg, statusBadge, renderTimeline, openModal, confirmDialog, toast } from '../style.js';

const STATUS_OPTIONS = ['SOLICITADO', 'COLETADO', 'EM_TRANSPORTE', 'ENTREGUE', 'CANCELADO', 'ATRASADO'];
const NEXT_STATUS = { SOLICITADO:'COLETADO', COLETADO:'EM_TRANSPORTE' };
const NEXT_LABEL = { COLETADO:'Marcar como coletada', EM_TRANSPORTE:'Marcar como em trânsito' };

export async function render(container, { api, params, go }){
  clear(container);

  const statusFilter = el('select', {}, [el('option', { value:'' }, 'Todos os status'), ...STATUS_OPTIONS.map((s) => el('option', { value:s }, s))]);
  const toolbar = el('div.toolbar', {}, [
    el('div.field', { style:'margin:0;min-width:180px' }, [el('label', {}, 'Filtrar por status'), statusFilter]),
    el('button.btn.btn-accent', { type:'button', onClick: () => openCreateForm() }, '+ Nova carga'),
  ]);

  const tableHost = el('div.card.table-card', {}, el('div.skeleton', { style:'height:260px' }));
  container.append(
    el('div.page-head', {}, [el('p.eyebrow', {}, 'Operação'), el('h1.page-title', {}, 'Cargas')]),
    toolbar,
    tableHost,
  );

  statusFilter.addEventListener('change', load);

  async function load(){
    clear(tableHost);
    tableHost.append(el('div.skeleton', { style:'height:260px' }));
    try {
      const query = statusFilter.value ? `?status=${statusFilter.value}` : '';
      const rows = await api.get(`/cargas${query}`);
      clear(tableHost);
      if (!rows.length) { tableHost.append(el('div.empty-state', {}, 'Nenhuma carga encontrada para esse filtro.')); return; }
      tableHost.append(el('table.table', {}, [
        el('thead', {}, el('tr', {}, ['Carga', 'Descrição', 'Peso', 'Status', 'Entrega prevista', ''].map((h, i) => el(`th${i===2?'.num':''}`, {}, h)))),
        el('tbody', {}, rows.map((r) => el('tr', {}, [
          el('td.row-link', { onClick: () => openDetail(r.id_carga) }, `#${r.id_carga}`),
          el('td', {}, r.descricao),
          el('td.num', {}, fmtKg(r.peso_kg)),
          el('td', {}, statusBadge(r.status)),
          el('td', {}, fmtDate(r.data_entrega_prevista)),
          el('td.row-actions', {}, [el('button.btn.btn-ghost.btn-sm', { type:'button', onClick: () => openDetail(r.id_carga) }, 'Ver')]),
        ]))),
      ]));
    } catch (err) {
      clear(tableHost);
      tableHost.append(el('div.empty-state.error', {}, `Não foi possível carregar: ${err.message}`));
    }
  }

  async function openDetail(id){
    const content = el('div', {}, el('div.skeleton', { style:'height:260px' }));
    const modal = openModal({ title:`Carga #${id}`, content });
    await paintDetail();

    async function paintDetail(){
      clear(content);
      content.append(el('div.skeleton', { style:'height:260px' }));
      try {
        const { carga, eventos, comprovante } = await api.get(`/cargas/${id}/timeline`);
        clear(content);
        content.append(buildDetail(carga, eventos, comprovante, { onChanged: paintDetail, onClosed: () => { modal.close(); load(); } }));
      } catch (err) {
        clear(content);
        content.append(el('div.empty-state.error', {}, err.message));
      }
    }
  }

  function buildDetail(carga, eventos, comprovante, { onChanged, onClosed }){
    const wrap = el('div');
    wrap.append(
      el('div', { style:'display:flex;align-items:center;gap:10px;margin-bottom:14px' }, [statusBadge(carga.status), el('span.muted', {}, carga.descricao)]),
      el('dl.detail-grid', {}, [
        el('dt', {}, 'Cliente'), el('dd', {}, carga.cliente_nome || '—'),
        el('dt', {}, 'Origem → Destino'), el('dd', {}, `${carga.origem_cidade}/${carga.origem_estado} → ${carga.destino_cidade}/${carga.destino_estado}`),
        el('dt', {}, 'Peso / Volumes'), el('dd', {}, `${fmtKg(carga.peso_kg)} · ${carga.quantidade_volume} vol.`),
        el('dt', {}, 'Motorista'), el('dd', {}, carga.motorista_nome || 'A definir'),
        el('dt', {}, 'Veículo'), el('dd', {}, carga.veiculo_placa || 'A definir'),
        el('dt', {}, 'Coleta'), el('dd', {}, `${fmtDate(carga.data_coleta_solicitada)} ${carga.horario_coleta_solicitada || ''}`),
        el('dt', {}, 'Entrega prevista'), el('dd', {}, fmtDate(carga.data_entrega_prevista)),
      ]),
    );

    const actions = el('div.pill-list', { style:'margin-bottom:16px' });
    const isFinal = carga.status === 'ENTREGUE' || carga.status === 'CANCELADO';
    if (!isFinal) {
      const next = NEXT_STATUS[carga.status];
      if (next) actions.append(el('button.btn.btn-primary.btn-sm', { type:'button', onClick: () => mudarStatus(next) }, NEXT_LABEL[next]));
      if (carga.status === 'EM_TRANSPORTE' && !comprovante) {
        actions.append(el('button.btn.btn-accent.btn-sm', { type:'button', onClick: () => abrirComprovante() }, 'Registrar entrega'));
      }
      actions.append(el('button.btn.btn-danger-ghost.btn-sm', { type:'button', onClick: () => mudarStatus('CANCELADO', true) }, 'Cancelar carga'));
    }
    wrap.append(actions);

    wrap.append(el('hr.hr'), el('p.section-title', {}, 'Linha do tempo'), renderTimeline(eventos));

    if (comprovante) {
      wrap.append(
        el('hr.hr'),
        el('p.section-title', {}, 'Comprovante de entrega'),
        el('dl.detail-grid', {}, [
          el('dt', {}, 'Recebido por'), el('dd', {}, comprovante.nome_recebedor),
          el('dt', {}, 'Data/hora'), el('dd', {}, fmtDateTime(comprovante.data_hora_entrega)),
        ]),
      );
    }

    async function mudarStatus(novoStatus, precisaConfirmar){
      if (precisaConfirmar) {
        const ok = await confirmDialog(`Cancelar a carga #${carga.id_carga}? Esta ação não pode ser desfeita.`);
        if (!ok) return;
      }
      try {
        await api.patch(`/cargas/${carga.id_carga}/status`, { status: novoStatus });
        toast('Status atualizado.', 'success');
        onChanged();
      } catch (err) { toast(err.message, 'danger'); }
    }

    function abrirComprovante(){
      const nome = el('input', { name:'nome_recebedor', required:true });
      const doc = el('input', { name:'documento_recebedor' });
      const dataHora = el('input', { type:'datetime-local', name:'data_hora_entrega', required:true, value: new Date().toISOString().slice(0, 16) });
      const form = el('form.form-grid', {
        onSubmit: async (e) => {
          e.preventDefault();
          try {
            await api.post(`/cargas/${carga.id_carga}/comprovante`, {
              nome_recebedor: nome.value,
              documento_recebedor: doc.value || null,
              data_hora_entrega: dataHora.value.replace('T', ' ') + ':00',
            });
            toast('Entrega registrada. Carga marcada como entregue.', 'success');
            sub.close();
            onChanged();
          } catch (err) { toast(err.message, 'danger'); }
        },
      }, [
        el('div.field.full', {}, [el('label', {}, 'Recebido por *'), nome]),
        el('div.field.full', {}, [el('label', {}, 'Documento do recebedor'), doc]),
        el('div.field.full', {}, [el('label', {}, 'Data/hora da entrega *'), dataHora]),
        el('div.form-actions', {}, [
          el('button.btn.btn-ghost', { type:'button', onClick: () => sub.close() }, 'Cancelar'),
          el('button.btn.btn-primary', { type:'submit' }, 'Confirmar entrega'),
        ]),
      ]);
      const sub = openModal({ title:'Registrar comprovante de entrega', content: form });
    }

    return wrap;
  }

  async function openCreateForm(){
    const content = el('div', {}, el('div.skeleton', { style:'height:200px' }));
    const modal = openModal({ title:'Nova carga', content });
    try {
      const [clientes, rotas] = await Promise.all([api.get('/clientes'), api.get('/rotas')]);
      clear(content);
      content.append(buildCreateForm(clientes, rotas, modal));
    } catch (err) {
      clear(content);
      content.append(el('div.empty-state.error', {}, `Não foi possível carregar clientes/rotas: ${err.message}`));
    }
  }

  function buildCreateForm(clientes, rotas, modal){
    if (!clientes.length || !rotas.length) {
      return el('div.empty-state', {}, 'Cadastre ao menos um cliente e uma rota antes de criar uma carga.');
    }
    const inputs = {};
    const clienteSel = el('select', { name:'id_cliente', required:true }, clientes.map((c) => el('option', { value:c.id_cliente }, c.razao_social)));
    const rotaSel = el('select', { name:'id_rota', required:true }, rotas.map((r) => el('option', { value:r.id_rota }, `${r.origem_cidade} → ${r.destino_cidade}`)));
    inputs.id_cliente = clienteSel; inputs.id_rota = rotaSel;

    const textDefs = [
      ['descricao', 'Descrição da carga', 'text', true, true],
      ['peso_kg', 'Peso (kg)', 'number', true, false],
      ['quantidade_volume', 'Quantidade de volumes', 'number', true, false],
      ['endereco_coleta', 'Endereço de coleta', 'text', true, true],
      ['data_coleta_solicitada', 'Data de coleta', 'date', true, false],
      ['horario_coleta_solicitada', 'Horário de coleta', 'time', true, false],
      ['data_entrega_prevista', 'Data de entrega prevista', 'date', true, false],
      ['horario_entrega_prevista', 'Horário de entrega prevista', 'time', false, false],
      ['observacoes', 'Observações', 'textarea', false, true],
    ];
    const textNodes = textDefs.map(([name, label, type, required, full]) => {
      const wrap = el(`div.field${full ? '.full' : ''}`);
      const input = type === 'textarea' ? el('textarea', { name, rows:2 }) : el('input', { type, name, required, step: type === 'number' ? '0.01' : undefined });
      inputs[name] = input;
      wrap.append(el('label', {}, label + (required ? ' *' : '')), input);
      return wrap;
    });

    const form = el('form.form-grid', {
      onSubmit: async (e) => {
        e.preventDefault();
        const payload = { id_cliente: Number(clienteSel.value), id_rota: Number(rotaSel.value) };
        textDefs.forEach(([name, , type]) => {
          const raw = inputs[name].value;
          payload[name] = type === 'number' ? (raw === '' ? null : Number(raw)) : (raw || null);
        });
        try {
          const carga = await api.post('/cargas', payload);
          toast('Carga criada com sucesso.', 'success');
          modal.close();
          load();
        } catch (err) { toast(err.message, 'danger'); }
      },
    }, [
      el('div.field', {}, [el('label', {}, 'Cliente *'), clienteSel]),
      el('div.field', {}, [el('label', {}, 'Rota *'), rotaSel]),
      ...textNodes,
      el('div.form-actions', {}, [
        el('button.btn.btn-ghost', { type:'button', onClick: () => modal.close() }, 'Cancelar'),
        el('button.btn.btn-primary', { type:'submit' }, 'Criar carga'),
      ]),
    ]);
    return form;
  }

  load();
  if (params && params[0]) openDetail(params[0]);

  return { destroy(){} };
}
