import RegistrationForm from '../models/RegistrationForm.js';
import Event from '../models/Event.js';
import { asyncHandler, ApiError } from '../utils/http.js';

export const getRegistrationForm = asyncHandler(async (req, res) => {
  const event = await Event.findOne({
    _id: req.params.eventId,
    organization: req.org._id,
  });

  if (!event) throw new ApiError(404, 'Event not found');

  const form = await RegistrationForm.findOne({ event: event._id });
  res.json({ success: true, form });
});

export const saveRegistrationForm = asyncHandler(async (req, res) => {
  const event = await Event.findOne({
    _id: req.params.eventId,
    organization: req.org._id,
  });

  if (!event) throw new ApiError(404, 'Event not found');

  const form = await RegistrationForm.findOneAndUpdate(
    { event: event._id },
    { $set: req.body, $setOnInsert: { event: event._id } },
    { new: true, upsert: true, runValidators: true, setDefaultsOnInsert: true }
  );

  res.json({ success: true, form });
});

export const deleteRegistrationForm = asyncHandler(async (req, res) => {
  const event = await Event.findOne({
    _id: req.params.eventId,
    organization: req.org._id,
  });

  if (!event) throw new ApiError(404, 'Event not found');

  await RegistrationForm.findOneAndDelete({ event: event._id });
  res.json({ success: true, message: 'Registration form deleted' });
});
