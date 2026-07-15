const { pool } = require('../config/db');

const EventModel = {
  async findAll(filters = {}) {
    let query = `
      SELECT e.*, u.name as organiser_name, u.email as organiser_email
      FROM events e
      JOIN users u ON e.organiser_id = u.id
    `;
    const params = [];
    const conditions = [];

    if (filters.status) {
      conditions.push('e.status = ?');
      params.push(filters.status);
    }
    if (filters.organiser_id) {
      conditions.push('e.organiser_id = ?');
      params.push(filters.organiser_id);
    }
    if (filters.from_date) {
      conditions.push('e.start_dt >= ?');
      params.push(filters.from_date);
    }
    if (filters.to_date) {
      conditions.push('e.end_dt <= ?');
      params.push(filters.to_date);
    }

    if (conditions.length > 0) {
      query += ' WHERE ' + conditions.join(' AND ');
    }
    query += ' ORDER BY e.created_at DESC';

    const [rows] = await pool.query(query, params);
    return rows;
  },

  async findById(id) {
    const [rows] = await pool.query(
      `SELECT e.*, u.name as organiser_name, u.email as organiser_email
       FROM events e
       JOIN users u ON e.organiser_id = u.id
       WHERE e.id = ?`,
      [id]
    );
    return rows[0] || null;
  },

  async create({ title, description, organiser_id, start_dt, end_dt }) {
    const [result] = await pool.query(
      `INSERT INTO events (title, description, organiser_id, status, start_dt, end_dt)
       VALUES (?, ?, ?, 'draft', ?, ?)`,
      [title, description, organiser_id, start_dt, end_dt]
    );
    return result.insertId;
  },

  async update(id, { title, description, start_dt, end_dt }) {
    const [result] = await pool.query(
      `UPDATE events SET title = ?, description = ?, start_dt = ?, end_dt = ?
       WHERE id = ? AND status = 'draft'`,
      [title, description, start_dt, end_dt, id]
    );
    return result.affectedRows > 0;
  },

  async updateStatus(id, status, adminComment = null) {
    const [result] = await pool.query(
      'UPDATE events SET status = ?, admin_comment = COALESCE(?, admin_comment) WHERE id = ?',
      [status, adminComment, id]
    );
    return result.affectedRows > 0;
  },

  async delete(id) {
    const [result] = await pool.query(
      "DELETE FROM events WHERE id = ? AND status = 'draft'",
      [id]
    );
    return result.affectedRows > 0;
  },

  async getEventBookings(eventId) {
    const [rows] = await pool.query(
      `SELECT b.*, r.name as resource_name, r.type as resource_type
       FROM bookings b
       JOIN resources r ON b.resource_id = r.id
       WHERE b.event_id = ?`,
      [eventId]
    );
    return rows;
  },
};

module.exports = EventModel;
