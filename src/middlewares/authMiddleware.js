import jwt from 'jsonwebtoken';
import User from '../models/User.js';

export const authenticate = async (req, res, next) => {
  try {
    const token = req.cookies?.[process.env.COOKIE_NAME || 'futzone_token'];
    if (!token) return res.status(401).json({ mensaje: 'No autenticado' });
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.id).select('-password');
    if (!user) return res.status(401).json({ mensaje: 'Sesión inválida' });
    if (!user.activo) return res.status(403).json({ mensaje: 'Usuario suspendido' });
    if (!user.verificado) return res.status(403).json({ mensaje: 'Cuenta sin verificar' });
    req.user = user;
    next();
  } catch (error) {
    next(error);
  }
};
