import { Router } from 'express';
import {
  obtenerDisponibilidad,
  crearReserva,
  listarMisReservas,
  cancelarReserva,
  listarReservasAdmin
} from '../controllers/bookingController.js';
import {
  validarIdReserva,
  validarDisponibilidad,
  validarFiltroReservas,
  reglasReserva
} from '../middlewares/validateBooking.js';
import { validateRequest } from '../middlewares/validateRequest.js';
import { autenticador } from '../middlewares/authMiddleware.js';
import { esAdmin } from '../middlewares/adminMiddleware.js';

const router = Router();

router.get('/disponibilidad/:canchaId', validarDisponibilidad, validateRequest, obtenerDisponibilidad);
router.get('/mias', autenticador, listarMisReservas);
router.get('/', autenticador, esAdmin, validarFiltroReservas, validateRequest, listarReservasAdmin);
router.post('/', autenticador, reglasReserva, validateRequest, crearReserva);
router.patch('/:id/cancelar', autenticador, validarIdReserva, validateRequest, cancelarReserva);

export default router;