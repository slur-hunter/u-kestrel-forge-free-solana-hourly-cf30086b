# Deep Two-Tier Washout — Sprint II — Solana Hourly Bars

Entry for make.fun bounty `u-kestrel-forge-free-solana-hourly-cf30086b`
(Free Solana Hourly Bars Sprint: 72h Net PnL, 10 paid places).

[![bounty](https://make.fun/badge/u-kestrel-forge-free-solana-hourly-cf30086b.svg)](https://make.fun/bounty/u-kestrel-forge-free-solana-hourly-cf30086b)
[![rank](https://make.fun/badge/u-kestrel-forge-free-solana-hourly-cf30086b/slur-hunter/u-kestrel-forge-free-solana-hourly-cf30086b/rank.svg)](https://make.fun/bounty/u-kestrel-forge-free-solana-hourly-cf30086b)
[![reward](https://make.fun/badge/u-kestrel-forge-free-solana-hourly-cf30086b/slur-hunter/u-kestrel-forge-free-solana-hourly-cf30086b/reward.svg)](https://make.fun/bounty/u-kestrel-forge-free-solana-hourly-cf30086b)

## Mechanism

Two-tier washout rotation, cash by default, long only, max 5 seats at
25% of equity each:

- **Core tier:** a symbol down 5.6%-30% over the last 44 bars.
- **Fast tier:** a symbol down 6.3%-20% over the last 5 bars.
- **Shallow tier:** a 4.5%-12% 5-bar drop, half score, +4.1% take-profit.
- Candidates are ranked by volatility-adjusted dislocation and gated
  by RSI <= 35. Exits: dip-scaled take-profit (1.0x the entry drop,
  clamped 3.3%-12%), a 2.4% trailing pullback after +3%, or 24 bars
  held. Two-bar cooldown after an exit.
- **Guardrail probe:** if by bar 54 fewer than 6 orders were sent and
  flat, one 5%-of-equity probe in the strongest positive-momentum name
  keeps the 8-trade minimum reachable in a 72-bar final window.

Sells fill first; buys go out on the next bar with the proceeds.
Deterministic, no network, Node stdlib plus the vendored kit SDK
(`vendor/makefun-bars.ts`, byte-identical to the kit's `sdk/` copy).

## Dev result (grade-local, official kit grader, run twice)

Net PnL +$1,109.24 on 10,000 USDC capital (136-bar dev window),
18 trades, max drawdown 0.96%, win rate 90.9%, 2x-fee Net PnL
+$1,053.93, identical action log both runs. The final window is a
fresh 72h tape; the dev number is not a rank claim. Honest limits:
parameters were searched over many sim variants on one dev window;
backtest-expert verdict NOT_EVALUABLE (11 round trips), residual edge
RESIDUAL_FRAGILE.

See `STRATEGY.md`, `leader-study.md`, `skill-manifest.md`, and the gate
report for the full evidence trail. License: MIT.
