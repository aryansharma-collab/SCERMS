const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const cookieParser = require('cookie-parser');
const cron = require('node-cron');
require('dotenv').config();

const { testDbConnection, getRedisClient } = require('./config/db');
const { errorHandler } = require('./middleware/errorHandler');
const { verifyAccessToken } = require('./utils/token');
const NotificationService = require('./services/notification.service');
const BookingModel = require('./models/booking.model');

// Import routes
const authRoutes = require('./routes/auth.routes');
const resourceRoutes = require('./routes/resource.routes');
const eventRoutes = require('./routes/event.routes');
const bookingRoutes = require('./routes/booking.routes');
const notificationRoutes = require('./routes/notification.routes');
const reportRoutes = require('./routes/report.routes');

const app = express();
const server = http.createServer(app);

// Socket.io setup
const io = new Server(server, {
  cors: {
    origin: process.env.CLIENT_URL || 'http://localhost:5173',
    methods: ['GET', 'POST'],
    credentials: true,
  },
});

// Pass Socket.io instance to notification service
NotificationService.setSocketIO(io);

// Socket.io authentication & room management
io.use((socket, next) => {
  const token = socket.handshake.auth.token;
  if (!token) {
    return next(new Error('Authentication required'));
  }
  try {
    const decoded = verifyAccessToken(token);
    socket.user = decoded;
    next();
  } catch (err) {
    next(new Error('Invalid token'));
  }
});

io.on('connection', (socket) => {
  console.log(`  ⚡ Socket connected: user ${socket.user.id} (${socket.user.email})`);
  
  // Join user-specific room for targeted notifications
  socket.join(`user:${socket.user.id}`);

  socket.on('disconnect', () => {
    console.log(`  ⚡ Socket disconnected: user ${socket.user.id}`);
  });
});

// Middleware
app.use(helmet({ contentSecurityPolicy: false }));
app.use(cors({
  origin: process.env.CLIENT_URL || 'http://localhost:5173',
  credentials: true,
}));
app.use(morgan('dev'));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/resources', resourceRoutes);
app.use('/api/events', eventRoutes);
app.use('/api/bookings', bookingRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/reports', reportRoutes);

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({ success: false, message: `Route ${req.method} ${req.path} not found` });
});

// Centralised error handler
app.use(errorHandler);

// Cron: Auto-release expired bookings every 5 minutes
cron.schedule('*/5 * * * *', async () => {
  try {
    const released = await BookingModel.releaseExpired();
    if (released > 0) {
      console.log(`  🔄 Auto-released ${released} expired booking(s)`);
    }
  } catch (err) {
    console.error('Cron error (booking release):', err.message);
  }
});

// Start server
const PORT = process.env.PORT || 5000;

const start = async () => {
  await testDbConnection();
  await getRedisClient();

  server.listen(PORT, () => {
    console.log(`\n🚀 SCERMS Server running on http://localhost:${PORT}`);
    console.log(`   Environment: ${process.env.NODE_ENV || 'development'}`);
    console.log(`   Client URL:  ${process.env.CLIENT_URL}\n`);
  });
};

start();

module.exports = { app, server, io };
