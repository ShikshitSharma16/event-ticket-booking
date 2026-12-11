import { describe, expect, it } from 'vitest';
import { canCancelBooking, getBookingAvailability } from './eventStatus';

const now = new Date('2026-12-12T10:00:00Z');
const tomorrow = '2026-12-13T10:00:00Z';
const yesterday = '2026-12-11T10:00:00Z';

describe('getBookingAvailability', () => {
  it('is available for a future event with seats', () => {
    expect(getBookingAvailability({ dateTime: tomorrow, seatsAvailable: 5 }, now)).toBe('available');
  });

  it('is sold out when no seats remain', () => {
    expect(getBookingAvailability({ dateTime: tomorrow, seatsAvailable: 0 }, now)).toBe('sold-out');
  });

  it('is started once the event time has passed, even with seats', () => {
    expect(getBookingAvailability({ dateTime: yesterday, seatsAvailable: 5 }, now)).toBe('started');
  });
});

describe('canCancelBooking', () => {
  it('allows cancelling a confirmed booking for a future event', () => {
    expect(canCancelBooking({ status: 'confirmed', event: { dateTime: tomorrow } }, now)).toBe(true);
  });

  it('does not allow cancelling an already cancelled booking', () => {
    expect(canCancelBooking({ status: 'cancelled', event: { dateTime: tomorrow } }, now)).toBe(false);
  });

  it('does not allow cancelling after the event has started', () => {
    expect(canCancelBooking({ status: 'confirmed', event: { dateTime: yesterday } }, now)).toBe(false);
  });
});