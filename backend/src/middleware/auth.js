import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import  Organization  from '../models/Organization.js';
import { ApiError, asyncHandler } from '../utils/http.js';

export const COOKIE_NAME = 'token';

// Verifies the JWT cookie, then loads the organization from the DB on every request,
// so deactivating an account (or deleting it) takes effect immediately.
// Sets req.org. Controllers must scope every query by req.org._id.
export const requireAuth = asyncHandler(async (req, _res, next) => {
  const token = req.cookies?.[COOKIE_NAME];
  if (!token) throw new ApiError(401, 'Authentication required');

  let payload;
  try {
    payload = jwt.verify(token, env.JWT_SECRET, { algorithms: ['HS256'] });
  } catch {
    throw new ApiError(401, 'Session expired or invalid. Please log in again.');
  }

  const org = await Organization.findById(payload.sub);
  if (!org) throw new ApiError(401, 'Account no longer exists');
  if (!org.isActive) throw new ApiError(403, 'This account has been deactivated');

  req.org = org;
  next();
});

// Use after requireAuth, e.g. router.use(requireAuth, requireRole('admin'))
export const requireRole = (...roles) => (req, _res, next) => {
  if (!req.org || !roles.includes(req.org.role)) {
    return next(new ApiError(403, 'You do not have permission to do this'));
  }
  next();
};
