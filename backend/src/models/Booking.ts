import { Schema, model } from 'mongoose';

export const BOOKING_STATUSES = ['confirmed', 'cancelled'] as const;

const bookingSchema = new Schema(
  {
    user: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    event: { type: Schema.Types.ObjectId, ref: 'Event', required: true },
    tickets: { type: Number, required: true, min: 1 },
    totalPrice: { type: Number, required: true, min: 0 },
    bookedAt: { type: Date, default: Date.now },
    status: { type: String, enum: BOOKING_STATUSES, default: 'confirmed' },
  },
  { toJSON: { virtuals: true, versionKey: false } },
);

export const Booking = model('Booking', bookingSchema);