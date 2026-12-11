import { rateLimit } from 'express-rate-limit';
const tooMany = (message) => ({ success: false, error: { message } });

// Only FAILED logins count, so normal users are never locked out by successful logins.
export const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  skipSuccessfulRequests: true,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: tooMany('Too many failed login attempts. Try again in 15 minutes.'),
});

export const signupLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  limit: 10,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: tooMany('Too many sign-up attempts from this network. Try again later.'),
});
