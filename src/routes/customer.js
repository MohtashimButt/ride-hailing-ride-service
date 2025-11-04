const express = require('express');
const axios = require('axios');
const { asyncHandler } = require('../middleware/errorHandler');
const { authenticate, requireRole } = require('../middleware/auth');
const config = require('../config');
const { Ride } = require('../database/models/ride');

const router = express.Router();

const calculateFare = async ({ src, dest }) => {
  console.log("config.GEOAPIFY.BASE_URL:",config.GEOAPIFY.BASE_URL)
  console.log("config.GEOAPIFY.API_KEY:",config.GEOAPIFY.API_KEY)
  const url = `${config.GEOAPIFY.BASE_URL}/routematrix?apiKey=${config.GEOAPIFY.API_KEY}`;
  const body = {
    mode: 'drive',
    sources: [{ location: [src.lon, src.lat] }],
    targets: [{ location: [dest.lon, dest.lat] }]
  };
  console.log("HEUHEUEHUE")
  const { data } = await axios.post(url, body);
  console.log("AXIOS POST IN GEOPIFY DONE")
  const cell = data?.sources_to_targets?.[0]?.[0];
  if (!cell) throw new Error('Unable to compute route');
  const distanceKm = Number(cell.distance) / 1000;
  const durationMin = Number(cell.time) / 60;
  const BASE_FARE = 150;
  const PER_KM = 55;
  const PER_MIN = 4;
  const SURGE = 1.0;
  const raw = BASE_FARE + distanceKm * PER_KM + durationMin * PER_MIN;
  const fareEstimate = Number((raw * SURGE).toFixed(2));
  return { distanceKm, durationMin, fareEstimate };
};

router.post(
  '/request',
  authenticate,
  requireRole('customer'),
  asyncHandler(async (req, res) => {
    console.log("KHIZAR AGYA")
    const { firstName, lastName, phone, id: userId } = req.user;
    const { src, dest } = req.body || {};
    console.log("I have gotten req.user stuff:", req.user)
    if (!src || !dest || typeof src.lon !== 'number' || typeof src.lat !== 'number' || typeof dest.lon !== 'number' || typeof dest.lat !== 'number') {
      return res.status(400).json({ success: false, error: 'Invalid coordinates. Expect { src: { lon, lat }, dest: { lon, lat } }' });
    }
    if (!config.GEOAPIFY.API_KEY) return res.status(500).json({ success: false, error: 'Missing GEOAPIFY_API_KEY' });
    // console.log("GEOAPIFY WORKED")
    const { distanceKm, durationMin, fareEstimate } = await calculateFare({ src, dest });
    console.log("FARE CALCULATED")
    const ride = await Ride.create({
      customerId: userId,
      customerFirstName: firstName,
      customerLastName: lastName,
      customerPhone: phone,
      src,
      dest,
      distanceKm,
      durationMin,
      fareEstimate,
      status: 'requested',
    });
    res.status(201).json({ success: true, data: { ride } });
  })
);

router.get(
  '/rides',
  authenticate,
  requireRole('customer'),
  asyncHandler(async (req, res) => {
    const { rows } = await require('../database/connection').query(
      `SELECT * FROM rides WHERE customer_id = $1 ORDER BY created_at DESC`,
      [req.user.id]
    );
    res.json({ success: true, data: { rides: rows } });
  })
);

module.exports = router;
