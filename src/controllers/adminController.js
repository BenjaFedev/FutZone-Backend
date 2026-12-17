import User from '../models/User.js';
import Booking from '../models/Booking.js';
import Field from '../models/Field.js';
import Order from '../models/Order.js';
import { HttpError } from '../utils/httpError.js';
import { fechaHoy } from '../utils/fechas.js';

const escaparTexto = (texto) => texto.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

export const listarUsuarios = async (req, res, next) => {
  try {
    const { q, estado } = req.query;

    const filtro = {};

    if (q) {
      const busqueda = new RegExp(escaparTexto(q), 'i');
      filtro.$or = [{ nombre: busqueda }, { apellido: busqueda }, { email: busqueda }];
    }

    if (estado === 'activos') filtro.activo = true;
    if (estado === 'suspendidos') filtro.activo = false;

    const usuarios = await User.find(filtro).sort({ createdAt: -1 });

    res.status(200).json(usuarios);
  } catch (error) {
    next(error);
  }
};