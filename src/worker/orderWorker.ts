import { Worker, Job } from 'bullmq';
import IORedis from 'ioredis';
import { MockDexRouter } from '../dex/mockDexRouter';
import { publishEvent } from '../pubsub';
import { insertEvent } from '../db';
import { Order, OrderEvent } from '../types';

const connection = new IORedis();

const mock = new MockDexRouter(1);

async function emit(orderId: string, status: OrderEvent['status'], message?: string, txHash?: string) {
  const ev: OrderEvent = { orderId, status, message, txHash, timestamp: new Date().toISOString() };
  // persist to Postgres first so history is retained for post-mortem
  try {
    await insertEvent(ev);
  } catch (err) {
    console.error('Failed to insert event', err);
  }
  // publish via Redis so WS server (possibly in another process) can forward to clients
  await publishEvent(ev);
}

const worker = new Worker(
  'orders',
  async (job: Job) => {
    const order: Order = job.data as Order;
    await emit(order.orderId, 'routing');
    const quotes = await mock.getQuotes(order.tokenIn, order.tokenOut, order.amountIn);
    const chosen = mock.compareQuotes(quotes);
    await emit(order.orderId, 'building', `Chosen DEX: ${chosen.dex}`);
    await emit(order.orderId, 'submitted');
    try {
      const result = await mock.executeSwap(chosen.dex, order);
      await emit(order.orderId, 'confirmed', undefined, result.txHash);
      return result;
    } catch (err: any) {
      await emit(order.orderId, 'failed', err.message || String(err));
      throw err;
    }
  },
  { connection }
);

worker.on('failed', (job, err) => {
  // additional logging or persistence could be added here
  console.error('Job failed', job.id, err?.message);
});

export default worker;
