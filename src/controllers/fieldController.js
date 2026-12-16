import Field from '../models/Field.js';
import { HttpError } from '../utils/httpError.js';
import { subirImagenCloudinary } from '../utils/cloudinaryImage.js';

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