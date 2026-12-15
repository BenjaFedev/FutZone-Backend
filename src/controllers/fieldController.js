import Field from '../models/Field.js';

export const listarCanchas = async (req, res, next) => {
  try {
    const { tipo } = req.query;

    const filtro = { activa: true };

    if (tipo) {
      filtro.tipo = tipo.toUpperCase();
    }

    const canchas = await Field.find(filtro).sort({ nombre: 1 });

    res.status(200).json(canchas);
  } catch (error) {
    next(error);
  }
};