const jwt = require('jsonwebtoken');

function auth(requiredRole) {
  return (req, res, next) => {
    try {
      const authHeader = req.headers.authorization || '';
      const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7) : null;
      if (!token) return res.status(401).json({ message: 'Token requerido' });

      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      req.user = decoded; // { id, role, name }

      if (requiredRole && decoded.role !== requiredRole) {
        return res.status(403).json({ message: 'Permisos insuficientes' });
      }
      next();
    } catch (err) {
      return res.status(401).json({ message: 'Token inválido o expirado' });
    }
  };
}

module.exports = auth;