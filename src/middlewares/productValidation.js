
import { body } from 'express-validator';

export const reglasProducto = [
  body('nombre')
    .trim()
    .isLength({ min: 3, max: 80 })
    .withMessage('El nombre debe tener entre 3 y 80 caracteres.'),

  body('descripcion')
    .trim()
    .isLength({ min: 10, max: 500 })
    .withMessage('La descripción debe tener entre 10 y 500 caracteres.'),

  body('precio')
    .isFloat({ gt: 0 })
    .withMessage('El precio debe ser mayor que cero.')
    .toFloat(),

  body('stock')
    .isInt({ min: 0 })
    .withMessage('El stock debe ser un número entero mayor o igual a cero.')
    .toInt(),

  body('categoria')
    .isIn(['indumentaria', 'pelotas', 'bebidas', 'accesorios'])
    .withMessage('La categoría seleccionada no es válida.')
];
