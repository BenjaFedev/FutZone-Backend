import { body } from 'express-validator';
import { CATEGORIAS, TALLES, usaTalles } from '../utils/validaciones.js';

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

  body('categoria')
    .isIn(CATEGORIAS)
    .withMessage('La categoría seleccionada no es válida.'),

  body('stock')
    .if((_valor, { req }) => !usaTalles(req.body.categoria))
    .isInt({ min: 0 })
    .withMessage('El stock debe ser un número entero mayor o igual a cero.')
    .toInt(),

  body('stockTalles')
    .if((_valor, { req }) => usaTalles(req.body.categoria))
    .customSanitizer((valor) => {
      if (typeof valor !== 'string') return valor;

      try {
        return JSON.parse(valor);
      } catch {
        return null;
      }
    })
    .custom((valor, { req }) => {
      if (!valor || typeof valor !== 'object' || Array.isArray(valor)) {
        throw new Error('Indicá el stock de cada talle.');
      }

      const tallesValidos = TALLES[req.body.categoria];

      Object.entries(valor).forEach(([talle, cantidad]) => {
        if (!tallesValidos.includes(talle)) {
          throw new Error(`El talle ${talle} no corresponde a la categoría.`);
        }

        if (!Number.isInteger(Number(cantidad)) || Number(cantidad) < 0) {
          throw new Error(`El stock del talle ${talle} debe ser un número entero mayor o igual a cero.`);
        }
      });

      return true;
    })
    .customSanitizer((valor) => {
      if (!valor || typeof valor !== 'object') return valor;
      return Object.fromEntries(Object.entries(valor).map(([talle, cantidad]) => [talle, Number(cantidad)]));
    })
];
