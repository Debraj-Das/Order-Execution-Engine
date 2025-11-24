import { FastifyInstance } from 'fastify';
import { v4 as uuidv4 } from 'uuid';
import { enqueueOrder } from '../queue/orderQueue';
import { insertOrder } from '../db';
import { Order } from '../types';

export async function ordersRoutes(fastify: FastifyInstance) {
  // Standard HTTP POST handler. WebSocket upgrade is handled in `src/index.ts`.
  fastify.post('/api/orders/execute', async (req: any, reply: any) => {
    const payload = req.body || {};
    const orderId = uuidv4();
    const order: Order = {
      orderId,
      type: 'market',
      tokenIn: payload.tokenIn || 'SOL',
      tokenOut: payload.tokenOut || 'USDC',
      amountIn: payload.amountIn || 1,
      slippage: payload.slippage ?? 0.01,
    };

    // persist order to DB then enqueue
    try {
      await insertOrder(order);
    } catch (err) {
      fastify.log.error('Failed to insert order', err);
    }
    await enqueueOrder(order);
    // Return the orderId immediately as required by the spec.
    return { orderId };
  });

  // GET history for an order
  fastify.get('/api/orders/:id', async (req: any, reply: any) => {
    const id = req.params.id;
    try {
      const { getOrderEvents } = await import('../db');
      const events = await getOrderEvents(id);
      return { orderId: id, events };
    } catch (err) {
      reply.code(500);
      return { error: 'failed to fetch order events' };
    }
  });
}
