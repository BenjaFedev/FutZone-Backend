import Booking from '../models/Booking.js';
import Field from '../models/Field.js';
import { HttpError } from '../utils/httpError.js';
import { fechaHoy, minutosAhora, sumarDias, generarTurnos } from '../utils/fechas.js';

const DIAS_MAXIMOS = 30;

const validarRangoFecha = (fecha) => {
  const hoy = fechaHoy();

  if (fecha < hoy || fecha > sumarDias(hoy, DIAS_MAXIMOS)) {
    throw new HttpError(400, `La fecha debe estar entre hoy y los próximos ${DIAS_MAXIMOS} días.`);
  }
};

export const obtenerDisponibilidad = async (req, res, next) => {
  try {
    const { canchaId } = req.params;
    const { fecha } = req.query;

    validarRangoFecha(fecha);

    const cancha = await Field.findOne({ _id: canchaId, activa: true });

    if (!cancha) {
      throw new HttpError(404, 'Cancha no encontrada.');
    }

    const reservas = await Booking.find({ cancha: canchaId, fecha, estado: 'confirmada' }).select('hora');
    const horasOcupadas = reservas.map((reserva) => reserva.hora);

    const esHoy = fecha === fechaHoy();
    const ahora = minutosAhora();

    const turnos = generarTurnos(cancha.apertura, cancha.cierre).map((hora) => {
      let estado = 'libre';

      if (horasOcupadas.includes(hora)) {
        estado = 'ocupado';
      } else if (esHoy && Number(hora.slice(0, 2)) * 60 <= ahora) {
        estado = 'pasado';
      }

      return { hora, estado };
    });

    res.status(200).json({ cancha: cancha.nombre, fecha, precioHora: cancha.precioHora, turnos });
  } catch (error) {
    next(error);
  }
};


export const crearReserva = async (req, res, next) => {
  try {
    const { cancha: canchaId, fecha, hora } = req.body;

    validarRangoFecha(fecha);

    if (fecha === fechaHoy() && Number(hora.slice(0, 2)) * 60 <= minutosAhora()) {
      throw new HttpError(400, 'Ese horario ya pasó, elegí otro.');
    }

    const cancha = await Field.findOne({ _id: canchaId, activa: true });

    if (!cancha) {
      throw new HttpError(404, 'Cancha no encontrada.');
    }

    if (!generarTurnos(cancha.apertura, cancha.cierre).includes(hora)) {
      throw new HttpError(400, 'Ese horario está fuera del horario de la cancha.');
    }

    try {
      const reserva = await Booking.create({
        usuario: req.user._id,
        cancha: canchaId,
        fecha,
        hora,
        precio: cancha.precioHora
      });

      res.status(201).json({ mensaje: '¡Reserva confirmada!', reserva });
    } catch (error) {
      if (error.code === 11000) {
        throw new HttpError(409, 'Ese horario ya fue reservado, elegí otro.');
      }

      throw error;
    }
  } catch (error) {
    next(error);
  }
};


export const listarMisReservas = async (req, res, next) => {
  try {
    const reservas = await Booking.find({ usuario: req.user._id })
      .populate('cancha', 'nombre tipo imagen')
      .sort({ fecha: -1, hora: -1 });

    res.status(200).json(reservas);
  } catch (error) {
    next(error);
  }
};


export const cancelarReserva = async (req, res, next) => {
  try {
    const { id } = req.params;

    const reserva = await Booking.findById(id);

    if (!reserva) {
      throw new HttpError(404, 'Reserva no encontrada.');
    }

    const esAdmin = req.user.rol === 'admin';
    const esDueno = reserva.usuario.toString() === req.user._id.toString();

    if (!esAdmin && !esDueno) {
      throw new HttpError(403, 'No podés cancelar una reserva de otro usuario.');
    }

    if (reserva.estado === 'cancelada') {
      throw new HttpError(400, 'La reserva ya está cancelada.');
    }

    if (!esAdmin) {
      const hoy = fechaHoy();
      const faltanMinutos = Number(reserva.hora.slice(0, 2)) * 60 - minutosAhora();

      if (reserva.fecha < hoy || (reserva.fecha === hoy && faltanMinutos < 120)) {
        throw new HttpError(400, 'Solo podés cancelar hasta 2 horas antes del turno. Comunicate con el complejo.');
      }
    }

    reserva.estado = 'cancelada';
    await reserva.save();

    res.status(200).json({ mensaje: 'Reserva cancelada con éxito.', reserva });
  } catch (error) {
    next(error);
  }
};


export const listarReservasAdmin = async (req, res, next) => {
  try {
    const { fecha, cancha, estado } = req.query;

    const filtro = {};

    if (fecha) filtro.fecha = fecha;
    if (cancha) filtro.cancha = cancha;
    if (estado) filtro.estado = estado;

    const reservas = await Booking.find(filtro)
      .populate('usuario', 'nombre apellido email telefono')
      .populate('cancha', 'nombre tipo')
      .sort({ fecha: 1, hora: 1 });

    res.status(200).json(reservas);
  } catch (error) {
    next(error);
  }
};