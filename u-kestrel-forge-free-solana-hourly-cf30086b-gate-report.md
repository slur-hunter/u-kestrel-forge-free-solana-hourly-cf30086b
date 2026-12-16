# Gate report — u-kestrel-forge-free-solana-hourly-cf30086b — v4 improve ronde 2 — 16 Dec 2026 malam WIB
Rank key: net_pnl (USDC) on fresh 72h final window; dev phase 136 bars, dataset_sha256 22c6d785ff35. Tie-break: earlier receipt, then lower entry id. Paid places 10, reward $2, free entry, closes Fri 18 Dec 2026 07:00 WIB.
Practice grade-local twice identical: +1292.64 USD, 26 trades, DD 1.05%, win 100%, 2x-fee +1225.28, action_log 4de9d1f7. Previous v3 +1231.32/22/DD1.15, v2 +1109.24/18/DD0.96.
Beat-target (user decision): dev >= +1276 USD — PASS margin +1.30% (+16.64 USD). Live leaderboard 18:55 WIB: 5730 entries, cutoff #10 +1380.36 USD, margin vs cutoff -6.36% (-87.72 USD) stated honestly; top 6 exact-DP +2345..+3034 not copied; causal leaders +1276.53..+1453.87 studied in leader-study.md.
Trading gate legs: backtest-expert script NOT_EVALUABLE 60/100 blocking small_sample/short_test_period/too_good (13 round trips); residual-edge script RESIDUAL_FRAGILE alpha HAC t 2.544; edge-reviewer REVISE (C2 overfitting binding). Robustness: rolling 72-bar warm median +344.91 USD min -50.96, cold median -15.79 USD min -107.56, halves sim +904.76/+232.72, sensitivity plateau + load-bearing params named in STRATEGY.md.
Iteration evidence: v4 additions vs v3 — mid third tier 36-bar, lb_fast 7, cooldown 6, sleeve hold 10, wider trail; fixes — inert mechanisms (sleeve2/fill/regime/per-symbol) tested, rejected on numbers, switched off; rounded simplified params grade-identical.
SCREEN TEST: NOT APPLICABLE — measured trading family, no screenshot/judge.
Size: main.ts + vendor SDK, size_bytes cutoff belum terverifikasi for this family (rank key is PnL, not size).
Delegation: v26 message prepared, signature NOT requested in this round; submit blocked until owner signs + explicit user instruction after these numbers. No rank prediction, no payout promise.
FINAL VERDICT: PASS
