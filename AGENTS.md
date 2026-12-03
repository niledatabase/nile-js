# AGENTS.md

Operational guide and repo-specific gotchas for AI agents and contributors working in `niledatabase/nile-js`.

## 1. Monorepo & Tooling

- **Package manager:** Yarn Berry (`yarn@4.9.2` via Corepack, `.yarn/releases/yarn-4.9.2.cjs`, `nodeLinker: node-modules` in `.yarnrc.yml`). Always use `yarn` for installs, builds, and scripts — never `npm install` (the only intentional `npm` call in this repo is `npm publish` in CI for npm OIDC Trusted Publishing).
- **Published packages (7):** defined in `lerna.json` and `.github/workflows/publish.yaml`:
  - `packages/client` (`@niledatabase/client`)
  - `packages/server` (`@niledatabase/server`)
  - `packages/react` (`@niledatabase/react`)
  - `packages/express` (`@niledatabase/express`)
  - `packages/elysia` (`@niledatabase/elysia`)
  - `packages/nextjs` (`@niledatabase/nextjs`)
  - `packages/nitro` (`@niledatabase/nitro`)
- **Private / non-published directories:**
  - `apps/nextjs-kitchensink` (`@niledatabase/nextjs-kitchensink`) is a private demo/Vercel preview app.
  - `packages/h3` (if present locally as ignored `dist`/`node_modules`) is **not** a tracked workspace package.
