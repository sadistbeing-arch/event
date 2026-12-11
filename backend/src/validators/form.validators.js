import { z } from 'zod';

const fieldSchema = z.object({
  name: z.string().trim().min(1).max(100).regex(/^[A-Za-z][A-Za-z0-9_]*$/),
  label: z.string().trim().min(1).max(150),
  type: z.enum([
    'text',
    'textarea',
    'email',
    'phone',
    'number',
    'dropdown',
    'radio',
    'checkbox',
    'date'
  ]),
  required: z.boolean().default(false),
  options: z.array(z.string().trim().min(1).max(100)).max(50).default([]),
  order: z.number().int().min(0)
}).superRefine((field, ctx) => {
  const needsOptions = ['dropdown', 'radio', 'checkbox'].includes(field.type);

  if (needsOptions && field.options.length === 0) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      path: ['options'],
      message: 'Options are required for dropdown, radio and checkbox fields'
    });
  }

  if (!needsOptions && field.options.length > 0) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      path: ['options'],
      message: 'Options are only allowed for dropdown, radio and checkbox fields'
    });
  }
});

export const createFormSchema = z.object({
  title: z.string().trim().min(1).max(150).default('Registration Form'),
  fields: z.array(fieldSchema).min(1).max(50)
}).superRefine((form, ctx) => {
  const names = form.fields.map((field) => field.name);

  if (new Set(names).size !== names.length) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      path: ['fields'],
      message: 'Field names must be unique'
    });
  }
});

export const updateFormSchema = z.object({
  title: z.string().trim().min(1).max(150).optional(),
  fields: z.array(fieldSchema).min(1).max(50).optional()
}).superRefine((form, ctx) => {
  if (!form.fields) return;

  const names = form.fields.map((field) => field.name);

  if (new Set(names).size !== names.length) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      path: ['fields'],
      message: 'Field names must be unique'
    });
  }
});

export const formEventIdSchema = z.object({
  eventId: z.string().regex(/^[a-f\\d]{24}$/i, 'Invalid event ID')
});
