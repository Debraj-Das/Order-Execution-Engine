import request from 'supertest';
import { startServer, stopServer } from '../../src/app';

let fastify: any;

beforeAll(async () => {
  fastify = await startServer(4003);
});

afterAll(async () => {
  await stopServer(fastify);
});

test('POST order then GET history returns events', async () => {
  const post = await request('http://localhost:4003').post('/api/orders/execute').send({ tokenIn: 'SOL', tokenOut: 'USDC', amountIn: 0.2 });
  expect(post.status).toBe(200);
  const orderId = post.body.orderId;
  expect(orderId).toBeDefined();

  // wait some time for the worker to emit events and they are persisted
  await new Promise((r) => setTimeout(r, 2500));

  const res = await request('http://localhost:4003').get(`/api/orders/${orderId}`);
  expect(res.status).toBe(200);
  expect(res.body.orderId).toBe(orderId);
  expect(Array.isArray(res.body.events)).toBe(true);
});
