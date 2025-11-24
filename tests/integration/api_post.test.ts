import request from 'supertest';
import { startServer, stopServer } from '../../src/app';

let fastify: any;

beforeAll(async () => {
  fastify = await startServer(4002);
});

afterAll(async () => {
  await stopServer(fastify);
});

test('HTTP POST /api/orders/execute returns orderId', async () => {
  const res = await request('http://localhost:4002').post('/api/orders/execute').send({ tokenIn: 'SOL', tokenOut: 'USDC', amountIn: 0.5 });
  expect(res.status).toBe(200);
  expect(res.body.orderId).toBeDefined();
});
