import { Router } from 'express';
import { health } from '../controllers/healthController.js';

const router = Router();
router.get('/health', health);

// Módulos funcionales: auth, canchas, reservas, productos, carrito, pagos y administración.
// Se incorporan por etapas para mantener endpoints y validaciones coherentes con el TP.

export default router;
