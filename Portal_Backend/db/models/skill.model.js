const pool = require('../db');

class Skill {
  static async create({ name, description }) {
    const [result] = await pool.execute(
      'INSERT INTO skills (name, description) VALUES (?, ?)',
      [name, description]
    );
    return { id: result.insertId, name, description };
  }

  static async findById(id) {
    const [rows] = await pool.execute('SELECT * FROM skills WHERE id = ?', [id]);
    return rows[0];
  }

  static async findByName(name) {
    const [rows] = await pool.execute('SELECT * FROM skills WHERE name = ?', [name]);
    return rows[0];
  }

  static async findAll({ page = 1, limit = 10, q }) {
    let query = 'SELECT id, name, description, created_at FROM skills WHERE 1=1';
    const params = [];

    if (q) {
      query += ' AND name LIKE ?';
      params.push(`%${q}%`);
    }

    query += ' ORDER BY name ASC';

    // Pagination
    const offset = (page - 1) * limit;
    // Some MySQL servers do not accept parameterized placeholders for LIMIT/OFFSET.
    // Interpolate numeric values directly (they are derived from validated numeric inputs).
    query += ` LIMIT ${Number(offset)}, ${Number(limit)}`;

    const [rows] = await pool.execute(query, params);

    // Get total count for pagination
    let countQuery = 'SELECT COUNT(*) as count FROM skills WHERE 1=1';
    const countParams = [];
    if (q) {
      countQuery += ' AND name LIKE ?';
      countParams.push(`%${q}%`);
    }

    const [countRows] = await pool.execute(countQuery, countParams);
    const total = countRows[0].count;

    return { data: rows, meta: { total, page: Number(page), limit: Number(limit) } };
  }

  static async update(id, { name, description }) {
    let query = 'UPDATE skills SET';
    const params = [];
    const updates = [];

    if (name) { updates.push('name = ?'); params.push(name); }
    if (description) { updates.push('description = ?'); params.push(description); }

    if (updates.length === 0) return null; // No updates to perform

    query += ' ' + updates.join(', ') + ' WHERE id = ?';
    params.push(id);

    const [result] = await pool.execute(query, params);
    return result.affectedRows > 0;
  }

  static async delete(id) {
    const [result] = await pool.execute('DELETE FROM skills WHERE id = ?', [id]);
    return result.affectedRows > 0;
  }
}

module.exports = Skill;
