import IORedis from 'ioredis';

const pub = new IORedis();
const sub = new IORedis();

const CHANNEL = 'order-events';

export async function publishEvent(event: any) {
  try {
    await pub.publish(CHANNEL, JSON.stringify(event));
  } catch (err) {
    // best-effort logging
    // console.error('publishEvent error', err);
  }
}

export async function subscribe(handler: (channel: string, message: string) => void) {
  await sub.subscribe(CHANNEL);
  sub.on('message', (channel, message) => handler(channel, message));
}

export { pub as publisher, sub as subscriber };
