import { param } from 'express-validator';

export const validarIdCancha = [
  param('id')
    .isMongoId()
    .withMessage('El ID de la cancha no es válido.')
];