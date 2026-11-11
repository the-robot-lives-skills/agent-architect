# CI & Release — GitHub Actions for Desktop

The release pipeline for an Electron app: a 3-OS build matrix, signing-secret injection **by name**, artifact handling, release gates, and channel promotion. Desktop artifacts ship via GitHub Releases / a download CDN — the house k8s/ArgoCD flow is for web services and does not apply here.

**Version baseline (verified 2026-11-11):** runner labels against the official `actions/runner-images` README · electron-builder 26 stable (26.18.0) · electron-updater 6.8.11 · Electron 45 (45.3.0) · Node ≥22.12 (Electron 45 requirement; electron-vite 5 needs Node 20.19+/22.12+).

> For pipeline-speed optimization (cache strategy depth, parallelism, test tiering), see **devops-engineer** (`references/pipeline-tuning.md`). For what the gates test, see [testing-strategy](testing-strategy.md). For signing/notarization setup, see [packaging-and-signing](packaging-and-signing.md). For feed mechanics, see [auto-update](auto-update.md).

---

## 1. Runner matrix (verified labels)

Verified: 2026-11-11 against github.com/actions/runner-images README. Labels drift — re-check before pinning.

| Label (2026-11-11) | OS / arch | Use |
|---|---|---|
| `macos-latest` = `macos-26` | macOS 26, **arm64** | mac arm64 build; notarization runs here |
| `macos-15-intel` / `macos-26-intel` | macOS x64 | mac x64 build (or build universal on arm64) |
| `windows-latest` = `windows-2025` | Windows Server 2025, x64 | NSIS build + signing |
| `windows-11-arm` | Windows 11 arm64 | Only if you ship win-arm64 |
| `ubuntu-latest` = `ubuntu-24.04` | Ubuntu 24.04 x64 | AppImage/deb build; Linux e2e under xvfb |
| `ubuntu-24.04-arm` | Ubuntu arm64 | Only if you ship linux-arm64 |

**`macos-14` retired from GitHub Actions on 2026-11-02** — workflows still pinning it fail. `macos-latest` migrations roll gradually; pin explicit versions for reproducibility once your matrix is settled. Default shell is bash on mac/linux, PowerShell on Windows — write cross-platform `run:` steps in bash (`shell: bash`) or split per-OS.

## 2. Pipeline shape

```
PR / push to develop:  install → typecheck + lint + fast unit/contract tests → renderer build
                       (no signing, no packaging — minutes, not tens of minutes)

tag v*:                3-OS matrix: install → fast tests → electron-vite build →
                       electron-builder --publish never (sign + notarize) →
                       upload artifacts (installers + latest*.yml + blockmaps)
                       → release job: download all → draft GitHub Release
                       → GATES (human + automated) → promote draft to published
                       → channel promotion beta → latest when earned
```

Package with `--publish never` in the matrix and create the release in a **single downstream job** — three matrix jobs racing `--publish always` at one release is a classic source of half-uploaded feeds.

## 3. Workflow skeleton

