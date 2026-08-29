

/* WITH REAL DATABASE

'use strict';

require('dotenv').config();

const Kernel = require('./kernel/Kernel');
const createApp = require('./app');

const config = {
  database: {
    host: process.env.DB_HOST || 'localhost',
    port: Number(process.env.DB_PORT) || 3306,
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'rastreamento_cargas',
    connectionLimit: Number(process.env.DB_POOL_SIZE) || 10,
  },
};

const kernel = new Kernel(config);
const app = createApp(kernel);

const PORT = process.env.PORT || 3000;

const server = app.listen(PORT, () => {
  console.log(`Servico TRACK rodando em http://localhost:${PORT}`);
  console.log(`Banco: ${config.database.database}@${config.database.host}:${config.database.port}`);
});

async function shutdown(signal) {
  console.log(`\nRecebido ${signal}, encerrando...`);
  server.close(async () => {
    await kernel.db.close();
    process.exit(0);
  });
}

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));


*/



'use strict';
require('dotenv').config();
const Kernel = require('./kernel/Kernel');
const createApp = require('./app');

// Interruptor mock/real: DB_MODE=mock usa um banco falso em memória
// (MockDatabase.js), sem precisar instalar MySQL/MariaDB nenhum — ideal
// para rodar o projeto direto, como demonstração.
const useMockDb = String(process.env.DB_MODE || '').toLowerCase() === 'mock';

const config = {
  useMockDb,
  database: {
    host: process.env.DB_HOST || 'localhost',
    port: Number(process.env.DB_PORT) || 3306,
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'rastreamento_cargas',
    connectionLimit: Number(process.env.DB_POOL_SIZE) || 10,
  },
};

const kernel = new Kernel(config);
const app = createApp(kernel);
const PORT = process.env.PORT || 3000;

const server = app.listen(PORT, () => {
  console.log(`Serviço TRACK rodando em http://localhost:${PORT}`);
  if (useMockDb) {
    console.log('Banco: MOCK (em memória) — dados de demonstração, nada é persistido.');
  } else {
    console.log(`Banco: ${config.database.database}@${config.database.host}:${config.database.port}`);
  }
});

async function shutdown(signal) {
  console.log(`\nRecebido ${signal}, encerrando...`);
  server.close(async () => {
    await kernel.db.close();
    process.exit(0);
  });
}
process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));
