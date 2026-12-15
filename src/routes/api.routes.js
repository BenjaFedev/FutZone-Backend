
import { Router } from 'express';
import { body } from 'express-validator';
import { health } from '../controllers/healthController.js';
import {
  registerUser,
  verifyUser,
  resendVerificationCode,
  loginUser,
  logoutUser,
  getProfile
} from '../controllers/userController.js';
import { validateRequest } from '../middlewares/validateRequest.js';
import { autenticador } from '../middlewares/authMiddleware.js';
import fieldRoutes from './field.routes.js';

const router = Router();

router.get('/health', health);

const registerValidation = [
  body('nombre')
    .trim()
    .isLength({ min: 2, max: 50 })
    .withMessage('El nombre debe tener entre 2 y 50 letras.')
    .matches(/^[\p{L}]+(?:[ '-][\p{L}]+)*$/u)
    .withMessage('El nombre solo puede contener letras.'),

  body('apellido')
    .trim()
    .isLength({ min: 2, max: 50 })
    .withMessage('El apellido debe tener entre 2 y 50 letras.')
    .matches(/^[\p{L}]+(?:[ '-][\p{L}]+)*$/u)
    .withMessage('El apellido solo puede contener letras.'),

  body('email')
    .trim()
    .isEmail()
    .withMessage('Ingresá un email válido.')
    .normalizeEmail(),

  body('telefono')
    .matches(/^\d{13}$/)
    .withMessage('El teléfono debe tener exactamente 13 dígitos.'),

  body('password')
    .matches(/^.{8,40}$/)
    .withMessage('La contraseña debe tener entre 8 y 40 caracteres.')
];

const verifyValidation = [
  body('email')
    .trim()
    .isEmail()
    .withMessage('Ingresá un email válido.')
    .normalizeEmail(),

  body('codigo')
    .matches(/^\d{6}$/)
    .withMessage('El código debe tener exactamente 6 dígitos.')
];

const resendCodeValidation = [
  body('email')
    .trim()
    .isEmail()
    .withMessage('Ingresá un email válido.')
    .normalizeEmail()
];

const loginValidation = [
  body('email')
    .trim()
    .isEmail()
    .withMessage('Ingresá un email válido.')
    .normalizeEmail(),

  body('password')
    .notEmpty()
    .withMessage('Ingresá tu contraseña.')
];

router.post(
  '/usuarios/registro',
  registerValidation,
  validateRequest,
  registerUser
);

router.post(
  '/usuarios/verificar',
  verifyValidation,
  validateRequest,
  verifyUser
);

router.post(
  '/usuarios/reenviar-codigo',
  resendCodeValidation,
  validateRequest,
  resendVerificationCode
);

router.post(
  '/usuarios/login',
  loginValidation,
  validateRequest,
  loginUser
);

router.post('/usuarios/logout', logoutUser);

router.get('/usuarios/perfil', autenticador, getProfile);

router.use('/canchas', fieldRoutes);

export default router;