```yaml
name: release
on:
  push:
    tags: ['v*']
permissions:
  contents: write

jobs:
  build:
    strategy:
      fail-fast: false
      matrix:
        include:
          - { os: macos-latest,   platform: mac }
          - { os: windows-latest, platform: win }
          - { os: ubuntu-latest,  platform: linux }
    runs-on: ${{ matrix.os }}
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with: { node-version: 22, cache: npm }
      - run: npm ci
      - run: npm run typecheck && npm run test:fast
      - run: npm run build                      # electron-vite build → out/
      - name: Package (sign + notarize)
        shell: bash
        run: npx electron-builder --${{ matrix.platform }} --publish never
        env:
          # --- names only; values live in repo/environment secrets ---
          CSC_LINK: ${{ secrets.MAC_CSC_LINK }}
          CSC_KEY_PASSWORD: ${{ secrets.MAC_CSC_KEY_PASSWORD }}
          APPLE_API_KEY: ${{ secrets.APPLE_API_KEY }}          # base64 .p8
          APPLE_API_KEY_ID: ${{ secrets.APPLE_API_KEY_ID }}
          APPLE_API_ISSUER: ${{ secrets.APPLE_API_ISSUER }}
          APPLE_TEAM_ID: ${{ secrets.APPLE_TEAM_ID }}
          AZURE_TENANT_ID: ${{ secrets.AZURE_TENANT_ID }}
          AZURE_CLIENT_ID: ${{ secrets.AZURE_CLIENT_ID }}
          AZURE_CLIENT_SECRET: ${{ secrets.AZURE_CLIENT_SECRET }}
      - uses: actions/upload-artifact@v4
        with:
          name: installers-${{ matrix.platform }}
          path: |
            release/*.dmg
            release/*.zip
            release/*.exe
            release/*.AppImage
            release/*.deb
            release/latest*.yml
            release/*.blockmap
          if-no-files-found: error

  release:
    needs: build
    runs-on: ubuntu-latest
    environment: release          # protection rules: required reviewers, secret scoping
    steps:
      - uses: actions/checkout@v4
      - uses: actions/download-artifact@v4
        with: { path: dist, merge-multiple: true }
      - name: Verify feed completeness
        run: |
          test -f dist/latest.yml && test -f dist/latest-mac.yml && test -f dist/latest-linux.yml
          ls dist/*.blockmap
      - name: Draft release
        env: { GH_TOKEN: ${{ secrets.GITHUB_TOKEN }} }
        run: |
          gh release create "$GITHUB_REF_NAME" dist/* \
            --draft --title "$GITHUB_REF_NAME" --generate-notes
```

Notes: macOS-only secrets are simply empty on other runners (builder ignores them); Windows signing via `azureSignOptions` needs the three `AZURE_*` vars, or swap in `WIN_CSC_LINK`/`WIN_CSC_KEY_PASSWORD` for a `.pfx`. Add `forceCodeSigning: true` to the builder config so an unsigned build fails loudly. For beta tags (`v*-beta.*`), add `--prerelease` and publish channel ymls (`generateUpdatesFilesForAllChannels: true`).

## 4. Secrets — names, never values

| Name (placeholder) | OS | Content shape | Used by |
|---|---|---|---|
| `MAC_CSC_LINK` | mac | base64 Developer ID `.p12` | `CSC_LINK` |
| `MAC_CSC_KEY_PASSWORD` | mac | p12 password | `CSC_KEY_PASSWORD` |
| `APPLE_API_KEY` | mac | **base64 `.p8`** (not a path) | notarytool via @electron/notarize |
| `APPLE_API_KEY_ID` / `APPLE_API_ISSUER` / `APPLE_TEAM_ID` | mac | key id / issuer UUID / team id | notarization |
| `AZURE_TENANT_ID` / `AZURE_CLIENT_ID` / `AZURE_CLIENT_SECRET` | win | service principal | Azure Artifact Signing (formerly Trusted Signing) |
| `WIN_CSC_LINK` / `WIN_CSC_KEY_PASSWORD` | win | base64 `.pfx` + password (alternative to Azure) | signtool |
| `GITHUB_TOKEN` / `GH_TOKEN` | all | auto-provided / fine-grained PAT | release creation, publish |

Rules: values only in GitHub environment/repo secrets (house dev secrets in dc/Infisical — reference key names in docs, never values); **no signing secrets on PR workflows** (fork PRs must never see them); scope the `release` environment with required reviewers so a tag push alone can't publish; mask everything in logs; Windows env values cap at 8192 chars (re-export certs without the full chain if oversized). Rotate on any suspicion — a leaked publish/signing credential is a supply-chain incident, not a chore.

## 5. Caching (baseline)

| Cache | Path | Key |
|---|---|---|
| npm | setup-node `cache: npm` | lockfile hash |
| Electron download | mac `~/Library/Caches/electron`, win `%LOCALAPPDATA%/electron\Cache`, linux `~/.cache/electron` | electron version |
| electron-builder tools | mac `~/Library/Caches/electron-builder`, win `%LOCALAPPDATA%/electron-builder/Cache`, linux `~/.cache/electron-builder` | builder version |

