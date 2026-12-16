import Field from '../models/Field.js';
import { HttpError } from '../utils/httpError.js';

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

export const obtenerCanchaPorId = async (req, res, next) => {
  try {
    const { id } = req.params;

    const cancha = await Field.findOne({ _id: id, activa: true });

    if (!cancha) {
      throw new HttpError(404, 'Cancha no encontrada.');
    }

    res.status(200).json(cancha);
  } catch (error) {
    next(error);
  }
};