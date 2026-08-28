'use strict';

const mysql = require('mysql2/promise');

/**
 * Database
 * Encapsula o pool de conexoes MySQL (funciona com MySQL, MariaDB, Percona
 * ou qualquer fork/adjacente compativel com o protocolo MySQL).
 * Implementado como Singleton: toda a aplicacao compartilha o mesmo pool.
 */
class Database {
  static _instance = null;

  constructor(config) {
    if (Database._instance) {
      return Database._instance;
    }

    this.config = config;
    this.pool = mysql.createPool({
      host: config.host,
      port: config.port,
      user: config.user,
      password: config.password,
      database: config.database,
      waitForConnections: true,
      connectionLimit: config.connectionLimit || 10,
      queueLimit: 0,
      dateStrings: true,
    });

    Database._instance = this;
  }

  static getInstance(config) {
    if (!Database._instance) {
      // eslint-disable-next-line no-new
      new Database(config);
    }
    return Database._instance;
  }

  /**
   * Executa uma query usando o pool.
   * Retorna diretamente as linhas (compativel com repositorios).
   */
  async query(sql, params = []) {
    const [rows] = await this.pool.query(sql, params);
    return rows;
  }

  /**
   * Executa um bloco de operacoes dentro de uma transacao.
   * O callback recebe um objeto com `.query()` ligado a mesma conexao,
   * garantindo atomicidade entre varias tabelas (ex: carga + agenda).
   */
  async transaction(callback) {
    const connection = await this.pool.getConnection();
    try {
      await connection.beginTransaction();

      const trx = {
        query: async (sql, params = []) => {
          const [rows] = await connection.query(sql, params);
          return rows;
        },
      };

      const result = await callback(trx);
      await connection.commit();
      return result;
    } catch (err) {
      await connection.rollback();
      throw err;
    } finally {
      connection.release();
    }
  }

  async ping() {
    await this.pool.query('SELECT 1');
    return true;
  }

  async close() {
    await this.pool.end();
  }
}

module.exports = Database;
