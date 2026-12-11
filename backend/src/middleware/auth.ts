import { RequestHandler } from 'express';
import jwt from 'jsonwebtoken';
import { getJwtSecret } from '../config/env';
import { AppError } from '../utils/AppError';

export interface AuthUser {
  id: string;
  role: 'user' | 'admin';
}

declare global {
  namespace Express {
    interface Request {
      user?: AuthUser;
    }
  }
}

/** Requires a valid "Bearer <token>" header and attaches the user to the request. */
export const authenticate: RequestHandler = (req, _res, next) => {
  const header = req.headers.authorization;
  if (!header?.startsWith('Bearer ')) {
    return next(new AppError(401, 'Authentication required'));
  }
  try {
    req.user = jwt.verify(header.slice(7), getJwtSecret()) as AuthUser;
    next();
  } catch {
    next(new AppError(401, 'Invalid or expired token'));
  }
};

/** Allows the request through only for admin users. Use after authenticate. */
export const requireAdmin: RequestHandler = (req, _res, next) => {
  if (req.user?.role !== 'admin') {
    return next(new AppError(403, 'Admin access required'));
  }
  next();
};