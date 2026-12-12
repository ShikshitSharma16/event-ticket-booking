import 'dotenv/config';
import dns from 'node:dns';
import mongoose from 'mongoose';

// Some Windows networks fail Atlas SRV lookups, so use public DNS servers.
dns.setServers(['8.8.8.8', '1.1.1.1']);

process.env.JWT_SECRET ??= 'test-secret';

const TEST_DB_URI = process.env.MONGO_URI_TEST;
if (!TEST_DB_URI) throw new Error('MONGO_URI_TEST is missing in backend/.env');

// Always use a dedicated database, so tests can never wipe real app data.
const TEST_DB_NAME = 'event_booking_test';

async function clearDatabase() {
  for (const c of await mongoose.connection.db!.collections()) await c.deleteMany({});
}

beforeAll(async () => {
  await mongoose.connect(TEST_DB_URI, { dbName: TEST_DB_NAME });
  await clearDatabase(); // removes leftovers from any interrupted earlier run
});

afterEach(clearDatabase);

afterAll(async () => {
  // Clearing collections needs only read/write access; dropping a whole database needs more.
  await clearDatabase();
  await mongoose.disconnect();
});