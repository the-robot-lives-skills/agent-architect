# s6 — Publish findings if a target is set

The final disposition step. This step carries `confirmation: user` because an external
publish is irreversible — sending to a blog, KB, mailing list, or stakeholder channel
cannot be unsent. With `{inputs.publish_target}` set to `none` it is a logged no-op;
approve it and move on.

## No target (`publish_target: none`)

Edit findings.md's `## Publication` section to:

```
Not published — no external target
```

Note the disposition in the run log. Done — the study's record lives under
`{runs_dir}/`, complete without publication.

## Target set

1. **Confirm with the user** — show what will be sent, where, and in what form. Log
   the approval in the run log. No approval, no send — that is the whole gate.
2. **Match the format to the audience** (from the skill's publication formats):

   | Audience | Format | Emphasis |
   |---|---|---|
   | Internal team | Decision memo, 1–2 pages | Recommendation + key evidence |
   | Technical blog | Article, 1500–3000 words | Methodology + findings + implications |
   | Knowledge base | KB entry | Structured findings with citations |
   | Stakeholders | Executive summary, 1 page | Business impact + confidence |
   | Community | Open research note | Full methodology, data, analysis |

   Methodology, results, and limitations travel with the findings in every format —
   a result without its method is a claim, not a finding.
3. **Send once.** This step is non-idempotent: if a crash lands after the send, resume
   re-verifies the recorded disposition instead of sending again.
4. **Record the disposition** — replace `pending` in findings.md's
   `## Publication` section with `Published to <target> (<date>)`, and note the same
   in the run log.

The m5/s6 gate checks the Publication section states a final disposition and that no
`pending` remains anywhere in findings.md.

> Source: research-and-development skill, Phase 6 (publication) and its audience/format
> table. This guide is the fallback contract.
