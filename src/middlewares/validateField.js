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
    .bail()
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
    .withMessage('La superficie debe ser sintetico o cesped.'),
  body('precioHora')
    .isFloat({ min: 1 })
    .withMessage('El precio por hora debe ser un número mayor a 0.')
    .toFloat(),
  body('apertura')
    .matches(/^([01]\d|2[0-3]):00$/)
    .withMessage('La apertura debe tener formato HH:00, por ejemplo 09:00.'),
  body('cierre')
    .matches(/^([01]\d|2[0-3]):00$/)
    .withMessage('El cierre debe tener formato HH:00, por ejemplo 23:00.')
    .bail()
    .custom((cierre, { req }) => cierre > req.body.apertura)
    .withMessage('El cierre debe ser posterior a la apertura.'),
  body('techada')
    .optional()
    .isBoolean()
    .withMessage('Techada debe ser true o false.')
    .toBoolean(),
  body('descripcion')
    .trim()
    .isLength({ min: 10, max: 500 })
    .withMessage('La descripción debe tener entre 10 y 500 caracteres.')
];