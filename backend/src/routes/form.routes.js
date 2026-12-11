
import { Router } from 'express';
import {
  getRegistrationForm,
  saveRegistrationForm,
  deleteRegistrationForm,
} from '../controllers/form.controller.js';
import { requireAuth } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { updateFormSchema } from '../validators/form.validators.js';
import { eventIdSchema } from '../validators/event.validators.js';

const router = Router();

router.use(requireAuth);

router.get('/:eventId', validate({ params: eventIdSchema }), getRegistrationForm);
router.put('/:eventId', validate({ params: eventIdSchema, body: updateFormSchema }), saveRegistrationForm);
router.delete('/:eventId', validate({ params: eventIdSchema }), deleteRegistrationForm);

export default router;
