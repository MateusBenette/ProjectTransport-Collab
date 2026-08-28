'use strict';

/**
 * BaseRepository
 * CRUD generico sobre uma tabela. Toda entidade concreta (Cliente, Carga,
 * Veiculo...) estende esta classe e ganha find/create/update/delete prontos,
 * podendo adicionar metodos proprios (ex: findByCnpj).
 */
class BaseRepository {
  /**
   * @param {Database} db instancia do kernel de banco (ou um wrapper de transacao)
   * @param {string} table nome da tabela
   * @param {string} primaryKey nome da coluna de chave primaria
   */
  constructor(db, table, primaryKey) {
    if (!db || !table || !primaryKey) {
      throw new Error('BaseRepository requer db, table e primaryKey');
    }
    this.db = db;
    this.table = table;
    this.pk = primaryKey;
  }

  /**
   * Retorna uma copia deste repositorio ligada a uma conexao de transacao,
   * usada pelos services quando precisam de atomicidade entre tabelas.
   */
  withConnection(trxDb) {
    return new this.constructor(trxDb);
  }

  async findAll({ where = {}, orderBy = null, limit = null, offset = null } = {}) {
    const keys = Object.keys(where).filter((k) => where[k] !== undefined && where[k] !== '');
    let sql = `SELECT * FROM ${this.table}`;
    const params = [];

    if (keys.length) {
      sql += ` WHERE ${keys.map((k) => `${k} = ?`).join(' AND ')}`;
      params.push(...keys.map((k) => where[k]));
    }
    if (orderBy) {
      sql += ` ORDER BY ${orderBy}`;
    }
    if (limit) {
      sql += ' LIMIT ?';
      params.push(Number(limit));
      if (offset) {
        sql += ' OFFSET ?';
        params.push(Number(offset));
      }
    }

    return this.db.query(sql, params);
  }

  async findById(id) {
    const rows = await this.db.query(
      `SELECT * FROM ${this.table} WHERE ${this.pk} = ? LIMIT 1`,
      [id]
    );
    return rows[0] || null;
  }

  async findOneBy(column, value) {
    const rows = await this.db.query(
      `SELECT * FROM ${this.table} WHERE ${column} = ? LIMIT 1`,
      [value]
    );
    return rows[0] || null;
  }

  async create(data) {
    const keys = Object.keys(data);
    const sql = `INSERT INTO ${this.table} (${keys.join(', ')}) VALUES (${keys
      .map(() => '?')
      .join(', ')})`;
    const result = await this.db.query(sql, Object.values(data));
    const insertId = result.insertId;
    return this.findById(insertId);
  }

  async update(id, data) {
    const keys = Object.keys(data);
    if (!keys.length) return this.findById(id);
    const sql = `UPDATE ${this.table} SET ${keys
      .map((k) => `${k} = ?`)
      .join(', ')} WHERE ${this.pk} = ?`;
    await this.db.query(sql, [...Object.values(data), id]);
    return this.findById(id);
  }

  async delete(id) {
    await this.db.query(`DELETE FROM ${this.table} WHERE ${this.pk} = ?`, [id]);
    return true;
  }

  async count(where = {}) {
    const keys = Object.keys(where).filter((k) => where[k] !== undefined && where[k] !== '');
    let sql = `SELECT COUNT(*) AS total FROM ${this.table}`;
    const params = [];
    if (keys.length) {
      sql += ` WHERE ${keys.map((k) => `${k} = ?`).join(' AND ')}`;
      params.push(...keys.map((k) => where[k]));
    }
    const rows = await this.db.query(sql, params);
    return Number(rows[0].total);
  }

  /** Escape hatch para SQL customizado (joins, views, agregacoes). */
  async raw(sql, params = []) {
    return this.db.query(sql, params);
  }
}

module.exports = BaseRepository;
