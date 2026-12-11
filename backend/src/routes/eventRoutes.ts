import { Router } from 'express';
import { authenticate, requireAdmin } from '../middleware/auth';
import { createEvent } from '../controllers/eventController';

const router = Router();

router.post('/', authenticate, requireAdmin, createEvent);

export default router;