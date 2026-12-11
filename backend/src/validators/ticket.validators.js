import { z } from 'zod';

const ticketFields = {
  name: z.string().trim().min(2).max(100),
  description: z.string().trim().max(500).default(''),
  quantity: z.number().int().positive(),
  registrationStart: z.coerce.date(),
  registrationEnd: z.coerce.date()
};

export const createTicketSchema = z.object(ticketFields).superRefine((ticket, ctx) => {
  if (ticket.registrationEnd <= ticket.registrationStart) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      path: ['registrationEnd'],
      message: 'Registration end must be after registration start'
    });
  }
});

export const updateTicketSchema = z.object({
  name: ticketFields.name.optional(),
  description: ticketFields.description.optional(),
  quantity: ticketFields.quantity.optional(),
  registrationStart: ticketFields.registrationStart.optional(),
  registrationEnd: ticketFields.registrationEnd.optional()
});

export const ticketIdSchema = z.object({
  ticketId: z.string().regex(/^[a-f\d]{24}$/i, 'Invalid ticket ID')
});

export const ticketEventIdSchema = z.object({
  eventId: z.string().regex(/^[a-f\d]{24}$/i, 'Invalid event ID')
});
