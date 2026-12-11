import { z } from 'zod';

export const createRegistrationSchema = z.object({
  ticketCategoryId: z.string().regex(/^[a-f\d]{24}$/i, 'Invalid ticket category ID'),
  answers: z.record(z.string(), z.unknown())
});

export const registrationIdSchema = z.object({
  registrationId: z.string().regex(/^[a-f\d]{24}$/i, 'Invalid registration ID')
});

export const participantQuerySchema = z.object({
  search: z.string().trim().max(100).optional(),
  ticketCategoryId: z.string().regex(/^[a-f\\d]{24}$/i).optional(),
  startDate: z.coerce.date().optional(),
  endDate: z.coerce.date().optional(),
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().positive().max(100).default(20)
}).superRefine((query, ctx) => {
  if (query.startDate && query.endDate && query.endDate < query.startDate) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      path: ['endDate'],
      message: 'End date must be on or after start date'
    });
  }
});

export const publicEventSlugSchema = z.object({
  slug: z.string().trim().min(1).max(180).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/)
});
