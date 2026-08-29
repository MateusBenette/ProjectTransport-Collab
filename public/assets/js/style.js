// ==================================================
// MOCK NO NAVEGADOR — FUNCIONA NO GITHUB PAGES!
// ==================================================
const MOCK = true;

const DADOS = {
  '/api/dashboard': {
    solicitadas: 1, coletadas: 1, em_transporte: 2, entregues: 1, atrasadas: 1, canceladas: 0,
    motoristas_disponiveis: 1, veiculos_disponiveis: 1
  },
  '/api/cargas': [
    {id_carga:3, cliente:'Distribuidora Alpha Ltda', descricao:'20 paletes de eletrônicos', peso_kg:'1200.50', origem_cidade:'São Paulo', destino_cidade:'Curitiba', motorista:'João Pereira', veiculo:'ABC1D23', data_entrega_prevista:'2026-08-29', dias_atraso:0},
    {id_carga:4, cliente:'Comércio Beta S.A.', descricao:'Peças de reposição urgentes', peso_kg:'400.00', origem_cidade:'Rio de Janeiro', destino_cidade:'Belo Horizonte', motorista:'Carla Souza', veiculo:'XYZ9K88', data_entrega_prevista:'2026-08-25', dias_atraso:3}
  ],
  '/api/clientes': [
    {id_cliente:1, razao_social:'Distribuidora Alpha Ltda', cnpj:'12.345.678/0001-90', cidade:'São Paulo', estado:'SP', ativo:1},
    {id_cliente:2, razao_social:'Comércio Beta S.A.', cnpj:'98.765.432/0001-10', cidade:'Rio de Janeiro', estado:'RJ', ativo:1}
  ],
  '/api/motoristas': [
    {id_motorista:1, nome_completo:'João Pereira', cnh:'01234567890', categoria_cnh:'E', status:'EM_VIAGEM'},
    {id_motorista:2, nome_completo:'Carla Souza', cnh:'09876543210', categoria_cnh:'D', status:'EM_VIAGEM'},
    {id_motorista:3, nome_completo:'Marcos Lima', cnh:'05647382910', categoria_cnh:'E', status:'DISPONIVEL'}
  ],
  '/api/veiculos': [
    {id_veiculo:1, placa:'ABC1D23', modelo:'Volvo FH 540', tipo:'CAMINHAO', status:'EM_VIAGEM'},
    {id_veiculo:2, placa:'XYZ9K88', modelo:'Renault Master', tipo:'VAN', status:'EM_VIAGEM'},
    {id_veiculo:3, placa:'JKL4M56', modelo:'Scania R450', tipo:'CAMINHAO', status:'DISPONIVEL'}
  ],
  '/api/agenda': [
    {id_agenda:1, data:'2026-08-28', tipo:'TRAJETO', horario_previsto:'13:00:00', concluido:0, observacao:'Checkpoint intermediário da rota.'}
  ]
};

const fetchOriginal = window.fetch;
window.fetch = async function(url, ...opcoes) {
  if (!MOCK) return fetchOriginal(url, ...opcoes);
  if (typeof url !== 'string') return fetchOriginal(url, ...opcoes);
  
  for (const [caminho, resposta] of Object.entries(DADOS)) {
    if (url.includes(caminho)) {
      console.log('[✅ MOCK NAVEGADOR]', caminho);
      return new Response(JSON.stringify(resposta), {ok:true});
    }
  }
  
  return new Response(JSON.stringify([]), {ok:true});
};
// ==================================================

'use strict';

/*
 * style.js — TRACK design system + motor da aplicação
 * ------------------------------------------------------
 * Um único arquivo concentra CSS (injetado em runtime) e o "motor" do
 * front-end: helpers de DOM, cliente de API, roteador e componentes
 * compartilhados (tabela genérica de cadastro, linha do tempo, modal,
 * toast). As páginas de cada módulo ficam em ./modules/*.js e só são
 * buscadas quando o usuário navega até elas (import() dinâmico) — o
 * navegador cacheia cada módulo separadamente, então atualizar uma
 * página nunca invalida o cache das outras. O único "carregamento"
 * antecipado que fazemos é pré-carregamento silencioso em momentos
 * ociosos ou quando o usuário passa o mouse sobre um link do menu.
 */

/* =========================================================
   1. CSS — sistema de design (injetado uma única vez)
   ========================================================= */
