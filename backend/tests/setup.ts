import 'dotenv/config';
import mongoose from 'mongoose';

process.env.JWT_SECRET ??= 'test-secret';

const TEST_DB_URI = process.env.MONGO_URI_TEST;
if (!TEST_DB_URI) throw new Error('MONGO_URI_TEST is missing in backend/.env');

beforeAll(async () => {
  await mongoose.connect(TEST_DB_URI);
});

afterEach(async () => {
  for (const c of await mongoose.connection.db!.collections()) await c.deleteMany({});
});

afterAll(async () => {
  await mongoose.connection.dropDatabase();
  await mongoose.disconnect();
});