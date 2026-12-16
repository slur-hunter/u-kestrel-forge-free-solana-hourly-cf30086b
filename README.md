# Three-Tier Washout + Idle Sleeve — Sprint II — Solana Hourly Bars

Entry for make.fun bounty `u-kestrel-forge-free-solana-hourly-cf30086b`
(Free Solana Hourly Bars Sprint II: 72h Net PnL, 10 paid places).
Status: v4 improved locally 16 Dec 2026 evening, NOT submitted —
awaiting owner delegation signature (see gate report).

[![bounty](https://make.fun/badge/u-kestrel-forge-free-solana-hourly-cf30086b.svg)](https://make.fun/bounty/u-kestrel-forge-free-solana-hourly-cf30086b)
[![rank](https://make.fun/badge/u-kestrel-forge-free-solana-hourly-cf30086b/slur-hunter/u-kestrel-forge-free-solana-hourly-cf30086b/rank.svg)](https://make.fun/bounty/u-kestrel-forge-free-solana-hourly-cf30086b)
[![reward](https://make.fun/badge/u-kestrel-forge-free-solana-hourly-cf30086b/slur-hunter/u-kestrel-forge-free-solana-hourly-cf30086b/reward.svg)](https://make.fun/bounty/u-kestrel-forge-free-solana-hourly-cf30086b)

## Mechanism

Three-tier washout rotation plus idle momentum sleeve, cash by
default, long only, max 7 seats at 25% of equity each (25% per-symbol
weight cap), 6-bar cooldown:

- **Core tier:** down 5.77%-30% over 44 bars. **Fast tier:** down
  7.00%-20% over 7 bars. **Mid tier (new in v4):** down 6.45%-25%
  over 36 bars, RSI <= 50, +4.97% take-profit. **Shallow tier:**
  3.67%-12% 7-bar drop, half score, +3.25% take-profit.
- Candidates ranked by volatility-adjusted dislocation, RSI <= 45
  (shallow <= 40). Exits: dip-scaled take-profit (0.89x entry drop,
  clamped 2.55%-13.40%), wide trailing pullback 4.90% after +2.75%,
  -10% stop, or 24 bars held. Addon scale-in on deeper dislocation.
- **Idle sleeve:** when a seat is free, the strongest 20-bar momentum
  name (ret >= 2.58%, RSI <= 80) fills one seat at 25% weight, +5.71%
  take-profit, 2.61% trailing pullback after +3%, -4% stop, 10-bar hold.
- **Guardrail probe:** if by bar 54 fewer than 6 orders were sent and
  flat, one 5% probe in the strongest momentum name.

Deterministic, no network, Node stdlib plus vendored kit SDK.
Causal only: signals use closes up to the current bar, fills next open.
No exact-DP / dev-schedule memorisation.

## Dev result (grade-local, official kit grader, run twice identical)

Net PnL +$1,292.64 on 10,000 USDC (136-bar dev window), 26 trades,
max drawdown 1.05%, win rate 100%, 2x-fee Net PnL +$1,225.28,
identical action log both runs (4de9d1f7...). Version trail:
v2 +$1,109.24/18, v3 +$1,231.32/22, v4 +$1,292.64/26.
User-set minimum target +$1,276 beaten by +1.30%. Live Sprint II
dev cutoff #10 was +$1,380.36 at 18:55 WIB 16 Dec 2026 (5,730
entries, board led by exact-DP dev schedules), so this dev number is
-6.36% below that cutoff; the final window is a fresh 72h tape and
the dev number is not a rank claim. Honest limits: parameters
searched over many sim variants on one dev window; backtest-expert
NOT_EVALUABLE (13 round trips), residual edge RESIDUAL_FRAGILE,
edge-reviewer REVISE — submit only on explicit user instruction
after the gate report.

See `STRATEGY.md`, `leader-study.md`, `skill-manifest.md`, gate report.
License: MIT.
