'use strict';

const ApiError = require('../kernel/ApiError');

/** Middleware final do Express: converte qualquer erro em uma resposta JSON consistente. */
module.exports = function errorHandler(err, req, res, next) { // eslint-disable-line no-unused-vars
  if (err instanceof ApiError) {
    return res.status(err.statusCode).json({ error: err.message, details: err.details || undefined });
  }

  if (err.code === 'ER_DUP_ENTRY') {
    return res.status(409).json({ error: 'Registro duplicado', details: err.sqlMessage });
  }

  if (err.code && String(err.code).startsWith('ER_')) {
    return res.status(400).json({ error: 'Erro de banco de dados', details: err.sqlMessage });
  }

  console.error(err);
  return res.status(500).json({ error: 'Erro interno do servidor' });
};
