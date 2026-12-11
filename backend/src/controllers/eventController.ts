import * as eventService from '../services/eventService';
import { asyncHandler } from '../utils/asyncHandler';

export const createEvent = asyncHandler(async (req, res) => {
  res.status(201).json(await eventService.createEvent(req.body));
});

export const listEvents = asyncHandler(async (_req, res) => {
  res.json(await eventService.listUpcomingEvents());
});

export const searchEvents = asyncHandler(async (req, res) => {
  res.json(await eventService.searchEvents(req.query as eventService.EventSearchQuery));
});

export const updateEvent = asyncHandler(async (req, res) => {
  res.json(await eventService.updateEvent(req.params.id as string, req.body));
});

export const deleteEvent = asyncHandler(async (req, res) => {
  await eventService.deleteEvent(req.params.id as string);
  res.status(204).send();
});

export const addSeats = asyncHandler(async (req, res) => {
  res.json(await eventService.addSeats(req.params.id as string, req.body?.seats));
});