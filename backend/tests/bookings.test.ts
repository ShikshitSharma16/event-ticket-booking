import request from 'supertest';
import mongoose from 'mongoose';
import { createApp } from '../src/app';
import { Event } from '../src/models/Event';
import { Booking } from '../src/models/Booking';
import { createUserWithToken, daysFromNow, sampleEvent } from './helpers';

const app = createApp();

const book = (eventId: string, token: string, body: object) =>
  request(app).post(`/api/events/${eventId}/book`).set('Authorization', `Bearer ${token}`).send(body);

const seatsOf = async (eventId: string) => (await Event.findById(eventId))?.seatsAvailable;

describe('POST /api/events/:id/book', () => {
  it('books tickets, stores the booking and reduces seats available', async () => {
    const { user, token } = await createUserWithToken('user');
    const event = await Event.create(sampleEvent({ ticketPrice: 500, seatsAvailable: 10 }));

    const res = await book(event.id, token, { tickets: 3 });

    expect(res.status).toBe(201);
    expect(res.body).toMatchObject({ tickets: 3, totalPrice: 1500, status: 'confirmed' });
    expect(res.body.bookedAt).toEqual(expect.any(String));

    const stored = await Booking.findById(res.body.id);
    expect(stored?.user.toString()).toBe(user.id);
    expect(stored?.event.toString()).toBe(event.id);
    expect(await seatsOf(event.id)).toBe(7);
  });

  it('keeps the price paid even if the ticket price changes later', async () => {
    const { token } = await createUserWithToken('user');
    const event = await Event.create(sampleEvent({ ticketPrice: 500 }));

    const res = await book(event.id, token, { tickets: 2 });
    await Event.findByIdAndUpdate(event.id, { ticketPrice: 900 });

    expect((await Booking.findById(res.body.id))?.totalPrice).toBe(1000);
  });

  it.each([0, -1, 2.5, 'two', null])(
    'rejects an invalid ticket count (%p) and leaves seats unchanged',
    async (tickets) => {
      const { token } = await createUserWithToken('user');
      const event = await Event.create(sampleEvent({ seatsAvailable: 10 }));

      const res = await book(event.id, token, { tickets });

      expect(res.status).toBe(400);
      expect(res.body.message).toEqual(expect.any(String));
      expect(await seatsOf(event.id)).toBe(10);
    },
  );

  it('rejects booking more tickets than seats available', async () => {
    const { token } = await createUserWithToken('user');
    const event = await Event.create(sampleEvent({ seatsAvailable: 2 }));

    const res = await book(event.id, token, { tickets: 3 });

    expect(res.status).toBe(400);
    expect(res.body.message).toMatch(/seats available/i);
    expect(await seatsOf(event.id)).toBe(2);
  });

  it('rejects booking an event that has already started', async () => {
    const { token } = await createUserWithToken('user');
    const event = await Event.create(sampleEvent({ dateTime: daysFromNow(-1) }));

    const res = await book(event.id, token, { tickets: 1 });

    expect(res.status).toBe(400);
    expect(res.body.message).toMatch(/already started/i);
  });

  it('returns 404 for an unknown event', async () => {
    const { token } = await createUserWithToken('user');

    const res = await book(new mongoose.Types.ObjectId().toString(), token, { tickets: 1 });

    expect(res.status).toBe(404);
  });

  it('requires authentication', async () => {
    const event = await Event.create(sampleEvent());

    const res = await request(app).post(`/api/events/${event.id}/book`).send({ tickets: 1 });

    expect(res.status).toBe(401);
  });
});

describe('POST /api/events/:id/add-seats', () => {
  const addSeats = (eventId: string, token: string, body: object) =>
    request(app).post(`/api/events/${eventId}/add-seats`).set('Authorization', `Bearer ${token}`).send(body);

  it('lets an admin add seats to an event', async () => {
    const { token } = await createUserWithToken('admin');
    const event = await Event.create(sampleEvent({ seatsAvailable: 10 }));

    const res = await addSeats(event.id, token, { seats: 50 });

    expect(res.status).toBe(200);
    expect(res.body.seatsAvailable).toBe(60);
  });

  it.each([0, -5, 1.5, 'many'])('rejects an invalid seat count (%p) with 400', async (seats) => {
    const { token } = await createUserWithToken('admin');
    const event = await Event.create(sampleEvent({ seatsAvailable: 10 }));

    const res = await addSeats(event.id, token, { seats });

    expect(res.status).toBe(400);
    expect(await seatsOf(event.id)).toBe(10);
  });

  it('forbids a non-admin user with 403', async () => {
    const { token } = await createUserWithToken('user');
    const event = await Event.create(sampleEvent());

    const res = await addSeats(event.id, token, { seats: 50 });

    expect(res.status).toBe(403);
  });
});

