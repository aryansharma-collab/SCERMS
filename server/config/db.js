const mysql = require('mysql2/promise');
const { createClient } = require('redis');
require('dotenv').config();

// MySQL Connection Pool
const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT) || 3306,
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'scerms',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
  enableKeepAlive: true,
  keepAliveInitialDelay: 0,
});

// Redis Client
let redisClient = null;

const getRedisClient = async () => {
  if (redisClient && redisClient.isOpen) return redisClient;
  
  try {
    redisClient = createClient({
      url: `redis://${process.env.REDIS_HOST || 'localhost'}:${process.env.REDIS_PORT || 6379}`,
      socket: {
        reconnectStrategy: false,
      },
    });
    
    redisClient.on('error', () => {});

    await redisClient.connect();
    console.log('✓ Redis connected');
    return redisClient;
  } catch (err) {
    console.warn('⚠ Redis unavailable — running without cache');
    redisClient = null;
    return null;
  }
};

// Test MySQL connection
const testDbConnection = async () => {
  try {
    const conn = await pool.getConnection();
    console.log('✓ MySQL connected to', process.env.DB_NAME);
    conn.release();
  } catch (err) {
    console.error('✗ MySQL connection failed:', err.message);
    process.exit(1);
  }
};

module.exports = { pool, getRedisClient, testDbConnection };
