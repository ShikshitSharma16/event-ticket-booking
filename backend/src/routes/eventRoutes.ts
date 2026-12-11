import { Router } from 'express';
import { authenticate, requireAdmin } from '../middleware/auth';
import { createEvent, listEvents, searchEvents } from '../controllers/eventController';

const router = Router();

// Every events endpoint requires a logged-in user.
router.use(authenticate);

router.get('/', listEvents);
router.get('/search', searchEvents);
router.post('/', requireAdmin, createEvent);

export default router;