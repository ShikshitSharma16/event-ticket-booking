import 'dotenv/config';
import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';
import { connectDatabase } from '../config/db';
import { User } from '../models/User';

/** Creates the admin user from .env, or resets its password and role if it already exists. */
async function seedAdmin() {
  const { MONGO_URI, ADMIN_EMAIL, ADMIN_PASSWORD } = process.env;
  if (!MONGO_URI || !ADMIN_EMAIL || !ADMIN_PASSWORD) {
    throw new Error('Set MONGO_URI, ADMIN_EMAIL and ADMIN_PASSWORD in backend/.env');
  }

  await connectDatabase(MONGO_URI);
  const email = ADMIN_EMAIL.toLowerCase();
  const password = await bcrypt.hash(ADMIN_PASSWORD, 10);

  await User.findOneAndUpdate(
    { email },
    { name: 'Admin', email, password, role: 'admin' },
    { upsert: true },
  );

  console.log(`Admin user ready: ${email}`);
  await mongoose.disconnect();
}

seedAdmin().catch((err) => {
  console.error(err);
  process.exit(1);
});