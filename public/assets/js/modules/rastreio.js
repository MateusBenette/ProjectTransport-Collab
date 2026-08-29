import { el, clear, fmtDate, fmtDateTime, fmtKg, statusBadge, renderTimeline } from '../style.js';

export async function render(container, { api, params }){
  clear(container);

  const searchForm = el('form.quick-track', { style:'max-width:420px;margin-bottom:22px' }, [
    el('svg.quick-track-icon', { viewBox:'0 0 24 24', html:'<circle cx="10.5" cy="10.5" r="6.5"/><line x1="15.3" y1="15.3" x2="20.5" y2="20.5"/>' }),
    el('input', { type:'text', name:'codigo', placeholder:'Digite o código da carga…', value: params[0] || '' }),
  ]);

  container.append(
    el('div.page-head', {}, [el('p.eyebrow', {}, 'Consulta pública'), el('h1.page-title', {}, 'Rastrear carga')]),
    searchForm,
  );

  const resultHost = el('div');
  container.append(resultHost);

  searchForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const codigo = new FormData(searchForm).get('codigo');
    if (codigo) buscar(codigo.trim());
  });

  async function buscar(codigo){
    clear(resultHost);
    resultHost.append(el('div.skeleton', { style:'height:240px' }));
    try {
      const data = await api.get(`/rastreio/${encodeURIComponent(codigo)}`);
      clear(resultHost);
      resultHost.append(buildResult(data));
    } catch (err) {
      clear(resultHost);
      resultHost.append(el('div.empty-state.error', {}, `Não encontramos essa carga. (${err.message})`));
    }
  }

  if (params[0]) buscar(params[0]);
  else resultHost.append(el('div.empty-state', {}, 'Digite o código (número) de uma carga para ver o status e a linha do tempo completa.'));

  return { destroy(){} };
}

function buildResult({ carga, eventos, comprovante }){
  const wrap = el('div.two-col');

  const detail = el('div.card', {}, [
    el('div.card-head', {}, [el('h3', {}, `Carga #${carga.id_carga}`), statusBadge(carga.status)]),
    el('div', { style:'padding:18px' }, [
      el('dl.detail-grid', {}, [
        el('dt', {}, 'Cliente'), el('dd', {}, carga.cliente_nome || '—'),
        el('dt', {}, 'Descrição'), el('dd', {}, carga.descricao),
        el('dt', {}, 'Origem'), el('dd', {}, `${carga.origem_cidade || '—'}/${carga.origem_estado || ''}`),
        el('dt', {}, 'Destino'), el('dd', {}, `${carga.destino_cidade || '—'}/${carga.destino_estado || ''}`),
        el('dt', {}, 'Peso'), el('dd', {}, fmtKg(carga.peso_kg)),
        el('dt', {}, 'Volumes'), el('dd', {}, carga.quantidade_volume ?? '—'),
        el('dt', {}, 'Motorista'), el('dd', {}, carga.motorista_nome || 'A definir'),
        el('dt', {}, 'Veículo'), el('dd', {}, carga.veiculo_placa || 'A definir'),
        el('dt', {}, 'Coleta prevista'), el('dd', {}, fmtDate(carga.data_coleta_solicitada)),
        el('dt', {}, 'Entrega prevista'), el('dd', {}, fmtDate(carga.data_entrega_prevista)),
      ]),
      comprovante ? el('div', {}, [
        el('hr.hr'),
        el('p.section-title', {}, 'Comprovante de entrega'),
        el('dl.detail-grid', {}, [
          el('dt', {}, 'Recebido por'), el('dd', {}, comprovante.nome_recebedor),
          el('dt', {}, 'Data/hora'), el('dd', {}, fmtDateTime(comprovante.data_hora_entrega)),
        ]),
      ]) : null,
    ]),
  ]);

  const timelineCard = el('div.card', {}, [
    el('div.card-head', {}, el('h3', {}, 'Linha do tempo')),
    el('div', { style:'padding:18px' }, renderTimeline(eventos)),
  ]);

  wrap.append(detail, timelineCard);
  return wrap;
}
