import { AppError } from './AppError';

/** Ensures the value is a whole number of at least 1, otherwise throws a 400. */
export function assertPositiveInteger(value: unknown, label: string): asserts value is number {
  if (typeof value !== 'number' || !Number.isInteger(value) || value < 1) {
    throw new AppError(400, `${label} must be a whole number of at least 1`);
  }
}