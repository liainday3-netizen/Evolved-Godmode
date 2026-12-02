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
