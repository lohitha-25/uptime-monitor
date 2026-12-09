require('dotenv').config();
const mongoose = require('mongoose');
const request = require('supertest');
const app = require('../src/app');
const Monitor = require('../src/models/Monitor');

beforeAll(async () => {
  await mongoose.connect(process.env.MONGO_URI);
});

afterEach(async () => {
  await Monitor.deleteMany({ name: /^TEST_/ });
});

afterAll(async () => {
  await mongoose.disconnect();
});

describe('Monitor API', () => {
  test('creates a monitor with valid data', async () => {
    const res = await request(app)
      .post('/api/monitors')
      .send({ name: 'TEST_ok', url: 'https://example.com' });

    expect(res.status).toBe(201);
    expect(res.body.currentStatus).toBe('unknown');
    expect(res.body.intervalMinutes).toBe(1);
  });

  test('rejects an invalid URL', async () => {
    const res = await request(app)
      .post('/api/monitors')
      .send({ name: 'TEST_bad', url: 'not-a-url' });

    expect(res.status).toBe(400);
    expect(res.body.message).toMatch(/valid HTTP or HTTPS URL/);
  });

  test('rejects a missing name', async () => {
    const res = await request(app).post('/api/monitors').send({ url: 'https://example.com' });
    expect(res.status).toBe(400);
  });

  test('returns 400 for a malformed id', async () => {
    const res = await request(app).get('/api/monitors/not-an-id');
    expect(res.status).toBe(400);
    expect(res.body.message).toBe('Invalid id');
  });

  test('returns 404 for an unknown route', async () => {
    const res = await request(app).get('/api/nothing');
    expect(res.status).toBe(404);
  });

  test('updates a monitor and rejects an empty update', async () => {
    const created = await request(app)
      .post('/api/monitors')
      .send({ name: 'TEST_update', url: 'https://example.com' });

    const ok = await request(app)
      .put(`/api/monitors/${created.body._id}`)
      .send({ name: 'TEST_renamed' });
    expect(ok.status).toBe(200);
    expect(ok.body.name).toBe('TEST_renamed');

    const empty = await request(app).put(`/api/monitors/${created.body._id}`).send({});
    expect(empty.status).toBe(400);
  });

  test('deletes a monitor', async () => {
    const created = await request(app)
      .post('/api/monitors')
      .send({ name: 'TEST_delete', url: 'https://example.com' });

    const del = await request(app).delete(`/api/monitors/${created.body._id}`);
    expect(del.status).toBe(200);

    const after = await request(app).get(`/api/monitors/${created.body._id}`);
    expect(after.status).toBe(404);
  });
});