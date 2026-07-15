const { pool } = require('../config/db');

const ResourceModel = {
  async findAll(filters = {}) {
    let query = 'SELECT * FROM resources';
    const params = [];
    const conditions = [];

    if (filters.type) {
      conditions.push('type = ?');
      params.push(filters.type);
    }
    if (filters.is_active !== undefined) {
      conditions.push('is_active = ?');
      params.push(filters.is_active);
    }

    if (conditions.length > 0) {
      query += ' WHERE ' + conditions.join(' AND ');
    }
    query += ' ORDER BY type, name';

    const [rows] = await pool.query(query, params);
    return rows;
  },

  async findById(id) {
    const [rows] = await pool.query('SELECT * FROM resources WHERE id = ?', [id]);
    return rows[0] || null;
  },

  async create({ name, type, capacity, is_active = true }) {
    const [result] = await pool.query(
      'INSERT INTO resources (name, type, capacity, is_active) VALUES (?, ?, ?, ?)',
      [name, type, capacity || 0, is_active]
    );
    return result.insertId;
  },

  async update(id, { name, type, capacity }) {
    const [result] = await pool.query(
      'UPDATE resources SET name = ?, type = ?, capacity = ? WHERE id = ?',
      [name, type, capacity || 0, id]
    );
    return result.affectedRows > 0;
  },

  async toggleActive(id) {
    const [result] = await pool.query(
      'UPDATE resources SET is_active = NOT is_active WHERE id = ?',
      [id]
    );
    return result.affectedRows > 0;
  },

  async getAvailability(resourceId, date) {
    const [rows] = await pool.query(
      `SELECT b.id, b.start_dt, b.end_dt, b.status, e.title as event_title
       FROM bookings b
       JOIN events e ON b.event_id = e.id
       WHERE b.resource_id = ?
         AND DATE(b.start_dt) = ?
         AND b.status IN ('held', 'confirmed')
       ORDER BY b.start_dt`,
      [resourceId, date]
    );
    return rows;
  },
};

module.exports = ResourceModel;
