const RUN_DB = process.env.RUN_DB_TESTS === '1' || process.env.RUN_DB_TESTS === 'true';

if (RUN_DB) {
  const { initDb, insertOrder, insertEvent, getOrderEvents } = require('../../src/db');

  beforeAll(async () => {
    await initDb();
  });

  test('insert order and event, then fetch events', async () => {
    const order = { orderId: 'test-order-1', type: 'market', tokenIn: 'SOL', tokenOut: 'USDC', amountIn: 1 } as any;
    await insertOrder(order);
    const ev = { orderId: 'test-order-1', status: 'pending', timestamp: new Date().toISOString() } as any;
    await insertEvent(ev);
    const events = await getOrderEvents('test-order-1');
    expect(Array.isArray(events)).toBe(true);
    expect(events.length).toBeGreaterThanOrEqual(1);
  });
} else {
  test.skip('DB tests skipped (set RUN_DB_TESTS=1 to enable)', () => {});
}
