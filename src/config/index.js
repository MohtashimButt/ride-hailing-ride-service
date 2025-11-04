require('dotenv').config();

const numberFromEnv = (value, fallback) => {
  const num = Number(value);
  return Number.isFinite(num) ? num : fallback;
};

module.exports = {
  APP: {
    PORT: numberFromEnv(process.env.PORT, 4002),
    NODE_ENV: process.env.NODE_ENV || 'development',
  },
  DB: {
    connectionString: process.env.DATABASE_URL,
    host: process.env.DB_HOST || 'localhost',
    port: numberFromEnv(process.env.DB_PORT, 5432),
    user: process.env.DB_USER || 'postgres',
    password: process.env.DB_PASSWORD || 'postgres',
    database: process.env.DB_NAME || 'ride_service',
    max: numberFromEnv(process.env.DB_POOL_MAX, 10),
    idleTimeoutMillis: numberFromEnv(process.env.DB_IDLE_TIMEOUT_MS, 30000),
  },
  GEOAPIFY: {
    API_KEY: process.env.GEOAPIFY_API_KEY || '',
    BASE_URL: 'https://api.geoapify.com/v1',
  },
  USER_SERVICE: {
    BASE_URL: process.env.USER_SERVICE_URL || 'http://localhost:3000',
    VERIFY_PATH: process.env.USER_SERVICE_VERIFY_PATH || '/auth/verify',
  },
  SECURITY: {
    ALLOWED_ORIGINS: (process.env.ALLOWED_ORIGINS || '*'),
  }
};


