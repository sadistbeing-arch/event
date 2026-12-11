
import { Router } from 'express';
import {
  registerForEvent,
  getRegistrations,
  getRegistration,
} from '../controllers/registration.controller.js';
import { requireAuth } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import {
  createRegistrationSchema,
  registrationIdSchema,
  participantQuerySchema,
  publicEventSlugSchema,
} from '../validators/registration.validators.js';

const router = Router();

router.post('/public/:slug', validate({
  params: publicEventSlugSchema,
  body: createRegistrationSchema,
}), registerForEvent);

router.get('/event/:eventId', requireAuth, validate({
  query: participantQuerySchema,
}), getRegistrations);

router.get('/:registrationId', requireAuth, validate({
  params: registrationIdSchema,
}), getRegistration);

export default router;
