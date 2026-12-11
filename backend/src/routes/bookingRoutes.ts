import { Router } from 'express';
import { authenticate } from '../middleware/auth';
import { listMyBookings } from '../controllers/bookingController';

const router = Router();

router.use(authenticate);

router.get('/me', listMyBookings);

export default router;