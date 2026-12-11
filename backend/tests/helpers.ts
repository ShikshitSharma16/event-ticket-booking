import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { User } from '../src/models/User';
import { EVENT_CATEGORIES } from '../src/models/Event';

type EventCategory = (typeof EVENT_CATEGORIES)[number];

/** Shape of an event payload as sent to the API or inserted in tests. */
export interface EventPayload {
  eventCode: string;
  name: string;
  venue: string;
  category: EventCategory;
  dateTime: string;
  ticketPrice: number;
  seatsAvailable: number;
}

/** Creates a user directly in the database and returns it with a valid JWT. */
export async function createUserWithToken(role: 'user' | 'admin' = 'user', email = `${role}@test.com`) {
  const password = await bcrypt.hash('secret123', 4);
  const user = await User.create({ name: role, email, password, role });
  const token = jwt.sign({ id: user.id, role }, process.env.JWT_SECRET!, { expiresIn: '1h' });
  return { user, token };
}

/** Returns an ISO date the given number of days from now (negative = past). */
export const daysFromNow = (days: number) =>
  new Date(Date.now() + days * 24 * 60 * 60 * 1000).toISOString();

/**
 * A valid event payload; override any field per test.
 * Overrides are loosely typed so tests can also send deliberately invalid values.
 */
export const sampleEvent = (overrides: Record<string, unknown> = {}) =>
  ({
    eventCode: 'EVT-001',
    name: 'Rock Night',
    venue: 'Jammu Arena',
    category: 'concert',
    dateTime: daysFromNow(30),
    ticketPrice: 500,
    seatsAvailable: 100,
    ...overrides,
  }) as EventPayload;