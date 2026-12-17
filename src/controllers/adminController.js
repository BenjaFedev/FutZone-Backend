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

    const filtro = { eliminado: { $ne: true } };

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

export const obtenerUsuarioPorId = async (req, res, next) => {
  try {
    const { id } = req.params;

    const usuario = await User.findOne({ _id: id, eliminado: { $ne: true } });

    if (!usuario) {
      throw new HttpError(404, 'Usuario no encontrado.');
    }

    const reservas = await Booking.find({ usuario: id })
      .populate('cancha', 'nombre tipo')
      .sort({ fecha: -1, hora: -1 });

    res.status(200).json({ usuario, reservas });
  } catch (error) {
    next(error);
  }
};

export const cambiarEstadoUsuario = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (id === req.user._id.toString()) {
      throw new HttpError(400, 'No podés suspender tu propia cuenta.');
    }

    const usuario = await User.findById(id);

    if (!usuario || usuario.eliminado) {
      throw new HttpError(404, 'Usuario no encontrado.');
    }

    if (usuario.rol === 'admin') {
      throw new HttpError(400, 'No podés suspender a otro administrador.');
    }

    const usuarioActualizado = await User.findByIdAndUpdate(
      id,
      { activo: !usuario.activo },
      { new: true }
    );

    res.status(200).json({
      mensaje: usuarioActualizado.activo ? 'Usuario reactivado con éxito.' : 'Usuario suspendido con éxito.',
      usuario: usuarioActualizado
    });
  } catch (error) {
    next(error);
  }
};

export const eliminarUsuario = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (id === req.user._id.toString()) {
      throw new HttpError(400, 'No podés eliminar tu propia cuenta.');
    }

    const usuario = await User.findById(id);

    if (!usuario || usuario.eliminado) {
      throw new HttpError(404, 'Usuario no encontrado.');
    }

    if (usuario.rol === 'admin') {
      throw new HttpError(400, 'No podés eliminar a otro administrador.');
    }

    await User.findByIdAndUpdate(id, { eliminado: true, eliminadoEn: new Date(), activo: false });

    await Booking.updateMany(
      { usuario: id, estado: 'confirmada', fecha: { $gte: fechaHoy() } },
      { estado: 'cancelada' }
    );

    res.status(200).json({ mensaje: 'Usuario eliminado. Sus datos se borrarán definitivamente en 30 días.' });
  } catch (error) {
    next(error);
  }
};

export const obtenerResumen = async (req, res, next) => {
  try {
    const hoy = fechaHoy();

    const [reservasHoy, reservasProximas, canchasActivas, clientes, ventas] = await Promise.all([
      Booking.countDocuments({ fecha: hoy, estado: 'confirmada' }),
      Booking.countDocuments({ fecha: { $gt: hoy }, estado: 'confirmada' }),
      Field.countDocuments({ activa: true }),
      User.countDocuments({ rol: 'cliente', eliminado: { $ne: true } }),
      Order.find({ estado: 'aprobado' }).select('montoTotal')
    ]);

    const totalVentas = ventas.reduce((total, orden) => total + orden.montoTotal, 0);

    res.status(200).json({
      reservasHoy,
      reservasProximas,
      canchasActivas,
      clientes,
      cantidadVentas: ventas.length,
      totalVentas
    });
  } catch (error) {
    next(error);
  }
};