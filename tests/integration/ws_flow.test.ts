import WebSocket from 'ws';
import { startServer, stopServer } from '../../src/app';

let fastify: any;

beforeAll(async () => {
  fastify = await startServer(4001);
});

afterAll(async () => {
  await stopServer(fastify);
});

test('websocket single-endpoint flow returns orderId and receives events', (done) => {
  const ws = new WebSocket('ws://localhost:4001/api/orders/execute');

  ws.on('open', () => {
    ws.send(JSON.stringify({ tokenIn: 'SOL', tokenOut: 'USDC', amountIn: 0.1 }));
  });

  let gotOrderId = false;

  ws.on('message', (data) => {
    const obj = JSON.parse(String(data));
    if (!gotOrderId && obj.orderId) {
      gotOrderId = true;
    }
    if (gotOrderId && obj.status === 'confirmed') {
      ws.close();
      done();
    }
  });

  ws.on('error', (err) => {
    done(err as any);
  });
});
