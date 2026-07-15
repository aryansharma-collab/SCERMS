const NotificationModel = require('../models/notification.model');
const { sendEmail } = require('../utils/mailer');
const UserModel = require('../models/user.model');

// Socket.io instance — set after server init
let io = null;

const NotificationService = {
  setSocketIO(socketIO) {
    io = socketIO;
  },

  /**
   * Send a notification to a user via DB + Socket.io + Email.
   */
  async notify(userId, message, type = 'info', emailSubject = null) {
    // 1. Save to database
    const notifId = await NotificationModel.create({ userId, message, type });

    // 2. Emit via Socket.io (if connected)
    if (io) {
      io.to(`user:${userId}`).emit('notification', {
        id: notifId,
        message,
        type,
        is_read: false,
        created_at: new Date().toISOString(),
      });
    }

    // 3. Send email (non-blocking)
    if (emailSubject) {
      const user = await UserModel.findById(userId);
      if (user) {
        sendEmail({
          to: user.email,
          subject: emailSubject,
          html: `
            <div style="font-family: 'Inter', Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 24px;">
              <div style="background: linear-gradient(135deg, #7c3aed, #6366f1); padding: 24px; border-radius: 12px; color: white; margin-bottom: 24px;">
                <h1 style="margin: 0; font-size: 20px;">SCERMS</h1>
                <p style="margin: 4px 0 0; font-size: 12px; opacity: 0.8;">Smart College Event & Resource Management</p>
              </div>
              <div style="background: #f8fafc; padding: 20px; border-radius: 8px; border: 1px solid #e2e8f0;">
                <p style="margin: 0; color: #334155; font-size: 15px; line-height: 1.6;">${message}</p>
              </div>
              <p style="color: #94a3b8; font-size: 12px; margin-top: 16px; text-align: center;">
                This is an automated notification from SCERMS. Please do not reply.
              </p>
            </div>
          `,
        }).catch((err) => console.error('Email notification failed:', err.message));
      }
    }

    return notifId;
  },

  /**
   * Notify all admins.
   */
  async notifyAdmins(message, type = 'info', emailSubject = null) {
    const { pool } = require('../config/db');
    const [admins] = await pool.query(
      "SELECT id FROM users WHERE role = 'admin'"
    );
    
    const promises = admins.map((admin) =>
      this.notify(admin.id, message, type, emailSubject)
    );
    await Promise.all(promises);
  },
};

module.exports = NotificationService;
