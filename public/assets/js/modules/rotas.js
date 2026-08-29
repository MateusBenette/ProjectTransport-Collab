import { el, clear, api as _api, toast, openModal, confirmDialog } from '../style.js';

export async function render(container, { api }){
  clear(container);
  const tableHost = el('div.card.table-card', {}, el('div.skeleton', { style:'height:220px' }));
  const toolbar = el('div.toolbar', {}, [
    el('span'),
    el('button.btn.btn-accent', { type:'button', onClick: () => openRotaForm() }, '+ Nova rota'),
  ]);
  container.append(
    el('div.page-head', {}, [el('p.eyebrow', {}, 'Operação'), el('h1.page-title', {}, 'Rotas')]),
    toolbar,
    tableHost,
  );

  async function load(){
    clear(tableHost);
    tableHost.append(el('div.skeleton', { style:'height:220px' }));
    try {
      const rows = await api.get('/rotas');
      clear(tableHost);
      if (!rows.length) { tableHost.append(el('div.empty-state', {}, 'Nenhuma rota cadastrada ainda.')); return; }
      tableHost.append(el('table.table', {}, [
        el('thead', {}, el('tr', {}, ['Origem', 'Destino', 'Distância', 'Previsão', ''].map((h) => el('th', {}, h)))),
        el('tbody', {}, rows.map((r) => el('tr', {}, [
          el('td', {}, `${r.origem_cidade}/${r.origem_estado}`),
          el('td', {}, `${r.destino_cidade}/${r.destino_estado}`),
          el('td.num', {}, r.distancia_km ? `${r.distancia_km} km` : '—'),
          el('td.num', {}, r.previsao_horas ? `${r.previsao_horas} h` : '—'),
          el('td.row-actions', {}, [
            el('button.icon-btn', { type:'button', title:'Paradas', onClick: () => openParadasForm(r) }, '📍'),
            el('button.icon-btn', { type:'button', title:'Editar', onClick: () => openRotaForm(r) }, '✎'),
            el('button.icon-btn.danger', { type:'button', title:'Excluir', onClick: () => onDelete(r) }, '🗑'),
          ]),
        ]))),
      ]));
    } catch (err) {
      clear(tableHost);
      tableHost.append(el('div.empty-state.error', {}, `Não foi possível carregar: ${err.message}`));
    }
  }

  async function onDelete(row){
    const ok = await confirmDialog(`Excluir a rota #${row.id_rota}? Esta ação não pode ser desfeita.`);
    if (!ok) return;
    try { await api.delete(`/rotas/${row.id_rota}`); toast('Rota excluída.', 'success'); load(); }
    catch (err) { toast(err.message, 'danger'); }
  }

  function openRotaForm(row){
    const isEdit = !!row;
    const inputs = {};
    const baseFields = [
      ['origem_endereco', 'Endereço de origem', true, true],
      ['origem_cidade', 'Cidade de origem', true, false],
      ['origem_estado', 'UF origem', true, false],
      ['origem_cep', 'CEP origem', false, false],
      ['destino_endereco', 'Endereço de destino', true, true],
      ['destino_cidade', 'Cidade de destino', true, false],
      ['destino_estado', 'UF destino', true, false],
      ['destino_cep', 'CEP destino', false, false],
      ['distancia_km', 'Distância (km)', false, false, 'number'],
      ['previsao_horas', 'Previsão (horas)', false, false, 'number'],
    ];
    const fieldNodes = baseFields.map(([name, label, required, full, type]) => {
      const wrap = el(`div.field${full ? '.full' : ''}`);
      const input = el('input', { type: type || 'text', name, required, step: type === 'number' ? '0.01' : undefined });
      if (isEdit && row[name] !== undefined && row[name] !== null) input.value = row[name];
      inputs[name] = input;
      wrap.append(el('label', {}, label + (required ? ' *' : '')), input);
      return wrap;
    });

    const paradasHost = el('div.field.full');
    let paradaRows = [];
    if (!isEdit) {
      paradasHost.append(el('label', {}, 'Paradas intermediárias (opcional)'), buildParadasEditor(paradaRows));
    }

    const form = el('form.form-grid', {
      onSubmit: async (e) => {
        e.preventDefault();
        const payload = {};
        baseFields.forEach(([name, , , , type]) => {
          const raw = inputs[name].value;
          payload[name] = type === 'number' ? (raw === '' ? null : Number(raw)) : (raw || null);
        });
        if (!isEdit) payload.paradas = paradaRows.map((p, i) => ({ ...p, ordem: i + 1 }));
        try {
          if (isEdit) await api.put(`/rotas/${row.id_rota}`, payload);
          else await api.post('/rotas', payload);
          toast(isEdit ? 'Rota atualizada.' : 'Rota criada.', 'success');
          modal.close();
          load();
        } catch (err) { toast(err.message, 'danger'); }
      },
    }, [...fieldNodes, !isEdit ? paradasHost : null, el('div.form-actions', {}, [
      el('button.btn.btn-ghost', { type:'button', onClick: () => modal.close() }, 'Cancelar'),
      el('button.btn.btn-primary', { type:'submit' }, isEdit ? 'Salvar alterações' : 'Criar rota'),
    ])]);

    function buildParadasEditor(list){
      const rowsHost = el('div');
      function renderRows(){
        clear(rowsHost);
        list.forEach((p, idx) => {
          rowsHost.append(el('div.parada-row', {}, [
            el('input', { placeholder:'Endereço', value:p.endereco || '', onInput:(e) => p.endereco = e.target.value }),
            el('input', { placeholder:'Cidade', value:p.cidade || '', onInput:(e) => p.cidade = e.target.value }),
            el('input', { placeholder:'UF', value:p.estado || '', onInput:(e) => p.estado = e.target.value }),
            el('button.icon-btn.danger', { type:'button', onClick: () => { list.splice(idx, 1); renderRows(); } }, '✕'),
          ]));
        });
      }
      renderRows();
      const addBtn = el('button.btn.btn-ghost.btn-sm', { type:'button', style:'margin-top:6px', onClick: () => { list.push({}); renderRows(); } }, '+ Adicionar parada');
      return el('div', {}, [rowsHost, addBtn]);
    }

    const modal = openModal({ title: isEdit ? 'Editar rota' : 'Nova rota', content: form });
  }

  async function openParadasForm(row){
    const modalContent = el('div', {}, el('div.skeleton', { style:'height:120px' }));
    const modal = openModal({ title: `Paradas da rota #${row.id_rota}`, content: modalContent });
    try {
      const full = await api.get(`/rotas/${row.id_rota}`);
      const list = (full.paradas || []).map((p) => ({ ...p }));
      clear(modalContent);
      const rowsHost = el('div');
      function renderRows(){
        clear(rowsHost);
        if (!list.length) rowsHost.append(el('p.muted', {}, 'Nenhuma parada cadastrada.'));
        list.forEach((p, idx) => {
          rowsHost.append(el('div.parada-row', {}, [
            el('input', { placeholder:'Endereço', value:p.endereco || '', onInput:(e) => p.endereco = e.target.value }),
            el('input', { placeholder:'Cidade', value:p.cidade || '', onInput:(e) => p.cidade = e.target.value }),
            el('input', { placeholder:'UF', value:p.estado || '', onInput:(e) => p.estado = e.target.value }),
            el('button.icon-btn.danger', { type:'button', onClick: () => { list.splice(idx, 1); renderRows(); } }, '✕'),
          ]));
        });
      }
      renderRows();
      modalContent.append(
        rowsHost,
        el('button.btn.btn-ghost.btn-sm', { type:'button', style:'margin:10px 0', onClick: () => { list.push({}); renderRows(); } }, '+ Adicionar parada'),
        el('div.form-actions', {}, [
          el('button.btn.btn-ghost', { type:'button', onClick: () => modal.close() }, 'Cancelar'),
          el('button.btn.btn-primary', { type:'button', onClick: async () => {
            try {
              await api.put(`/rotas/${row.id_rota}/paradas`, { paradas: list.map((p, i) => ({ ...p, ordem:i + 1 })) });
              toast('Paradas atualizadas.', 'success');
              modal.close();
            } catch (err) { toast(err.message, 'danger'); }
          } }, 'Salvar paradas'),
        ]),
      );
    } catch (err) {
      clear(modalContent);
      modalContent.append(el('div.empty-state.error', {}, err.message));
    }
  }

  load();
  return { destroy(){} };
}
