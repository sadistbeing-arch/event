import LandingPage from '../models/LandingPage.js';
import Event from '../models/Event.js';
import { asyncHandler } from '../utils/http.js';
import { ApiError } from '../utils/http.js';

export const getLandingPage = asyncHandler(async (req, res) => {
  const event = await Event.findOne({
    _id: req.params.eventId,
    organization: req.org._id,
  });

  if (!event) throw new ApiError(404, 'Event not found');

  const page = await LandingPage.findOne({ event: event._id });
  res.json({ success: true, page });
});

export const saveLandingPage = asyncHandler(async (req, res) => {
  const event = await Event.findOne({
    _id: req.params.eventId,
    organization: req.org._id,
  });

  if (!event) throw new ApiError(404, 'Event not found');

  const page = await LandingPage.findOneAndUpdate(
    { event: event._id },
    { $set: req.body, $setOnInsert: { event: event._id } },
    { new: true, upsert: true, runValidators: true, setDefaultsOnInsert: true }
  );

  res.json({ success: true, page });
});

export const deleteLandingPage = asyncHandler(async (req, res) => {
  const event = await Event.findOne({
    _id: req.params.eventId,
    organization: req.org._id,
  });

  if (!event) throw new ApiError(404, 'Event not found');

  await LandingPage.findOneAndDelete({ event: event._id });
  res.json({ success: true, message: 'Landing page deleted' });
});
