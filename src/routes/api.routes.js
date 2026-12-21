
import { Router } from 'express';
import { body } from 'express-validator';
import { health } from '../controllers/healthController.js';
import chatbotRoutes from './chatbot.routes.js';

import {
  registerUser,
  verifyUser,
  resendVerificationCode,
  loginUser,
  logoutUser,
  getProfile,
  solicitarRecuperacionPassword,
  restablecerPassword,
  actualizarMiCuenta
} from '../controllers/userController.js';

import {
  getProducts,
  getAllProductsAdmin,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
  reactivateProduct,
  toggleProductFeatured
} from '../controllers/productController.js';

import {
  getCart,
  addCartItem,
  updateCartItem,
  removeCartItem,
  clearCart
} from '../controllers/cartController.js';

import {
  createOrder,
  getMyOrders,
  getAllOrders
} from '../controllers/orderController.js';

import { processOrderWebhook } from '../controllers/orderWebhookController.js';
import { validateRequest } from '../middlewares/validateRequest.js';
import { autenticador } from '../middlewares/authMiddleware.js';
import { esAdmin } from '../middlewares/adminMiddleware.js';
import { uploadImage } from '../config/multer.js';
import { reglasProducto } from '../middlewares/productValidation.js';
import { REGEX_PASSWORD, MENSAJE_PASSWORD } from '../utils/validaciones.js';

import fieldRoutes from './field.routes.js';
import bookingRoutes from './booking.routes.js';
import adminRoutes from './admin.routes.js';

const router = Router();
router.use('/chatbot', chatbotRoutes);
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
    .matches(REGEX_PASSWORD)
    .withMessage(MENSAJE_PASSWORD)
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

const recuperarPasswordValidation = [
  body('email')
    .trim()
    .isEmail()
    .withMessage('Ingresá un email válido.')
    .normalizeEmail()
];

const restablecerPasswordValidation = [
  body('token')
    .notEmpty()
    .withMessage('El token es obligatorio.'),

  body('email')
    .trim()
    .isEmail()
    .withMessage('Ingresá un email válido.')
    .normalizeEmail(),

  body('password')
    .matches(REGEX_PASSWORD)
    .withMessage(MENSAJE_PASSWORD)
];

const actualizarCuentaValidation = [
  body('nombre')
    .trim()
    .isLength({ min: 2, max: 50 })
    .withMessage('El nombre debe tener entre 2 y 50 caracteres.'),

  body('apellido')
    .trim()
    .isLength({ min: 2, max: 50 })
    .withMessage('El apellido debe tener entre 2 y 50 caracteres.'),

  body('email')
    .trim()
    .isEmail()
    .withMessage('Ingresá un email válido.')
    .normalizeEmail(),

  body('passwordActual')
    .optional()
    .isString(),

  body('passwordNueva')
    .optional()
    .matches(REGEX_PASSWORD)
    .withMessage(MENSAJE_PASSWORD)
];

const cartItemValidation = [
  body('productoId')
    .isMongoId()
    .withMessage('El ID del producto no es válido.'),

  body('cantidad')
    .isInt({ min: 1 })
    .withMessage('La cantidad debe ser un número entero mayor a cero.')
    .toInt(),

  body('talle')
    .optional({ values: 'null' })
    .isString()
    .withMessage('El talle no es válido.')
    .trim()
];

const cartQuantityValidation = [
  body('cantidad')
    .isInt({ min: 1 })
    .withMessage('La cantidad debe ser un número entero mayor a cero.')
    .toInt(),

  body('talle')
    .optional({ values: 'null' })
    .isString()
    .withMessage('El talle no es válido.')
    .trim()
];

router.get('/productos', getProducts);

router.get(
  '/productos/admin',
  autenticador,
  esAdmin,
  getAllProductsAdmin
);

router.get('/productos/:id', getProductById);

router.post(
  '/productos',
  autenticador,
  esAdmin,
  uploadImage.single('imagen'),
  reglasProducto,
  validateRequest,
  createProduct
);

router.put(
  '/productos/:id',
  autenticador,
  esAdmin,
  uploadImage.single('imagen'),
  reglasProducto,
  validateRequest,
  updateProduct
);

router.delete(
  '/productos/:id',
  autenticador,
  esAdmin,
  deleteProduct
);

router.patch(
  '/productos/:id/reactivar',
  autenticador,
  esAdmin,
  reactivateProduct
);

router.patch(
  '/productos/:id/destacado',
  autenticador,
  esAdmin,
  body('destacado')
    .isBoolean()
    .withMessage('El campo destacado debe ser booleano.'),
  validateRequest,
  toggleProductFeatured
);

router.get('/carrito', autenticador, getCart);

router.post(
  '/carrito/items',
  autenticador,
  cartItemValidation,
  validateRequest,
  addCartItem
);

router.patch(
  '/carrito/items/:productoId',
  autenticador,
  cartQuantityValidation,
  validateRequest,
  updateCartItem
);

router.delete(
  '/carrito/items/:productoId',
  autenticador,
  removeCartItem
);

router.delete('/carrito', autenticador, clearCart);

router.post('/ordenes', autenticador, createOrder);
router.get('/ordenes/mias', autenticador, getMyOrders);
router.get('/ordenes', autenticador, esAdmin, getAllOrders);
router.post('/ordenes/webhook', processOrderWebhook);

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

router.post(
  '/usuarios/recuperar-password',
  recuperarPasswordValidation,
  validateRequest,
  solicitarRecuperacionPassword
);

router.post(
  '/usuarios/restablecer-password',
  restablecerPasswordValidation,
  validateRequest,
  restablecerPassword
);

router.patch(
  '/usuarios/mi-cuenta',
  autenticador,
  actualizarCuentaValidation,
  validateRequest,
  actualizarMiCuenta
);

router.post('/usuarios/logout', logoutUser);
router.get('/usuarios/perfil', autenticador, getProfile);

router.use('/canchas', fieldRoutes);
router.use('/reservas', bookingRoutes);
router.use('/admin', adminRoutes);

export default router;
