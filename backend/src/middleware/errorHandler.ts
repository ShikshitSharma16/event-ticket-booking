import { ErrorRequestHandler } from 'express';
import mongoose from 'mongoose';
import { AppError } from '../utils/AppError';

/** Central error handler: maps known errors to clear HTTP responses. */
export const errorHandler: ErrorRequestHandler = (err, _req, res, _next) => {
  if (err instanceof AppError) {
    res.status(err.statusCode).json({ message: err.message });
    return;
  }
  if (err instanceof mongoose.Error.ValidationError || err instanceof mongoose.Error.CastError) {
    res.status(400).json({ message: err.message });
    return;
  }
  if (err?.code === 11000) {
    // Unique index hit by a race between two simultaneous requests.
    res.status(409).json({ message: 'A record with this unique value already exists' });
    return;
  }
  console.error(err);
  res.status(500).json({ message: 'Something went wrong' });
};