const CSS = `
@import url('https://fonts.googleapis.com/css2?family=Archivo+Narrow:wght@500;600;700&family=Inter:wght@400;500;600;700&family=IBM+Plex+Mono:wght@400;500;600&display=swap');

:root{
  --font-display:'Archivo Narrow','Bahnschrift','Arial Narrow',sans-serif;
  --font-body:'Inter',-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;
  --font-mono:'IBM Plex Mono','SFMono-Regular',Consolas,monospace;

  --ink:#14181F; --ink-soft:#2B3140; --ink-2:#454C5C;
  --paper:#F5F6F8; --surface:#FFFFFF; --line:#E3E6EB; --line-soft:#EEF0F3;
  --muted:#6B7280;

  --accent:#FF7A1A; --accent-ink:#7A3300; --accent-soft:#FFE9D6;
  --transit:#0E7C86; --transit-soft:#DCF1F2;
  --success:#1C8A4B; --success-soft:#DFF3E6;
  --danger:#D6432E; --danger-soft:#FBE2DD;
  --warn:#B98900; --warn-soft:#FBF0CF;

  --radius:10px; --radius-sm:7px;
  --shadow-card:0 1px 2px rgba(20,24,31,.05), 0 1px 14px rgba(20,24,31,.04);
  --shadow-pop:0 16px 40px rgba(20,24,31,.22);
  --sidebar-w:252px;
}

*,*::before,*::after{box-sizing:border-box}
html,body{height:100%}
body{
  margin:0; background:var(--paper); color:var(--ink-soft);
  font-family:var(--font-body); font-size:14.5px; line-height:1.5;
  -webkit-font-smoothing:antialiased;
}
h1,h2,h3{font-family:var(--font-display); color:var(--ink); margin:0; font-weight:700}
a{color:inherit; text-decoration:none}
button{font-family:inherit}
::selection{background:var(--accent-soft)}
:focus-visible{outline:2px solid var(--accent); outline-offset:2px}

@media (prefers-reduced-motion: reduce){
  *{animation-duration:.001ms !important; animation-iteration-count:1 !important; transition-duration:.001ms !important}
}

/* ---------- Ticker (elemento-assinatura) ---------- */
.ticker{
  height:34px; background:var(--ink); color:#D8DCE4; overflow:hidden;
  display:flex; align-items:center; border-bottom:1px solid #23293580;
  position:sticky; top:0; z-index:40;
}
.ticker:hover .ticker-track{ animation-play-state:paused }
.ticker-track{
  display:flex; align-items:center; white-space:nowrap; gap:34px;
  padding-left:16px; will-change:transform;
  animation:ticker-scroll 38s linear infinite;
}
@keyframes ticker-scroll{ from{transform:translateX(0)} to{transform:translateX(-50%)} }
@media (prefers-reduced-motion: reduce){
  .ticker{ overflow-x:auto } .ticker-track{ animation:none }
}
.ticker-item{
  font-family:var(--font-mono); font-size:12px; letter-spacing:.01em;
  display:inline-flex; align-items:center; gap:8px; color:#C7CCD6;
}
.ticker-item b{ color:#fff; font-weight:600 }
.ticker-time{ color:#7C8494 }
.ticker-item .dot{ width:6px; height:6px; border-radius:50%; background:var(--muted); flex:none }
.dot-solicitado{ background:#8A93A6 } .dot-coletado{ background:var(--warn) }
.dot-em_transporte{ background:var(--transit) } .dot-entregue{ background:var(--success) }
.dot-cancelado{ background:#8A93A6 } .dot-atrasado{ background:var(--danger) }

/* ---------- Shell ---------- */
.shell{ display:flex; align-items:stretch; min-height:calc(100vh - 34px) }
.sidebar{
  width:var(--sidebar-w); flex:none; background:var(--ink); color:#AEB4C2;
  display:flex; flex-direction:column; padding:20px 14px;
}
.brand{ display:flex; align-items:center; gap:10px; padding:4px 8px 22px }
.brand-mark{
  width:34px; height:34px; border-radius:8px; background:var(--accent); color:#1A0E00;
  display:flex; align-items:center; justify-content:center;
  font-family:var(--font-display); font-weight:700; font-size:15px;
}
.brand-name{ font-family:var(--font-display); font-weight:700; font-size:19px; color:#fff; letter-spacing:.02em }
.brand-sub{ font-family:var(--font-mono); font-size:10px; text-transform:uppercase; letter-spacing:.08em; color:#6B7385 }

.nav{ flex:1; display:flex; flex-direction:column; gap:20px; overflow-y:auto }
.nav-eyebrow{
  font-family:var(--font-mono); font-size:10.5px; text-transform:uppercase; letter-spacing:.09em;
  color:#5A6172; margin:0 0 6px 10px;
}
.nav-link{
  display:flex; align-items:center; gap:11px; padding:9px 10px; border-radius:8px;
  font-size:13.6px; font-weight:500; color:#AEB4C2; margin-bottom:2px;
  box-shadow:inset 3px 0 0 transparent; transition:background .12s,color .12s;
}
.nav-icon{ width:18px; height:18px; flex:none; stroke:currentColor; stroke-width:1.6; fill:none; stroke-linecap:round; stroke-linejoin:round; opacity:.85 }
.nav-link:hover{ background:#1D2330; color:#fff }
.nav-link.active{ background:#241A0D; color:#fff; box-shadow:inset 3px 0 0 var(--accent) }
.nav-link.active .nav-icon{ stroke:var(--accent); opacity:1 }
.sidebar-foot{ padding:14px 10px 2px; border-top:1px solid #232936 }
.build-tag{ font-family:var(--font-mono); font-size:10px; color:#565D6E; text-transform:uppercase; letter-spacing:.06em }

.main{ flex:1; min-width:0; display:flex; flex-direction:column }
.topbar{
  height:58px; flex:none; background:var(--surface); border-bottom:1px solid var(--line);
  display:flex; align-items:center; gap:18px; padding:0 26px; position:sticky; top:34px; z-index:30;
}
.topbar-date{ font-family:var(--font-mono); font-size:11.5px; text-transform:uppercase; letter-spacing:.05em; color:var(--muted); white-space:nowrap }
.quick-track{ flex:1; max-width:360px; display:flex; align-items:center; gap:8px; background:var(--paper); border:1px solid var(--line); border-radius:999px; padding:7px 14px }
.quick-track-icon{ width:15px; height:15px; stroke:var(--muted); stroke-width:1.8; fill:none; flex:none }
.quick-track input{ border:none; background:transparent; outline:none; font:14px var(--font-body); width:100%; color:var(--ink) }
.topbar-clock{ margin-left:auto; font-family:var(--font-mono); font-size:14px; color:var(--ink-soft); font-variant-numeric:tabular-nums }

.view{ flex:1; padding:28px 32px 60px; overflow-y:auto }
@media (max-width:980px){
  :root{ --sidebar-w:72px }
  .brand-name,.brand-sub,.nav-eyebrow,.nav-link span,.build-tag{ display:none }
  .nav-link{ justify-content:center }
  .brand{ justify-content:center }
}
@media (max-width:640px){
  .shell{ flex-direction:column }
  .sidebar{ width:100%; flex-direction:row; align-items:center; padding:10px 12px; overflow-x:auto }
  .nav{ flex-direction:row; gap:10px } .nav-group{ display:flex; gap:4px } .nav-eyebrow{ display:none }
  .sidebar-foot,.brand-sub{ display:none } .brand{ padding:0 10px 0 0 }
  .topbar{ position:static; flex-wrap:wrap; height:auto; padding:10px 16px; gap:10px }
  .view{ padding:18px }
}

/* ---------- Page head ---------- */
.eyebrow{ font-family:var(--font-mono); font-size:11px; text-transform:uppercase; letter-spacing:.08em; color:var(--muted); margin:0 0 4px }
.page-title{ font-size:25px; margin-bottom:22px }
.page-head{ margin-bottom:4px }

/* ---------- KPI cards ---------- */
.kpi-grid{ display:grid; grid-template-columns:repeat(auto-fit,minmax(158px,1fr)); gap:14px; margin-bottom:26px }
.kpi-card{
  position:relative; background:var(--surface); border:1px solid var(--line); border-radius:var(--radius);
  padding:16px 18px 14px; box-shadow:var(--shadow-card); overflow:hidden;
}
.kpi-card::before{ content:''; position:absolute; top:0; left:0; right:0; height:3px; background:var(--bar,var(--muted)) }
.kpi-label{ font-family:var(--font-mono); font-size:10.5px; text-transform:uppercase; letter-spacing:.06em; color:var(--muted); margin-bottom:8px }
.kpi-value{ font-family:var(--font-mono); font-size:28px; font-weight:600; color:var(--ink); font-variant-numeric:tabular-nums; line-height:1 }

/* ---------- Cards / layout grid ---------- */
.card{ background:var(--surface); border:1px solid var(--line); border-radius:var(--radius); box-shadow:var(--shadow-card) }
.card-head{ display:flex; align-items:center; justify-content:space-between; padding:16px 18px; border-bottom:1px solid var(--line-soft) }
.card-head h3{ font-size:15.5px }
.two-col{ display:grid; grid-template-columns:1.4fr 1fr; gap:18px; align-items:start }
@media (max-width:980px){ .two-col{ grid-template-columns:1fr } }
.toolbar{ display:flex; align-items:center; justify-content:space-between; gap:12px; margin-bottom:16px; flex-wrap:wrap }

/* ---------- Tables ---------- */
.table-card{ overflow-x:auto }
table.table{ width:100%; border-collapse:collapse; font-size:13.4px }
table.table th{
  text-align:left; font:600 10.5px/1.4 var(--font-body); text-transform:uppercase; letter-spacing:.05em;
  color:var(--muted); padding:11px 14px; border-bottom:1px solid var(--line); white-space:nowrap;
}
table.table td{ padding:11px 14px; border-bottom:1px solid var(--line-soft); color:var(--ink-soft); vertical-align:middle }
table.table tbody tr:hover td{ background:#FAFBFC }
table.table td.num,table.table th.num{ font-family:var(--font-mono); text-align:right; font-variant-numeric:tabular-nums; color:var(--ink) }
.row-actions{ display:flex; gap:4px; justify-content:flex-end; white-space:nowrap }
.row-link{ color:var(--ink); font-weight:600; cursor:pointer }
.row-link:hover{ color:var(--accent) }

/* ---------- Badges ---------- */
.badge{
  display:inline-flex; align-items:center; gap:6px; font:600 10.5px var(--font-mono); text-transform:uppercase;
  letter-spacing:.03em; padding:4px 10px; border-radius:999px; white-space:nowrap;
}
.badge .dot{ width:6px; height:6px; border-radius:50% }
.badge-solicitado{ background:#EEF0F3; color:#4B5162 } .badge-solicitado .dot{ background:#8A93A6 }
.badge-coletado{ background:var(--warn-soft); color:#7A5D00 } .badge-coletado .dot{ background:var(--warn) }
.badge-em_transporte{ background:var(--transit-soft); color:var(--transit) } .badge-em_transporte .dot{ background:var(--transit) }
.badge-entregue{ background:var(--success-soft); color:var(--success) } .badge-entregue .dot{ background:var(--success) }
.badge-cancelado{ background:#EEF0F3; color:#6B7280 } .badge-cancelado .dot{ background:#8A93A6 }
.badge-atrasado{ background:var(--danger-soft); color:var(--danger) } .badge-atrasado .dot{ background:var(--danger) }
.badge-disponivel{ background:var(--success-soft); color:var(--success) } .badge-disponivel .dot{ background:var(--success) }
.badge-em_viagem{ background:var(--transit-soft); color:var(--transit) } .badge-em_viagem .dot{ background:var(--transit) }
.badge-manutencao,.badge-ferias,.badge-afastado{ background:var(--warn-soft); color:#7A5D00 } .badge-manutencao .dot,.badge-ferias .dot,.badge-afastado .dot{ background:var(--warn) }
.badge-inativo{ background:#EEF0F3; color:#6B7280 } .badge-inativo .dot{ background:#8A93A6 }

/* ---------- Buttons ---------- */
.btn{
  display:inline-flex; align-items:center; gap:7px; padding:9px 16px; border-radius:var(--radius-sm);
  font-weight:600; font-size:13.2px; border:1px solid transparent; cursor:pointer; transition:filter .12s, background .12s;
}
.btn:hover{ filter:brightness(0.95) }
.btn-primary{ background:var(--ink); color:#fff }
.btn-accent{ background:var(--accent); color:#2A1200 }
.btn-ghost{ background:transparent; border-color:var(--line); color:var(--ink-soft) }
.btn-ghost:hover{ background:var(--paper) }
.btn-danger-ghost{ background:transparent; border-color:var(--danger-soft); color:var(--danger) }
.btn-danger-ghost:hover{ background:var(--danger-soft) }
.btn-sm{ padding:6px 12px; font-size:12.5px }
.icon-btn{
  width:28px; height:28px; display:inline-flex; align-items:center; justify-content:center;
  border-radius:7px; border:1px solid var(--line); background:var(--surface); color:var(--ink-2); cursor:pointer; font-size:13px;
}
.icon-btn:hover{ background:var(--paper) }
.icon-btn.danger:hover{ background:var(--danger-soft); border-color:var(--danger-soft); color:var(--danger) }

/* ---------- Forms ---------- */
.field{ display:flex; flex-direction:column; gap:6px; margin-bottom:14px }
.field label{ font-family:var(--font-mono); font-size:10.5px; text-transform:uppercase; letter-spacing:.05em; color:var(--muted) }
.field input,.field select,.field textarea{
  border:1px solid var(--line); border-radius:var(--radius-sm); padding:9px 11px; font:14px var(--font-body);
  color:var(--ink); background:var(--surface); width:100%;
}
.field input:focus,.field select:focus,.field textarea:focus{
  outline:none; border-color:var(--accent); box-shadow:0 0 0 3px var(--accent-soft);
}
.form-grid{ display:grid; grid-template-columns:1fr 1fr; gap:0 14px }
.form-grid .field.full{ grid-column:1 / -1 }
.form-actions{ grid-column:1 / -1; display:flex; justify-content:flex-end; gap:10px; margin-top:6px; padding-top:14px; border-top:1px solid var(--line-soft) }
@media (max-width:560px){ .form-grid{ grid-template-columns:1fr } }

/* ---------- Modal ---------- */
.modal-overlay{
  position:fixed; inset:0; background:rgba(20,24,31,.5); backdrop-filter:blur(2px);
  display:flex; align-items:flex-start; justify-content:center; padding:6vh 16px; z-index:100;
  animation:overlay-in .15s ease-out;
}
.modal-overlay.closing{ animation:overlay-out .12s ease-in forwards }
@keyframes overlay-in{ from{opacity:0} to{opacity:1} }
@keyframes overlay-out{ to{opacity:0} }
.modal-panel{
  background:var(--surface); border-radius:var(--radius); box-shadow:var(--shadow-pop);
  width:min(600px,94vw); max-height:88vh; overflow-y:auto; padding:22px 24px;
  animation:panel-in .18s ease-out;
}
@keyframes panel-in{ from{opacity:0; transform:translateY(10px)} to{opacity:1; transform:translateY(0)} }
.modal-head{ display:flex; align-items:center; justify-content:space-between; margin-bottom:16px }
.modal-head h2{ font-size:19px }
.modal-close{ border:none; background:var(--paper); width:28px; height:28px; border-radius:7px; cursor:pointer; color:var(--muted); font-size:13px }
.modal-close:hover{ background:var(--line) }
.confirm-body p{ margin:0 0 18px; color:var(--ink-soft) }

/* ---------- Toast ---------- */
.toast-host{ position:fixed; bottom:20px; right:20px; display:flex; flex-direction:column; gap:8px; z-index:200 }
.toast{
  background:var(--ink); color:#fff; padding:11px 16px; border-radius:8px; font-size:13.4px; box-shadow:var(--shadow-pop);
  opacity:0; transform:translateY(6px); transition:opacity .18s, transform .18s; max-width:320px;
}
.toast.show{ opacity:1; transform:translateY(0) }
.toast-success{ background:var(--success) } .toast-danger{ background:var(--danger) } .toast-accent{ background:var(--ink) }

/* ---------- Timeline ---------- */
.timeline{ position:relative; padding-left:26px; margin:6px 0 }
.timeline::before{ content:''; position:absolute; left:6px; top:4px; bottom:4px; width:2px; background:var(--line) }
.timeline-item{ position:relative; padding-bottom:22px }
.timeline-item::before{
  content:''; position:absolute; left:-26px; top:2px; width:13px; height:13px; border-radius:50%;
  background:var(--surface); border:3px solid var(--muted);
}
.timeline-item.current::before{ border-color:var(--accent) }
.timeline-item:not(.current)::before{ border-color:var(--success) }
.timeline-meta{ font-family:var(--font-mono); font-size:11.5px; color:var(--muted); margin:4px 0 2px }
.timeline-obs{ font-size:13.4px; color:var(--ink-soft) }

/* ---------- Misc ---------- */
.muted{ color:var(--muted) }
.empty-state{ padding:40px 20px; text-align:center; color:var(--muted); font-size:13.6px }
.empty-state.error{ color:var(--danger) }
.skeleton{ background:linear-gradient(90deg,var(--line-soft) 25%,#E4E7EC 37%,var(--line-soft) 63%); background-size:400% 100%; border-radius:8px; animation:skeleton-loading 1.4s ease infinite }
@keyframes skeleton-loading{ 0%{background-position:100% 50%} 100%{background-position:0 50%} }
.stack{ display:flex; flex-direction:column; gap:10px }
.pill-list{ display:flex; flex-wrap:wrap; gap:6px }
.hr{ border:none; border-top:1px solid var(--line-soft); margin:14px 0 }
.section-title{ font-size:15px; margin-bottom:10px }
.detail-grid{ display:grid; grid-template-columns:1fr 1fr; gap:10px 20px; margin-bottom:16px; font-size:13.6px }
.detail-grid dt{ font-family:var(--font-mono); font-size:10.5px; text-transform:uppercase; letter-spacing:.05em; color:var(--muted) }
.detail-grid dd{ margin:2px 0 0; color:var(--ink) }
.parada-row{ display:grid; grid-template-columns:2fr 1.2fr .7fr auto; gap:8px; align-items:center; margin-bottom:8px }
`;

