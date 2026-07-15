const EventModel = require('../models/event.model');
const ConflictService = require('../services/conflict.service');
const NotificationService = require('../services/notification.service');
const { AppError } = require('../middleware/errorHandler');

// Valid state transitions
const VALID_TRANSITIONS = {
  draft: ['pending'],
  pending: ['approved', 'rejected'],
  rejected: ['draft'],
};

const eventController = {
  /**
   * GET /api/events
   */
  async getAll(req, res, next) {
    try {
      const filters = {
        status: req.query.status,
        from_date: req.query.from_date,
        to_date: req.query.to_date,
      };

      // Non-admins can only see their own events + approved events
      if (req.user.role !== 'admin') {
        if (req.query.my === 'true') {
          filters.organiser_id = req.user.id;
        } else if (!filters.status) {
          filters.status = 'approved';
        }
      }

      const events = await EventModel.findAll(filters);
      res.json({ success: true, data: events });
    } catch (err) {
      next(err);
    }
  },

  /**
   * GET /api/events/:id
   */
  async getById(req, res, next) {
    try {
      const event = await EventModel.findById(req.params.id);
      if (!event) {
        throw new AppError('Event not found', 404);
      }

      // Non-admins can only view their own non-approved events
      if (req.user.role !== 'admin' && event.organiser_id !== req.user.id && event.status !== 'approved') {
        throw new AppError('Access denied', 403);
      }

      const bookings = await EventModel.getEventBookings(req.params.id);
      res.json({ success: true, data: { ...event, bookings } });
    } catch (err) {
      next(err);
    }
  },

  /**
   * POST /api/events
   */
  async create(req, res, next) {
    try {
      const { title, description, start_dt, end_dt, resources } = req.body;

      // Validate date range
      if (new Date(end_dt) <= new Date(start_dt)) {
        throw new AppError('End date must be after start date', 400);
      }

      // Create event as draft
      const eventId = await EventModel.create({
        title,
        description,
        organiser_id: req.user.id,
        start_dt,
        end_dt,
      });

      // Book resources if provided
      if (resources && resources.length > 0) {
        const resourceBookings = resources.map((r) => ({
          resourceId: r.resource_id,
          startDt: r.start_dt || start_dt,
          endDt: r.end_dt || end_dt,
        }));
        await ConflictService.bookMultipleResources(eventId, resourceBookings);
      }

      const event = await EventModel.findById(eventId);
      const bookings = await EventModel.getEventBookings(eventId);

      res.status(201).json({
        success: true,
        message: 'Event created as draft',
        data: { ...event, bookings },
      });
    } catch (err) {
      next(err);
    }
  },

  /**
   * PUT /api/events/:id
   */
  async update(req, res, next) {
    try {
      const event = await EventModel.findById(req.params.id);
      if (!event) {
        throw new AppError('Event not found', 404);
      }
      if (event.organiser_id !== req.user.id) {
        throw new AppError('You can only edit your own events', 403);
      }
      if (event.status !== 'draft') {
        throw new AppError('Only draft events can be edited', 400);
      }

      const { title, description, start_dt, end_dt } = req.body;
      if (new Date(end_dt) <= new Date(start_dt)) {
        throw new AppError('End date must be after start date', 400);
      }

      await EventModel.update(req.params.id, { title, description, start_dt, end_dt });
      const updated = await EventModel.findById(req.params.id);
      res.json({ success: true, data: updated, message: 'Event updated successfully' });
    } catch (err) {
      next(err);
    }
  },

  /**
   * POST /api/events/:id/submit (draft → pending)
   */
  async submit(req, res, next) {
    try {
      const event = await EventModel.findById(req.params.id);
      if (!event) {
        throw new AppError('Event not found', 404);
      }
      if (event.organiser_id !== req.user.id) {
        throw new AppError('You can only submit your own events', 403);
      }
      if (!VALID_TRANSITIONS[event.status]?.includes('pending')) {
        throw new AppError(
          `Cannot submit event. Current status "${event.status}" cannot transition to "pending".`,
          400,
          'INVALID_TRANSITION'
        );
      }

      await EventModel.updateStatus(req.params.id, 'pending');

      // Notify admins
      await NotificationService.notifyAdmins(
        `New event "${event.title}" submitted by ${req.user.email} requires your approval.`,
        'info',
        `SCERMS: New Event Pending Approval — "${event.title}"`
      );

      const updated = await EventModel.findById(req.params.id);
      res.json({ success: true, data: updated, message: 'Event submitted for approval' });
    } catch (err) {
      next(err);
    }
  },

  /**
   * POST /api/events/:id/approve (admin only: pending → approved)
   */
  async approve(req, res, next) {
    try {
      const event = await EventModel.findById(req.params.id);
      if (!event) {
        throw new AppError('Event not found', 404);
      }
      if (!VALID_TRANSITIONS[event.status]?.includes('approved')) {
        throw new AppError(
          `Cannot approve event. Current status "${event.status}" cannot transition to "approved".`,
          400,
          'INVALID_TRANSITION'
        );
      }

      const { comment } = req.body;
      await EventModel.updateStatus(req.params.id, 'approved', comment);
      await ConflictService.confirmEventBookings(req.params.id);

      // Notify organiser
      await NotificationService.notify(
        event.organiser_id,
        `Your event "${event.title}" has been approved!${comment ? ` Admin comment: ${comment}` : ''}`,
        'success',
        `SCERMS: Event Approved — "${event.title}"`
      );

      const updated = await EventModel.findById(req.params.id);
      res.json({ success: true, data: updated, message: 'Event approved successfully' });
    } catch (err) {
      next(err);
    }
  },

  /**
   * POST /api/events/:id/reject (admin only: pending → rejected)
   */
  async reject(req, res, next) {
    try {
      const event = await EventModel.findById(req.params.id);
      if (!event) {
        throw new AppError('Event not found', 404);
      }
      if (!VALID_TRANSITIONS[event.status]?.includes('rejected')) {
        throw new AppError(
          `Cannot reject event. Current status "${event.status}" cannot transition to "rejected".`,
          400,
          'INVALID_TRANSITION'
        );
      }

      const { comment } = req.body;
      await EventModel.updateStatus(req.params.id, 'rejected', comment);
      await ConflictService.cancelEventBookings(req.params.id);

      // Notify organiser
      await NotificationService.notify(
        event.organiser_id,
        `Your event "${event.title}" has been rejected.${comment ? ` Reason: ${comment}` : ''}`,
        'error',
        `SCERMS: Event Rejected — "${event.title}"`
      );

      const updated = await EventModel.findById(req.params.id);
      res.json({ success: true, data: updated, message: 'Event rejected' });
    } catch (err) {
      next(err);
    }
  },

  /**
   * DELETE /api/events/:id
   */
  async delete(req, res, next) {
    try {
      const event = await EventModel.findById(req.params.id);
      if (!event) {
        throw new AppError('Event not found', 404);
      }
      if (event.organiser_id !== req.user.id && req.user.role !== 'admin') {
        throw new AppError('You can only delete your own events', 403);
      }
      if (event.status !== 'draft') {
        throw new AppError('Only draft events can be deleted', 400);
      }

      await ConflictService.cancelEventBookings(req.params.id);
      await EventModel.delete(req.params.id);

      res.json({ success: true, message: 'Event deleted successfully' });
    } catch (err) {
      next(err);
    }
  },
};

module.exports = eventController;
