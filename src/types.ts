export type OrderType = 'market' | 'limit' | 'sniper';

export interface Order {
  orderId: string;
  type: OrderType;
  tokenIn: string;
  tokenOut: string;
  amountIn: number; // base units
  slippage?: number; // fraction, e.g., 0.01 for 1%
}

export type OrderStatus = 'pending' | 'routing' | 'building' | 'submitted' | 'confirmed' | 'failed';

export interface OrderEvent {
  orderId: string;
  status: OrderStatus;
  message?: string;
  txHash?: string;
  timestamp: string;
}

export interface DexQuote {
  dex: string;
  price: number; // price expressed as tokenOut per tokenIn
  fee: number; // fraction
  liquidity?: number;
}

export interface ExecutionResult {
  txHash: string;
  executedPrice: number;
}