function injectStyles(){
  if (document.getElementById('track-styles')) return;
  const tag = document.createElement('style');
  tag.id = 'track-styles';
  tag.textContent = CSS;
  document.head.appendChild(tag);
}

/* =========================================================
   2. Helper de DOM (hyperscript minimalista, sem dependências)
   ========================================================= */
export function el(tag, props, children){
  const [name, ...classes] = String(tag).split('.');
  const node = document.createElement(name);
  if (classes.length) node.className = classes.join(' ');
  if (props && typeof props === 'object' && !Array.isArray(props)) {
    for (const [k, v] of Object.entries(props)) {
      if (v === undefined || v === null || v === false) continue;
      if (k === 'class') node.className = node.className ? `${node.className} ${v}` : v;
      else if (k === 'html') node.innerHTML = v;
      else if (k.startsWith('on') && typeof v === 'function') node.addEventListener(k.slice(2).toLowerCase(), v);
      else node.setAttribute(k, v === true ? '' : String(v));
    }
  } else if (props !== undefined) {
    children = props;
  }
  const kids = children === undefined ? [] : Array.isArray(children) ? children : [children];
  for (const child of kids) {
    if (child === undefined || child === null || child === false) continue;
    node.append(child.nodeType ? child : document.createTextNode(String(child)));
  }
  return node;
}

