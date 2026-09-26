const jwt = require('jsonwebtoken');
const User = require('../models/User');

const protect = async (req, res, next) => {
  let token;

  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    try {
      if (!process.env.JWT_SECRET) {
        console.error('Auth middleware error: JWT_SECRET environment variable is not configured');
        return res.status(500).json({ message: 'Authentication configuration error' });
      }
      token = req.headers.authorization.split(' ')[1];
      const decoded = jwt.verify(token, process.env.JWT_SECRET);

      const user = await User.findById(decoded.id).select('-password');
      if (!user) {
        return res.status(401).json({ message: 'Not authorized, user not found' });
      }

      req.user = user;
      next();
    } catch (error) {
      console.error('Auth middleware error:', error.message);
      return res.status(401).json({ message: 'Not authorized, token failed' });
    }
  } else {
    return res.status(401).json({ message: 'Not authorized, no token' });
  }
};

const checkAdmin = (req, res, next) => {
  if (req.user && req.user.role === 'admin') {
    next();
  } else {
    console.log('checkAdmin: Access denied for user', req.user?.email, 'role:', req.user?.role);
    res.status(403).json({ message: 'Not authorized as admin' });
  }
};

const adminProtect = [protect, checkAdmin];

module.exports = { protect, adminProtect };
