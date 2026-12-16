import { Router } from 'express';
import { listarCanchas, obtenerCanchaPorId } from '../controllers/fieldController.js';
import { validarIdCancha } from '../middlewares/validateField.js';
import { validateRequest } from '../middlewares/validateRequest.js';

const router = Router();

router.get('/', listarCanchas);
router.get('/:id', validarIdCancha, validateRequest, obtenerCanchaPorId);

export default router;