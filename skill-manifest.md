# Skill manifest
family: trading

- backtest-expert: ran scripts/evaluate_backtest.py on final variant, 11 round trips, win rate 90.9%, DD 0.96%, 2x-fee PnL +1053.93 USD still positive; stock gate NOT_EVALUABLE 60/100 recorded honestly as audit. evidence: `research/evaluate-backtest.out`
- residual-edge-analyzer: ran scripts/analyze_residual_edge.py on 68 rows of two-hour blocks vs buy-and-hold baseline; alpha HAC t 2.379, residual edge ratio 0.390x versus 1.0x baseline, status RESIDUAL_FRAGILE so no alpha claim beyond dev window. evidence: `research/residual-report.md`
- edge-strategy-reviewer: applied C1-C8 to two-tier washout mechanism; overfitting binding because parameters searched over thousands of sim variants on one 136-bar dev window, sample 18 trades / 11 round trips window-capped. evidence: `research/grade-final-run2.json`
- grader-environment: main.ts Node stdlib plus vendored kit SDK only, no network, deterministic across 2 grade-local runs identical action_log_sha256 4a6bb4e7, 18 trades, 0 rejected orders. evidence: `research/grade-final-run2.json`

## Autopsy traceability — autopsy-pumpfun.md
- L-T1 -> dataset identity verified from kit manifest: dataset_sha256 22c6d785 differs from gate-failed Pump.fun b661ceee, recorded in gate report.
- L-T2 -> every counted variant graded with grade-local official grader; sim used only to shortlist, sim 1114.5 vs grade 1109.24 recorded, never as gate evidence alone.
- L-T3 -> trade count capped by construction: max 5 seats at 25% weight, final 18 trades versus leaders 27-46 trades, no churn to chase PnL.
- L-T4 -> leaderboard re-fetched live at gate time; beat-target is live #10 cutoff 1085.17 USD, not brief snapshot from morning.
- L-T5 -> final-window transfer risk stated: deep-washout parameters searched on dev window, rolling 72-bar median checked in sim, cash default hedges up-tape.
- L-T6 -> cash default: seats max 5, weight cap 25% per symbol, dip-scaled take-profit, dev max drawdown 0.96% versus buy-and-hold 10.92%.
- L-T7 -> README and STRATEGY mechanism text match final constants in main.ts after last parameter change, checked against candidate-params.json.

## Research discipline
- prework-evaluated-at: 2026-12-16T06:27:42Z
- build-started-at: 2026-12-16T06:35:00Z
- prework-weakness: v1 dev +800.05 USD rank 61 versus live #10 cutoff 1169.31 USD gap 369.26 USD, 16 round trips, lookback load-bearing 6h +522 versus 10h +214
- prework-skill-action: custom-skills/makefun_bounty/SKILL.md research discipline + builder-gate 31 checks applied as submit brake for v2
- literacy-sources: workspace/leader-study-log.md, workspace/build-30nov/autopsy-pumpfun.md
- beat-metric: dev Net PnL USD
- beat-target: 1085.17
- entry-value: 1109.24
- beat-direction: higher
- margin-pct: 2.22
- ledger-entries: 86
- ledger-paid: 2
- ledger-earned-usd: 3
- result-ledger-path: workspace/makefun-earnings.md
- parent-check: live #10 cutoff Sprint II = 1085.17 USD @ make.fun leaderboard API 2026-12-16T06:49:00Z
- parent-check: dataset sha256 = 22c6d785ff35 @ kit manifest.json 2026-12-16T06:30:00Z
- parent-check: grade-local final = 1109.24 USD 18 trades @ kit grade-local run2 2026-12-16T06:50:00Z
- parent-check: delegation v25 covers Sprint II = false @ delegation register record 2026-12-16T06:49:00Z
