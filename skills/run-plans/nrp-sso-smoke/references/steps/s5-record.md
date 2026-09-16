# s5 — Write the smoke record and state the verdict

Write `{runs_dir}/sso-smoke-record.md` with EXACTLY these six `## ` sections. The
record is the run's whole story for a reader who wasn't there — one screen of facts,
no values, no adjectives.

## Section contract

1. **`## Target & Env`** — app repo, frontend dir, `{inputs.base_url}`, `{inputs.env}`
   (and, if prod, the logged user approval), `{inputs.auth_entry_path}`, date.
2. **`## Preflight`** — creds resolved (presence-check phrasing only), cypress +
   lane present, base URL 200. One line each.
3. **`## Dry Probes`** — the three s2 probes with outcomes (entry 302 + state/nonce,
   discovery 200, issuer) and, if the triage ladder was used, which rung it reached.
4. **`## E2E Result`** — exit code, passing/failing summary line quoted from the
   transcript, attempts used, AND the quoted visual evidence: final URL + the
   authenticated UI marker from the video/screenshot.
5. **`## Quirks Audit`** — pointer to `{runs_dir}/quirks-audit.md` plus the one-line
   rollup: 8 rows, X PASS, Y NA, 0 FAIL (or the FAIL rows named).
6. **`## Verdict & Next Moves`** — the machine-greppable line at section top:

   - `Verdict: PASS — SSO login path healthy on <host> as of <date>` when exit 0,
     visual landing quoted, and zero FAIL quirk rows; or
   - `Verdict: ESCALATED — <failing surface>: <one-line finding>` naming exactly one
     surface and the concrete next move:
     - app-side wiring → repair via **nrp-repo-hydrate**'s OIDC killer tests (s7/s8
       of that plan);
     - provider side → Authentik provider/flow inspection at auth.derobot.is;
     - domain policy → `SSODomains`/values fix admitting `therobotlives.com`;
     - e2e flake → the cooldown-retry recipe from s3, then re-run this plan.

## Secret-free assertion (the m5 judge gate)

Re-read the record, the quirks audit, and the e2e transcript. State in the run log:

- WHERE credential evidence appears: dc command references (`dc get auto …
  --reveal --raw`) and presence checks — and nowhere a value, a hash, a prefix, or
  an echo of one;
- that no `set -x` output or env dump contaminated the transcript.

Values cannot be grepped for exhaustively — the runner asserts this by inspection,
and says so. This inspection note IS the disposition for the judge-checked criterion.

## Closure

- PASS runs: note that a re-run of this plan after any SSO-provider change is the
  standing regression gate for the app.
- ESCALATED runs: the run log carries the quirks table + transcript paths; the
  verdict's named surface is the escalation — do not open a repair inside this run.
