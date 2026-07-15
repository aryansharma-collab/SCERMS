const ReportService = require('../services/report.service');
const { AppError } = require('../middleware/errorHandler');

const reportController = {
  /**
   * GET /api/reports/stats
   */
  async getStats(req, res, next) {
    try {
      const stats = await ReportService.getStats();
      res.json({ success: true, data: stats });
    } catch (err) {
      next(err);
    }
  },

  /**
   * GET /api/reports/utilisation?start=&end=
   */
  async getUtilisation(req, res, next) {
    try {
      const { start, end } = req.query;
      if (!start || !end) {
        throw new AppError('Start and end date query parameters are required', 400);
      }
      const utilisation = await ReportService.getResourceUtilisation(start, end);
      res.json({ success: true, data: utilisation });
    } catch (err) {
      next(err);
    }
  },

  /**
   * GET /api/reports/events/export?format=csv
   */
  async exportEvents(req, res, next) {
    try {
      const filters = {
        status: req.query.status,
        from_date: req.query.from_date,
        to_date: req.query.to_date,
      };
      const events = await ReportService.getEventsForExport(filters);

      if (req.query.format === 'csv') {
        const headers = ['ID', 'Title', 'Status', 'Organiser', 'Email', 'Start', 'End', 'Admin Comment', 'Created At'];
        const csvRows = [headers.join(',')];

        events.forEach((event) => {
          csvRows.push([
            event.id,
            `"${(event.title || '').replace(/"/g, '""')}"`,
            event.status,
            `"${(event.organiser_name || '').replace(/"/g, '""')}"`,
            event.organiser_email,
            event.start_dt,
            event.end_dt,
            `"${(event.admin_comment || '').replace(/"/g, '""')}"`,
            event.created_at,
          ].join(','));
        });

        res.setHeader('Content-Type', 'text/csv');
        res.setHeader('Content-Disposition', 'attachment; filename=scerms-events-export.csv');
        return res.send(csvRows.join('\n'));
      }

      res.json({ success: true, data: events });
    } catch (err) {
      next(err);
    }
  },
};

module.exports = reportController;
