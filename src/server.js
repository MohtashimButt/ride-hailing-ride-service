const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const config = require('./config');
const { connectDB } = require('./database/connection');
const { errorHandler } = require('./middleware/errorHandler');

const customerRoutes = require('./routes/customer');
const captainRoutes = require('./routes/captain');

const app = express();
app.use(helmet());
// In Ride-Service/src/server.js

// Read allowed origins from config.
// Your config/index.js file already handles defaulting to '*'
const allowedOrigins = config.SECURITY.ALLOWED_ORIGINS.split(',').map(s => s.trim());

app.use(cors({
  origin: allowedOrigins, // Pass the array of allowed origins directly
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'Accept', 'X-Requested-With'],
}));
app.use(express.json());

app.get('/health', (req, res) => res.json({ success: true, status: 'ok' }));

app.use('/customer', customerRoutes);
app.use('/captain', captainRoutes);

app.use(errorHandler);

async function start() {
  await connectDB();
  const port = config.APP.PORT;
  app.listen(port, () => {
    console.log(`Ride-Service listening on :${port}`);
  });
}

if (require.main === module) {
  start().catch((err) => {
    console.error('Failed to start server', err);
    process.exit(1);
  });
}

module.exports = { app, start };