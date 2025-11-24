# Order Execution Engine — Mock (Market Order)

This workspace contains a mock implementation of an Order Execution Engine (Market Orders) with DEX routing and WebSocket status updates. It uses Fastify + TypeScript and BullMQ for queuing.

Quick start (requires Node.js and Redis running locally):

```powershell
npm install
npm run dev
```
 
Run DB + Redis with Docker Compose

```powershell
npm run compose:up
# wait for Postgres to be ready, then run migrations
npm run migrate
```

To tear down:

```powershell
npm run compose:down
```

Run tests in a reproducible containerized environment

Build and run the test compose stack (this starts Postgres, Redis, builds the app image, runs migrations and executes the test suite):

```powershell
docker-compose -f docker-compose.test.yml up --build --abort-on-container-exit --exit-code-from app
```

This command will exit with the test suite exit code and stop all containers. Use `docker-compose -f docker-compose.test.yml down` to remove containers if needed.


Default behavior:
- `POST /api/orders/execute` accepts a market order payload, returns an `orderId`, and upgrades the connection to WebSocket for lifecycle events (`pending`, `routing`, `building`, `submitted`, `confirmed`/`failed`).
- Routing is handled by a `MockDexRouter` that simulates Raydium and Meteora responses with realistic delays and price variance.

WebSocket handshake (single-endpoint) example

This implementation supports two modes:

- HTTP POST only: send a POST to `/api/orders/execute` with JSON body; server returns `{ orderId }` and processing continues. Use this if you don't upgrade the connection.
- HTTP → WebSocket upgrade on the same endpoint: open a WebSocket to `ws://localhost:3000/api/orders/execute`, then send a single JSON message containing the order payload as the first message. The server will respond on the same WebSocket with `{ orderId }` immediately and stream lifecycle events afterwards.

Example WebSocket client (Node):

```js
const WebSocket = require('ws');
const ws = new WebSocket('ws://localhost:3000/api/orders/execute');

ws.on('open', () => {
	// send order payload as first message
	ws.send(JSON.stringify({ tokenIn: 'SOL', tokenOut: 'USDC', amountIn: 1 }));
});

ws.on('message', (msg) => {
	console.log('server ->', msg.toString());
});
```


Why Market Order: Market orders demonstrate immediate routing and execution logic and allow focusing on routing and lifecycle streaming. Limit and sniper orders can be added by introducing an order scheduler/trigger and a price-watcher that enqueues the job when conditions are met.
