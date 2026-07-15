const bcrypt = require('bcryptjs');
const UserModel = require('../models/user.model');
const { generateAccessToken, generateRefreshToken, verifyRefreshToken } = require('../utils/token');
const { AppError } = require('../middleware/errorHandler');

const SALT_ROUNDS = 12;

const authController = {
  /**
   * POST /api/auth/register
   */
  async register(req, res, next) {
    try {
      const { name, email, password, role } = req.body;

      // Check if user already exists
      const existing = await UserModel.findByEmail(email);
      if (existing) {
        throw new AppError('An account with this email already exists', 409);
      }

      // Hash password
      const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);

      // Create user (role defaults to 'student' if not provided, never allow self-registration as admin)
      const userRole = role === 'faculty' ? 'faculty' : 'student';
      const userId = await UserModel.create({ name, email, passwordHash, role: userRole });

      const user = await UserModel.findById(userId);

      // Generate tokens
      const accessToken = generateAccessToken(user);
      const refreshToken = generateRefreshToken(user);

      // Save refresh token
      const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000); // 7 days
      await UserModel.saveRefreshToken(userId, refreshToken, expiresAt);

      res.status(201).json({
        success: true,
        message: 'Registration successful',
        data: {
          user: {
            id: user.id,
            name: user.name,
            email: user.email,
            role: user.role,
          },
          accessToken,
          refreshToken,
        },
      });
    } catch (err) {
      next(err);
    }
  },

  /**
   * POST /api/auth/login
   */
  async login(req, res, next) {
    try {
      const { email, password } = req.body;

      // Find user
      const user = await UserModel.findByEmail(email);
      if (!user) {
        throw new AppError('Invalid email or password', 401);
      }

      // Verify password
      const isMatch = await bcrypt.compare(password, user.password_hash);
      if (!isMatch) {
        throw new AppError('Invalid email or password', 401);
      }

      // Generate tokens
      const accessToken = generateAccessToken(user);
      const refreshToken = generateRefreshToken(user);

      // Save refresh token
      const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
      await UserModel.saveRefreshToken(user.id, refreshToken, expiresAt);

      res.json({
        success: true,
        message: 'Login successful',
        data: {
          user: {
            id: user.id,
            name: user.name,
            email: user.email,
            role: user.role,
          },
          accessToken,
          refreshToken,
        },
      });
    } catch (err) {
      next(err);
    }
  },

  /**
   * POST /api/auth/refresh
   */
  async refreshToken(req, res, next) {
    try {
      const { refreshToken } = req.body;

      // Verify the refresh token JWT
      let decoded;
      try {
        decoded = verifyRefreshToken(refreshToken);
      } catch (err) {
        throw new AppError('Invalid or expired refresh token', 401);
      }

      // Check if refresh token exists in DB
      const storedToken = await UserModel.findRefreshToken(refreshToken);
      if (!storedToken) {
        throw new AppError('Refresh token not found or revoked', 401);
      }

      // Get user
      const user = await UserModel.findById(decoded.id);
      if (!user) {
        throw new AppError('User not found', 404);
      }

      // Rotate: delete old token, generate new pair
      await UserModel.deleteRefreshToken(refreshToken);

      const newAccessToken = generateAccessToken(user);
      const newRefreshToken = generateRefreshToken(user);

      const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
      await UserModel.saveRefreshToken(user.id, newRefreshToken, expiresAt);

      res.json({
        success: true,
        data: {
          accessToken: newAccessToken,
          refreshToken: newRefreshToken,
        },
      });
    } catch (err) {
      next(err);
    }
  },

  /**
   * POST /api/auth/logout
   */
  async logout(req, res, next) {
    try {
      const { refreshToken } = req.body;
      if (refreshToken) {
        await UserModel.deleteRefreshToken(refreshToken);
      }
      res.json({
        success: true,
        message: 'Logged out successfully',
      });
    } catch (err) {
      next(err);
    }
  },

  /**
   * GET /api/auth/me
   */
  async me(req, res, next) {
    try {
      const user = await UserModel.findById(req.user.id);
      if (!user) {
        throw new AppError('User not found', 404);
      }
      res.json({
        success: true,
        data: { user },
      });
    } catch (err) {
      next(err);
    }
  },
};

module.exports = authController;