export function clear(node){ while (node.firstChild) node.removeChild(node.firstChild); }

/* =========================================================
   3. Cliente de API (mesma origem: /api/*)
   ========================================================= */
const API_BASE = '/api';

async function request(method, path, body){
  const res = await fetch(API_BASE + path, {
    method,
    headers: body !== undefined ? { 'Content-Type': 'application/json' } : undefined,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });
  const raw = await res.text();
  const data = raw ? JSON.parse(raw) : null;
  if (!res.ok) {
    const msg = (data && (data.error || data.details)) || `Erro ${res.status}`;
    throw new Error(typeof msg === 'string' ? msg : JSON.stringify(msg));
  }
  return data;
}

export const api = {
  get: (path) => request('GET', path),
  post: (path, body) => request('POST', path, body),
  put: (path, body) => request('PUT', path, body),
  patch: (path, body) => request('PATCH', path, body),
  delete: (path) => request('DELETE', path),
};

/* =========================================================
   4. Formatação
   ========================================================= */
export function fmtDate(value){
  if (!value) return '—';
  const d = new Date(String(value).length <= 10 ? `${value}T00:00:00` : String(value).replace(' ', 'T'));
  return isNaN(d) ? String(value) : d.toLocaleDateString('pt-BR');
}
export function fmtDateTime(value){
  if (!value) return '—';
  const d = new Date(String(value).replace(' ', 'T'));
  return isNaN(d) ? String(value) : d.toLocaleString('pt-BR', { day:'2-digit', month:'2-digit', hour:'2-digit', minute:'2-digit' });
}
export function fmtNumber(value, opts){
  if (value === null || value === undefined || value === '') return '—';
  return Number(value).toLocaleString('pt-BR', opts || {});
}
export function fmtKg(value){
  return value === null || value === undefined || value === '' ? '—' : `${fmtNumber(value, { minimumFractionDigits:1, maximumFractionDigits:1 })} kg`;
}

