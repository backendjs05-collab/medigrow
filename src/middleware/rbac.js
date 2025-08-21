const { authenticateToken } = require('./auth');

const checkRole = (allowedRoles) => {
  return (req, res, next) => {
    authenticateToken(req, res, (err) => {
      if (err) return next(err);
      
      if (!allowedRoles.includes(req.user.role)) {
        return res.status(403).json({ message: 'Insufficient permissions' });
      }
      
      next();
    });
  };
};

const checkPermission = (requiredPermission) => {
  return (req, res, next) => {
    authenticateToken(req, res, (err) => {
      if (err) return next(err);
      
      if (req.user.role === 'super_admin') {
        return next();
      }
      
      if (req.user.permissions && req.user.permissions.includes(requiredPermission)) {
        return next();
      }
      
      return res.status(403).json({ message: 'Insufficient permissions' });
    });
  };
};

module.exports = { checkRole, checkPermission };