- **Common commands:**
  - Install: `yarn install --immutable`
  - Build all publishable packages: `yarn build` (runs topologically via `--topological-dev`)
  - Build packages + Next.js kitchensink: `yarn build:nextjs`
  - Build Storybook: `yarn build:storybook`
  - Lint repo-wide: `yarn lint` (ESLint 9 flat config + Prettier 3, `--max-warnings=0`)
  - Typecheck repo-wide: `yarn typecheck` (`tsc --noEmit` across root and all workspaces)
  - Run all unit tests: `yarn test` (or individually: `yarn test:server`, `yarn test:client`, `yarn test:react`, `yarn test:express`, `yarn test:elysia`, `yarn test:nitro`, `yarn test:nextjs`)
  - Run consumer install & runtime smoke tests across all 7 packages: `yarn test:smoke` (packs local tarballs and runs a clean `npm install` + CJS/ESM runtime + 4 `tsc` checks in a temp dir; use `yarn test:smoke:published -- --version=<ver>` or `--tag=alpha` to verify live npm registry packages)
  - Run live-DB integration tests: `yarn test:server:integration` (requires `NILEDB_*` env vars; gated to trusted CI runs so forks/Dependabot PRs don't fail; avoid leaving dirty/mutated fixtures behind)

## 2. Commits, Git Hooks & Branch Protection

- **Conventional Commits enforced locally and in CI:**
  - `.husky/commit-msg` runs `yarn commitlint --edit $1` (`@commitlint/config-conventional`, max header length 100 chars).
  - `.husky/pre-commit` runs `yarn lint-staged` (`prettier --write` on `{packages,apps}/**/*.{mjs,js,ts,jsx,tsx}`).
  - Release commits from `lerna version` **must** use `--message "chore(release): %s [skip ci]"`. Lerna's `%s` already includes the `v` prefix (e.g., `v5.3.2`) — using `v%s` produces `vv5.3.2` and fails `commitlint`.
- **`[skip ci]` trap on PRs:**
  - Do **not** put `[skip ci]` on commits in a PR branch — GitHub Actions skips `pull_request` workflows too, which prevents the required `deploy` check from running and blocks merging.
  - To merge a docs/chore-only PR to `main` without triggering a new `alpha` publish, let CI pass on the PR first, then include `[skip ci]` only in the **squash-merge** commit title.
- **`main` branch protection:**
  - Protected by org `default protection` (requires PR, blocks deletion & force-push) and repo `main` ruleset (requires the `deploy` check with `strict_required_status_checks_policy: true`, so PR branches must be up-to-date with `main` before merging).
  - Every push to `main` (without `[skip ci]`) triggers `.github/workflows/publish.yaml` to bump and publish an `alpha` prerelease.
- **`stable` branch rules:**
  - Protected against deletion, creation, and non-fast-forward pushes.
  - **Never push to `stable` unless explicitly cutting a `latest` stable release.** Any push to `stable` immediately graduates versions via `lerna version --conventional-graduate`, publishes `latest` to npm and GitHub Packages, and creates a GitHub Release.
  - After cutting a `stable` release, sync `stable`'s release commit back into `main` via PR (or branch from `origin/stable`) so `main` stays linear with `stable` and `lerna version` stays in sync.

## 3. CI & Vercel Preview Deployments (`.github/workflows/test.yaml`)

- The `deploy` job (`needs: [lint, typecheck, test, smoke]`) deploys `apps/nextjs-kitchensink` (`vercel.kitchensink.json`) and Storybook (`vercel.storybook.json`) to Vercel on PRs and is a **required status check** on `main`.
- **`VERCEL_TOKEN` is stored in GitHub *environment* secrets, NOT repository secrets:**
  - `auto-preview` environment (used for `OWNER`, `MEMBER`, `COLLABORATOR` PRs)
  - `preview` environment (used for external contributor PRs)
- If `deploy` fails with `The token provided via the --token option is not valid`, rotate `VERCEL_TOKEN` in **both** `auto-preview` and `preview` environments (scoped to the `niledatabase` Vercel team) — an expired token blocks all PR merges to `main`.

## 4. Release & Publishing Pipeline (`.github/workflows/publish.yaml`)

- **Single unified workflow for `main` (`alpha`) and `stable` (`latest`):**
  - **Do NOT rename or split `.github/workflows/publish.yaml`** without updating Trusted Publisher settings on all 7 packages on npmjs.com. npm OIDC Trusted Publishing binds strictly to repository (`niledatabase/nile-js`) + exact workflow filename (`publish.yaml`).
  - Newly created npm Trusted Publisher connections expire after **48 hours** if not validated by a publish run. Keeping `main` and `stable` in one workflow guarantees all 7 connections stay validated.
- **Tokenless npm OIDC Trusted Publishing + SLSA Provenance:**
  - Publishing to `https://registry.npmjs.org/` uses GitHub Actions OIDC (`permissions: id-token: write`), Node `24.x`, and `npm >= 11.5.1` (checked in the workflow) via `npm publish "./$pkg" --access public --provenance --tag "$TAG"`.
  - **Do NOT switch back to `lerna publish`:** keep `npx lerna version` for conventional commits/CHANGELOGs/tags and native `npm publish --provenance` for npm OIDC Trusted Publishing.
  - **Prerelease `peerDependencies` sync:** on `main` (`alpha`), `publish.yaml` appends `|| ^<version>` to internal `@niledatabase/*` `peerDependencies` on disk right before `npm publish` (without committing it to git) so alpha prerelease installs don't hit `ERESOLVE` while stable releases keep clean `^5.2.0` / `^5.0.0` bounds.
  - **No `NPM_TOKEN` and no `.npmrc` during the npmjs.org step:** `publish.yaml` runs `rm -f .npmrc` before publishing to npmjs.org, writes `.npmrc` with `NODE_AUTH_TOKEN: ${{ secrets.GITHUB_TOKEN }}` *only* for the GitHub Packages step, and removes `.npmrc` in an `if: always()` cleanup step. Keep `.npmrc` in `.gitignore` so `lerna version` never fails on a dirty working tree or commits credentials.
  - **Never put `workspace:` specifiers in runtime `dependencies` or `peerDependencies`:** native `npm publish` does not rewrite `workspace:^` the way `yarn npm publish` does. (`packages/{express,elysia,nextjs,nitro,react}` have internal `workspace:^` entries only in `devDependencies`; never copy that pattern into `dependencies` or `peerDependencies` of publishable packages.)
- **GitHub Packages `E403 permission_denied: write_package`:**
  - If a single package fails to publish to `npm.pkg.github.com` with `403`, check `https://github.com/orgs/niledatabase/packages/npm/<pkg>/settings` → **Manage Actions access** and ensure `niledatabase/nile-js` has at least **Write** access. (Packages originally created from another repo such as `niledatabase/nad` do not grant `nile-js` access automatically.)
- **Adding a new publishable package:**
  1. Add it to `lerna.json` (`packages`) **and** both `for pkg in ...` loops in `.github/workflows/publish.yaml`.
  2. Configure npm Trusted Publishing (`GitHub Actions`, `niledatabase`/`nile-js`, `publish.yaml`, `Allow npm publish` + `Allow npm dist-tag`) on npmjs.com and trigger a publish within 48 hours to validate.
  3. Grant `niledatabase/nile-js` Write/Admin access under GitHub Packages **Manage Actions access**.
  4. When configuring multiple packages on npmjs.com, confirm WebAuthn Security Key prompts **one tab at a time** — concurrent npm 2FA prompts invalidate each other.
- **Verifying npm publishes:**
  - `.github/workflows/publish.yaml` automatically runs a `verify-published` job (`needs: publish`) that waits for all 7 packages + their dist-tag on `registry.npmjs.org`, runs a clean `npm install` in an isolated temp directory, and executes CJS/ESM runtime + TypeScript consumer checks (`scripts/smoke-test-packages.mjs --mode=registry`).
  - `npm publish --provenance` indexes asynchronously (usually 2–5 minutes before dist-tags and `dist.attestations` / `_npmUser.trustedPublisher` appear on `registry.npmjs.org`).
  - Querying `/@niledatabase/<pkg>/<version>` too early can cause Fastly CDN to cache a temporary `404` — append a cache-buster query param (e.g. `?_=<timestamp>`) when verifying immediately after a run.

## 5. Known Codebase Pitfalls (Remediated in Audit `#1044`–`#1069`)

Keep these invariants in mind when refactoring or adding features:

- **Proxied HTTP responses (`packages/server`, `packages/nitro`):** Node's `fetch` transparently decompresses response bodies while leaving upstream `content-encoding` / `content-length` headers intact — strip stale encoding/length headers before forwarding responses (see PR #1043, `#1051`).
- **Per-request & tenant context isolation (`packages/server`, `packages/express`, `packages/elysia`, `packages/nextjs`):** Watch out for module/singleton mutable context (`lastUsedContext`, `#config.context`, process-wide `eventer`) and framework body parsers consuming request streams before forwarding (`#1045`, `#1049`, `#1050`, `#1059`, `#1061`).
- **Tenant DB queries & pools (`packages/server`):** Never interpolate `tenantId`/`userId` directly into `SET nile.tenant_id` / `SET nile.user_id` SQL statements, and be careful around `DBManager` pool error/eviction paths (`#1044`, `#1058`).
- **Auth & proxy security (`packages/server`):** Never treat non-2xx JSON payloads or null sessions as authenticated; validate upstream paths and origins (`#1046`, `#1047`, `#1048`).
- **React & Client SDK (`packages/react`, `packages/client`):** Watch out for mutable Proxy snapshots with `useSyncExternalStore`, environment-dependent `getServerSnapshot()` values (never capture `auth.state.baseUrl` at module load because SSR falls back to `http://localhost:3000` while deployed browsers resolve `window.location.origin`, causing React #418 hydration mismatches), SSR singleton `QueryClient` sharing, duplicated `react`/`react-dom`/`@tanstack/react-query` in `dependencies` vs `peerDependencies`, and unvalidated redirect URLs (`#1052`, `#1053`, `#1056`, `#1062`, `#1063`).
- **GitHub CLI bulk issue filing:** `gh issue create` uses GraphQL and intermittently returns HTTP `500` on bursts; prefer REST (`gh api repos/niledatabase/nile-js/issues --method POST`) with an idempotency check when filing multiple issues.
