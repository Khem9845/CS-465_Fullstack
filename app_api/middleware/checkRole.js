const jwt = require('jsonwebtoken');

// Role hierarchy — higher roles include lower permissions
const roleHierarchy = {
  admin: ['admin', 'editor', 'viewer'],
  editor: ['editor', 'viewer'],
  viewer: ['viewer']
};

// Middleware factory — pass the minimum required role
const checkRole = (requiredRole) => {
  return (req, res, next) => {
    // Check JWT exists on request (set by passport authenticate)
    if (!req.auth) {
      return res.status(401).json({ message: 'Unauthorized: No token provided' });
    }

    const userRole = req.auth.role;

    // Check if user's role is allowed
    if (!userRole || !roleHierarchy[userRole] || 
        !roleHierarchy[userRole].includes(requiredRole)) {
      return res.status(403).json({ 
        message: `Forbidden: Requires '${requiredRole}' role` 
      });
    }

    next();
  };
};

module.exports = checkRole;