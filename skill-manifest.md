# Skill manifest
family: trading

- backtest-expert: ran scripts/evaluate_backtest.py on final variant, 13 round trips, win rate 100%, DD 1.05%, 2x-fee grade PnL +1225.28 USD; stock gate NOT_EVALUABLE 60/100 blocking small_sample/short_test_period/too_good recorded as audit, adapted evidence = halves +904.76/+232.72 USD sim and sensitivity plateau/load-bearing list. evidence: `research/improve2/evaluate-backtest.out`
- residual-edge-analyzer: ran scripts/analyze_residual_edge.py on 68 rows of two-hour blocks vs equal-weight buy-and-hold; alpha HAC t-stat 2.544 versus 2.0 threshold, status RESIDUAL_FRAGILE so no alpha claim beyond dev window. evidence: `research/improve2/residual-report.md`
- edge-strategy-reviewer: C1-C8 applied by hand; C2 overfitting binding after ~46k sim variants ronde 2 on 136 bars, C3 window-capped at 26 trades/13 round trips, verdict REVISE band — submit only on explicit user instruction after gate numbers. evidence: `research/improve2/grade-final1.json`
- grader-environment: main.ts Node stdlib plus vendored kit SDK only, no network, deterministic across 2 grade-local runs identical action_log_sha256 4de9d1f7, 26 trades, 0 rejected. evidence: `research/improve2/grade-final2.json`
- signal_watch: bounty filter re-checked live — free entry $0, USDC payout, 10 paid places, closes 18 Dec 07:00 WIB, delegation v26 not yet signed so submit blocked on owner signature. evidence: `research/improve2/prework-evaluation.md`
- rank_analysis: rank brief from live boards — cutoff #10 +1380.36 USD stable across 5662->5730 entries, gap to cutoff -87.72 USD named concretely, user target +1276 beaten +1.30%, no rank prediction made. evidence: `leader-study.md`
- bounty_dataset_identity_check: kit dataset_sha256 22c6d785ff35 verified identical Sprint I/Sprint II from leaderboard phase + kit.json, so dev numbers are comparable and final is fresh 72h tape, not a relisted gate-failed dataset. evidence: `research/improve2/prework-evaluation.md`
- makefun_bounty: builder-gate + research discipline applied with beat-target 1276 USD (user decision); margin recomputed +1.30% positive, margin vs live cutoff -6.36% stated in gate report, no submit before signature. evidence: `research/improve2/builder-gate.out`

## Autopsy traceability — autopsy-pumpfun.md
- L-T1 -> dataset identity verified from kit manifest: dataset_sha256 22c6d785 same Sprint I, recorded in leader-study.
- L-T2 -> every counted variant graded with grade-local official grader; sim shortlist only, sim 1240.7 vs grade 1292.64 recorded, sim never gate evidence alone.
- L-T3 -> trade count capped: max 7 seats at 25% weight, final 26 trades versus causal leaders 22-61 trades, no churn to chase PnL.
- L-T4 -> leaderboard re-fetched live twice at gate time; beat-target is user minimum 1276 USD with live #10 cutoff 1380.36 USD stated, not morning snapshot.
- L-T5 -> final-window transfer risk stated: rolling warm 72-bar median +344.91 USD, cold median -15.79 USD, cash default plus sleeve hedges up-tape.
- L-T6 -> cash default: seats max 7, weight cap 25% per symbol, dip-scaled take-profit, dev max drawdown 1.05% versus guardrail 25%.
- L-T7 -> README and STRATEGY mechanism text match final constants in main.ts (mid 36-bar/6.45%/TP4.97%, trail pullback 4.90%, sleeve 20-bar/2.58%/TP5.71%/hold10), checked after last parameter change.

## Research discipline
- prework-evaluated-at: 2026-12-16T11:33:49Z
- build-started-at: 2026-12-16T11:40:00Z
- prework-weakness: v3 dev +1231.32 USD below user target +1276 USD gap +44.68 (+3.63%) and below live #10 cutoff +1380.36 margin -10.80%, 11 round trips, cold median -9.34 USD
- prework-skill-action: custom-skills/makefun_bounty/SKILL.md research discipline + builder-gate applied as submit brake for improve ronde 2, beat-target reset to user minimum 1276
- literacy-sources: workspace/leader-study-log.md, workspace/build-30nov/autopsy-pumpfun.md
- beat-metric: dev Net PnL USD
- beat-target: 1276
- entry-value: 1292.64
- beat-direction: higher
- margin-pct: 1.30
- ledger-entries: 86
- ledger-paid: 2
- ledger-earned-usd: 3
- result-ledger-path: workspace/makefun-earnings.md
- parent-check: live #10 cutoff Sprint II = 1380.36 USD @ make.fun leaderboard API 2026-12-16T11:55:11Z
- parent-check: dataset sha256 = 22c6d785ff35 @ leaderboard phase dataset_sha256 2026-12-16T11:34:00Z
- parent-check: grade-local final = 1292.64 USD 26 trades @ kit grade-local run1+run2 identical action log 4de9d1f7 2026-12-16T11:52:00Z
- parent-check: delegation v26 signature = not requested @ delegation-v26-message.txt record 2026-12-16T11:33:49Z
