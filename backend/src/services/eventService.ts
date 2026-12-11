import { Event } from '../models/Event';

export async function createEvent(input: Record<string, unknown>) {
  return Event.create(input);
}