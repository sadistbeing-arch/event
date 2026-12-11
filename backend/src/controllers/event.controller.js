
import Event from '../models/Event.js';
import LandingPage from '../models/LandingPage.js';
import RegistrationForm from '../models/RegistrationForm.js';
import Ticket from '../models/Ticket.js';
import { asyncHandler,  ApiError } from '../utils/http.js';

const createSlug = (name, id) => {
  const base = name
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 100);

  return `${base || 'event'}-${String(id).slice(-6)}`;
};

export const createEvent = asyncHandler(async (req, res) => {
  const event = await Event.create({
    ...req.body,
    organization: req.org._id
  });

  res.status(201).json({ success: true, event });
});

export const getEvents = asyncHandler(async (req, res) => {
  const events = await Event.find({
    organization: req.org._id
  }).sort({ createdAt: -1 });

  res.json({ success: true, events });
});

export const getEvent = asyncHandler(async (req, res) => {
  const event = await Event.findOne({
    _id: req.params.eventId,
    organization: req.org._id
  });

  if (!event) throw new ApiError(404, 'Event not found');

  res.json({ success: true, event });
});

export const updateEvent = asyncHandler(async (req, res) => {
  const event = await Event.findOneAndUpdate(
    {
      _id: req.params.eventId,
      organization: req.org._id
    },
    { $set: req.body },
    { new: true, runValidators: true }
  );

  if (!event) throw new ApiError(404, 'Event not found');

  res.json({ success: true, event });
});

export const publishEvent = asyncHandler(async (req, res) => {
  const event = await Event.findOne({
    _id: req.params.eventId,
    organization: req.org._id
  });

  if (!event) throw new ApiError(404, 'Event not found');

  const [page, form, ticket] = await Promise.all([
    LandingPage.findOne({ event: event._id }),
    RegistrationForm.findOne({ event: event._id, isActive: true }),
    Ticket.findOne({
      event: event._id,
      isActive: true,
      $expr: { $lt: ['$sold', '$quantity'] }
    })
  ]);

  if (!page) throw new ApiError(400, 'Save the landing page before publishing');
  if (!form || form.fields.length === 0) {
    throw new ApiError(400, 'Create a registration form before publishing');
  }
  if (!ticket) {
    throw new ApiError(400, 'Add at least one available ticket category before publishing');
  }

  if (!event.slug) {
    event.slug = createSlug(event.name, event._id);
  }

  event.status = 'published';
  await event.save();

  res.json({ success: true, event });
});

export const unpublishEvent = asyncHandler(async (req, res) => {
  const event = await Event.findOne({
    _id: req.params.eventId,
    organization: req.org._id
  });

  if (!event) throw new ApiError(404, 'Event not found');

  event.status = 'draft';
  await event.save();

  res.json({ success: true, event });
});

export const deleteEvent = asyncHandler(async (req, res) => {
  const event = await Event.findOneAndDelete({
    _id: req.params.eventId,
    organization: req.org._id
  });

  if (!event) throw new ApiError(404, 'Event not found');

  res.json({ success: true, message: 'Event deleted' });
});
