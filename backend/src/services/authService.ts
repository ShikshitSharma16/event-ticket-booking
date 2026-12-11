import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { User } from '../models/User';
import { AppError } from '../utils/AppError';
import { getJwtSecret } from '../config/env';

const SALT_ROUNDS = 10;
const TOKEN_TTL = '1d';

interface UserLike {
  id: string;
  name: string;
  email: string;
  role: string;
}

export interface AuthResult {
  token: string;
  user: UserLike;
}

/** Builds the token and the public user shape (never includes the password). */
function buildAuthResult(user: UserLike): AuthResult {
  const token = jwt.sign({ id: user.id, role: user.role }, getJwtSecret(), {
    expiresIn: TOKEN_TTL,
  });
  return { token, user: { id: user.id, name: user.name, email: user.email, role: user.role } };
}

export async function register(input: {
  name: string;
  email: string;
  password: string;
}): Promise<AuthResult> {
  const email = input.email?.toLowerCase();
  if (await User.exists({ email })) {
    throw new AppError(409, 'Email is already registered');
  }
  const password = await bcrypt.hash(input.password, SALT_ROUNDS);
  const user = await User.create({ name: input.name, email, password });
  return buildAuthResult(user);
}

export async function login(input: { email: string; password: string }): Promise<AuthResult> {
  const user = await User.findOne({ email: input.email?.toLowerCase() });
  const valid = user && (await bcrypt.compare(input.password, user.password));
  if (!user || !valid) {
    throw new AppError(401, 'Invalid email or password');
  }
  return buildAuthResult(user);
}