const { pool } = require('../config/db');

const ReportService = {
  async getStats() {
    const [eventStats] = await pool.query(`
      SELECT
        COUNT(*) as total_events,
        SUM(CASE WHEN status = 'approved' THEN 1 ELSE 0 END) as approved_count,
        SUM(CASE WHEN status = 'rejected' THEN 1 ELSE 0 END) as rejected_count,
        SUM(CASE WHEN status = 'pending' THEN 1 ELSE 0 END) as pending_count,
        SUM(CASE WHEN status = 'draft' THEN 1 ELSE 0 END) as draft_count
      FROM events
    `);

    const [userStats] = await pool.query(`
      SELECT
        COUNT(*) as total_users,
        SUM(CASE WHEN role = 'student' THEN 1 ELSE 0 END) as student_count,
        SUM(CASE WHEN role = 'faculty' THEN 1 ELSE 0 END) as faculty_count,
        SUM(CASE WHEN role = 'admin' THEN 1 ELSE 0 END) as admin_count
      FROM users
    `);

    const [resourceStats] = await pool.query(`
      SELECT
        COUNT(*) as total_resources,
        SUM(CASE WHEN is_active = TRUE THEN 1 ELSE 0 END) as active_count
      FROM resources
    `);

    const [conflictStats] = await pool.query(`
      SELECT COUNT(*) as conflicts_blocked FROM bookings WHERE status = 'cancelled'
    `);

    return {
      events: eventStats[0],
      users: userStats[0],
      resources: resourceStats[0],
      conflicts_blocked: conflictStats[0].conflicts_blocked,
    };
  },

  async getResourceUtilisation(startDate, endDate) {
    const [rows] = await pool.query(
      `SELECT
        r.id, r.name, r.type, r.capacity,
        COUNT(b.id) as total_bookings,
        COALESCE(SUM(TIMESTAMPDIFF(HOUR, b.start_dt, b.end_dt)), 0) as total_hours_booked
       FROM resources r
       LEFT JOIN bookings b ON r.id = b.resource_id
         AND b.status IN ('confirmed', 'released')
         AND b.start_dt >= ? AND b.end_dt <= ?
       WHERE r.is_active = TRUE
       GROUP BY r.id
       ORDER BY total_hours_booked DESC`,
      [startDate, endDate]
    );

    // Calculate utilisation percentage (based on working hours: 10h/day)
    const totalDays = Math.max(1, Math.ceil(
      (new Date(endDate) - new Date(startDate)) / (1000 * 60 * 60 * 24)
    ));
    const maxHours = totalDays * 10; // 10 working hours per day

    return rows.map((row) => ({
      ...row,
      utilisation_percent: Math.min(100, Math.round((row.total_hours_booked / maxHours) * 100)),
    }));
  },

  async getEventsForExport(filters = {}) {
    let query = `
      SELECT e.id, e.title, e.description, e.status, e.start_dt, e.end_dt,
             u.name as organiser_name, u.email as organiser_email,
             e.admin_comment, e.created_at
      FROM events e
      JOIN users u ON e.organiser_id = u.id
    `;
    const params = [];
    const conditions = [];

    if (filters.status) {
      conditions.push('e.status = ?');
      params.push(filters.status);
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
    query += ' ORDER BY e.start_dt DESC';

    const [rows] = await pool.query(query, params);
    return rows;
  },
};

module.exports = ReportService;
