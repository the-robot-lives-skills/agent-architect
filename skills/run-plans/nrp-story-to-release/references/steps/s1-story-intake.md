# s1 — Story intake

Goal: the story, its context, and its personas are loaded and restated without drift,
and every acceptance criterion is classified before any gate is scored.

1. Read `{inputs.repo_path}/project-management/user-stories/{inputs.story_ref}.md` and
   its entry in `project-management/user-stories/index.yaml` (if present).
2. Extract the persona IDs from the story frontmatter (`personas:` block) and read every
   linked persona file under `project-management/personas/`. If `inputs.personas_in_scope`
   was provided, note which personas are in scope for m5 but STILL read all linked ones —
   constraint binding (m2) needs them all.
3. Create the pipeline directory and start `grooming.md` with:

   ```markdown
   # Grooming — {inputs.story_ref}
   Story: <title>
   Restatement: <the story in ONE sentence>
   Complexity: S|M|L|XL
   ```

4. Diff your restatement against the title — drift (the restatement claims more or less
   than the title) goes into the ambiguity log (s2), not a silent rewording.
5. Classify every acceptance criterion in a table:

   | Criterion | Classification | Notes |
   |---|---|---|
   | AC-1 | testable | GWT present, observable outcome |
   | AC-2 | vague | "feels fast" — no threshold; propose GWT rewrite |

   - **testable** — Given/When/Then, observable outcome.
   - **vague** — adjective-only; propose a Given/When/Then rewrite (do not apply it yet).
   - **missing-context** — references a state/permission/edge nobody defined.

Done when `grooming.md` has the `Restatement:` line and the classification table. Do not
score the gate here — s3 does that against a complete record.
