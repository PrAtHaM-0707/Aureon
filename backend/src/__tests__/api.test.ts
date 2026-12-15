import { describe, it, expect, beforeAll } from 'vitest';
import request from 'supertest';

process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'test_jwt_secret_for_vitest';
process.env.RAZORPAY_KEY_ID = 'rzp_test_dummy';
process.env.RAZORPAY_KEY_SECRET = 'rzp_secret_dummy';
process.env.REDIS_URL = 'redis://localhost:6379';

let app: typeof import('../server').default;

beforeAll(async () => {
  const mod = await import('../server');
  app = mod.default;
});

describe('Health Endpoints', () => {
  it('GET /health returns 200 active', async () => {
    const res = await request(app).get('/health');
    expect(res.status).toBe(200);
    expect(res.body.status).toBe('active');
    expect(res.body.time).toBeDefined();
  });

  it('GET /api/health returns 200 active', async () => {
    const res = await request(app).get('/api/health');
    expect(res.status).toBe(200);
    expect(res.body.status).toBe('active');
  });
});

describe('Auth Validation', () => {
  it('POST /api/auth/register rejects invalid email', async () => {
    const res = await request(app).post('/api/auth/register').send({
      firstName: 'John',
      lastName: 'Doe',
      email: 'not-an-email',
      password: 'Password1',
    });
    expect(res.status).toBe(400);
  });

  it('POST /api/auth/register rejects weak password', async () => {
    const res = await request(app).post('/api/auth/register').send({
      firstName: 'John',
      lastName: 'Doe',
      email: 'john@example.com',
      password: 'weak',
    });
    expect(res.status).toBe(400);
  });

  it('POST /api/auth/login rejects missing password', async () => {
    const res = await request(app).post('/api/auth/login').send({
      email: 'john@example.com',
      password: '',
    });
    expect(res.status).toBe(400);
  });

  it('POST /api/auth/google rejects missing credential', async () => {
    const res = await request(app).post('/api/auth/google').send({});
    expect(res.status).toBe(400);
  });
});

describe('Protected Route Guards', () => {
  it('GET /api/auth/me requires authentication', async () => {
    const res = await request(app).get('/api/auth/me');
    expect(res.status).toBe(401);
  });

  it('GET /api/auth/wishlist requires authentication', async () => {
    const res = await request(app).get('/api/auth/wishlist');
    expect(res.status).toBe(401);
  });

  it('GET /api/cart requires authentication', async () => {
    const res = await request(app).get('/api/cart');
    expect(res.status).toBe(401);
  });

  it('GET /api/orders requires authentication', async () => {
    const res = await request(app).get('/api/orders');
    expect(res.status).toBe(401);
  });

  it('POST /api/products/123/reviews requires authentication', async () => {
    const res = await request(app)
      .post('/api/products/123/reviews')
      .send({ rating: 5, comment: 'Great shoes!' });
    expect(res.status).toBe(401);
  });
});
