Based on the document provided, here is the content converted into a clean Markdown format.

-----

# Backend Task 2: Order Execution Engine

## Problem Statement

[cite\_start]Build an order execution engine that processes **ONE** order type (market, limit, or sniper - your choice) with DEX routing and WebSocket status updates[cite: 2].

[cite\_start]You can choose between **Option A (Real Devnet Execution)** or **Option B (Mock Implementation)**[cite: 3].

### Core Requirements

**1. [cite\_start]Order Types (Choose ONE)** [cite: 42]

  * [cite\_start]**Market Order:** Immediate execution at current price[cite: 43].
  * [cite\_start]**Limit Order:** Execute when target price reached[cite: 44].
  * [cite\_start]**Sniper Order:** Execute on token launch/migration[cite: 45].
  * [cite\_start]**Note:** Briefly document **why** you chose that order type and outline (1-2 sentences in README) how the same engine can be extended to support the other two[cite: 9].

**2. [cite\_start]DEX Router Implementation** [cite: 46]

  * [cite\_start]Query both **Raydium** and **Meteora** for quotes[cite: 11, 47].
  * [cite\_start]Compare prices and automatically route to the best execution venue (better price/liquidity)[cite: 12, 13, 48].
  * [cite\_start]Handle wrapped SOL for native token swaps[cite: 49].
  * [cite\_start]Log routing decisions for transparency[cite: 50].

**3. [cite\_start]HTTP → WebSocket Pattern** [cite: 51]

  * [cite\_start]**Order Submission:** User submits order via `POST /api/orders/execute`[cite: 6].
  * [cite\_start]**Validation:** API validates order and returns `orderId`[cite: 7, 53].
  * [cite\_start]**Status Updates:** The same HTTP connection upgrades to WebSocket to stream status updates[cite: 8, 54].
  * [cite\_start]**Single Endpoint:** A single endpoint handles both protocols[cite: 52].

**4. [cite\_start]Concurrent Processing & Queues** [cite: 55]

  * [cite\_start]Use a queue system (BullMQ + Redis) to manage up to 10 concurrent orders[cite: 56, 62].
  * [cite\_start]Process 100 orders/minute[cite: 57].
  * Implement exponential back-off retry (≤3 attempts). [cite\_start]If still unsuccessful, emit "failed" status and persist failure reason for post-mortem analysis[cite: 58].

-----

## [cite\_start]How It Works - Order Execution Flow [cite: 4]

### [cite\_start]Execution Progress (via WebSocket) [cite: 14]

The system must emit the following statuses:

  * [cite\_start]`"pending"` - Order received and queued[cite: 15].
  * [cite\_start]`"routing"` - Comparing DEX prices[cite: 16].
  * [cite\_start]`"building"` - Creating transaction[cite: 17].
  * [cite\_start]`"submitted"` - Transaction sent to network[cite: 18].
  * [cite\_start]`"confirmed"` - Transaction successful (includes txHash)[cite: 19].
  * [cite\_start]`"failed"` - If any step fails (includes error)[cite: 20].

### [cite\_start]Transaction Settlement [cite: 21]

  * [cite\_start]Executes swap on chosen DEX (Raydium/Meteora)[cite: 22].
  * [cite\_start]Handles slippage protection[cite: 23].
  * [cite\_start]Returns final execution price and transaction hash[cite: 24].

-----

## [cite\_start]Tech Stack [cite: 59]

  * [cite\_start]**Runtime:** Node.js + TypeScript[cite: 60].
  * [cite\_start]**Web Framework:** Fastify (WebSocket support built-in)[cite: 61].
  * [cite\_start]**Queue:** BullMQ + Redis[cite: 62].
  * [cite\_start]**Database:** PostgreSQL (order history) + Redis (active orders)[cite: 63].

-----

## [cite\_start]Implementation Options [cite: 25]

### [cite\_start]Option A: Real Devnet Execution (Bonus Points) [cite: 26]

  * [cite\_start]Use actual Raydium/Meteora SDKs[cite: 27].
  * [cite\_start]Execute real trades on devnet[cite: 28].
  * [cite\_start]Deal with network latency and failures[cite: 29].

