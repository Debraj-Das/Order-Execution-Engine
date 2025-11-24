import { DexQuote, Order, ExecutionResult } from '../types';
import { randomUUID } from 'crypto';

function sleep(ms: number) {
  return new Promise((res) => setTimeout(res, ms));
}

export class MockDexRouter {
  basePrice: number;

  constructor(basePrice = 1) {
    this.basePrice = basePrice;
  }

  async getRaydiumQuote(tokenIn: string, tokenOut: string, amount: number): Promise<DexQuote> {
    await sleep(200 + Math.random() * 150);
    const price = this.basePrice * (0.98 + Math.random() * 0.04); // ~2-6% variance
    return { dex: 'raydium', price, fee: 0.003, liquidity: 1000000 };
  }

  async getMeteoraQuote(tokenIn: string, tokenOut: string, amount: number): Promise<DexQuote> {
    await sleep(200 + Math.random() * 150);
    const price = this.basePrice * (0.97 + Math.random() * 0.05); // ~3-8% variance
    return { dex: 'meteora', price, fee: 0.002, liquidity: 800000 };
  }

  async getQuotes(tokenIn: string, tokenOut: string, amount: number): Promise<DexQuote[]> {
    const [r, m] = await Promise.all([
      this.getRaydiumQuote(tokenIn, tokenOut, amount),
      this.getMeteoraQuote(tokenIn, tokenOut, amount),
    ]);
    return [r, m];
  }

  compareQuotes(quotes: DexQuote[]) {
    // naive comparator: prefer highest price (tokenOut per tokenIn) minus fee impact
    return quotes
      .map((q) => ({ ...q, effectivePrice: q.price * (1 - q.fee) }))
      .sort((a, b) => b.effectivePrice - a.effectivePrice)[0];
  }

  async executeSwap(dex: string, order: Order): Promise<ExecutionResult> {
    // simulate 2-3s execution with some chance of transient failure
    await sleep(2000 + Math.random() * 1000);
    // 5% transient failure
    if (Math.random() < 0.05) {
      throw new Error('Transient network error during swap');
    }
    const executedPrice = this.basePrice * (0.99 + Math.random() * 0.02);
    const txHash = 'mock-' + randomUUID();
    return { txHash, executedPrice };
  }
}
