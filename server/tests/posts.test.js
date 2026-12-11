const request = require('supertest');
const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');
const app = require('../src/app');

let mongod;
const valid = {
  type: 'request', category: 'groceries', title: 'Need milk and bread',
  description: 'Recovering from a sprained ankle, cannot walk to the shop.',
  neighbourhood: 'Brodipet', author: 'Asha', contact: 'asha@example.com'
};

beforeAll(async () => { mongod = await MongoMemoryServer.create(); await mongoose.connect(mongod.getUri()); });
afterEach(async () => { await mongoose.connection.db.dropDatabase(); });
afterAll(async () => { await mongoose.disconnect(); await mongod.stop(); });

describe('Posts API', () => {
  test('creates a post and defaults status to open', async () => {
    const res = await request(app).post('/api/posts').send(valid);
    expect(res.status).toBe(201);
    expect(res.body.status).toBe('open');
    expect(res.body.helpers).toBe(0);
  });

  test('rejects invalid input with field-level details', async () => {
    const res = await request(app).post('/api/posts').send({ ...valid, title: 'x', contact: 'nope' });
    expect(res.status).toBe(400);
    expect(res.body.details).toHaveProperty('title');
    expect(res.body.details).toHaveProperty('contact');
  });

  test('lists with filter, search and pagination metadata', async () => {
    await request(app).post('/api/posts').send(valid);
    await request(app).post('/api/posts').send({ ...valid, type: 'offer', title: 'Free guitar lessons', category: 'tutoring' });
    const res = await request(app).get('/api/posts?type=offer&q=guitar');
    expect(res.body.total).toBe(1);
    expect(res.body.items[0].title).toMatch(/guitar/i);
  });

  test('updates status, rejects bad status', async () => {
    const { body } = await request(app).post('/api/posts').send(valid);
    const ok = await request(app).patch(`/api/posts/${body._id}/status`).send({ status: 'done' });
    expect(ok.body.status).toBe('done');
    const bad = await request(app).patch(`/api/posts/${body._id}/status`).send({ status: 'weird' });
    expect(bad.status).toBe(400);
  });

  test('increments helpers', async () => {
    const { body } = await request(app).post('/api/posts').send(valid);
    await request(app).post(`/api/posts/${body._id}/help`);
    const res = await request(app).post(`/api/posts/${body._id}/help`);
    expect(res.body.helpers).toBe(2);
  });

  test('handles bad ids, missing posts and deletes', async () => {
    expect((await request(app).get('/api/posts/123')).status).toBe(400);
    expect((await request(app).get(`/api/posts/${new mongoose.Types.ObjectId()}`)).status).toBe(404);
    const { body } = await request(app).post('/api/posts').send(valid);
    expect((await request(app).delete(`/api/posts/${body._id}`)).status).toBe(204);
    expect((await request(app).get(`/api/posts/${body._id}`)).status).toBe(404);
  });
});
