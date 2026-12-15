import { Router } from 'express';
import { listarCanchas } from '../controllers/fieldController.js';

const router = Router();

router.get('/', listarCanchas);

export default router;