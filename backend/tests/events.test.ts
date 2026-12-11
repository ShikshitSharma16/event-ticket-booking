import request from 'supertest';
import mongoose from 'mongoose';
import { createApp } from '../src/app';
import { Event } from '../src/models/Event';
import { createUserWithToken, daysFromNow, sampleEvent } from './helpers';
const app = createApp();

describe('POST /api/events', () => {
  it('lets an admin create an event', async () => {
    const { token } = await createUserWithToken('admin');

    const res = await request(app)
      .post('/api/events')
      .set('Authorization', `Bearer ${token}`)
      .send(sampleEvent());

    expect(res.status).toBe(201);
    expect(res.body).toMatchObject({ eventCode: 'EVT-001', name: 'Rock Night', seatsAvailable: 100 });
    expect(res.body.id).toEqual(expect.any(String));
  });

  it('rejects a request without a token with 401', async () => {
    const res = await request(app).post('/api/events').send(sampleEvent());

    expect(res.status).toBe(401);
  });

  it('forbids a non-admin user with 403', async () => {
    const { token } = await createUserWithToken('user');

    const res = await request(app)
      .post('/api/events')
      .set('Authorization', `Bearer ${token}`)
      .send(sampleEvent());

    expect(res.status).toBe(403);
  });
});

describe('POST /api/events validation', () => {
  it('rejects a duplicate event code with 409', async () => {
    const { token } = await createUserWithToken('admin');
    await request(app).post('/api/events').set('Authorization', `Bearer ${token}`).send(sampleEvent());

    const res = await request(app)
      .post('/api/events')
      .set('Authorization', `Bearer ${token}`)
      .send(sampleEvent({ name: 'Another Show' }));

    expect(res.status).toBe(409);
    expect(res.body.message).toMatch(/event code already exists/i);
  });

  it('rejects missing or invalid fields with 400', async () => {
    const { token } = await createUserWithToken('admin');

    const res = await request(app)
      .post('/api/events')
      .set('Authorization', `Bearer ${token}`)
      .send(sampleEvent({ name: '', category: 'party' }));

    expect(res.status).toBe(400);
  });
});

describe('GET /api/events', () => {
  it('requires authentication', async () => {
    const res = await request(app).get('/api/events');
    expect(res.status).toBe(401);
  });

  it('lists only upcoming events, soonest first', async () => {
    await Event.create([
      sampleEvent({ eventCode: 'LATER', dateTime: daysFromNow(20) }),
      sampleEvent({ eventCode: 'PAST', dateTime: daysFromNow(-1) }),
      sampleEvent({ eventCode: 'SOON', dateTime: daysFromNow(2) }),
    ]);
    const { token } = await createUserWithToken('user');

    const res = await request(app).get('/api/events').set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(200);
    expect(res.body.map((e: { eventCode: string }) => e.eventCode)).toEqual(['SOON', 'LATER']);
  });
});

describe('GET /api/events/search', () => {
  let token: string;

  beforeEach(async () => {
    ({ token } = await createUserWithToken('user'));
    await Event.create([
      sampleEvent({ eventCode: 'C1', name: 'Rock Night', venue: 'Jammu Arena', category: 'concert', ticketPrice: 500, dateTime: daysFromNow(5) }),
      sampleEvent({ eventCode: 'S1', name: 'Cricket Final', venue: 'MA Stadium', category: 'sports', ticketPrice: 1500, dateTime: daysFromNow(15) }),
      sampleEvent({ eventCode: 'T1', name: 'Hamlet', venue: 'Abhinav Theatre', category: 'theatre', ticketPrice: 300, dateTime: daysFromNow(25) }),
    ]);
  });

  const search = (query: Record<string, string>) =>
    request(app).get('/api/events/search').query(query).set('Authorization', `Bearer ${token}`);
  const codes = (res: { body: { eventCode: string }[] }) => res.body.map((e) => e.eventCode);

  it('matches the name case-insensitively', async () => {
    expect(codes(await search({ name: 'rock' }))).toEqual(['C1']);
  });

  it('filters by venue and by category', async () => {
    expect(codes(await search({ venue: 'stadium' }))).toEqual(['S1']);
    expect(codes(await search({ category: 'theatre' }))).toEqual(['T1']);
  });

  it('filters by price range', async () => {
    expect(codes(await search({ minPrice: '400', maxPrice: '1600' }))).toEqual(['C1', 'S1']);
  });

  it('filters by date range', async () => {
    expect(codes(await search({ from: daysFromNow(10), to: daysFromNow(20) }))).toEqual(['S1']);
  });
});

describe('PUT /api/events/:id', () => {
  it('lets an admin update an event', async () => {
    const { token } = await createUserWithToken('admin');
    const event = await Event.create(sampleEvent());

    const res = await request(app)
      .put(`/api/events/${event.id}`)
      .set('Authorization', `Bearer ${token}`)
      .send({ name: 'Rock Night Live', ticketPrice: 750 });

    expect(res.status).toBe(200);
    expect(res.body).toMatchObject({ name: 'Rock Night Live', ticketPrice: 750, eventCode: 'EVT-001' });
  });

  it('allows an event to keep its own event code', async () => {
    const { token } = await createUserWithToken('admin');
    const event = await Event.create(sampleEvent());

    const res = await request(app)
      .put(`/api/events/${event.id}`)
      .set('Authorization', `Bearer ${token}`)
      .send({ eventCode: 'EVT-001', venue: 'New Venue' });

    expect(res.status).toBe(200);
  });

  it('rejects an event code used by another event with 409', async () => {
    const { token } = await createUserWithToken('admin');
    await Event.create(sampleEvent({ eventCode: 'TAKEN' }));
    const event = await Event.create(sampleEvent({ eventCode: 'MINE' }));

    const res = await request(app)
      .put(`/api/events/${event.id}`)
      .set('Authorization', `Bearer ${token}`)
      .send({ eventCode: 'TAKEN' });

    expect(res.status).toBe(409);
  });

  it('returns 404 for an unknown event', async () => {
    const { token } = await createUserWithToken('admin');

    const res = await request(app)
      .put(`/api/events/${new mongoose.Types.ObjectId()}`)
      .set('Authorization', `Bearer ${token}`)
      .send({ name: 'Nothing' });

    expect(res.status).toBe(404);
  });

  it('forbids a non-admin user with 403', async () => {
    const { token } = await createUserWithToken('user');
    const event = await Event.create(sampleEvent());

    const res = await request(app)
      .put(`/api/events/${event.id}`)
      .set('Authorization', `Bearer ${token}`)
      .send({ name: 'Hacked' });

    expect(res.status).toBe(403);
  });
});

describe('DELETE /api/events/:id', () => {
  it('lets an admin delete an event', async () => {
    const { token } = await createUserWithToken('admin');
    const event = await Event.create(sampleEvent());

    const res = await request(app)
      .delete(`/api/events/${event.id}`)
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(204);
    expect(await Event.findById(event.id)).toBeNull();
  });

  it('forbids a non-admin user with 403', async () => {
    const { token } = await createUserWithToken('user');
    const event = await Event.create(sampleEvent());

    const res = await request(app)
      .delete(`/api/events/${event.id}`)
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(403);
  });
});