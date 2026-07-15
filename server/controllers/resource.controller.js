const ResourceModel = require('../models/resource.model');
const { AppError } = require('../middleware/errorHandler');

const resourceController = {
  /**
   * GET /api/resources
   */
  async getAll(req, res, next) {
    try {
      const filters = {
        type: req.query.type,
        is_active: req.query.is_active !== undefined ? req.query.is_active === 'true' : undefined,
      };
      const resources = await ResourceModel.findAll(filters);
      res.json({ success: true, data: resources });
    } catch (err) {
      next(err);
    }
  },

  /**
   * GET /api/resources/:id
   */
  async getById(req, res, next) {
    try {
      const resource = await ResourceModel.findById(req.params.id);
      if (!resource) {
        throw new AppError('Resource not found', 404);
      }
      res.json({ success: true, data: resource });
    } catch (err) {
      next(err);
    }
  },

  /**
   * POST /api/resources (admin only)
   */
  async create(req, res, next) {
    try {
      const { name, type, capacity } = req.body;
      const id = await ResourceModel.create({ name, type, capacity });
      const resource = await ResourceModel.findById(id);
      res.status(201).json({ success: true, data: resource, message: 'Resource created successfully' });
    } catch (err) {
      next(err);
    }
  },

  /**
   * PUT /api/resources/:id (admin only)
   */
  async update(req, res, next) {
    try {
      const { name, type, capacity } = req.body;
      const exists = await ResourceModel.findById(req.params.id);
      if (!exists) {
        throw new AppError('Resource not found', 404);
      }
      await ResourceModel.update(req.params.id, { name, type, capacity });
      const resource = await ResourceModel.findById(req.params.id);
      res.json({ success: true, data: resource, message: 'Resource updated successfully' });
    } catch (err) {
      next(err);
    }
  },

  /**
   * PATCH /api/resources/:id/toggle (admin only)
   */
  async toggleActive(req, res, next) {
    try {
      const exists = await ResourceModel.findById(req.params.id);
      if (!exists) {
        throw new AppError('Resource not found', 404);
      }
      await ResourceModel.toggleActive(req.params.id);
      const resource = await ResourceModel.findById(req.params.id);
      res.json({
        success: true,
        data: resource,
        message: `Resource ${resource.is_active ? 'activated' : 'deactivated'} successfully`,
      });
    } catch (err) {
      next(err);
    }
  },

  /**
   * GET /api/resources/:id/availability?date=YYYY-MM-DD
   */
  async getAvailability(req, res, next) {
    try {
      const { date } = req.query;
      if (!date) {
        throw new AppError('Date query parameter is required (YYYY-MM-DD)', 400);
      }
      const resource = await ResourceModel.findById(req.params.id);
      if (!resource) {
        throw new AppError('Resource not found', 404);
      }
      const bookings = await ResourceModel.getAvailability(req.params.id, date);

      // Build availability slots (8 AM to 10 PM, hourly)
      const slots = [];
      for (let hour = 8; hour < 22; hour++) {
        const slotStart = `${date}T${String(hour).padStart(2, '0')}:00:00`;
        const slotEnd = `${date}T${String(hour + 1).padStart(2, '0')}:00:00`;
        
        const conflict = bookings.find((b) => {
          const bStart = new Date(b.start_dt);
          const bEnd = new Date(b.end_dt);
          const sStart = new Date(slotStart);
          const sEnd = new Date(slotEnd);
          return bStart < sEnd && bEnd > sStart;
        });

        slots.push({
          start: slotStart,
          end: slotEnd,
          hour,
          available: !conflict,
          booking: conflict ? {
            event_title: conflict.event_title,
            status: conflict.status,
          } : null,
        });
      }

      res.json({ success: true, data: { resource, slots } });
    } catch (err) {
      next(err);
    }
  },
};

module.exports = resourceController;
