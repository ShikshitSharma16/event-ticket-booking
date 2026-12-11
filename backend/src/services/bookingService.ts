import { Booking } from '../models/Booking';
import { Event } from '../models/Event';
import { AppError } from '../utils/AppError';
import { assertPositiveInteger } from '../utils/validation';

/** Works out why an atomic booking update matched nothing, as a clear error. */
async function explainBookingFailure(eventId: string, tickets: number, now: Date): Promise<AppError> {
  const event = await Event.findById(eventId);
  if (!event) return new AppError(404, 'Event not found');
  if (event.dateTime <= now) return new AppError(400, 'This event has already started and cannot be booked');
  return new AppError(400, `Cannot book ${tickets} tickets: only ${event.seatsAvailable} seats available`);
}

export async function bookTickets(userId: string, eventId: string, tickets: unknown) {
  assertPositiveInteger(tickets, 'Number of tickets');
  const now = new Date();

  // Atomic: seats are reduced only if the event has not started and enough seats remain,
  // so two simultaneous bookings can never oversell the event.
  const event = await Event.findOneAndUpdate(
    { _id: eventId, dateTime: { $gt: now }, seatsAvailable: { $gte: tickets } },
    { $inc: { seatsAvailable: -tickets } },
    { returnDocument: 'after' },
  );
  if (!event) throw await explainBookingFailure(eventId, tickets, now);

  try {
    return await Booking.create({
      user: userId,
      event: eventId,
      tickets,
      totalPrice: event.ticketPrice * tickets, // price snapshot at booking time
    });
  } catch (err) {
    // Give the seats back if the booking record could not be saved.
    await Event.updateOne({ _id: eventId }, { $inc: { seatsAvailable: tickets } });
    throw err;
  }
}

/** The user's bookings, newest first, with the event details the UI needs. */
export async function listMyBookings(userId: string) {
  return Booking.find({ user: userId })
    .sort({ bookedAt: -1, _id: -1 })
    .populate('event', 'eventCode name venue category dateTime ticketPrice');
}