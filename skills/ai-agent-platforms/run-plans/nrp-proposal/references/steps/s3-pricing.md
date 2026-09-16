# s3 — Pricing model & rate math

Goal: pick the pricing model by decision, not by vibes, and close the arithmetic.
Append to `{runs_dir}/estimate.md`:

```markdown
## Pricing model
Branch: <fixed-price | milestone-based | T&M with cap | retainer | hybrid>
Trigger: <the condition from the tree that selected this branch, in one sentence>

## Price
Total base: <Σ expected-hours × rate>
Risk buffer: <base × multiplier, with the multiplier justified (10–30% by uncertainty)>
Margin: <(base + buffer) × target margin, or "included in rates">
Price: <base + buffer + margin>
```

## The decision tree (from proposal-writer)

```
Is the scope well-defined and stable?
├── Yes → Can you estimate confidently (±15%)?
│   ├── Yes → Fixed-price or Milestone-based
│   └── No → Milestone-based with re-estimation gates
└── No → Is it ongoing/advisory work?
    ├── Yes → Retainer
    └── No → T&M with a cap, or Discovery phase (fixed) → Execution (milestone)
```

Write the **Trigger** line as the specific condition that fired, citing your own
scope facts — e.g. "scope has 4 unresolved integration unknowns (U3, U5–U7) and
three-point spread > 40% on T4/T6, so scope is not stable; not ongoing/advisory, so
T&M with a cap". The m2 gate has the runner quote this line and judge whether the
condition matches the scope — a branch quoted without a scope-grounded trigger fails.

Risk allocation cheat-sheet: fixed-price = you bear scope risk (demand stable scope);
T&M = client bears it (they accept estimate uncertainty); milestone-based = shared,
each milestone a mini fixed-price; retainer = client bears utilization risk. If the
client needs budget certainty but the scope isn't stable, the tree's answer is a fixed
Discovery phase followed by milestone-based execution — hybrid.

## The math gate

`{plan_root}/bundled/estimate-check.sh {runs_dir}/estimate.md` exits 0 only when:
- at least one `| T<n>` row carries numeric Expected h and Rate,
- `Total base:` equals Σ(Expected h × Rate) within 0.5,
- `Branch:` and `Trigger:` lines are non-empty.

If the script fails, fix the estimate — never the script. Buffer and margin lines are
not machine-checked; they must be present and arithmetically consistent because the
Investment section will restate them and a client will check.
