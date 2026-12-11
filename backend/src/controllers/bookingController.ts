import * as bookingService from '../services/bookingService';
import { asyncHandler } from '../utils/asyncHandler';

export const bookTickets = asyncHandler(async (req, res) => {
  const booking = await bookingService.bookTickets(
    req.user!.id,
    req.params.id as string,
    req.body?.tickets,
  );
  res.status(201).json(booking);
});

export const listMyBookings = asyncHandler(async (req, res) => {
  res.json(await bookingService.listMyBookings(req.user!.id));
});

export const cancelBooking = asyncHandler(async (req, res) => {
  res.json(await bookingService.cancelBooking(req.user!.id, req.params.id as string));
});