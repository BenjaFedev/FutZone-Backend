import { body, param, query } from 'express-validator';

const formatoFecha = /^\d{4}-\d{2}-\d{2}$/;
const formatoHora = /^([01]\d|2[0-3]):00$/;

export const validarIdReserva = [
  param('id')
    .isMongoId()
    .withMessage('El ID de la reserva no es válido.')
];

export const validarDisponibilidad = [
  param('canchaId')
    .isMongoId()
    .withMessage('El ID de la cancha no es válido.'),
  query('fecha')
    .matches(formatoFecha)
    .withMessage('La fecha debe tener formato AAAA-MM-DD.')
];

export const validarFiltroReservas = [
  query('fecha')
    .optional()
    .matches(formatoFecha)
    .withMessage('La fecha debe tener formato AAAA-MM-DD.'),
  query('cancha')
    .optional()
    .isMongoId()
    .withMessage('El ID de la cancha no es válido.'),
  query('estado')
    .optional()
    .isIn(['confirmada', 'cancelada'])
    .withMessage('El estado debe ser confirmada o cancelada.')
];

export const reglasReserva = [
  body('cancha')
    .isMongoId()
    .withMessage('La cancha no es válida.'),
  body('fecha')
    .matches(formatoFecha)
    .withMessage('La fecha debe tener formato AAAA-MM-DD.'),
  body('hora')
    .matches(formatoHora)
    .withMessage('La hora debe tener formato HH:00, por ejemplo 20:00.')
];