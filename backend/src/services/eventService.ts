import { Event } from '../models/Event';
import { AppError } from '../utils/AppError';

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