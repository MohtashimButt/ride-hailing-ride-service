const express = require('express');
const { asyncHandler } = require('../middleware/errorHandler');
const { authenticate, requireRole } = require('../middleware/auth');
const { Ride } = require('../database/models/ride');

const router = express.Router();

// GET /captain/available - list all requested rides
router.get(
  '/available',
  authenticate,
  requireRole('captain'),
  asyncHandler(async (req, res) => {
    const rides = await Ride.listAvailable();
    res.json({ success: true, data: { rides } });
  })
);

// POST /captain/:id/accept - accept a ride
router.post(
  '/:id/accept',
  authenticate,
  requireRole('captain'),
  asyncHandler(async (req, res) => {
    const rideId = Number(req.params.id);
    if (!Number.isFinite(rideId)) return res.status(400).json({ success: false, error: 'Invalid ride id' });

    const updated = await Ride.acceptRide(rideId, req.user.id);
    if (!updated) return res.status(409).json({ success: false, error: 'Ride not available to accept' });
    res.json({ success: true, data: { ride: updated } });
  })
);

module.exports = router;