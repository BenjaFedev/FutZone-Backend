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