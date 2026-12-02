# GEOMETRIA DEX — implementation plan

GEOMETRIA is a separate decentralised-finance workspace inside GODMODE. The existing Trading Bot Lab remains available at `/trading`; GEOMETRIA is available at `/geometria`.

## Security model

- Non-custodial by default. The application must never request, transmit, log, or persist seed phrases or private keys.
- Wallet connection is through the browser's EIP-1193 provider. The initial UI only requests public accounts and chain ID.
- No transaction signing, token approvals, swaps, liquidity deposits, or automated trading are enabled in this foundation milestone.
- Every future transaction must be built client-side from verified chain configuration, shown to the user with token, amount, recipient/router, slippage, price impact, network fee and calldata context, and require an explicit wallet confirmation.
- No server-side custody, pooled user funds, hidden trading, or unattended signing.
- Display data provenance and timestamps. Never synthesize NAV, balances, quotes, volume, APY, fills, or profit.

## Product modules

1. Wallet and network — EIP-1193 connection, account/chain state, supported-chain allowlist.
2. Swap — token registry, quote aggregation, route comparison, simulation, price impact and slippage guardrails.
3. Liquidity — verified pool discovery, LP positions, fee and impermanent-loss visibility.
4. Portfolio — read-only balances and transaction history from public chain data.
5. Market intelligence — DEX pool liquidity, depth, price impact and cross-venue spreads.
6. GEO ecosystem — token discovery from verified contract addresses only; no ticker-only trust.
7. Automation — paper mode first; live actions only as explicit wallet-signed transactions, with limits and a kill switch.

## Required configuration before enabling transactions

- Primary chain and chain ID.
- Verified GEO token contract address and decimals.
- Trusted RPC provider(s) and block explorer.
- DEX router/aggregator and quote provider.
- Token allowlist and pool discovery source.
- Contract verification, independent security review, transaction simulation and testnet acceptance.

## Current milestone

The new route and mobile-responsive workspace are in place. Wallet connection reads the public account and chain ID only. The swap, liquidity and market panels are deliberately non-executable placeholders until chain and contract configuration can be verified.

## Release gates

- Typecheck and production build pass.
- Wallet connect/disconnect and account/chain change handling tested across supported wallets.
- Testnet-only end-to-end swap with fork/simulation tests.
- Independent smart-contract and integration security review.
- Mainnet deployment only after the user confirms chain, token addresses, router and risk settings.
