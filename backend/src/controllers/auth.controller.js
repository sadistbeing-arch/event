import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import  Organization  from '../models/Organization.js';
import { COOKIE_NAME } from '../middleware/auth.js';
import { ApiError, asyncHandler } from '../utils/http.js';

const BCRYPT_ROUNDS = 12;
// Compared against when the email is unknown, so "no such user" and "wrong password"
// take about the same time and can't be told apart by timing.
const DUMMY_HASH = bcrypt.hashSync('not-a-real-password', BCRYPT_ROUNDS);

const isProd = env.NODE_ENV === 'production';
// Production: frontend and API are on different domains, so the cookie must be
// SameSite=None (and therefore Secure). Development: Lax over plain http.
const cookieOptions = {
  httpOnly: true,
  secure: isProd,
  sameSite: isProd ? 'none' : 'lax',
  path: '/',
};

function startSession(res, org) {
  const token = jwt.sign({ sub: org.id }, env.JWT_SECRET, {
    algorithm: 'HS256',
    expiresIn: env.JWT_EXPIRES_IN,
  });
  // Cookie lifetime is taken from the token itself, so the two can never disagree
  const { exp } = jwt.decode(token);
  res.cookie(COOKIE_NAME, token, { ...cookieOptions, maxAge: exp * 1000 - Date.now() });
}

const send = (res, status, org) =>
  res.status(status).json({ success: true, data: { organization: org } });

// POST /api/auth/signup
export const signup = asyncHandler(async (req, res) => {
  const { name, email, phone, password, description, logoUrl } = req.body;

  if (await Organization.exists({ email })) {
    throw new ApiError(409, 'An account with this email already exists');
  }

  const passwordHash = await bcrypt.hash(password, BCRYPT_ROUNDS);
  // role is never taken from the request: new signups are always plain organizations
  const org = await Organization.create({ name, email, phone, passwordHash, description, logoUrl });

  startSession(res, org);
  send(res, 201, org);
});

// POST /api/auth/login
export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  const org = await Organization.findOne({ email }).select('+passwordHash');
  const passwordOk = await bcrypt.compare(password, org?.passwordHash ?? DUMMY_HASH);

  // Same message for unknown email and wrong password: don't reveal which emails exist
  if (!org || !passwordOk) throw new ApiError(401, 'Invalid email or password');
  // Checked only after the password is right, so it can't be used to probe accounts
  if (!org.isActive) throw new ApiError(403, 'This account has been deactivated');

  startSession(res, org);
  send(res, 200, org);
});

// POST /api/auth/logout
export const logout = (_req, res) => {
  res.clearCookie(COOKIE_NAME, cookieOptions);
  res.json({ success: true, data: null });
};

// GET /api/auth/me   (requireAuth has already loaded req.org)
export const me = (req, res) => send(res, 200, req.org);