**Resources for Real Devnet:**

  * [cite\_start]**Solana Libraries:** `@solana/web3.js`, `@solana/spl-token`[cite: 35].
  * [cite\_start]**DEX SDKs:** `@raydium-io/raydium-sdk-v2`, `@meteora-ag/dynamic-amm-sdk`[cite: 36].
  * [cite\_start]**Raydium Demo:** [https://github.com/raydium-io/raydium-sdk-V2-demo](https://github.com/raydium-io/raydium-sdk-V2-demo)[cite: 38].
  * [cite\_start]**Meteora Docs:** [https://docs.meteora.ag/](https://docs.meteora.ag/)[cite: 39].
  * [cite\_start]**Faucet:** [https://faucet.solana.com](https://faucet.solana.com)[cite: 40].

### [cite\_start]Option B: Mock Implementation (Recommended) [cite: 30]

  * [cite\_start]Simulate DEX responses with realistic delays (2-3 seconds)[cite: 31].
  * [cite\_start]Focus on architecture and flow[cite: 32].
  * [cite\_start]Mock price variations between DEXs (\~2-5% difference)[cite: 33].

[cite\_start]**Mock Implementation Code Snippet:** [cite: 88]

```typescript
class MockDexRouter {
  async getRaydiumQuote(tokenIn: string, tokenOut: string, amount: number) {
    // Simulate network delay
    await sleep(200);
    // Return price with some variance
    return { price: basePrice * (0.98 + Math.random() * 0.04), fee: 0.003 };
  }

  async getMeteorQuote(tokenIn: string, tokenOut: string, amount: number) {
    await sleep(200);
    return { price: basePrice * (0.97 + Math.random() * 0.05), fee: 0.002 };
  }

  async executeSwap(dex: string, order: Order) {
    // Simulate 2-3 second execution
    await sleep(2000 + Math.random() * 1000);
    return { txHash: generateMockTxHash(), executedPrice: finalPrice };
  }
}
```

-----

## [cite\_start]Evaluation Criteria [cite: 64]

1.  [cite\_start]DEX router implementation with price comparison[cite: 65].
2.  [cite\_start]WebSocket streaming of order lifecycle[cite: 66].
3.  [cite\_start]Queue management for concurrent orders[cite: 67].
4.  [cite\_start]Error handling and retry logic[cite: 68].
5.  [cite\_start]Code organization and documentation[cite: 69].

-----

## [cite\_start]Deliverables [cite: 70]

**Note:** All deliverables are required. [cite\_start]The application is considered incomplete if any are missing[cite: 84].

1.  [cite\_start]**GitHub Repo:** Clean commits with basic documentation explaining design decisions and setup instructions[cite: 71, 75].
2.  [cite\_start]**API:** Functional API with order execution, routing, and WebSocket status updates[cite: 72, 73].
3.  [cite\_start]**Deployment:** Deploy to free hosting and include public URL in README[cite: 76].
4.  [cite\_start]**Video Demo:** 1-2 min public YouTube video link showing[cite: 77]:
      * [cite\_start]Order flow through your system and design decisions[cite: 78].
      * [cite\_start]Submission of 3-5 orders simultaneously[cite: 79].
      * [cite\_start]WebSocket showing all status updates (pending → routing → confirmed)[cite: 80].
      * [cite\_start]DEX routing decisions in logs/console[cite: 81].
      * [cite\_start]Queue processing multiple orders[cite: 82].
5.  [cite\_start]**Testing:** Postman/Insomnia collection **plus** ≥10 unit/integration tests covering routing logic, queue behaviour, and WebSocket lifecycle[cite: 83].
6.  [cite\_start]**Proof (If Real Execution):** Transaction proof via Solana Explorer link[cite: 74].

-----

### Implementation Examples (For Real Devnet)

[cite\_start]**Raydium Swap Pattern:** [cite: 91]

```typescript
// Initialize SDK
const raydium = await Raydium.load({
  owner: wallet,
  connection,
  cluster: 'devnet',
  blockhashCommitment: 'finalized'
});

// Get pool info and calculate swap
const { poolInfo, poolKeys, rpcData } = await raydium.cpmm.getPoolInfoFromRpc(poolId);
const swapResult = CurveCalculator.swap(inputAmount, baseReserve, quoteReserve, tradeFeeRate);

// Execute swap
const { execute } = await raydium.cpmm.swap({
  poolInfo,
  inputAmount,
  swapResult,
  slippage: 0.01
});
const { txId } = await execute({ sendAndConfirm: true });
```

[cite\_start]**Meteora Swap Pattern:** [cite: 93]

```typescript
// Initialize SDK
const dynamicAmmSdk = await AmmImpl.create(connection, poolPubkey);

// Get quote
const quote = dynamicAmmSdk.getSwapQuote(tokenMint, amountIn, slippageTolerance);

// For native SOL, wrap first
const wrapSolTx = new Transaction().add(
  SystemProgram.transfer({ fromPubkey: wallet.publicKey, toPubkey: wrappedSolAccount, lamports }),
  createSyncNativeInstruction(wrappedSolAccount)
);

// Execute swap
const swapTx = await dynamicAmmSdk.swap(wallet.publicKey, tokenAccount, amountIn, minAmountOut);
```

-----

**Would you like me to extract the specific TypeScript interfaces or create a project structure plan based on this document?**