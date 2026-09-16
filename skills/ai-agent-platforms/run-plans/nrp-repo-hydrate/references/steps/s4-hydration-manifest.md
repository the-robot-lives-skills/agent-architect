# s4 — Hydration manifest gate: tokens gone, provenance committed

This is the post-hydration gate from the hydration playbook. All four checks are
mechanical; run them, and fix-forward if any fails (a failed substitution is fixed by
re-running the substitution or hand-substituting the stragglers — then re-grep).

## 1. Zero `__TOKEN__` placeholders

```bash
! grep -rIn '__[A-Z][A-Z_]*__' \
  "{inputs.monorepo_root}/projects/{inputs.project_dir}/app" \
  --exclude-dir=.git --exclude-dir=deps --exclude-dir=_build --exclude-dir=node_modules
```

Zero hits or the hydration is incomplete.

## 2. Zero `Starter` remnants

```bash
! grep -rIn 'Starter' \
  "{inputs.monorepo_root}/projects/{inputs.project_dir}/app" \
  --exclude-dir=.git --exclude-dir=deps --exclude-dir=_build --exclude-dir=node_modules
```

PascalCase only — the theme value `starter` (lowercase) is legitimate and must not
trip this check.

## 3. Provenance exists

```bash
test -s "{inputs.monorepo_root}/projects/{inputs.project_dir}/app/.base-hydration.yaml"
```

It must carry: source template path, tarball path + md5 fingerprint, tool, timestamp,
args, derived names, and the `start_app_scaffold.applied` flag (flips when
provisioning runs — leave it consistent with what s3 actually did).

## 4. Provenance COMMITTED — do not skip this

```bash
(cd "{inputs.monorepo_root}/projects/{inputs.project_dir}" \
   && git ls-files --error-unmatch app/.base-hydration.yaml) \
 || git -C "{inputs.monorepo_root}" ls-files --error-unmatch \
      "projects/{inputs.project_dir}/app/.base-hydration.yaml"
```

Commit in the OWNING repo (per the s1 determination): submodule → `develop`;
monorepo-owned path → monorepo `main`. **`.base-hydration.yaml` is what makes every
future scaffold update (app-hydrator Lane 2 / `llm-merge-start-app`) a staged
three-way merge instead of archaeology** — an uncommitted provenance file is the
single most expensive shortcut in this plan. State in the run log which repo took the
commit and quote the commit line.
