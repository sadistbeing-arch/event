import { z } from 'zod';

const sectionSchema = z.object({
  type: z.enum([
    'about',
    'schedule',
    'speakers',
    'sponsors',
    'venue',
    'faqs',
    'contact',
    'highlights'
  ]),
  title: z.string().trim().min(1).max(150),
  content: z.unknown().optional(),
  imageUrl: z.string().url().optional().or(z.literal('')),
  order: z.number().int().min(0)
});

export const updateLandingPageSchema = z.object({
  heading: z.string().trim().min(1).max(200).optional(),
  description: z.string().trim().max(5000).optional(),
  bannerUrl: z.string().url().optional().or(z.literal('')),
  sections: z.array(sectionSchema).max(30).optional(),
  theme: z.object({
    primaryColor: z.string().regex(/^#[0-9A-Fa-f]{6}$/).optional(),
    secondaryColor: z.string().regex(/^#[0-9A-Fa-f]{6}$/).optional(),
    font: z.string().trim().max(50).optional()
  }).optional()
});

export const landingPageEventIdSchema = z.object({
  eventId: z.string().regex(/^[a-f\d]{24}$/i, 'Invalid event ID')
});
