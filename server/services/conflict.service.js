const { pool } = require('../config/db');
const { ConflictError } = require('../middleware/errorHandler');

/**
 * Conflict Engine — Transaction-level double-booking prevention.
 * All booking operations use SELECT ... FOR UPDATE to acquire row-level locks.
 */
const ConflictService = {
  /**
   * Book a resource for an event with transaction-level locking.
   * Returns the booking ID if successful, throws ConflictError if resource is already booked.
   */
  async bookResource(eventId, resourceId, startDt, endDt) {
    const conn = await pool.getConnection();
    try {
      await conn.beginTransaction();

      // Lock rows for this resource in the time window
      const [conflicts] = await conn.query(
        `SELECT id FROM bookings
         WHERE resource_id = ?
           AND status IN ('held', 'confirmed')
           AND start_dt < ? AND end_dt > ?
         FOR UPDATE`,
        [resourceId, endDt, startDt]
      );

      if (conflicts.length > 0) {
        await conn.rollback();
        throw new ConflictError(
          'This resource is already booked for the requested time slot. Please choose a different time or resource.'
        );
      }

      // Safe to insert — no overlapping active bookings
      const [result] = await conn.query(
        `INSERT INTO bookings (event_id, resource_id, start_dt, end_dt, status)
         VALUES (?, ?, ?, ?, 'held')`,
        [eventId, resourceId, startDt, endDt]
      );

      await conn.commit();
      return result.insertId;
    } catch (err) {
      await conn.rollback();
      throw err;
    } finally {
      conn.release();
    }
  },

  /**
   * Book multiple resources for an event atomically.
   * Either all bookings succeed or none do.
   */
  async bookMultipleResources(eventId, resources) {
    const conn = await pool.getConnection();
    try {
      await conn.beginTransaction();

      const bookingIds = [];

      for (const { resourceId, startDt, endDt } of resources) {
        // Lock and check for conflicts
        const [conflicts] = await conn.query(
          `SELECT id, resource_id FROM bookings
           WHERE resource_id = ?
             AND status IN ('held', 'confirmed')
             AND start_dt < ? AND end_dt > ?
           FOR UPDATE`,
          [resourceId, endDt, startDt]
        );

        if (conflicts.length > 0) {
          await conn.rollback();

          // Get resource name for error message
          const [resRows] = await pool.query(
            'SELECT name FROM resources WHERE id = ?',
            [resourceId]
          );
          const resourceName = resRows[0]?.name || `Resource #${resourceId}`;

          throw new ConflictError(
            `"${resourceName}" is already booked for the requested time slot.`
          );
        }

        const [result] = await conn.query(
          `INSERT INTO bookings (event_id, resource_id, start_dt, end_dt, status)
           VALUES (?, ?, ?, ?, 'held')`,
          [eventId, resourceId, startDt, endDt]
        );

        bookingIds.push(result.insertId);
      }

      await conn.commit();
      return bookingIds;
    } catch (err) {
      await conn.rollback();
      throw err;
    } finally {
      conn.release();
    }
  },

  /**
   * Cancel all bookings for an event.
   */
  async cancelEventBookings(eventId) {
    const conn = await pool.getConnection();
    try {
      await conn.beginTransaction();

      await conn.query(
        `UPDATE bookings SET status = 'cancelled'
         WHERE event_id = ? AND status IN ('held', 'confirmed')`,
        [eventId]
      );

      await conn.commit();
    } catch (err) {
      await conn.rollback();
      throw err;
    } finally {
      conn.release();
    }
  },

  /**
   * Confirm all held bookings for an event (on admin approval).
   */
  async confirmEventBookings(eventId) {
    const conn = await pool.getConnection();
    try {
      await conn.beginTransaction();

      await conn.query(
        `UPDATE bookings SET status = 'confirmed'
         WHERE event_id = ? AND status = 'held'`,
        [eventId]
      );

      await conn.commit();
    } catch (err) {
      await conn.rollback();
      throw err;
    } finally {
      conn.release();
    }
  },
};

module.exports = ConflictService;
