import Fastify from 'fastify';
import { WebSocketServer } from 'ws';
import { ordersRoutes } from './api/orders';
import './worker/orderWorker';
import { registerSocket, unregisterSocket, getSocket, localNotify } from './notifier';
import { subscribe } from './pubsub';
import { v4 as uuidv4 } from 'uuid';

const fastify = Fastify({ logger: true });

fastify.register(async (instance) => {
  await ordersRoutes(instance as any);
});

// Create a standalone WebSocket server and attach upgrade handler to Fastify's underlying HTTP server.
const wss = new WebSocketServer({ noServer: true });

  // On new ws connection, expect the client to send a JSON payload as the first message containing order details.
wss.on('connection', (ws, req) => {
  ws.once('message', async (data) => {
    try {
      import { startServer } from './app';

      startServer(3000).catch((err) => {
        console.error('Failed to start server', err);
        process.exit(1);
      });
        tokenOut: payload.tokenOut || 'USDC',
