import request from 'supertest';
import { createApp } from '../src/app';

const app = createApp();
const asha = { name: 'Asha', email: 'asha@test.com', password: 'secret123' };

describe('POST /api/auth/register', () => {
  it('creates a user and returns a token without exposing the password', async () => {
    const res = await request(app).post('/api/auth/register').send(asha);

    expect(res.status).toBe(201);
    expect(res.body.token).toEqual(expect.any(String));
    expect(res.body.user).toMatchObject({ email: 'asha@test.com', role: 'user' });
    expect(res.body.user.password).toBeUndefined();
  });

  it('rejects a duplicate email with 409', async () => {
    await request(app).post('/api/auth/register').send(asha);
    const res = await request(app).post('/api/auth/register').send(asha);

    expect(res.status).toBe(409);
    expect(res.body.message).toMatch(/already registered/i);
  });
});