export const STATUS_LABEL = {
  SOLICITADO:'Solicitado', COLETADO:'Coletado', EM_TRANSPORTE:'Em trânsito', ENTREGUE:'Entregue',
  CANCELADO:'Cancelado', ATRASADO:'Atrasado',
  DISPONIVEL:'Disponível', EM_VIAGEM:'Em viagem', FERIAS:'Férias', AFASTADO:'Afastado',
  MANUTENCAO:'Manutenção', INATIVO:'Inativo',
};

export function statusBadge(status){
  const key = String(status || '').toLowerCase();
  return el(`span.badge.badge-${key}`, {}, [el('span.dot'), STATUS_LABEL[status] || status || '—']);
}

/* =========================================================
   5. Toast
   ========================================================= */
let toastHost = null;
export function toast(message, variant){
  if (!toastHost) { toastHost = el('div.toast-host'); document.body.appendChild(toastHost); }
  const node = el(`div.toast${variant ? '.toast-' + variant : ''}`, {}, message);
  toastHost.appendChild(node);
  requestAnimationFrame(() => node.classList.add('show'));
  setTimeout(() => { node.classList.remove('show'); setTimeout(() => node.remove(), 200); }, 3800);
}

/* =========================================================
   6. Modal
   ========================================================= */
export function openModal({ title, content, onClose }){
  const overlay = el('div.modal-overlay');
  const panel = el('div.modal-panel', { role:'dialog', 'aria-modal':'true' });
  const head = el('div.modal-head', {}, [el('h2', {}, title || ''), el('button.modal-close', { type:'button', 'aria-label':'Fechar', onClick:() => close() }, '✕')]);
  panel.append(head, content);
  overlay.append(panel);
  overlay.addEventListener('click', (e) => { if (e.target === overlay) close(); });
  document.addEventListener('keydown', onKey);
  function onKey(e){ if (e.key === 'Escape') close(); }
  function close(){
    overlay.classList.add('closing');
    document.removeEventListener('keydown', onKey);
    setTimeout(() => { overlay.remove(); if (onClose) onClose(); }, 140);
  }
  document.body.appendChild(overlay);
  return { close, panel };
}

