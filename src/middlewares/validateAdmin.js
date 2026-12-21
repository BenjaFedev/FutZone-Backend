import { param, query } from 'express-validator';

export const validarIdUsuario = [
  param('id')
    .isMongoId()
    .withMessage('El ID del usuario no es válido.')
];

export const validarFiltroUsuarios = [
  query('estado')
    .optional()
    .isIn(['activos', 'suspendidos'])
    .withMessage('El estado debe ser activos o suspendidos.'),
  query('q')
    .optional()
    .trim()
    .isLength({ max: 50 })
    .withMessage('La búsqueda no puede superar los 50 caracteres.')
];