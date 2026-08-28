'use strict';

/**
 * Envolve handlers assincronos de rota, encaminhando qualquer rejeicao
 * de Promise para o middleware de erro do Express (evita try/catch repetido).
 */
module.exports = function asyncHandler(fn) {
  return function wrapped(req, res, next) {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
};
