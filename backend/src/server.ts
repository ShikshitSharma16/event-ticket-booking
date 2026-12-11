import 'dotenv/config';
import { createApp } from './app';
import { connectDatabase } from './config/db';

const PORT = Number(process.env.PORT) || 5000;

async function start() {
  const uri = process.env.MONGO_URI;
  if (!uri) throw new Error('MONGO_URI is missing in .env');
  await connectDatabase(uri);
  createApp().listen(PORT, () => console.log(`API running on http://localhost:${PORT}`));
}

start().catch((err) => {
  console.error(err);
  process.exit(1);
});