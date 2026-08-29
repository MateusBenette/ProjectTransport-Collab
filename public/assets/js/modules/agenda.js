import { el, clear, fmtDate, api as _api, toast, openModal } from '../style.js';

const TIPO_LABEL = { COLETA:'Coleta', ENTREGA:'Entrega', TRAJETO:'Trajeto' };
const TIPO_CLASS = { COLETA:'badge-coletado', ENTREGA:'badge-entregue', TRAJETO:'badge-em_transporte' };

export async function render(container, { api, go }){
  clear(container);

  const today = new Date().toISOString().slice(0, 10);
  const dateInput = el('input', { type:'date', value: today });
  const toolbar = el('div.toolbar', {}, [
    el('div.field', { style:'margin:0' }, [el('label', {}, 'Data'), dateInput]),
    el('button.btn.btn-accent', { type:'button', onClick: () => openForm() }, '+ Novo compromisso'),
  ]);

  const tableHost = el('div.card.table-card', {}, el('div.skeleton', { style:'height:220px' }));
  container.append(
    el('div.page-head', {}, [el('p.eyebrow', {}, 'Operação'), el('h1.page-title', {}, 'Agenda')]),
    toolbar,
    tableHost,
  );

  dateInput.addEventListener('change', load);

  async function load(){
    clear(tableHost);
    tableHost.append(el('div.skeleton', { style:'height:220px' }));
    try {
      const rows = await api.get(`/agenda/por-data?data=${dateInput.value}`);
      clear(tableHost);
      if (!rows.length) { tableHost.append(el('div.empty-state', {}, `Nenhum compromisso para ${fmtDate(dateInput.value)}.`)); return; }
      tableHost.append(el('table.table', {}, [
        el('thead', {}, el('tr', {}, ['Horário', 'Tipo', 'Carga', 'Concluído', ''].map((h) => el('th', {}, h)))),
        el('tbody', {}, rows.map((r) => el('tr', {}, [
          el('td', {}, r.horario_previsto),
          el('td', {}, el(`span.badge.${TIPO_CLASS[r.tipo] || 'badge-solicitado'}`, {}, [el('span.dot'), TIPO_LABEL[r.tipo] || r.tipo])),
          el('td.row-link', { onClick: () => go(`#/cargas/${r.id_carga}`) }, `#${r.id_carga}`),
          el('td', {}, r.concluido ? '✔ Sim' : '— Não'),
          el('td.row-actions', {}, r.concluido ? [] : [
            el('button.btn.btn-ghost.btn-sm', { type:'button', onClick: () => concluir(r) }, 'Concluir'),
          ]),
        ]))),
      ]));
    } catch (err) {
      clear(tableHost);
      tableHost.append(el('div.empty-state.error', {}, `Não foi possível carregar: ${err.message}`));
    }
  }

  async function concluir(row){
    try { await api.patch(`/agenda/${row.id_agenda}/concluir`, {}); toast('Compromisso concluído.', 'success'); load(); }
    catch (err) { toast(err.message, 'danger'); }
  }

  function openForm(){
    const inputs = {};
    const defs = [
      ['data', 'Data', 'date', true, dateInput.value],
      ['id_carga', 'ID da carga', 'number', true, ''],
      ['tipo', 'Tipo', 'select', true, 'COLETA'],
      ['horario_previsto', 'Horário previsto', 'time', true, ''],
      ['id_motorista', 'ID do motorista (opcional)', 'number', false, ''],
      ['id_veiculo', 'ID do veículo (opcional)', 'number', false, ''],
    ];
    const fieldNodes = defs.map(([name, label, type, required, value]) => {
      const wrap = el('div.field');
      let input;
      if (type === 'select') {
        input = el('select', { name, required }, Object.entries(TIPO_LABEL).map(([v, l]) => el('option', { value:v }, l)));
      } else {
        input = el('input', { type, name, required, value });
      }
      inputs[name] = input;
      wrap.append(el('label', {}, label + (required ? ' *' : '')), input);
      return wrap;
    });
    const form = el('form.form-grid', {
      onSubmit: async (e) => {
        e.preventDefault();
        const payload = {};
        defs.forEach(([name, , type]) => {
          const raw = inputs[name].value;
          payload[name] = type === 'number' ? (raw === '' ? null : Number(raw)) : (raw || null);
        });
        try {
          await api.post('/agenda', payload);
          toast('Compromisso criado.', 'success');
          modal.close();
          load();
        } catch (err) { toast(err.message, 'danger'); }
      },
    }, [...fieldNodes, el('div.form-actions', {}, [
      el('button.btn.btn-ghost', { type:'button', onClick: () => modal.close() }, 'Cancelar'),
      el('button.btn.btn-primary', { type:'submit' }, 'Criar'),
    ])]);
    const modal = openModal({ title:'Novo compromisso', content: form });
  }

  load();
  return { destroy(){} };
}