export function confirmDialog(message){
  return new Promise((resolve) => {
    let modal;
    const content = el('div.confirm-body', {}, [
      el('p', {}, message),
      el('div.form-actions', {}, [
        el('button.btn.btn-ghost', { type:'button', onClick: () => { modal.close(); resolve(false); } }, 'Cancelar'),
        el('button.btn.btn-danger-ghost', { type:'button', onClick: () => { modal.close(); resolve(true); } }, 'Confirmar'),
      ]),
    ]);
    modal = openModal({ title: 'Confirmar ação', content });
  });
}

/* =========================================================
   7. Linha do tempo (compartilhada por Cargas e Rastreio)
   ========================================================= */
export function renderTimeline(eventos){
  const wrap = el('div.timeline');
  if (!eventos || !eventos.length) {
    wrap.append(el('p.muted', {}, 'Ainda não há eventos de rastreamento para esta carga.'));
    return wrap;
  }
  const ordered = eventos.slice().reverse();
  ordered.forEach((ev, idx) => {
    wrap.append(el(`div.timeline-item${idx === 0 ? '.current' : ''}`, {}, [
      statusBadge(ev.status),
      el('div.timeline-meta', {}, `${fmtDateTime(ev.data_hora)}${ev.localizacao ? ' · ' + ev.localizacao : ''}`),
      ev.observacao ? el('div.timeline-obs', {}, ev.observacao) : null,
    ]));
  });
  return wrap;
}

