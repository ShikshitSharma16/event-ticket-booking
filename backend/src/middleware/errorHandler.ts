import { ErrorRequestHandler } from 'express';
import { AppError } from '../utils/AppError';

/** Central error handler: known errors keep their status, unknown ones become 500. */
export const errorHandler: ErrorRequestHandler = (err, _req, res, _next) => {
  if (err instanceof AppError) {
    res.status(err.statusCode).json({ message: err.message });
    return;
  }
  console.error(err);
  res.status(500).json({ message: 'Something went wrong' });
};