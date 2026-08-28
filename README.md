# TRACK — API de Gestão e Rastreamento de Cargas

Backend em **JavaScript (Node.js + Express)** sobre **MySQL / MariaDB (ou qualquer
fork/adjacente compatível)**, organizado como um "mini enterprise": um **Kernel**
central injeta dependências em camadas clássicas de POO —
**Model (tabela) → Repository → Service → Controller → Route**.

Testado de ponta a ponta neste ambiente (MariaDB 10.11 + Node 22): criação de
cliente, rota com paradas, carga (que já dispara agenda + rastreamento),
transições de status, comprovante de entrega fechando o ciclo, dashboard e
regras de negócio (CNPJ duplicado, status final imutável) — tudo respondendo
corretamente.

## Arquitetura

```
Request HTTP
    │
    ▼
 Routes (Express Router)      → só mapeia verbo+path para um método do controller
    │
    ▼
 Controller                   → traduz req/res em chamadas de service, sem SQL
    │
    ▼
 Service                      → regra de negócio, validação, transações
    │
    ▼
 Repository (extends BaseRepository) → único lugar que sabe SQL
    │
    ▼
 Database (Kernel)            → pool de conexões MySQL/MariaDB (singleton)
```

O `Kernel` (`src/kernel/Kernel.js`) é o container de injeção de dependência:
ele conecta ao banco, instancia todos os repositórios, monta os services em
cima deles e por fim os controllers em cima dos services. `app.js`/`routes`
só enxergam `kernel.controllers.*` — nenhuma camada superior conhece SQL.

```
src/
├── kernel/          Database (pool+transação), BaseRepository, BaseService,
│                     BaseController, ApiError, Kernel (DI container), constants
├── repositories/     1 classe por tabela — único lugar com SQL
├── services/         regra de negócio (ex.: CargaService cria agenda e
│                     rastreamento junto da carga, tudo em transação)
├── controllers/      handlers HTTP finos
├── routes/           1 router por recurso + agregador em index.js
├── app.js            monta o Express app
└── server.js         ponto de entrada, lê .env, sobe o servidor
```

### Por que Repository/Service/Controller genéricos?

`BaseRepository` já traz `findAll/findById/create/update/delete/count`.
`BaseService` já traz `list/getById/create/update/remove` com hooks de
validação (`validateCreate`/`validateUpdate`). `BaseController` já traz os 5
handlers REST padrão. Cada entidade simples (Cliente, Motorista, Veículo)
só precisa de ~10 linhas para herdar tudo isso e acrescentar suas regras
específicas. Entidades com lógica mais rica (Carga, Rota, Comprovante)
sobrescrevem o que precisam.

### Onde mora a regra de negócio principal

`CargaService` é o coração do domínio:

- **`create()`** — dentro de uma transação: cria a carga, já cria o primeiro
  evento em `rastreamento` (status `SOLICITADO`) e gera dois compromissos em
  `agenda` (coleta e entrega).
- **`updateStatus()`** — valida a transição (não deixa alterar carga já
  `ENTREGUE`/`CANCELADO`), atualiza `data_coleta_real`/`data_entrega_real`
  quando aplicável e grava um novo evento de rastreamento — tudo atômico.
- **`getTimeline()`** — devolve carga + histórico de rastreamento + comprovante
  em uma única resposta (usado tanto pela tela de detalhes quanto pelo
  rastreio público).

`ComprovanteService.registrar()` grava o comprovante e **automaticamente**
chama `CargaService.updateStatus(id, 'ENTREGUE', ...)`, fechando o ciclo de
vida da carga sem o front precisar orquestrar duas chamadas.

Os status possíveis (`SOLICITADO`, `COLETADO`, `EM_TRANSPORTE`, `ENTREGUE`,
`CANCELADO`, `ATRASADO`) ficam centralizados em `src/kernel/constants.js`,
espelhando os `ENUM` do banco — a mesma ideia do "cadastro centralizado de
status" do levantamento original, só que como fonte única de verdade também
no lado da aplicação.

