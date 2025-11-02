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
app.use(cors({ origin: config.SECURITY.ALLOWED_ORIGINS.split(','), credentials: true }));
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