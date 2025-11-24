import { Pool } from 'pg';
import { Order, OrderEvent } from './types';

const pool = new Pool({
  connectionString: process.env.DATABASE_URL || 'postgresql://postgres:postgres@localhost:5432/postgres',
});

export async function initDb() {
  // Create orders and order_events tables if they don't exist
  await pool.query(`
    CREATE TABLE IF NOT EXISTS orders (
      id TEXT PRIMARY KEY,
      type TEXT NOT NULL,
      token_in TEXT NOT NULL,
      token_out TEXT NOT NULL,
      amount_in NUMERIC NOT NULL,
      slippage NUMERIC,
      created_at TIMESTAMP WITH TIME ZONE DEFAULT now()
    );
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS order_events (
      id BIGSERIAL PRIMARY KEY,
      order_id TEXT REFERENCES orders(id) ON DELETE CASCADE,
      status TEXT NOT NULL,
      message TEXT,
      tx_hash TEXT,
      ts TIMESTAMP WITH TIME ZONE NOT NULL
    );
  `);
}

export async function insertOrder(order: Order) {
  await pool.query(
    `INSERT INTO orders(id, type, token_in, token_out, amount_in, slippage) VALUES($1,$2,$3,$4,$5,$6) ON CONFLICT (id) DO NOTHING`,
    [order.orderId, order.type, order.tokenIn, order.tokenOut, order.amountIn, order.slippage]
  );
}

export async function insertEvent(ev: OrderEvent) {
  await pool.query(
    `INSERT INTO order_events(order_id, status, message, tx_hash, ts) VALUES($1,$2,$3,$4,$5)`,
    [ev.orderId, ev.status, ev.message || null, ev.txHash || null, ev.timestamp]
  );
}

export async function getOrderEvents(orderId: string) {
  const res = await pool.query(`SELECT order_id, status, message, tx_hash, ts FROM order_events WHERE order_id=$1 ORDER BY ts ASC`, [orderId]);
  return res.rows;
}

export { pool };
