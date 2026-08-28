'use strict';

const asyncHandler = require('./asyncHandler');

/**
 * BaseController
 * Handlers REST genericos (list/getById/create/update/remove) ligados a
 * um service. Controllers concretos estendem para adicionar rotas extras
 * (ex: PATCH /cargas/:id/status).
 */
class BaseController {
  constructor(service) {
    this.service = service;

    // bind + wrap em asyncHandler para evitar try/catch repetido nas rotas
    this.list = asyncHandler(this.list.bind(this));
    this.getById = asyncHandler(this.getById.bind(this));
    this.create = asyncHandler(this.create.bind(this));
    this.update = asyncHandler(this.update.bind(this));
    this.remove = asyncHandler(this.remove.bind(this));
  }

  async list(req, res) {
    const { limit, offset, orderBy, ...where } = req.query;
    const data = await this.service.list({ where, limit, offset, orderBy });
    res.json(data);
  }

  async getById(req, res) {
    const data = await this.service.getById(req.params.id);
    res.json(data);
  }

  async create(req, res) {
    const data = await this.service.create(req.body);
    res.status(201).json(data);
  }

  async update(req, res) {
    const data = await this.service.update(req.params.id, req.body);
    res.json(data);
  }

  async remove(req, res) {
    await this.service.remove(req.params.id);
    res.status(204).send();
  }
}

module.exports = BaseController;
