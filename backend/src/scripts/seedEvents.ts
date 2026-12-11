import 'dotenv/config';
import mongoose from 'mongoose';
import { connectDatabase } from '../config/db';
import { Event, EVENT_CATEGORIES } from '../models/Event';

type SampleEvent = {
  eventCode: string;
  name: string;
  venue: string;
  category: (typeof EVENT_CATEGORIES)[number];
  dateTime: Date;
  ticketPrice: number;
  seatsAvailable: number;
};

/** A date the given number of days from now, at the given hour. */
function inDays(days: number, hour = 19): Date {
  const date = new Date();
  date.setDate(date.getDate() + days);
  date.setHours(hour, 0, 0, 0);
  return date;
}

const SAMPLE_EVENTS: SampleEvent[] = [
  { eventCode: 'CON-SUFI-01', name: 'Sufi Night Live', venue: 'Abhinav Theatre, Jammu', category: 'concert', dateTime: inDays(5), ticketPrice: 799, seatsAvailable: 120 },
  { eventCode: 'CON-INDIE-01', name: 'Indie Rock Fest', venue: 'Kala Kendra, Jammu', category: 'concert', dateTime: inDays(18, 18), ticketPrice: 1299, seatsAvailable: 300 },
  { eventCode: 'CONF-TECH-27', name: 'Jammu Tech Summit 2027', venue: 'Convention Centre, Jammu', category: 'conference', dateTime: inDays(25, 10), ticketPrice: 1999, seatsAvailable: 250 },
  { eventCode: 'CONF-STARTUP-01', name: 'Startup Founders Meetup', venue: 'IIM Jammu Auditorium', category: 'conference', dateTime: inDays(9, 17), ticketPrice: 0, seatsAvailable: 80 },
  { eventCode: 'SPT-CRICKET-FINAL', name: 'Inter-College Cricket Final', venue: 'Maulana Azad Stadium, Jammu', category: 'sports', dateTime: inDays(12, 14), ticketPrice: 299, seatsAvailable: 1500 },
  { eventCode: 'THR-ROMEO-01', name: 'Romeo & Juliet (Hindi Adaptation)', venue: 'Abhinav Theatre, Jammu', category: 'theatre', dateTime: inDays(7), ticketPrice: 499, seatsAvailable: 0 },
  { eventCode: 'THR-COMEDY-01', name: 'Stand-up Comedy Night', venue: 'Kala Kendra, Jammu', category: 'theatre', dateTime: inDays(-2, 20), ticketPrice: 599, seatsAvailable: 40 },
];

/** Inserts sample events that do not exist yet (safe to run more than once). */
async function seedEvents() {
  const uri = process.env.MONGO_URI;
  if (!uri) throw new Error('MONGO_URI is missing in backend/.env');
  await connectDatabase(uri);

  for (const event of SAMPLE_EVENTS) {
    await Event.updateOne({ eventCode: event.eventCode }, { $setOnInsert: event }, { upsert: true });
  }

  console.log(`Sample events ready: ${SAMPLE_EVENTS.length}`);
  await mongoose.disconnect();
}

seedEvents().catch((err) => {
  console.error(err);
  process.exit(1);
});