const axios = require('axios');
const config = require('../config');

const authenticate = async (req, res, next) => {
  try {
    console.log("inside auth middleware")
    const authHeader = req.headers['authorization'] || '';
    console.log("authHeader:",authHeader)
    const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7) : null;
    console.log("token:",token)
    if (!token) return res.status(401).json({ success: false, error: 'Missing bearer token' });

    const url = `${config.USER_SERVICE.BASE_URL}${config.USER_SERVICE.VERIFY_PATH}`;
    console.log("user service URL:", url)
    const { data } = await axios.get(url, { headers: { Authorization: `Bearer ${token}` } });
    console.log("data:", data)
    if (!data?.success || !data?.user) return res.status(401).json({ success: false, error: 'Invalid token' });
    req.user = data.user; // expects { id, role, firstName, lastName, phone, ... }
    next();
  } catch (err) {
    const status = err?.response?.status || 500;
    return res.status(status === 401 ? 401 : 500).json({ success: false, error: status === 401 ? 'Unauthorized' : 'Auth service error' });
  }
};

const requireRole = (role) => (req, res, next) => {
  if (!req.user) return res.status(401).json({ success: false, error: 'Unauthorized' });
  if (req.user.role !== role) return res.status(403).json({ success: false, error: 'Forbidden' });
  next();
};

module.exports = { authenticate, requireRole };


