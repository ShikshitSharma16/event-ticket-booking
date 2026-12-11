export type BookingAvailability = 'available' | 'sold-out' | 'started';

/** Decides whether an event can be booked right now (mirrors the backend rules). */
export function getBookingAvailability(
  event: { dateTime: string; seatsAvailable: number },
  now: Date = new Date(),
): BookingAvailability {
  if (new Date(event.dateTime) <= now) return 'started';
  if (event.seatsAvailable <= 0) return 'sold-out';
  return 'available';
}

/** A booking can be cancelled while it is confirmed and its event has not started. */
export function canCancelBooking(
  booking: { status: string; event: { dateTime: string } | null },
  now: Date = new Date(),
): boolean {
  if (booking.status !== 'confirmed' || !booking.event) return false;
  return new Date(booking.event.dateTime) > now;
}