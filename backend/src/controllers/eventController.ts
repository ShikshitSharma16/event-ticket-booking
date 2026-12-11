import * as eventService from '../services/eventService';
import { asyncHandler } from '../utils/asyncHandler';

export const createEvent = asyncHandler(async (req, res) => {
  res.status(201).json(await eventService.createEvent(req.body));
});