## Banco de dados

`database/schema.sql` é o schema completo (tabelas + views de dashboard),
pronto para MySQL, MariaDB, Percona ou qualquer fork compatível. Rode uma
vez em um cliente MySQL (Workbench, DBeaver, `mysql` CLI, etc.):

```bash
mysql -u root -p < database/schema.sql
```

Tabelas: `clientes`, `motoristas`, `veiculos`, `rotas`, `rota_paradas`,
`cargas`, `rastreamento`, `comprovante_entrega`, `agenda`.
Views: `vw_cargas_em_transporte`, `vw_cargas_realizadas`, `vw_atrasos`,
`vw_dashboard_resumo`.

> Os módulos **Usuários** e **Ocorrências** do levantamento original não têm
> tabela nesse schema ainda — seguem o mesmo padrão (Repository → Service →
> Controller → Routes) quando forem adicionados.

## Como rodar

```bash
npm install
cp .env.example .env      # ajuste host/usuário/senha/nome do banco
npm run dev                # ou: npm start
```

`GET /api/health` confirma que a API subiu e conseguiu falar com o banco.

## Endpoints principais

| Recurso | Rotas |
|---|---|
| Clientes | `GET/POST /api/clientes`, `GET/PUT/DELETE /api/clientes/:id` |
| Motoristas | idem + `GET /api/motoristas/disponiveis` |
| Veículos | idem + `GET /api/veiculos/disponiveis` |
| Rotas | idem + `PUT /api/rotas/:id/paradas` |
| Cargas | `GET/POST /api/cargas`, `GET/PUT/DELETE /api/cargas/:id`, `GET /api/cargas/:id/timeline`, `PATCH /api/cargas/:id/status`, `GET /api/cargas/em-transporte`, `GET /api/cargas/atrasadas` |
| Comprovante | `POST/GET /api/cargas/:idCarga/comprovante` |
| Agenda | `GET/POST /api/agenda`, `GET /api/agenda/por-data`, `GET /api/agenda/motorista/:id`, `PATCH /api/agenda/:id/concluir` |
| Dashboard | `GET /api/dashboard/resumo|em-transporte|atrasos|realizadas|movimentacoes` |
| Rastreio (público) | `GET /api/rastreio/:codigo` (usa o `id_carga` como código) |

### Exemplo — ciclo de vida completo de uma carga

```bash
# 1. cria carga (dispara agenda + 1º evento de rastreamento)
curl -X POST localhost:3000/api/cargas -H "Content-Type: application/json" -d '{
  "id_cliente":1,"id_rota":1,"descricao":"20 paletes","peso_kg":1200.5,
  "quantidade_volume":20,"data_coleta_solicitada":"2026-09-01",
  "horario_coleta_solicitada":"08:00:00","endereco_coleta":"Av. Industrial, 500",
  "data_entrega_prevista":"2026-09-02","horario_entrega_prevista":"14:00:00"
}'

# 2. avança status
curl -X PATCH localhost:3000/api/cargas/1/status -H "Content-Type: application/json" \
  -d '{"status":"COLETADO","localizacao":"São Paulo/SP"}'

# 3. fecha com comprovante (carga vira ENTREGUE automaticamente)
curl -X POST localhost:3000/api/cargas/1/comprovante -H "Content-Type: application/json" -d '{
  "nome_recebedor":"João da Silva","data_hora_entrega":"2026-09-02 13:40:00"
}'

# 4. linha do tempo completa
curl localhost:3000/api/cargas/1/timeline
```

## Próximos passos sugeridos

- Autenticação (JWT) e módulo `usuarios` — plugue como mais um
  Repository/Service/Controller seguindo o mesmo padrão.
- Módulo `ocorrencias` (incidentes durante o transporte).
- Frontend consumindo esta API (a estrutura de páginas HTML do levantamento
  original mapeia 1:1 para estes endpoints).
