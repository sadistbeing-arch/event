
import { Router } from 'express';
import {
  createTicket,
  getTickets,
  updateTicket,
  deleteTicket,
} from '../controllers/ticket.controller.js';
import { requireAuth } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import {
  createTicketSchema,
  updateTicketSchema,
  ticketIdSchema
} from '../validators/ticket.validators.js';

import { eventIdSchema } from '../validators/event.validators.js';

const router = Router();

router.use(requireAuth);

router.post('/event/:eventId', validate({ params: eventIdSchema, body: createTicketSchema }), createTicket);
router.get('/event/:eventId', validate({ params: eventIdSchema }), getTickets);
router.patch('/:ticketId', validate({ params: ticketIdSchema, body: updateTicketSchema }), updateTicket);
router.delete('/:ticketId', validate({ params: ticketIdSchema }), deleteTicket);

export default router;
