import { MockDexRouter } from '../../src/dex/mockDexRouter';

test('Raydium quote variance within expected bounds', async () => {
  const mock = new MockDexRouter(1);
  const q = await mock.getRaydiumQuote('SOL', 'USDC', 1);
  expect(q.price).toBeGreaterThan(0.9);
  expect(q.price).toBeLessThan(1.2);
});

test('Meteora quote variance within expected bounds', async () => {
  const mock = new MockDexRouter(1);
  const q = await mock.getMeteoraQuote('SOL', 'USDC', 1);
  expect(q.price).toBeGreaterThan(0.9);
  expect(q.price).toBeLessThan(1.2);
});
