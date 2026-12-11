import dns from 'node:dns';
import mongoose from 'mongoose';

/** Connects to MongoDB. Public DNS avoids Atlas SRV lookup failures on some Windows networks. */
export async function connectDatabase(uri: string): Promise<void> {
  dns.setServers(['8.8.8.8', '1.1.1.1']);
  await mongoose.connect(uri);
}