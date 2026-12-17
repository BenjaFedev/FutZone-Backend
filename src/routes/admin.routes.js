import { Router } from 'express';
import { listarUsuarios, cambiarEstadoUsuario, obtenerResumen } from '../controllers/adminController.js';
import { validarIdUsuario, validarFiltroUsuarios } from '../middlewares/validateAdmin.js';
import { validateRequest } from '../middlewares/validateRequest.js';
import { autenticador } from '../middlewares/authMiddleware.js';
import { esAdmin } from '../middlewares/adminMiddleware.js';

const router = Router();

router.use(autenticador, esAdmin);

router.get('/resumen', obtenerResumen);
router.get('/usuarios', validarFiltroUsuarios, validateRequest, listarUsuarios);
router.patch('/usuarios/:id/estado', validarIdUsuario, validateRequest, cambiarEstadoUsuario);

export default router;