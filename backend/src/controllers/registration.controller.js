import mongoose from 'mongoose';
import Event from '../models/Event.js';
import Ticket from '../models/Ticket.js';
import RegistrationForm from '../models/RegistrationForm.js';
import Registration from '../models/Registration.js';
import { asyncHandler,  ApiError } from '../utils/http.js';

export const registerForEvent = asyncHandler(async (req, res) => {
  const event = await Event.findOne({
    slug: req.params.slug,
    status: 'published',
  });

  if (!event) throw new ApiError(404, 'Event not found');

  const ticket = await Ticket.findOne({
    _id: req.body.ticketCategoryId,
    event: event._id,
  });

  if (!ticket) throw new ApiError(404, 'Ticket category not found');
  if (!ticket.isActive) {
  throw new ApiError(400, 'This ticket category is inactive');
  }

  const now = new Date();

  if (ticket.salesStart && now < ticket.salesStart) {
    throw new ApiError(400, 'Registration has not opened for this ticket');
  }

  if (ticket.salesEnd && now > ticket.salesEnd) {
    throw new ApiError(400, 'Registration has closed for this ticket');
  }

  const form = await RegistrationForm.findOne({ event: event._id });
  const answers = req.body.answers || {};

  if (form) {
    
      for (const field of form.fields) {
        const value = answers[field.name];

        const empty =
          value === undefined ||
          value === null ||
          value === '' ||
          (Array.isArray(value) && value.length === 0);

        if (field.required && empty) {
          throw new ApiError(400, `${field.label} is required`);
        }

        if (value === undefined || empty) continue;

        if (
          ['dropdown', 'radio'].includes(field.type) &&
          !field.options.includes(value)
        ) {
          throw new ApiError(400, `Invalid value for ${field.label}`);
        }

        if (
          field.type === 'checkbox' &&
          (!Array.isArray(value) ||
            value.some((item) => !field.options.includes(item)))
        ) {
          throw new ApiError(400, `Invalid value for ${field.label}`);
        }
      }

  }

  const session = await mongoose.startSession();

  try {
    let registration;

    await session.withTransaction(async () => {
      const updatedTicket = await Ticket.findOneAndUpdate(
        {
          _id: ticket._id,
          event: event._id,
          $expr: { $lt: ['$sold', '$quantity'] },
          isActive: true,
        },
        { $inc: { sold: 1 } },
        { new: true, session }
      );

      if (!updatedTicket) throw new ApiError(409, 'This ticket category is sold out');

      [registration] = await Registration.create([{
        event: event._id,
        ticket: ticket._id,
        organization: event.organization,
        answers,
      }], { session });
    });

    res.status(201).json({ success: true, registration });
  } finally {
    await session.endSession();
  }
});


export const getRegistrations = asyncHandler(async (req, res) => {
  const event = await Event.findOne({
    _id: req.params.eventId,
    organization: req.org._id,
  });

  if (!event) throw new ApiError(404, 'Event not found');

  const query = res.locals.validatedQuery || req.query;
  const page = Number(query.page || 1);
  const limit = Number(query.limit || 20);
  const filter = { event: event._id };

  if (query.ticketCategoryId) {
    filter.ticket = query.ticketCategoryId;
  }

  if (query.startDate || query.endDate) {
    filter.createdAt = {};

    if (query.startDate) {
      filter.createdAt.$gte = query.startDate;
    }

    if (query.endDate) {
      const endDate = new Date(query.endDate);
      endDate.setHours(23, 59, 59, 999);
      filter.createdAt.$lte = endDate;
    }
  }

  if (query.search) {
    const search = query.search.replace(
      /[.*+?^${}()|[\]\\]/g,
      '\\$&'
    );

    const form = await RegistrationForm.findOne({
      event: event._id,
    });

    const searchableFields = (form?.fields || [])
      .filter((field) =>
        field.type === 'email' ||
        /name/i.test(`${field.name} ${field.label}`)
      )
      .map((field) => field.name)
      .filter((name) => name && !name.includes('.'));

    const fields = [...new Set([
      ...searchableFields,
      'fullName',
      'email',
    ])];

    filter.$or = fields.map((field) => ({
      [`answers.${field}`]: {
        $regex: search,
        $options: 'i',
      },
    }));
  }

  const registrations = await Registration.find(filter)
    .populate('ticket', 'name')
    .sort({ createdAt: -1 })
    .skip((page - 1) * limit)
    .limit(limit);

  const total = await Registration.countDocuments(filter);

  res.json({
    success: true,
    registrations,
    pagination: {
      page,
      limit,
      total,
      pages: Math.ceil(total / limit),
    },
  });
});

export const getRegistration = asyncHandler(async (req, res) => {
  const registration = await Registration.findOne({
    _id: req.params.registrationId,
    organization: req.org._id,
  }).populate('ticket', 'name');

  if (!registration) throw new ApiError(404, 'Registration not found');

  res.json({ success: true, registration });
});
