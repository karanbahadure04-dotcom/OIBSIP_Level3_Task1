const jwt = require('jsonwebtoken');
const User = require('../models/User');
const mockStore = require('../config/mockStore');

const JWT_SECRET = process.env.JWT_SECRET || 'supersecretpizzajwtkey_2026_slicecraft';

const verifyToken = async (req, res, next) => {
  let token;

  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith('Bearer')
  ) {
    token = req.headers.authorization.split(' ')[1];
  }

  if (!token) {
    return res.status(401).json({
      success: false,
      message: 'Access denied. No authentication token provided.'
    });
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET);

    if (global.isMongoConnected) {
      const user = await User.findById(decoded.id).select('-password');
      if (!user) {
        return res.status(401).json({ success: false, message: 'User not found.' });
      }
      req.user = user;
    } else {
      const user = mockStore.findUserById(decoded.id);
      if (!user) {
        return res.status(401).json({ success: false, message: 'User not found in store.' });
      }
      const { password, ...userWithoutPassword } = user;
      req.user = userWithoutPassword;
    }

    next();
  } catch (error) {
    return res.status(401).json({
      success: false,
      message: 'Invalid or expired token.',
      error: error.message
    });
  }
};

const optionalToken = async (req, res, next) => {
  let token;
  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith('Bearer')
  ) {
    token = req.headers.authorization.split(' ')[1];
  }

  if (!token) {
    return next();
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    if (global.isMongoConnected) {
      req.user = await User.findById(decoded.id).select('-password');
    } else {
      const user = mockStore.findUserById(decoded.id);
      if (user) {
        const { password, ...userWithoutPassword } = user;
        req.user = userWithoutPassword;
      }
    }
  } catch (err) {
    // continue as unauthenticated guest
  }
  next();
};

const requireAdmin = (req, res, next) => {
  if (!req.user || req.user.role !== 'admin') {
    return res.status(403).json({
      success: false,
      message: 'Forbidden. Admin privileges required.'
    });
  }
  next();
};

module.exports = {
  verifyToken,
  protect: verifyToken,
  optionalToken,
  requireAdmin,
  admin: requireAdmin
};
