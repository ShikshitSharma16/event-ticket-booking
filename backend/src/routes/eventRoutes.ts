import { Router } from 'express';
import { authenticate, requireAdmin } from '../middleware/auth';
import {
  addSeats,
  createEvent,
  deleteEvent,
  listEvents,
  searchEvents,
  updateEvent,
} from '../controllers/eventController';
import { bookTickets } from '../controllers/bookingController';

const router = Router();

// Every events endpoint requires a logged-in user.
router.use(authenticate);

router.get('/', listEvents);
router.get('/search', searchEvents); // must stay above "/:id" routes
router.post('/', requireAdmin, createEvent);
router.put('/:id', requireAdmin, updateEvent);
router.delete('/:id', requireAdmin, deleteEvent);
router.post('/:id/book', bookTickets);
router.post('/:id/add-seats', requireAdmin, addSeats);

export default router;