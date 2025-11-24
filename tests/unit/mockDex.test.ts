import { MockDexRouter } from '../../src/dex/mockDexRouter';

test('MockDexRouter returns two quotes and compare chooses best', async () => {
  const mock = new MockDexRouter(1);
  const quotes = await mock.getQuotes('SOL', 'USDC', 1);
  expect(quotes.length).toBe(2);
  const best = mock.compareQuotes(quotes);
  expect(['raydium', 'meteora']).toContain(best.dex);
});

test('executeSwap returns txHash and executedPrice', async () => {
  const mock = new MockDexRouter(1);
  const result = await mock.executeSwap('raydium', {
    orderId: 'o1',
    type: 'market',
    tokenIn: 'SOL',
    tokenOut: 'USDC',
    amountIn: 1,
  } as any);
  expect(result.txHash).toMatch(/^mock-/);
  expect(typeof result.executedPrice).toBe('number');
});
