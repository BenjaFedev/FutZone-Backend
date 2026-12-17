import { Router } from 'express';
import {
  listarCanchas,
  listarCanchasAdmin,
  obtenerCanchaPorId,
  crearCancha,
  editarCancha,
  cambiarEstadoCancha,
  eliminarCancha
} from '../controllers/fieldController.js';
import { validarIdCancha, reglasCancha } from '../middlewares/validateField.js';
import { validateRequest } from '../middlewares/validateRequest.js';
import { autenticador } from '../middlewares/authMiddleware.js';
import { esAdmin } from '../middlewares/adminMiddleware.js';
import { uploadImage } from '../config/multer.js';
import { manejarErroresMulter } from '../middlewares/handleMulterError.js';

const router = Router();

router.get('/', listarCanchas);
router.get('/admin', autenticador, esAdmin, listarCanchasAdmin);
router.get('/:id', validarIdCancha, validateRequest, obtenerCanchaPorId);

router.post(
  '/',
  autenticador,
  esAdmin,
  uploadImage.single('imagen'),
  manejarErroresMulter,
  reglasCancha,
  validateRequest,
  crearCancha
);

router.put(
  '/:id',
  autenticador,
  esAdmin,
  validarIdCancha,
  uploadImage.single('imagen'),
  manejarErroresMulter,
  reglasCancha,
  validateRequest,
  editarCancha
);

router.patch(
  '/:id/estado',
  autenticador,
  esAdmin,
  validarIdCancha,
  validateRequest,
  cambiarEstadoCancha
);

router.delete(
  '/:id',
  autenticador,
  esAdmin,
  validarIdCancha,
  validateRequest,
  eliminarCancha
);

export default router;