/* =========================================================
   8. Página genérica de cadastro (lista + criar/editar em modal)
   Usada por Clientes, Motoristas e Veículos — cada módulo só
   declara colunas e campos de formulário.
   ========================================================= */
export function renderResourcePage(container, opts){
  const { title, breadcrumb, resource, pk, columns, fields, emptyText, onRowClick, decorateForm } = opts;
  clear(container);

  const tableHost = el('div.card.table-card', {}, el('div.skeleton', { style:'height:220px' }));
  const toolbar = el('div.toolbar', {}, [
    el('span'),
    el('button.btn.btn-accent', { type:'button', onClick: () => openForm() }, '+ Novo'),
  ]);
  container.append(
    el('div.page-head', {}, [el('p.eyebrow', {}, breadcrumb), el('h1.page-title', {}, title)]),
    toolbar,
    tableHost
  );

  async function load(){
    clear(tableHost);
    tableHost.append(el('div.skeleton', { style:'height:220px' }));
    try {
      const rows = await api.get(`/${resource}`);
      clear(tableHost);
      if (!rows.length) { tableHost.append(el('div.empty-state', {}, emptyText || 'Nenhum registro encontrado.')); return; }
      const table = el('table.table', {}, [
        el('thead', {}, el('tr', {}, [...columns.map(c => el(`th${c.numeric ? '.num' : ''}`, {}, c.label)), el('th', {}, '')])),
        el('tbody', {}, rows.map((row) => el('tr', {}, [
          ...columns.map((c, i) => {
            const value = c.render ? c.render(row) : (row[c.key] ?? '—');
            const cell = el(`td${c.numeric ? '.num' : ''}`, {}, value);
            if (i === 0 && onRowClick) { cell.classList.add('row-link'); cell.addEventListener('click', () => onRowClick(row)); }
            return cell;
          }),
          el('td.row-actions', {}, [
            el('button.icon-btn', { type:'button', title:'Editar', onClick: () => openForm(row) }, '✎'),
            el('button.icon-btn.danger', { type:'button', title:'Excluir', onClick: () => onDelete(row) }, '🗑'),
          ]),
        ]))),
      ]);
      tableHost.append(table);
    } catch (err) {
      clear(tableHost);
      tableHost.append(el('div.empty-state.error', {}, `Não foi possível carregar: ${err.message}`));
    }
  }

  async function onDelete(row){
    const ok = await confirmDialog(`Excluir o registro #${row[pk]}? Esta ação não pode ser desfeita.`);
    if (!ok) return;
    try { await api.delete(`/${resource}/${row[pk]}`); toast('Registro excluído.', 'success'); load(); }
    catch (err) { toast(err.message, 'danger'); }
  }

  function openForm(row){
    const isEdit = !!row;
    const inputs = {};
    const fieldNodes = fields.map((f) => {
      const wrap = el(`div.field${f.full ? '.full' : ''}`);
      const label = el('label', {}, f.label + (f.required ? ' *' : ''));
      let input;
      if (f.type === 'select') {
        input = el('select', { name:f.name, required: !!f.required }, f.options.map((o) => el('option', { value:o.value }, o.label)));
      } else if (f.type === 'textarea') {
        input = el('textarea', { name:f.name, rows:3 });
      } else {
        input = el('input', { type: f.type || 'text', name:f.name, required: !!f.required, step: f.step });
      }
      if (isEdit && row[f.name] !== undefined && row[f.name] !== null) input.value = row[f.name];
      inputs[f.name] = input;
      wrap.append(label, input);
      return wrap;
    });

    const form = el('form.form-grid', {
      onSubmit: async (e) => {
        e.preventDefault();
        const payload = {};
        for (const f of fields) {
          const raw = inputs[f.name].value;
          payload[f.name] = f.type === 'number' ? (raw === '' ? null : Number(raw)) : (raw || null);
        }
        try {
          if (isEdit) await api.put(`/${resource}/${row[pk]}`, payload);
          else await api.post(`/${resource}`, payload);
          toast(isEdit ? 'Alterações salvas.' : 'Registro criado.', 'success');
          modal.close();
          load();
        } catch (err) { toast(err.message, 'danger'); }
      },
    }, [
      ...fieldNodes,
      el('div.form-actions', {}, [
        el('button.btn.btn-ghost', { type:'button', onClick: () => modal.close() }, 'Cancelar'),
        el('button.btn.btn-primary', { type:'submit' }, isEdit ? 'Salvar alterações' : 'Criar'),
      ]),
    ]);
    if (decorateForm) decorateForm(form, inputs, row);
    const modal = openModal({ title: isEdit ? 'Editar registro' : 'Novo registro', content: form });
  }

  load();
  return { reload: load };
}

