# GEOMETRIA DEX — multi-chain implementation plan

GEOMETRIA is a separate decentralised-finance workspace inside GODMODE. The existing Trading Bot Lab remains available at `/trading`; GEOMETRIA is available at `/geometria`.

## Multi-chain direction

The product is designed for multiple chains, not a single-chain lock-in.

### Initial wallet/network coverage

- EVM: Ethereum, Base, Polygon, Arbitrum One, Optimism, BNB Smart Chain and Avalanche C-Chain.
- Solana: separate Solana wallet-provider adapter.
- The current UI has an EVM EIP-1193 public-account adapter and a basic Solana injected-wallet public-key adapter.
- Chain selection is a UI/network context only. It does not silently switch a user's wallet or imply that DEX routing is live.
- Wallet family and selected network must match before any future transaction flow is allowed.

## Security model

- Non-custodial by default. The application must never request, transmit, log, or persist seed phrases or private keys.
- Wallet connection reads public account/address information only.
- No transaction signing, token approvals, swaps, liquidity deposits, or automated trading are enabled in this foundation milestone.
- Every future transaction must be built from verified chain configuration, simulated, shown to the user with token, amount, recipient/router, slippage, price impact, network fee and calldata context, and require explicit wallet confirmation.
- No server-side custody, pooled user funds, hidden trading, or unattended signing.
- Display data provenance and timestamps. Never synthesize NAV, balances, quotes, volume, APY, fills, or profit.

## Product modules

1. Wallet and network — chain-aware wallet adapters, account/chain state, supported-chain allowlist.
2. Swap — chain-specific token registry, quote aggregation, route comparison, simulation, price impact and slippage guardrails.
3. Liquidity — verified pool discovery, LP positions, fee and impermanent-loss visibility.
4. Portfolio — read-only balances and transaction history from public chain data.
5. Market intelligence — DEX pool liquidity, depth, price impact and cross-venue spreads.
6. GEO ecosystem — token discovery from verified contract/mint addresses only; no ticker-only trust.
7. Automation — paper mode first; live actions only as explicit wallet-signed transactions, with limits and a kill switch.

## Required configuration before enabling transactions

For every supported chain:
- Chain ID/genesis or cluster identity and trusted RPC provider(s).
- Verified GEO token contract/mint address and decimals, if GEO is deployed there.
- Trusted DEX router/aggregator and quote provider.
- Token allowlist and pool discovery source.
- Block explorer or chain explorer.
- Contract/program verification, independent security review, transaction simulation and testnet acceptance.

## Current milestone

The new route and mobile-responsive workspace are in place. The UI supports EVM public-account reads via EIP-1193 and a basic Solana public-key connection path. Network selection covers the initial EVM list and Solana. Swap, liquidity and market panels are deliberately non-executable placeholders until chain-specific token lists, routers/programs and security reviews are complete.

## Release gates

- Typecheck and production build pass.
- Wallet connect, account/chain changes and selected-network mismatch tested across supported wallets.
- Testnet-only end-to-end swap with fork/simulation tests on each chain family.
- Independent smart-contract/program and integration security review.
- Mainnet deployment only after the user confirms verified chain/token addresses, router/programs and risk settings.


## Capital-constrained launch plan (initial capital: approximately US$20)

The product must not depend on user capital to pay for infrastructure or provide liquidity.

### Operating principles
- Spend US$0 on paid RPC plans, premium analytics, audits, token listings, marketing or liquidity incentives during the prototype phase.
- Use local development, free-tier/public testnet infrastructure where terms and reliability permit, and clearly labelled testnet assets.
- Do not seed a liquidity pool with the user's US$20. A tiny pool is vulnerable to price impact, manipulation and loss; it is not meaningful DEX liquidity.
- Do not use the US$20 as a live trading bankroll or promise that it can generate income. Keep it outside the prototype while the product is tested.
- Do not borrow, leverage, bridge, or buy speculative tokens to make the demo look active.
- Never represent testnet tokens, simulated NAV, paper fills, indicative quotes or unverified prices as real assets or realised performance.

### Milestones
1. **No-cost prototype:** UI, wallet read-only connection, chain metadata, token-address verification workflow and paper trading.
2. **Testnet validation:** wallet connection and transaction simulation on one EVM testnet and Solana devnet; no mainnet funds.
3. **Read-only mainnet data:** public balances, token metadata and DEX pool/quote data from trusted sources, each with provenance and timestamps.
4. **User-signed execution:** enable only after router/program allowlists, simulation, slippage and price-impact caps, chain mismatch protection, replay/nonce handling, error handling and independent review.
5. **Mainnet expansion:** roll out one chain at a time after each chain passes its own release gates.

### Revenue and funding
- First pursue a useful free product and organic adoption.
- Consider transparent subscription features (analytics, alerts, portfolio tools) only after the core product works; do not charge users for access to funds or imply guaranteed returns.
- No token launch, presale, yield promise, liquidity mining, or custody feature is part of this initial budget plan.


## Wallet receive and market feed milestone

The GEOMETRIA interface now includes:
- A **Deposit / Receive** view that displays the connected wallet's public address for the selected network and provides copy-address functionality.
- Clear network-mismatch and wrong-chain warnings. The app does not generate or control a deposit address.
- A **Markets** view that reads a global market snapshot from the CoinGecko public markets endpoint and refreshes every 60 seconds. Provider rate limits and outages are surfaced; global market prices are not represented as executable DEX quotes.

Important scope distinction:
- Wallet receive means a user sends assets directly to their own connected wallet address. It is not a custodial deposit to GODMODE.
- Smart-contract vault deposits, staking, pooled balances, fiat on-ramps and bridge deposits are not enabled. They require verified contract/program addresses, audited code, explicit withdrawal paths, chain-specific risk controls and legal/compliance review.
- Live market feed is a provider-backed global snapshot, not yet chain-specific pool liquidity, order routing or guaranteed real-time tick data.
