import { body, param } from 'express-validator';

export const validarIdCancha = [
  param('id')
    .isMongoId()
    .withMessage('El ID de la cancha no es válido.')
];

export const reglasCancha = [
  body('nombre')
    .trim()
    .notEmpty()
    .withMessage('El nombre es obligatorio.')
    .isLength({ min: 3, max: 50 })
    .withMessage('El nombre debe tener entre 3 y 50 caracteres.'),
  body('tipo')
    .trim()
    .toUpperCase()
    .isIn(['F5', 'F7', 'F11'])
    .withMessage('El tipo debe ser F5, F7 o F11.'),
  body('superficie')
    .trim()
    .toLowerCase()
    .isIn(['sintetico', 'cesped'])
    .withMessage('La superficie debe ser sintetico o cesped.')
];