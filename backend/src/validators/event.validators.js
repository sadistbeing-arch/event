import { z } from 'zod';

const httpUrl = z
  .string()
  .trim()
  .url()
  .refine((value) => /^https?:\/\//i.test(value), 'URL must use http or https');

const eventFields = {
  name: z.string().trim().min(2).max(150),
  description: z.string().trim().min(10).max(5000),
  category: z.string().trim().min(2).max(100),
  date: z.coerce.date(),
  startTime: z.string().trim().min(1),
  endTime: z.string().trim().min(1),
  venue: z.string().trim().max(250).default(''),
  mode: z.enum(['online', 'offline']),
  organizerName: z.string().trim().min(2).max(120),
  contactEmail: z.string().trim().email().toLowerCase(),
  contactPhone: z.string().trim().regex(/^[0-9]{10}$/, 'Contact number must be exactly 10 digits'),
  bannerUrl: httpUrl.optional().or(z.literal('')),
  logoUrl: httpUrl.optional().or(z.literal(''))
};

export const createEventSchema = z.object(eventFields);

export const updateEventSchema = z.object({
  ...Object.fromEntries(
    Object.entries(eventFields).map(([key, schema]) => [
      key,
      schema.optional()
    ])
  )
});

export const eventIdSchema = z.object({
  eventId: z.string().regex(/^[a-f\d]{24}$/i, 'Invalid event ID')
});