/* =========================================================
   9. Roteador (hash routing — sem necessidade de servidor)
   ========================================================= */
const ROUTES = {
  dashboard:  './modules/dashboard.js',
  rastreio:   './modules/rastreio.js',
  cargas:     './modules/cargas.js',
  agenda:     './modules/agenda.js',
  rotas:      './modules/rotas.js',
  clientes:   './modules/clientes.js',
  motoristas: './modules/motoristas.js',
  veiculos:   './modules/veiculos.js',
};

const moduleCache = new Map();
export function preloadRoute(name){
  const path = ROUTES[name];
  if (!path || moduleCache.has(path)) return;
  moduleCache.set(path, import(path));
}

function parseHash(){
  const raw = location.hash.replace(/^#\/?/, '');
  const [name, ...params] = raw.split('/').filter(Boolean);
  return { name: ROUTES[name] ? name : 'dashboard', params };
}

let currentCleanup = null;
async function navigate(){
  if (!location.hash || location.hash === '#') { location.hash = '/dashboard'; return; }
  const { name, params } = parseHash();
  document.querySelectorAll('.nav-link').forEach((a) => a.classList.toggle('active', a.dataset.route === name));

  const view = document.getElementById('view');
  clear(view);
  view.append(el('div.skeleton', { style:'height:32px;width:220px;margin-bottom:22px' }));

  try {
    if (currentCleanup) { try { currentCleanup(); } catch (_e) { /* ignore */ } currentCleanup = null; }
    const path = ROUTES[name];
    const mod = await (moduleCache.get(path) || import(path));
    moduleCache.set(path, Promise.resolve(mod));
    clear(view);
    const result = await mod.render(view, { api, params, go: (h) => { location.hash = h; } });
    currentCleanup = result && result.destroy;
  } catch (err) {
    clear(view);
    view.append(el('div.empty-state.error', {}, `Não foi possível carregar esta página. (${err.message})`));
    console.error(err);
  }
}

/* =========================================================
   10. Ticker (rodapé global de movimentações)
   ========================================================= */
async function refreshTicker(){
  const track = document.getElementById('ticker-track');
  if (!track) return;
  try {
    const items = await api.get('/dashboard/movimentacoes?limite=14');
    if (!items || !items.length) return;
    clear(track);
    const build = () => items.map((it) => el('a.ticker-item', { href:`#/cargas/${it.id_carga}` }, [
      el(`span.dot.dot-${String(it.status || '').toLowerCase()}`),
      el('b', {}, `#${it.id_carga}`),
      ` ${STATUS_LABEL[it.status] || it.status} — ${it.cliente || it.descricao || ''}`,
      el('span.ticker-time', {}, fmtDateTime(it.data_hora)),
    ]));
    track.append(...build(), ...build());
  } catch (_err) {
    /* silencioso: o ticker nunca deve travar a navegação */
  }
}

/* =========================================================
   11. Relógio da barra superior
   ========================================================= */
function initClock(){
  const dateNode = document.getElementById('topbar-date');
  const clockNode = document.getElementById('topbar-clock');
  function tick(){
    const now = new Date();
    if (dateNode) dateNode.textContent = now.toLocaleDateString('pt-BR', { weekday:'long', day:'2-digit', month:'long' });
    if (clockNode) clockNode.textContent = now.toLocaleTimeString('pt-BR');
  }
  tick();
  setInterval(tick, 1000);
}

/* =========================================================
   12. Bootstrap
   ========================================================= */
export function mount(){
  injectStyles();
  initClock();
  refreshTicker();
  setInterval(refreshTicker, 25000);

  window.addEventListener('hashchange', navigate);

  document.querySelectorAll('.nav-link').forEach((a) => {
    const route = a.dataset.route;
    a.addEventListener('mouseenter', () => preloadRoute(route));
    a.addEventListener('focus', () => preloadRoute(route));
  });

  const quickTrack = document.getElementById('quick-track');
  if (quickTrack) {
    quickTrack.addEventListener('submit', (e) => {
      e.preventDefault();
      const codigo = new FormData(quickTrack).get('codigo');
      if (codigo) { location.hash = `#/rastreio/${encodeURIComponent(codigo)}`; quickTrack.reset(); }
    });
  }

  // pré-carregamento silencioso das rotas mais usadas, sem bloquear o carregamento inicial
  const idle = window.requestIdleCallback || ((fn) => setTimeout(fn, 700));
  idle(() => ['cargas', 'rastreio', 'agenda'].forEach(preloadRoute));

  navigate();
}

if (typeof document !== 'undefined' && document.readyState !== 'loading') mount();
else if (typeof document !== 'undefined') document.addEventListener('DOMContentLoaded', mount);
