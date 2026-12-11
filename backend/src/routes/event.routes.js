
import { Router } from 'express';
import {
  createEvent,
  getEvents,
  getEvent,
  updateEvent,
  deleteEvent,
  publishEvent,
  unpublishEvent
} from '../controllers/event.controller.js';
import { requireAuth } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import {
  createEventSchema,
  updateEventSchema,
  eventIdSchema,
} from '../validators/event.validators.js';

const router = Router();

router.use(requireAuth);
router.patch('/:eventId/publish', validate({ params: eventIdSchema }), publishEvent);
router.patch('/:eventId/unpublish', validate({ params: eventIdSchema }), unpublishEvent);

router.post('/', validate({ body: createEventSchema }), createEvent);
router.get('/', getEvents);
router.get('/:eventId', validate({ params: eventIdSchema }), getEvent);
router.patch('/:eventId', validate({ params: eventIdSchema, body: updateEventSchema }), updateEvent);
router.delete('/:eventId', validate({ params: eventIdSchema }), deleteEvent);

export default router;
