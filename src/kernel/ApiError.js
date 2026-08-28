'use strict';

/**
 * ApiError
 * Erro de dominio/HTTP padronizado, usado pelas camadas de service/controller
 * para sinalizar falhas de negocio com o status code correto.
 */
class ApiError extends Error {
  constructor(statusCode, message, details = null) {
    super(message);
    this.name = 'ApiError';
    this.statusCode = statusCode;
    this.details = details;
  }

  static badRequest(message, details = null) {
    return new ApiError(400, message, details);
  }

  static notFound(message = 'Recurso nao encontrado') {
    return new ApiError(404, message);
  }

  static conflict(message, details = null) {
    return new ApiError(409, message, details);
  }

  static unprocessable(message, details = null) {
    return new ApiError(422, message, details);
  }

  static internal(message = 'Erro interno do servidor') {
    return new ApiError(500, message);
  }
}

module.exports = ApiError;
