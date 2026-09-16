# s5 — Verify tracking on the landing page (the NO-GO gate)

This is the mechanical spine of the plan. **Untracked spend is the single worst
outcome in paid acquisition** — money moves, nothing is measurable, and every later
decision is vibes. This gate makes that outcome structurally impossible: launch does
not proceed until the recorded conversion tag is found *in the live page markup*.

## 1. Fetch the landing page and record evidence

```sh
curl -fsSL "{inputs.landing_url}" -o /tmp/landing.html
grep -n -i -m3 "gtag\\|googletagmanager\\|connect.facebook.net\\|fbq(" /tmp/landing.html
```

- google-ads: expect a `googletagmanager.com/gtag/js?id=AW-…` include or `gtag('event',
  'conversion', …)` snippet.
- meta: expect a `connect.facebook.net/…/fbevents.js` include and an `fbq('init', '<id>')`.
- other: locate the platform's documented tag marker.

Quote the matched lines verbatim into `{runs_dir}/tracking-verification.md` under a
`## Evidence` section. **The tag id in the markup must equal the `- Tag:` line written
in s4** — the gate one-liner mechanically enforces this:

```sh
curl -fsSL "{inputs.landing_url}" | grep -qF "$(awk '/^- Tag:/{print $3; exit}' {runs_dir}/tracking-verification.md)"
```

(Record the tag id as a single token — `AW-XXXXXXXXX` or a numeric pixel id — so the
awk extraction works.)

## 2. Verify the tagged URLs resolve

The exact URL the ads will carry must return 200:

```sh
curl -fsSL -o /dev/null "{inputs.landing_url}?utm_source=<platform-slug>&utm_medium=cpc&utm_campaign=<campaign-slug>&utm_content=<variant>"
```

If `{inputs.landing_url}` already contains a query string, the UTM join must use `&`
and the existing params must survive the platform's auto-tagging — verify that too and
note it in the evidence. (The m2 gate checks a check-tagged URL; the guide covers the
real one.)

## 3. Platform-side test event

Fire a test conversion the platform dashboard can see (Google Ads tag diagnostics /
Meta Events Manager test events). If the platform cannot fire test events pre-launch,
say so explicitly on a `- Verified:` line — the gate requires the line, and honesty
about the limitation is an acceptable value; silence is not.

## 4. Write the record

Append to `{runs_dir}/tracking-verification.md`:

```markdown
- Verified: <date> — tag <id> found in live markup (quoted below); tagged URL 200;
  platform-side test event <fired | not possible pre-launch — noted>
## Evidence
<quoted curl/grep output>
```

## If the gate fails

The run does NOT proceed to m3. Fix the landing (tag missing or wrong id) or the
record (mismatched/empty tag line) and re-verify. Escalating to the user with "should
we launch anyway?" is not a repair path — the answer is no.
