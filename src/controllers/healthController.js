import mongoose from 'mongoose';

export const health = (_req, res) => res.status(200).json({
  mensaje: 'API FutZone funcionando',
  estado: 'ok',
  baseDatos: mongoose.connection.readyState === 1 ? 'conectada' : 'desconectada'
});
