import { assertPositiveInteger } from '../utils/validation';
import { Event } from '../models/Event';
import { AppError } from '../utils/AppError';

export interface EventSearchQuery {
  name?: string;
  venue?: string;
  category?: string;
  from?: string;
  to?: string;
  minPrice?: string;
  maxPrice?: string;
}

/** Escapes user input so it is matched literally inside a regular expression. */
const escapeRegex = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/** Throws 409 if another event already uses this code (optionally ignoring one event id). */
async function assertEventCodeAvailable(eventCode: string, excludeId?: string) {
  const clash = excludeId
    ? await Event.exists({ eventCode, _id: { $ne: excludeId } })
    : await Event.exists({ eventCode });

  if (clash) {
    throw new AppError(409, `Event code already exists: ${eventCode}`);
  }
}

export async function createEvent(input: Record<string, unknown>) {
  await assertEventCodeAvailable(input.eventCode as string);
  return Event.create(input);
}

/** Events that have not started yet, soonest first. */
export async function listUpcomingEvents() {
  return Event.find({ dateTime: { $gte: new Date() } }).sort({ dateTime: 1 });
}

/** Builds a Mongo filter from optional search fields; all given fields must match. */
export async function searchEvents(query: EventSearchQuery) {
  // Built dynamically from optional fields, so typed loosely on purpose.
  const filter: Record<string, any> = {};

  if (query.name) filter.name = { $regex: escapeRegex(query.name), $options: 'i' };
  if (query.venue) filter.venue = { $regex: escapeRegex(query.venue), $options: 'i' };
  if (query.category) filter.category = query.category;

  if (query.from || query.to) {
    filter.dateTime = {};
    if (query.from) filter.dateTime.$gte = new Date(query.from);
    if (query.to) filter.dateTime.$lte = new Date(query.to);
  }

  if (query.minPrice || query.maxPrice) {
    filter.ticketPrice = {};
    if (query.minPrice) filter.ticketPrice.$gte = Number(query.minPrice);
    if (query.maxPrice) filter.ticketPrice.$lte = Number(query.maxPrice);
  }

  return Event.find(filter).sort({ dateTime: 1 });
}

async function findEventOrThrow(id: string) {
  const event = await Event.findById(id);
  if (!event) throw new AppError(404, 'Event not found');
  return event;
}

export async function updateEvent(id: string, input: Record<string, unknown>) {
  const event = await findEventOrThrow(id);
  if (input.eventCode !== undefined) {
    await assertEventCodeAvailable(input.eventCode as string, id);
  }
  event.set(input);
  return event.save();
}

export async function deleteEvent(id: string) {
  const deleted = await Event.findByIdAndDelete(id);
  if (!deleted) throw new AppError(404, 'Event not found');
}

export async function addSeats(id: string, seats: unknown) {
  assertPositiveInteger(seats, 'Number of seats');
  const event = await Event.findByIdAndUpdate(
    id,
    { $inc: { seatsAvailable: seats } },
    { returnDocument: 'after' },
  );
  if (!event) throw new AppError(404, 'Event not found');
  return event;
}