
export const esAdmin = (req, res, next) => {
  if (req.user?.rol !== 'admin') {
    return res.status(403).json({
      mensaje: 'Permisos insuficientes'
    });
  }

  next();
};

export const requireAdmin = esAdmin;
