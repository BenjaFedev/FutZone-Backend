import { Router } from 'express';
import {
  listarUsuarios,
  obtenerUsuarioPorId,
  cambiarEstadoUsuario,
  eliminarUsuario,
  obtenerResumen
} from '../controllers/adminController.js';
import { validarIdUsuario, validarFiltroUsuarios } from '../middlewares/validateAdmin.js';
import { validateRequest } from '../middlewares/validateRequest.js';
import { autenticador } from '../middlewares/authMiddleware.js';
import { esAdmin } from '../middlewares/adminMiddleware.js';

const router = Router();

router.use(autenticador, esAdmin);

router.get('/resumen', obtenerResumen);
router.get('/usuarios', validarFiltroUsuarios, validateRequest, listarUsuarios);
router.get('/usuarios/:id', validarIdUsuario, validateRequest, obtenerUsuarioPorId);
router.patch('/usuarios/:id/estado', validarIdUsuario, validateRequest, cambiarEstadoUsuario);
router.delete('/usuarios/:id', validarIdUsuario, validateRequest, eliminarUsuario);

export default router;