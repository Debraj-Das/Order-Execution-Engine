import { Queue } from 'bullmq';
import IORedis from 'ioredis';

const connection = new IORedis();

export const ordersQueue = new Queue('orders', { connection });

export async function enqueueOrder(jobData: any) {
  return ordersQueue.add('execute-order', jobData, {
    attempts: 3,
    backoff: {
      type: 'exponential',
      delay: 500,
    },
  });
}
