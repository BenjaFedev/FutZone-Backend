import { Router } from 'express';
import { listarCanchas, obtenerCanchaPorId, crearCancha } from '../controllers/fieldController.js';
import { validarIdCancha, reglasCancha } from '../middlewares/validateField.js';
import { validateRequest } from '../middlewares/validateRequest.js';
import { autenticador } from '../middlewares/authMiddleware.js';
import { esAdmin } from '../middlewares/adminMiddleware.js';
import { uploadImage } from '../config/multer.js';
import { manejarErroresMulter } from '../middlewares/handleMulterError.js';

const router = Router();

router.get('/', listarCanchas);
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

export default router;