import { OrderEvent } from './types';

// In-memory map of orderId -> WebSocket (local process only)
const sockets = new Map<string, any>();

export function registerSocket(orderId: string, socket: any) {
  sockets.set(orderId, socket);
}

export function unregisterSocket(orderId: string) {
  sockets.delete(orderId);
}

export function getSocket(orderId: string) {
  return sockets.get(orderId);
}

export function localNotify(event: OrderEvent) {
  const sock = sockets.get(event.orderId);
  try {
    if (sock && sock.send) {
      sock.send(JSON.stringify(event));
    }
  } catch (err) {
    // best-effort
  }
}
