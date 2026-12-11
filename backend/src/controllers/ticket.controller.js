
import Ticket from '../models/Ticket.js';
import Event from '../models/Event.js';
import { asyncHandler,  ApiError } from '../utils/http.js';

export const createTicket = asyncHandler(async (req, res) => {
  const event = await Event.findOne({
    _id: req.params.eventId,
    organization: req.org._id
  });

  if (!event) throw new ApiError(404, 'Event not found');

  const { registrationStart, registrationEnd, ...ticketData } = req.body;

  const ticket = await Ticket.create({
    ...ticketData,
    salesStart: registrationStart,
    salesEnd: registrationEnd,
    event: event._id,
    organization: req.org._id,
    sold: 0,
    price: 0
  });

  res.status(201).json({ success: true, ticket });
});

export const getTickets = asyncHandler(async (req, res) => {
  const event = await Event.findOne({
    _id: req.params.eventId,
    organization: req.org._id
  });

  if (!event) throw new ApiError(404, 'Event not found');

  const tickets = await Ticket.find({ event: event._id }).sort({ createdAt: 1 });

  res.json({ success: true, tickets });
});

export const updateTicket = asyncHandler(async (req, res) => {
  const ticket = await Ticket.findOne({
    _id: req.params.ticketId,
    organization: req.org._id
  });

  if (!ticket) throw new ApiError(404, 'Ticket not found');

  if (req.body.quantity !== undefined && req.body.quantity < ticket.sold) {
    throw new ApiError(400, 'Quantity cannot be lower than tickets already sold');
  }

  const { registrationStart, registrationEnd, ...ticketData } = req.body;

  Object.assign(ticket, ticketData);

  if (registrationStart !== undefined) {
    ticket.salesStart = registrationStart;
  }

  if (registrationEnd !== undefined) {
    ticket.salesEnd = registrationEnd;
  }

  await ticket.save();

  res.json({ success: true, ticket });
});

export const deleteTicket = asyncHandler(async (req, res) => {
  const ticket = await Ticket.findOne({
    _id: req.params.ticketId,
    organization: req.org._id
  });

  if (!ticket) throw new ApiError(404, 'Ticket not found');
  if (ticket.sold > 0) {
    throw new ApiError(400, 'A ticket with registrations cannot be deleted');
  }

  await ticket.deleteOne();

  res.json({ success: true, message: 'Ticket deleted' });
});