The Electron binary download is the flakiest network step — caching it removes the most common red-X-that-isn't-your-fault. Deeper cache/parallelism work: devops-engineer advisory above.

## 6. Release gates

Record outcomes in [release-readiness-checklist](../../assets/release-readiness-checklist.md). House posture is velocity-first: the fast subset runs per change; the full gate set runs at the release boundary; integrity gates never bend.

| Gate | Evidence | Owner |
|---|---|---|
| Fast tests green on all 3 OSes | matrix job logs | CI |
| Feed completeness | `latest*.yml` + blockmaps + installers present (§3 verify step) | CI |
| Signing/notarization | `spctl`/`stapler`/`signtool verify` output; `forceCodeSigning` didn't trip | CI + release job |
| Fuses audited | `npx @electron/fuses read --app <artifact>` in the mac/win jobs | CI |
| E2E smoke on 3 OSes | Playwright Electron run against packaged app | CI or staged manual |
| Update from previous release | old install → staging feed → new version, per OS/channel | manual/staged ([auto-update](auto-update.md) §10) |
| Clean-VM first run | Gatekeeper/SmartScreen/desktop integration clean | manual |
| Security checklist | [hardening-and-auth](../security/hardening-and-auth.md) §12 | engineer |
| CHANGELOG + version bump | dated entry, semver matches tag | engineer |
| Publish approval | `release` environment reviewer approves the draft | human (posture-dependent) |

A green pipeline is not a released app: the draft becomes public only after the gates above are recorded. "Verified" means the packaged artifact was exercised — not that the dev server worked.

## 7. Channel promotion

1. **Beta:** tag `v1.4.0-beta.1` → matrix builds with `generateUpdatesFilesForAllChannels: true` → draft **prerelease** with `beta*.yml` + `latest*.yml` (all-channel generation) → beta-channel users (`autoUpdater.channel = 'beta'`) pick it up. GitHub publish must set `channel` explicitly — tag detection is not honored for GitHub (verified v26 docs).
2. **Observe:** staged rollout (`stagingPercentage` in the yml) + crash/error telemetry before widening.
3. **Promote to stable:** release `v1.4.0` referencing the **same binaries** (repackage only if nothing consumed the beta yet — consumed sha512s are immutable contract). Un-draft, clear prerelease, ensure `latest*.yml` points at the promoted assets. Never rebuild a version that feeds already reference.
4. **Pull a bad release:** publish a *higher* version with the fix or prior code — same-version re-upload strands updated users (verified updater semantics). See [auto-update](auto-update.md) §8.

## 8. Common failure modes

| Symptom | Cause | Fix |
|---|---|---|
| Updater 404s on `latest-mac.yml` | Release uploaded installers only | Feed-completeness gate (§3); zip target enabled |
| "App is damaged" on mac | Unsigned/ad-hoc build quarantined | Real Developer ID + notarize + staple; fuses `resetAdHocDarwinSignature` when flipping without immediate re-sign |
| Notarization hangs | Apple-side latency or locked keychain | Builder polls — check Apple system status; `security set-key-partition-list` in CI |
| SmartScreen wall on every release | OV reputation reset / Artifact Signing cert rotation | Timestamp signatures; volume builds reputation; set expectations for OV |
| EV signing fails headless | Hardware dongle | Move to Azure Artifact Signing or cloud HSM |
| `macos-14` job never starts | Image retired 2026-11-02 | Migrate labels (§1) |
| Windows build: cert env var truncated | 8192-char env cap | Re-export pfx without full chain |
| Linux e2e: cannot open display | No X/Wayland session | xvfb-run; test Wayland separately on real sessions |
| Half-published release | Matrix jobs racing `--publish always` | Single release job (§2) |
| Rebuilt beta strands users | sha512 changed under a consumed version | Promote identical artifacts (§7) |

## 9. House context (one line)

Desktop releases are GitHub Releases/CDN artifacts with an update feed — no container image, no helm bump, no ArgoCD. The monorepo gitlink may be bumped to record the shipped source SHA; that records, it does not deploy.