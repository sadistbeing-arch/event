
import Event from '../models/Event.js';
import LandingPage from '../models/LandingPage.js';
import RegistrationForm from '../models/RegistrationForm.js';
import Ticket from '../models/Ticket.js';
import { asyncHandler,  ApiError } from '../utils/http.js';

export const getPublicEvent = asyncHandler(async (req, res) => {
  const event = await Event.findOne({
    slug: req.params.slug,
    status: 'published'
  }).select('-organization');

  if (!event) throw new ApiError(404, 'Event not found or not published');

  const [page, form, tickets] = await Promise.all([
    LandingPage.findOne({ event: event._id }),
    RegistrationForm.findOne({ event: event._id, isActive: true }),
    Ticket.find({ event: event._id, isActive: true }).select(
      'name description quantity sold salesStart salesEnd'
    )
  ]);

  const availableTickets = tickets.map((ticket) => {
    const now = new Date();
    const startsAt = ticket.salesStart ? new Date(ticket.salesStart) : null;
    const endsAt = ticket.salesEnd ? new Date(ticket.salesEnd) : null;
    const remaining = Math.max(0, ticket.quantity - ticket.sold);

    return {
      _id: ticket._id,
      name: ticket.name,
      description: ticket.description,
      quantity: ticket.quantity,
      sold: ticket.sold,
      remaining,
      salesStart: ticket.salesStart,
      salesEnd: ticket.salesEnd,
      registrationOpen:
        remaining > 0 &&
        (!startsAt || now >= startsAt) &&
        (!endsAt || now <= endsAt)
    };
  });

  res.json({
    success: true,
    event,
    page,
    form,
    tickets: availableTickets
  });
});
