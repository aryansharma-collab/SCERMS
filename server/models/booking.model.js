const { pool } = require('../config/db');

const BookingModel = {
  async findByEvent(eventId) {
    const [rows] = await pool.query(
      `SELECT b.*, r.name as resource_name, r.type as resource_type, r.capacity
       FROM bookings b
       JOIN resources r ON b.resource_id = r.id
       WHERE b.event_id = ?
       ORDER BY b.start_dt`,
      [eventId]
    );
    return rows;
  },

  async findByResource(resourceId, startDate, endDate) {
    const [rows] = await pool.query(
      `SELECT b.*, e.title as event_title
       FROM bookings b
       JOIN events e ON b.event_id = e.id
       WHERE b.resource_id = ?
         AND b.start_dt < ?
         AND b.end_dt > ?
         AND b.status IN ('held', 'confirmed')
       ORDER BY b.start_dt`,
      [resourceId, endDate, startDate]
    );
    return rows;
  },

  async updateStatusByEvent(eventId, status) {
    const [result] = await pool.query(
      'UPDATE bookings SET status = ? WHERE event_id = ?',
      [status, eventId]
    );
    return result.affectedRows;
  },

  async releaseExpired() {
    const [result] = await pool.query(
      `UPDATE bookings SET status = 'released'
       WHERE status = 'confirmed'
         AND end_dt < DATE_SUB(NOW(), INTERVAL 15 MINUTE)`
    );
    return result.affectedRows;
  },
};

module.exports = BookingModel;
