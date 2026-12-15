
import jwt from 'jsonwebtoken';
import User from '../models/User.js';

export const autenticador = async (req, res, next) => {
  try {
    const token = req.cookies?.[process.env.COOKIE_NAME || 'futzone_token'];

    if (!token) {
      return res.status(401).json({
        mensaje: 'No autenticado'
      });
    }

    let decoded;

    try {
      decoded = jwt.verify(token, process.env.JWT_SECRET);
    } catch {
      return res.status(401).json({
        mensaje: 'Token inválido o vencido'
      });
    }

    const usuario = await User.findById(decoded.id);

    if (!usuario) {
      return res.status(401).json({
        mensaje: 'Sesión inválida'
      });
    }

    if (!usuario.activo) {
      return res.status(403).json({
        mensaje: 'Usuario suspendido'
      });
    }

    req.user = usuario;

    next();
  } catch (error) {
    next(error);
  }
};

export const authenticate = autenticador;