describe('GET /api/bookings/me', () => {
  it('returns only my bookings, newest first, with event details', async () => {
    const me = await createUserWithToken('user', 'me@test.com');
    const other = await createUserWithToken('user', 'other@test.com');
    const first = await Event.create(sampleEvent({ eventCode: 'FIRST', name: 'First Show' }));
    const second = await Event.create(sampleEvent({ eventCode: 'SECOND', name: 'Second Show' }));

    await book(first.id, me.token, { tickets: 1 });
    await book(second.id, me.token, { tickets: 2 });
    await book(first.id, other.token, { tickets: 1 });

    const res = await request(app).get('/api/bookings/me').set('Authorization', `Bearer ${me.token}`);

    expect(res.status).toBe(200);
    expect(res.body).toHaveLength(2);
    expect(res.body[0]).toMatchObject({ tickets: 2, event: { name: 'Second Show' } });
    expect(res.body[1]).toMatchObject({ tickets: 1, event: { name: 'First Show' } });
  });

  it('requires authentication', async () => {
    const res = await request(app).get('/api/bookings/me');
    expect(res.status).toBe(401);
  });
});

describe('POST /api/bookings/:id/cancel', () => {
  const cancel = (bookingId: string, token: string) =>
    request(app).post(`/api/bookings/${bookingId}/cancel`).set('Authorization', `Bearer ${token}`);

  it('cancels my booking and returns its tickets to the event', async () => {
    const { token } = await createUserWithToken('user');
    const event = await Event.create(sampleEvent({ seatsAvailable: 10 }));
    const booked = await book(event.id, token, { tickets: 4 });

    const res = await cancel(booked.body.id, token);

    expect(res.status).toBe(200);
    expect(res.body.status).toBe('cancelled');
    expect(await seatsOf(event.id)).toBe(10);
  });

  it("forbids cancelling another user's booking", async () => {
    const owner = await createUserWithToken('user', 'owner@test.com');
    const intruder = await createUserWithToken('user', 'intruder@test.com');
    const event = await Event.create(sampleEvent({ seatsAvailable: 10 }));
    const booked = await book(event.id, owner.token, { tickets: 4 });

    const res = await cancel(booked.body.id, intruder.token);

    expect(res.status).toBe(403);
    expect((await Booking.findById(booked.body.id))?.status).toBe('confirmed');
    expect(await seatsOf(event.id)).toBe(6);
  });

  it('cannot cancel the same booking twice', async () => {
    const { token } = await createUserWithToken('user');
    const event = await Event.create(sampleEvent({ seatsAvailable: 10 }));
    const booked = await book(event.id, token, { tickets: 4 });

    await cancel(booked.body.id, token);
    const res = await cancel(booked.body.id, token);

    expect(res.status).toBe(400);
    expect(res.body.message).toMatch(/already cancelled/i);
    expect(await seatsOf(event.id)).toBe(10);
  });

  it('cannot cancel after the event has started', async () => {
    const { user, token } = await createUserWithToken('user');
    const event = await Event.create(sampleEvent({ dateTime: daysFromNow(-1), seatsAvailable: 5 }));
    const booking = await Booking.create({ user: user.id, event: event.id, tickets: 2, totalPrice: 1000 });

    const res = await cancel(booking.id, token);

    expect(res.status).toBe(400);
    expect(res.body.message).toMatch(/already started/i);
    expect(await seatsOf(event.id)).toBe(5);
  });

  it('returns 404 for an unknown booking', async () => {
    const { token } = await createUserWithToken('user');

    const res = await cancel(new mongoose.Types.ObjectId().toString(), token);

    expect(res.status).toBe(404);
  });
});