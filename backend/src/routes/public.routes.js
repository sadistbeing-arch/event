
import { Router } from 'express';
import { getPublicEvent } from '../controllers/public.controller.js';
import { registerForEvent } from '../controllers/registration.controller.js';
import { validate } from '../middleware/validate.js';
import { createRegistrationSchema, publicEventSlugSchema } from '../validators/registration.validators.js';

const router = Router();

router.get(
  '/events/:slug',
  validate({ params: publicEventSlugSchema }),
  getPublicEvent
);

router.post(
  '/events/:slug/register',
  validate({
    params: publicEventSlugSchema,
    body: createRegistrationSchema
  }),
  registerForEvent
);

export default router;
