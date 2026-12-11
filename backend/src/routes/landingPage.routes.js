
import { Router } from 'express';
import {
  getLandingPage,
  saveLandingPage,
  deleteLandingPage,
} from '../controllers/landingPage.controller.js';
import { requireAuth } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import {
  updateLandingPageSchema,
  landingPageEventIdSchema,
} from '../validators/landingPage.validators.js';

const router = Router();

router.use(requireAuth);

router.get('/:eventId', validate({ params: landingPageEventIdSchema }), getLandingPage);
router.put('/:eventId', validate({ params: landingPageEventIdSchema, body: updateLandingPageSchema }), saveLandingPage);
router.delete('/:eventId', validate({ params: landingPageEventIdSchema }), deleteLandingPage);

export default router;
