import Field from '../models/Field.js';
import Booking from '../models/Booking.js';
import { HttpError } from '../utils/httpError.js';
import { subirImagenCloudinary, borrarImagenCloudinary } from '../utils/cloudinaryImage.js';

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

export const crearCancha = async (req, res, next) => {
  try {
    if (!req.file) {
      throw new HttpError(400, 'La imagen de la cancha es obligatoria.');
    }

    const { nombre, tipo, superficie, precioHora, apertura, cierre, techada, descripcion } = req.body;

    const canchaExistente = await Field.findOne({ nombre });

    if (canchaExistente) {
      throw new HttpError(409, 'Ya existe una cancha con ese nombre.');
    }

    const imagenSubida = await subirImagenCloudinary(req.file.buffer, 'futzone/canchas');

    const nuevaCancha = await Field.create({
      nombre,
      tipo,
      superficie,
      precioHora,
      apertura,
      cierre,
      techada,
      descripcion,
      imagen: imagenSubida.secure_url,
      imagenId: imagenSubida.public_id
    });

    res.status(201).json({ mensaje: 'Cancha creada con éxito.', cancha: nuevaCancha });
  } catch (error) {
    next(error);
  }
};

export const editarCancha = async (req, res, next) => {
  try {
    const { id } = req.params;

    const cancha = await Field.findById(id);

    if (!cancha) {
      throw new HttpError(404, 'Cancha no encontrada.');
    }

    const { nombre, tipo, superficie, precioHora, apertura, cierre, techada, descripcion } = req.body;

    const nombreEnUso = await Field.findOne({ nombre, _id: { $ne: id } });

    if (nombreEnUso) {
      throw new HttpError(409, 'Ya existe otra cancha con ese nombre.');
    }

    cancha.nombre = nombre;
    cancha.tipo = tipo;
    cancha.superficie = superficie;
    cancha.precioHora = precioHora;
    cancha.apertura = apertura;
    cancha.cierre = cierre;
    cancha.descripcion = descripcion;

    if (techada !== undefined) {
      cancha.techada = techada;
    }

    if (req.file) {
      const imagenSubida = await subirImagenCloudinary(req.file.buffer, 'futzone/canchas');

      await borrarImagenCloudinary(cancha.imagenId);

      cancha.imagen = imagenSubida.secure_url;
      cancha.imagenId = imagenSubida.public_id;
    }

    await cancha.save();

    res.status(200).json({ mensaje: 'Cancha actualizada con éxito.', cancha });
  } catch (error) {
    next(error);
  }
};

export const cambiarEstadoCancha = async (req, res, next) => {
  try {
    const { id } = req.params;

    const cancha = await Field.findById(id);

    if (!cancha) {
      throw new HttpError(404, 'Cancha no encontrada.');
    }

    cancha.activa = !cancha.activa;

    await cancha.save();

    const mensaje = cancha.activa ? 'Cancha activada con éxito.' : 'Cancha desactivada con éxito.';

    res.status(200).json({ mensaje, cancha });
  } catch (error) {
    next(error);
  }
};

export const eliminarCancha = async (req, res, next) => {
  try {
    const { id } = req.params;

    const cancha = await Field.findById(id);

    if (!cancha) {
      throw new HttpError(404, 'Cancha no encontrada.');
    }

    const hoy = new Date().toLocaleDateString('en-CA', { timeZone: 'America/Argentina/Tucuman' });

    const reservasFuturas = await Booking.countDocuments({
      cancha: id,
      estado: 'confirmada',
      fecha: { $gte: hoy }
    });

    if (reservasFuturas > 0) {
      throw new HttpError(409, `La cancha tiene ${reservasFuturas} reservas próximas. Desactivala en lugar de eliminarla.`);
    }

    await borrarImagenCloudinary(cancha.imagenId);

    await cancha.deleteOne();

    res.status(200).json({ mensaje: 'Cancha eliminada con éxito.' });
  } catch (error) {
    next(error);
  }
};

export const listarCanchasAdmin = async (req, res, next) => {
  try {
    const { tipo, estado } = req.query;

    const filtro = {};

    if (tipo) {
      filtro.tipo = tipo.toUpperCase();
    }

    if (estado === 'activas') {
      filtro.activa = true;
    }

    if (estado === 'inactivas') {
      filtro.activa = false;
    }

    const canchas = await Field.find(filtro).sort({ nombre: 1 });

    res.status(200).json(canchas);
  } catch (error) {
    next(error);
  }
};