import Fastify from 'fastify';
import { WebSocketServer } from 'ws';
import { ordersRoutes } from './api/orders';
import './worker/orderWorker';
import { registerSocket, unregisterSocket, getSocket } from './notifier';
import { subscribe } from './pubsub';
import { v4 as uuidv4 } from 'uuid';

export function createApp() {
  const fastify = Fastify({ logger: false });

  fastify.register(async (instance) => {
    await ordersRoutes(instance as any);
  });

  const wss = new WebSocketServer({ noServer: true });

  wss.on('connection', (ws, req) => {
    ws.once('message', async (data) => {
      try {
        const payload = JSON.parse(String(data));
        const orderId = uuidv4();
        const order = {
          orderId,
          type: 'market',
          tokenIn: payload.tokenIn || 'SOL',
          tokenOut: payload.tokenOut || 'USDC',
          amountIn: payload.amountIn || 1,
          slippage: payload.slippage ?? 0.01,
        };
        registerSocket(orderId, ws);
        ws.send(JSON.stringify({ orderId }));
        try {
          const [{ insertOrder }, { enqueueOrder }] = await Promise.all([
            import('./db'),
            import('./queue/orderQueue'),
          ]);
          await insertOrder(order);
          await enqueueOrder(order);
        } catch (err) {
          console.error('Failed to persist/enqueue order from ws', err);
        }
        ws.on('close', () => unregisterSocket(orderId));
      } catch (err) {
        try { ws.send(JSON.stringify({ error: 'invalid initial payload' })); } catch {}
        ws.close();
      }
    });
  });

  fastify.addHook('onReady', async () => {
    const server = fastify.server;
    server.on('upgrade', (req: any, socket: any, head: any) => {
      if (req.url && req.url.startsWith('/api/orders/execute')) {
        wss.handleUpgrade(req, socket, head, (ws) => {
          wss.emit('connection', ws, req);
        });
      } else {
        socket.destroy();
      }
    });

    subscribe((channel, message) => {
      try {
        const ev = JSON.parse(message);
        const sock = getSocket(ev.orderId);
        if (sock && sock.send) {
          sock.send(JSON.stringify(ev));
        }
      } catch (err) {
        // ignore
      }
    }).catch((err) => {
      fastify.log.error('Failed to subscribe to order-events', err);
    });
  });

  return { fastify, wss };
}

export async function startServer(port = 3000) {
  const { fastify } = createApp();
  try {
    try {
      const { initDb } = await import('./db');
      await initDb();
    } catch (err) {
      fastify.log.error('Failed to init DB', err);
    }
    await fastify.listen({ port, host: '0.0.0.0' });
    return fastify;
  } catch (err) {
    fastify.log.error(err);
    throw err;
  }
}

export async function stopServer(fastifyInstance: any) {
  try {
    await fastifyInstance.close();
  } catch (err) {
    // ignore
  }
}
