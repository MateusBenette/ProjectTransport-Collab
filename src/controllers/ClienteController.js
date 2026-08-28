'use strict';

const BaseController = require('../kernel/BaseController');

class ClienteController extends BaseController {
  constructor(clienteService) {
    super(clienteService);
  }
}

module.exports = ClienteController;
