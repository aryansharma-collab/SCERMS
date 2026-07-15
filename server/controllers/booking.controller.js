const ConflictService = require('../services/conflict.service');
const BookingModel = require('../models/booking.model');
const EventModel = require('../models/event.model');
const { AppError } = require('../middleware/errorHandler');

const bookingController = {
  /**
   * POST /api/bookings
   */
  async create(req, res, next) {
    try {
      const { event_id, resource_id, start_dt, end_dt } = req.body;

      // Verify event exists and belongs to user
      const event = await EventModel.findById(event_id);
      if (!event) {
        throw new AppError('Event not found', 404);
      }
      if (event.organiser_id !== req.user.id && req.user.role !== 'admin') {
        throw new AppError('You can only book resources for your own events', 403);
      }
      if (event.status !== 'draft') {
        throw new AppError('Resources can only be added to draft events', 400);
      }

      // Validate date range
      if (new Date(end_dt) <= new Date(start_dt)) {
        throw new AppError('End date must be after start date', 400);
      }

      const bookingId = await ConflictService.bookResource(event_id, resource_id, start_dt, end_dt);
      const bookings = await BookingModel.findByEvent(event_id);

      res.status(201).json({
        success: true,
        message: 'Resource booked successfully',
        data: { bookingId, bookings },
      });
    } catch (err) {
      next(err);
    }
  },

  /**
   * GET /api/bookings/event/:eventId
   */
  async getByEvent(req, res, next) {
    try {
      const bookings = await BookingModel.findByEvent(req.params.eventId);
      res.json({ success: true, data: bookings });
    } catch (err) {
      next(err);
    }
  },

  /**
   * GET /api/bookings/resource/:resourceId?start=&end=
   */
  async getByResource(req, res, next) {
    try {
      const { start, end } = req.query;
      if (!start || !end) {
        throw new AppError('Start and end date query parameters are required', 400);
      }
      const bookings = await BookingModel.findByResource(req.params.resourceId, start, end);
      res.json({ success: true, data: bookings });
    } catch (err) {
      next(err);
    }
  },

  /**
   * DELETE /api/bookings/:id
   */
  async cancel(req, res, next) {
    try {
      const { pool } = require('../config/db');
      const [rows] = await pool.query(
        `SELECT b.*, e.organiser_id, e.status as event_status
         FROM bookings b
         JOIN events e ON b.event_id = e.id
         WHERE b.id = ?`,
        [req.params.id]
      );

      if (!rows[0]) {
        throw new AppError('Booking not found', 404);
      }

      const booking = rows[0];
      if (booking.organiser_id !== req.user.id && req.user.role !== 'admin') {
        throw new AppError('You can only cancel your own bookings', 403);
      }
      if (booking.event_status !== 'draft') {
        throw new AppError('Bookings can only be cancelled for draft events', 400);
      }

      await pool.query(
        "UPDATE bookings SET status = 'cancelled' WHERE id = ?",
        [req.params.id]
      );

      res.json({ success: true, message: 'Booking cancelled successfully' });
    } catch (err) {
      next(err);
    }
  },
};

module.exports = bookingController;
