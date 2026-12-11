import { Router } from 'express';
import { authenticate } from '../middleware/auth';
import { cancelBooking, listMyBookings } from '../controllers/bookingController';

const router = Router();

router.use(authenticate);

router.get('/me', listMyBookings);
router.post('/:id/cancel', cancelBooking);

export default router;