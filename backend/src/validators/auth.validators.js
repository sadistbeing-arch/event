import { z } from 'zod';

const msg = (label) => ({
  required_error: `${label} is required`,
  invalid_type_error: `${label} must be text`,
});

const email = z
  .string(msg('Email'))
  .trim()
  .toLowerCase()
  .max(254, 'Email is too long')
  .email('Enter a valid email address');

// Accepts "+91 98765-43210" style input, stores digits with optional leading +
const phone = z
  .string(msg('Phone'))
  .trim()
  .transform((s) => s.replace(/[\s\-()]/g, ''))
  .pipe(z.string().regex(/^\+?\d{7,15}$/, 'Enter a valid phone number (7 to 15 digits)'));

// z.string().url() accepts "javascript:..." too, so restrict to http(s)
const httpUrl = z
  .string()
  .trim()
  .max(500)
  .url('Must be a valid URL')
  .refine((u) => /^https?:\/\//i.test(u), 'URL must start with http:// or https://');

export const signupSchema = z.object({
  name: z
    .string(msg('Organization name'))
    .trim()
    .min(2, 'Organization name must be at least 2 characters')
    .max(120, 'Organization name is too long'),
  email,
  phone,
  password: z
    .string(msg('Password'))
    .min(8, 'Password must be at least 8 characters')
    .max(72, 'Password must be at most 72 characters') // bcrypt ignores everything past 72 bytes
    .regex(/[A-Za-z]/, 'Password must contain a letter')
    .regex(/\d/, 'Password must contain a number'),
  description: z.string().trim().max(1000, 'Description is too long').default(''),
  logoUrl: z.union([httpUrl, z.literal('')]).default(''),
  // Anything else (role, isActive...) is stripped by Zod, so it can't be set from outside.
});

export const loginSchema = z.object({
  email,
  password: z.string(msg('Password')).min(1, 'Password is required').max(128),
});
