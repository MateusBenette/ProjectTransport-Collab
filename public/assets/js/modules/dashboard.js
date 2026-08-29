import { el, clear, fmtDate, fmtKg, fmtNumber, statusBadge } from '../style.js';

const KPI_DEFS = [
  { key:'solicitadas', label:'Solicitadas', bar:'var(--muted)' },
  { key:'coletadas', label:'Coletadas', bar:'var(--warn)' },
  { key:'em_transporte', label:'Em trânsito', bar:'var(--transit)' },
  { key:'entregues', label:'Entregues', bar:'var(--success)' },
  { key:'atrasadas', label:'Atrasadas', bar:'var(--danger)' },
  { key:'canceladas', label:'Canceladas', bar:'var(--muted)' },
  { key:'motoristas_disponiveis', label:'Motoristas livres', bar:'var(--accent)' },
  { key:'veiculos_disponiveis', label:'Veículos livres', bar:'var(--accent)' },
];

export async function render(container, { api, go }){
  clear(container);

  container.append(
    el('div.page-head', {}, [el('p.eyebrow', {}, 'Visão geral'), el('h1.page-title', {}, 'Painel de operações')]),
  );

  const kpiGrid = el('div.kpi-grid', {}, KPI_DEFS.map(() => el('div.skeleton', { style:'height:96px' })));
  const twoCol = el('div.two-col', {}, [
    el('div.card', {}, el('div.skeleton', { style:'height:280px;margin:18px' })),
    el('div.card', {}, el('div.skeleton', { style:'height:280px;margin:18px' })),
  ]);
  container.append(kpiGrid, twoCol);

  async function load(){
    try {
      const [resumo, emTransporte, atrasos] = await Promise.all([
        api.get('/dashboard/resumo'),
        api.get('/dashboard/em-transporte'),
        api.get('/dashboard/atrasos'),
      ]);

      clear(kpiGrid);
      KPI_DEFS.forEach((def) => {
        kpiGrid.append(el('div.kpi-card', { style:`--bar:${def.bar}` }, [
          el('div.kpi-label', {}, def.label),
          el('div.kpi-value', {}, fmtNumber(resumo[def.key] ?? 0)),
        ]));
      });

      clear(twoCol);
      twoCol.append(buildTransitCard(emTransporte, go), buildDelaysCard(atrasos, go));
    } catch (err) {
      clear(kpiGrid); clear(twoCol);
      container.append(el('div.empty-state.error', {}, `Não foi possível carregar o painel: ${err.message}`));
    }
  }

  load();
  return { destroy(){} };
}

function buildTransitCard(rows, go){
  const body = !rows.length
    ? el('div.empty-state', {}, 'Nenhuma carga em trânsito no momento.')
    : el('table.table', {}, [
        el('thead', {}, el('tr', {}, ['Carga', 'Cliente', 'Rota', 'Motorista', 'Peso', 'Previsão'].map((h, i) => el(`th${i===4?'.num':''}`, {}, h)))),
        el('tbody', {}, rows.map((r) => el('tr', {}, [
          el('td.row-link', { onClick: () => go(`#/cargas/${r.id_carga}`) }, `#${r.id_carga}`),
          el('td', {}, r.cliente),
          el('td', {}, `${r.origem_cidade} → ${r.destino_cidade}`),
          el('td', {}, r.motorista || '—'),
          el('td.num', {}, fmtKg(r.peso_kg)),
          el('td', {}, fmtDate(r.data_entrega_prevista)),
        ]))),
      ]);
  return el('div.card', {}, [
    el('div.card-head', {}, el('h3', {}, `Cargas em trânsito (${rows.length})`)),
    body,
  ]);
}

function buildDelaysCard(rows, go){
  const body = !rows.length
    ? el('div.empty-state', {}, 'Nenhum atraso registrado. Operação em dia.')
    : el('table.table', {}, [
        el('thead', {}, el('tr', {}, ['Carga', 'Cliente', 'Destino', 'Atraso'].map((h, i) => el(`th${i===3?'.num':''}`, {}, h)))),
        el('tbody', {}, rows.map((r) => el('tr', {}, [
          el('td.row-link', { onClick: () => go(`#/cargas/${r.id_carga}`) }, `#${r.id_carga}`),
          el('td', {}, r.cliente),
          el('td', {}, r.destino_cidade),
          el('td.num', {}, statusChip(r.dias_atraso)),
        ]))),
      ]);
  return el('div.card', {}, [
    el('div.card-head', {}, el('h3', {}, `Atrasos (${rows.length})`)),
    body,
  ]);
}

function statusChip(dias){
  return el('span.badge.badge-atrasado', {}, [el('span.dot'), `+${dias}d`]);
}
