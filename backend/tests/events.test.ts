import request from 'supertest';
import { createApp } from '../src/app';
import { createUserWithToken, sampleEvent } from './helpers';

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