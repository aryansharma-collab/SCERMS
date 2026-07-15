const NotificationModel = require('../models/notification.model');

const notificationController = {
  /**
   * GET /api/notifications
   */
  async getAll(req, res, next) {
    try {
      const notifications = await NotificationModel.findByUser(req.user.id);
      const unreadCount = await NotificationModel.getUnreadCount(req.user.id);
      res.json({
        success: true,
        data: { notifications, unread_count: unreadCount },
      });
    } catch (err) {
      next(err);
    }
  },

  /**
   * PATCH /api/notifications/:id/read
   */
  async markAsRead(req, res, next) {
    try {
      await NotificationModel.markAsRead(req.params.id, req.user.id);
      res.json({ success: true, message: 'Notification marked as read' });
    } catch (err) {
      next(err);
    }
  },

  /**
   * PATCH /api/notifications/read-all
   */
  async markAllAsRead(req, res, next) {
    try {
      const count = await NotificationModel.markAllAsRead(req.user.id);
      res.json({ success: true, message: `${count} notifications marked as read` });
    } catch (err) {
      next(err);
    }
  },
};

module.exports = notificationController;
