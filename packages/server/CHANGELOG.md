# Change Log

All notable changes to this project will be documented in this file.
See [Conventional Commits](https://conventionalcommits.org) for commit guidelines.

## [5.3.4](https://github.com/niledatabase/nile-js/compare/v5.3.4-alpha.0...v5.3.4) (2026-12-23)

**Note:** Version bump only for package @niledatabase/server

## [5.3.4-alpha.0](https://github.com/niledatabase/nile-js/compare/v5.3.3...v5.3.4-alpha.0) (2026-12-23)

### Bug Fixes

- **server:** restore Nile SET context and fix v5.3.3 regressions ([4bdd378](https://github.com/niledatabase/nile-js/commit/4bdd378d08f38871333b3b1cf23ceae473bd942c)), closes [#1091](https://github.com/niledatabase/nile-js/issues/1091)

## [5.3.3](https://github.com/niledatabase/nile-js/compare/v5.3.3-alpha.5...v5.3.3) (2026-12-03)

**Note:** Version bump only for package @niledatabase/server

## [5.3.3-alpha.5](https://github.com/niledatabase/nile-js/compare/v5.3.3-alpha.4...v5.3.3-alpha.5) (2026-12-03)

**Note:** Version bump only for package @niledatabase/server

## [5.3.3-alpha.4](https://github.com/niledatabase/nile-js/compare/v5.3.3-alpha.3...v5.3.3-alpha.4) (2026-12-03)

**Note:** Version bump only for package @niledatabase/server

## [5.3.3-alpha.3](https://github.com/niledatabase/nile-js/compare/v5.3.3-alpha.2...v5.3.3-alpha.3) (2026-12-03)

### Bug Fixes

- **ci,test:** make unit tests and typecheck hermetic on clean runners ([4ba99fa](https://github.com/niledatabase/nile-js/commit/4ba99fa47e2fcf3bb1777ef7aa3355b5a6dab0e6))
- **packaging:** standardize exports, peerDependencies, and build order ([9e4dce5](https://github.com/niledatabase/nile-js/commit/9e4dce53e64e981cdc06e1a9d9d6c4e68dc7e7b3)), closes [#1064](https://github.com/niledatabase/nile-js/issues/1064)
- **ts,packaging:** fix public types, tsconfigs, and workspace hygiene ([6a2d39f](https://github.com/niledatabase/nile-js/commit/6a2d39fc493e38e667aa48fcde677a924f776927)), closes [#1068](https://github.com/niledatabase/nile-js/issues/1068)

## [5.3.3-alpha.2](https://github.com/niledatabase/nile-js/compare/v5.3.3-alpha.1...v5.3.3-alpha.2) (2026-12-03)

### Bug Fixes

- **server,client,react:** address review findings and scoped-context nesting ([2efb561](https://github.com/niledatabase/nile-js/commit/2efb56190c48624c4ba76107099a9d0b7284ef45))
- **server,client,react:** fix swagger specs, dead files, and SDK ergonomics ([e32f795](https://github.com/niledatabase/nile-js/commit/e32f7955b7cb5c8563b066df791051b86e02359c)), closes [#1069](https://github.com/niledatabase/nile-js/issues/1069)
- **server,express:** harden cookie parsing, postgres URLs, 204 responses, and Express bodies ([446fbf3](https://github.com/niledatabase/nile-js/commit/446fbf3e83dba1e493bb57a0bc271507d5f7d80a)), closes [#1066](https://github.com/niledatabase/nile-js/issues/1066)
- **server:** avoid per-request Server leaks and origin corruption in handlers.withContext ([5c06332](https://github.com/niledatabase/nile-js/commit/5c0633247df4407f4509724828af355a388b7ccb)), closes [#1059](https://github.com/niledatabase/nile-js/issues/1059)
- **server:** fix DB pool teardown, idle timeout race, and bounded LRU eviction ([5e8e060](https://github.com/niledatabase/nile-js/commit/5e8e060f3c7c7f4aae360d35bd65c4c223679341)), closes [#1058](https://github.com/niledatabase/nile-js/issues/1058)
- **server:** fix secureCookies parsing, DELETE bodies, extensions, auth, users, and tenants bugs ([202176b](https://github.com/niledatabase/nile-js/commit/202176bb70e7bad601b0681dd133c567c7c9467d)), closes [#1060](https://github.com/niledatabase/nile-js/issues/1060)

## [5.3.3-alpha.1](https://github.com/niledatabase/nile-js/compare/v5.3.3-alpha.0...v5.3.3-alpha.1) (2026-12-01)

### Bug Fixes

- address PR review findings across server, adapters, and kitchensink ([18e9a56](https://github.com/niledatabase/nile-js/commit/18e9a5654724be2be37a6b7089661b89246cf682))
- **server:** eliminate cross-request and cross-tenant context leakage ([dd557a5](https://github.com/niledatabase/nile-js/commit/dd557a57483b40fd84f4d4278f76925c43dd40d8)), closes [#1045](https://github.com/niledatabase/nile-js/issues/1045)
- **server:** fix routing matchers, double query strings, callbacks, and Config.paths ([1090e39](https://github.com/niledatabase/nile-js/commit/1090e39dd7e425ed796943cedc446876dd3ad22b)), closes [#1048](https://github.com/niledatabase/nile-js/issues/1048)
- **server:** harden proxy SSRF, origin spoofing, secret logging, and /api/\_log ([e97cac5](https://github.com/niledatabase/nile-js/commit/e97cac5f035d156347e493ec1643639997f2ddee)), closes [#1047](https://github.com/niledatabase/nile-js/issues/1047)
- **server:** prevent SQLi and tenant bypass in DB context setup ([a5edf47](https://github.com/niledatabase/nile-js/commit/a5edf47e0bf1737f0de6099dae585cfdae4850ec)), closes [#1044](https://github.com/niledatabase/nile-js/issues/1044)
- **server:** reject non-2xx and null sessions in auth and getSession ([3689fc1](https://github.com/niledatabase/nile-js/commit/3689fc11f38638fee8679c3b1e4a5fa714f6e296)), closes [#1046](https://github.com/niledatabase/nile-js/issues/1046)

## [5.3.3-alpha.0](https://github.com/niledatabase/nile-js/compare/v5.3.2-alpha.2...v5.3.3-alpha.0) (2026-12-01)

**Note:** Version bump only for package @niledatabase/server

## [5.3.2](https://github.com/niledatabase/nile-js/compare/v5.3.2-alpha.2...v5.3.2) (2026-12-01)

**Note:** Version bump only for package @niledatabase/server

## [5.3.2-alpha.2](https://github.com/niledatabase/nile-js/compare/v5.3.2-alpha.1...v5.3.2-alpha.2) (2026-12-01)

**Note:** Version bump only for package @niledatabase/server

## [5.3.2-alpha.1](https://github.com/niledatabase/nile-js/compare/v5.3.2-alpha.0...v5.3.2-alpha.1) (2026-12-01)

### Bug Fixes

- **server:** preserve caller session during tenantId signup and csrf refresh ([3a68494](https://github.com/niledatabase/nile-js/commit/3a68494b7f7363fc3f6dd5edf33d7f27ca5ba480))
- **server:** strip stale content-encoding headers on proxied responses ([d26cf35](https://github.com/niledatabase/nile-js/commit/d26cf35c8cf0b943d7eb7c2f4de53016798dd56a))

## [5.3.2-alpha.0](https://github.com/niledatabase/nile-js/compare/v5.3.1...v5.3.2-alpha.0) (2026-02-04)

### Bug Fixes

- **server:** refactor proxy -> pg pool class ([6a25e06](https://github.com/niledatabase/nile-js/commit/6a25e0611c187654f9c37272b2224424a10a12e6))
- **server:** simplify getTokenFromCookie ([bb7f031](https://github.com/niledatabase/nile-js/commit/bb7f031e4636b11ce3e2974dea4fad582ea6a52b))

## [5.3.1](https://github.com/niledatabase/nile-js/compare/v5.3.1-alpha.5...v5.3.1) (2026-01-07)

**Note:** Version bump only for package @niledatabase/server

## [5.3.1-alpha.5](https://github.com/niledatabase/nile-js/compare/v5.3.1-alpha.4...v5.3.1-alpha.5) (2026-01-07)

### Bug Fixes

- **elysia:** def request body usage, real elysia plugin ([2f784a6](https://github.com/niledatabase/nile-js/commit/2f784a62e0050de78fb47e2116bf86be28b78a85))

## [5.3.1-alpha.4](https://github.com/niledatabase/nile-js/compare/v5.3.1-alpha.3...v5.3.1-alpha.4) (2026-01-06)

**Note:** Version bump only for package @niledatabase/server

## [5.3.1-alpha.3](https://github.com/niledatabase/nile-js/compare/v5.3.1-alpha.2...v5.3.1-alpha.3) (2026-01-06)

### Bug Fixes

- **elysia:** better bun support ([79bd741](https://github.com/niledatabase/nile-js/commit/79bd7412370ff4197e2b536f0900a3a0efa5dade))

## [5.3.1-alpha.2](https://github.com/niledatabase/nile-js/compare/v5.3.1-alpha.1...v5.3.1-alpha.2) (2026-01-05)

**Note:** Version bump only for package @niledatabase/server

## [5.3.1-alpha.1](https://github.com/niledatabase/nile-js/compare/v5.3.1-alpha.0...v5.3.1-alpha.1) (2026-01-05)

**Note:** Version bump only for package @niledatabase/server

## [5.3.1-alpha.0](https://github.com/niledatabase/nile-js/compare/v5.3.0...v5.3.1-alpha.0) (2026-01-05)

**Note:** Version bump only for package @niledatabase/server

# [5.3.0](https://github.com/niledatabase/nile-js/compare/v5.3.0-alpha.0...v5.3.0) (2026-01-02)

**Note:** Version bump only for package @niledatabase/server

# [5.3.0-alpha.0](https://github.com/niledatabase/nile-js/compare/v5.2.1-alpha.0...v5.3.0-alpha.0) (2026-01-02)

**Note:** Version bump only for package @niledatabase/server

## [5.2.1-alpha.0](https://github.com/niledatabase/nile-js/compare/v5.2.0...v5.2.1-alpha.0) (2026-01-02)

**Note:** Version bump only for package @niledatabase/server

# [5.2.0](https://github.com/niledatabase/nile-js/compare/v5.2.0-alpha.3...v5.2.0) (2025-12-31)

**Note:** Version bump only for package @niledatabase/server

# [5.2.0-alpha.3](https://github.com/niledatabase/nile-js/compare/v5.2.0-alpha.2...v5.2.0-alpha.3) (2025-12-31)

**Note:** Version bump only for package @niledatabase/server

# [5.2.0-alpha.2](https://github.com/niledatabase/nile-js/compare/v5.2.0-alpha.1...v5.2.0-alpha.2) (2025-12-31)

**Note:** Version bump only for package @niledatabase/server

# [5.2.0-alpha.1](https://github.com/niledatabase/nile-js/compare/v5.2.0-alpha.0...v5.2.0-alpha.1) (2025-12-31)

### Bug Fixes

- **express:** use the correct typings for the extension ([ab7d7fc](https://github.com/niledatabase/nile-js/commit/ab7d7fc3b3d5b4c67e1a7bafe2cc273a637ea19e))

# [5.2.0-alpha.0](https://github.com/niledatabase/nile-js/compare/v5.1.0...v5.2.0-alpha.0) (2025-11-25)

### Features

- add MFA ([cd9556d](https://github.com/niledatabase/nile-js/commit/cd9556d51323916fe3407a5b7c5ccd87035e68cf))

# [5.1.0](https://github.com/niledatabase/nile-js/compare/v5.1.0-alpha.1...v5.1.0) (2025-11-20)

**Note:** Version bump only for package @niledatabase/server

# [5.1.0-alpha.1](https://github.com/niledatabase/nile-js/compare/v5.1.0-alpha.0...v5.1.0-alpha.1) (2025-11-20)

### Bug Fixes

- **server:** log better problems from auth ([f29142e](https://github.com/niledatabase/nile-js/commit/f29142eb9ffab83bf4a7998ec246f8715d9c4ef2))

# [5.1.0-alpha.0](https://github.com/niledatabase/nile-js/compare/v5.0.3...v5.1.0-alpha.0) (2025-11-20)

**Note:** Version bump only for package @niledatabase/server

## [5.0.3](https://github.com/niledatabase/nile-js/compare/v5.0.3-alpha.1...v5.0.3) (2025-11-20)

**Note:** Version bump only for package @niledatabase/server

## [5.0.3-alpha.1](https://github.com/niledatabase/nile-js/compare/v5.0.3-alpha.0...v5.0.3-alpha.1) (2025-11-19)

### Bug Fixes

- **server:** sync the context all the time from extensions ([b172de2](https://github.com/niledatabase/nile-js/commit/b172de2975ad276cc37000e399840feda4ae6d54))

## [5.0.3-alpha.0](https://github.com/niledatabase/nile-js/compare/v5.0.2...v5.0.3-alpha.0) (2025-11-13)

**Note:** Version bump only for package @niledatabase/server

## [5.0.2](https://github.com/niledatabase/nile-js/compare/v5.0.1-alpha.2...v5.0.2) (2025-11-13)

## [5.0.1](https://github.com/niledatabase/nile-js/compare/v5.0.1-alpha.0...v5.0.1) (2025-07-31)

**Note:** Version bump only for package @niledatabase/server

## [5.0.1-alpha.2](https://github.com/niledatabase/nile-js/compare/v5.0.1-alpha.1...v5.0.1-alpha.2) (2025-11-13)

**Note:** Version bump only for package @niledatabase/server

## [5.0.1-alpha.1](https://github.com/niledatabase/nile-js/compare/v5.0.1-alpha.0...v5.0.1-alpha.1) (2025-11-12)

## [5.0.1](https://github.com/niledatabase/nile-js/compare/v5.0.1-alpha.0...v5.0.1) (2025-07-31)

**Note:** Version bump only for package @niledatabase/server

## [5.0.1-alpha.0](https://github.com/niledatabase/nile-js/compare/v5.0.0...v5.0.1-alpha.0) (2025-07-31)

**Note:** Version bump only for package @niledatabase/server

# [5.0.0](https://github.com/niledatabase/nile-js/compare/v5.0.0-alpha.33...v5.0.0) (2025-07-31)

**Note:** Version bump only for package @niledatabase/server

# [5.0.0-alpha.33](https://github.com/niledatabase/nile-js/compare/v5.0.0-alpha.32...v5.0.0-alpha.33) (2025-07-30)

### Bug Fixes

- **server:** make nile.query and nile.db.query proxy for context ([5c55ff7](https://github.com/niledatabase/nile-js/commit/5c55ff7d4e55c8d5f687a5a36040ba8b4d54ac82))

# [5.0.0-alpha.32](https://github.com/niledatabase/nile-js/compare/v5.0.0-alpha.31...v5.0.0-alpha.32) (2025-07-30)

### Features

- **server:** default preserve headers, extensions for userId and tenantId ([e023391](https://github.com/niledatabase/nile-js/commit/e02339109f168bdf6e477a2a5aca057d89e303dc))
- **server:** support a function as the first param withContext ([9960ea7](https://github.com/niledatabase/nile-js/commit/9960ea71637df81bfef00cebb16a418dec4a5f04))

# [5.0.0-alpha.31](https://github.com/niledatabase/nile-js/compare/v5.0.0-alpha.30...v5.0.0-alpha.31) (2025-07-29)

**Note:** Version bump only for package @niledatabase/server

# [5.0.0-alpha.30](https://github.com/niledatabase/nile-js/compare/v5.0.0-alpha.29...v5.0.0-alpha.30) (2025-07-29)

### Bug Fixes

- **server:** use the last used context for db queries ([7663153](https://github.com/niledatabase/nile-js/commit/7663153d87423fad43ff4113696b2abf67df360b))

# [5.0.0-alpha.29](https://github.com/niledatabase/nile-js/compare/v5.0.0-alpha.28...v5.0.0-alpha.29) (2025-07-29)

### Bug Fixes

- **server:** factor in context header for origin ([e4add37](https://github.com/niledatabase/nile-js/commit/e4add37b7d2c4f3a9f5e1ae7984105d86f3c9ba7))

# [5.0.0-alpha.28](https://github.com/niledatabase/nile-js/compare/v5.0.0-alpha.27...v5.0.0-alpha.28) (2025-07-28)

### Bug Fixes

- **server:** pass valid sign in to context server side ([afc32be](https://github.com/niledatabase/nile-js/commit/afc32be484f651477a12f6420f55b78a35b088f8))

# [5.0.0-alpha.27](https://github.com/niledatabase/nile-js/compare/v5.0.0-alpha.26...v5.0.0-alpha.27) (2025-07-28)

### Bug Fixes

- **server:** a race condition ([1c73dfd](https://github.com/niledatabase/nile-js/commit/1c73dfd36b0835d0b21221830475520119b40e15))

# [5.0.0-alpha.26](https://github.com/niledatabase/nile-js/compare/v5.0.0-alpha.25...v5.0.0-alpha.26) (2025-07-21)

**Note:** Version bump only for package @niledatabase/server

# [5.0.0-alpha.25](https://github.com/niledatabase/nile-js/compare/v5.0.0-alpha.24...v5.0.0-alpha.25) (2025-07-18)

**Note:** Version bump only for package @niledatabase/server

# [5.0.0-alpha.24](https://github.com/niledatabase/nile-js/compare/v5.0.0-alpha.23...v5.0.0-alpha.24) (2025-07-18)

**Note:** Version bump only for package @niledatabase/server

# [5.0.0-alpha.23](https://github.com/niledatabase/nile-js/compare/v5.0.0-alpha.22...v5.0.0-alpha.23) (2025-07-18)

### Bug Fixes

- **nitro:** get nitro to work ([e171dfb](https://github.com/niledatabase/nile-js/commit/e171dfb0f7bee30100596be69ff188f76891b945))

# [5.0.0-alpha.22](https://github.com/niledatabase/nile-js/compare/v5.0.0-alpha.21...v5.0.0-alpha.22) (2025-07-07)

### Bug Fixes

- **nextjs:** update onResponse to handle cookies ([6b3317e](https://github.com/niledatabase/nile-js/commit/6b3317e26d35bedcadbbdbedcd82662e399a82f6))

# [5.0.0-alpha.21](https://github.com/niledatabase/nile-js/compare/v5.0.0-alpha.20...v5.0.0-alpha.21) (2025-07-02)

**Note:** Version bump only for package @niledatabase/server

# [5.0.0-alpha.20](https://github.com/niledatabase/nile-js/compare/v5.0.0-alpha.19...v5.0.0-alpha.20) (2025-06-30)

### Bug Fixes

- **server:** better types ([efe821d](https://github.com/niledatabase/nile-js/commit/efe821d7844ea714d7149c6867101cf6816af429))

# [5.0.0-alpha.19](https://github.com/niledatabase/nile-js/compare/v5.0.0-alpha.18...v5.0.0-alpha.19) (2025-06-30)

**Note:** Version bump only for package @niledatabase/server

# [5.0.0-alpha.18](https://github.com/niledatabase/nile-js/compare/v5.0.0-alpha.17...v5.0.0-alpha.18) (2025-06-30)

### Bug Fixes

- **server:** better types, peer deps ([e50f232](https://github.com/niledatabase/nile-js/commit/e50f2320289c67fc445522f5a9746d20517f097f))

# [5.0.0-alpha.17](https://github.com/niledatabase/nile-js/compare/v5.0.0-alpha.16...v5.0.0-alpha.17) (2025-06-26)

### Bug Fixes

- **server:** allow full override for context ([2a2885a](https://github.com/niledatabase/nile-js/commit/2a2885aa8053e38759005d417a085bf7a606986c))

# [5.0.0-alpha.16](https://github.com/niledatabase/nile-js/compare/v5.0.0-alpha.15...v5.0.0-alpha.16) (2025-06-26)

**Note:** Version bump only for package @niledatabase/server

# [5.0.0-alpha.15](https://github.com/niledatabase/nile-js/compare/v5.0.0-alpha.14...v5.0.0-alpha.15) (2025-06-25)

### Bug Fixes

- **server:** add better extensions ([2dd7417](https://github.com/niledatabase/nile-js/commit/2dd741726e2336b042d06a36ad091e6749098454))

# [5.0.0-alpha.14](https://github.com/niledatabase/nile-js/compare/v5.0.0-alpha.13...v5.0.0-alpha.14) (2025-06-16)

**Note:** Version bump only for package @niledatabase/server

# [5.0.0-alpha.13](https://github.com/niledatabase/nile-js/compare/v5.0.0-alpha.12...v5.0.0-alpha.13) (2025-06-16)

**Note:** Version bump only for package @niledatabase/server

# [5.0.0-alpha.12](https://github.com/niledatabase/nile-js/compare/v5.0.0-alpha.11...v5.0.0-alpha.12) (2025-06-16)

**Note:** Version bump only for package @niledatabase/server

# [5.0.0-alpha.11](https://github.com/niledatabase/nile-js/compare/v5.0.0-alpha.10...v5.0.0-alpha.11) (2025-06-16)

**Note:** Version bump only for package @niledatabase/server

# [5.0.0-alpha.10](https://github.com/niledatabase/nile-js/compare/v5.0.0-alpha.9...v5.0.0-alpha.10) (2025-06-16)

**Note:** Version bump only for package @niledatabase/server

# [5.0.0-alpha.9](https://github.com/niledatabase/nile-js/compare/v5.0.0-alpha.8...v5.0.0-alpha.9) (2025-06-16)

### Bug Fixes

- **client:** bubble errors on sign in better ([5f5627b](https://github.com/niledatabase/nile-js/commit/5f5627bc809dd96fc946599baa7608a719df9af3))
- **server:** ensure all paths return a response ([9dd70f4](https://github.com/niledatabase/nile-js/commit/9dd70f4036be9662c27e1dd66ff7f79eddfbc120))

# [5.0.0-alpha.8](https://github.com/niledatabase/nile-js/compare/v5.0.0-alpha.7...v5.0.0-alpha.8) (2025-06-12)

### Bug Fixes

- **server:** preserve initial headers when making context requests ([05d0f9c](https://github.com/niledatabase/nile-js/commit/05d0f9c9b67be016f83b7a752b92111e8e7551f3))

# [5.0.0-alpha.7](https://github.com/niledatabase/nile-js/compare/v5.0.0-alpha.6...v5.0.0-alpha.7) (2025-06-11)

### Bug Fixes

- **server:** update request params from context mutation ([6b9cdf6](https://github.com/niledatabase/nile-js/commit/6b9cdf672f1ace1adfd197f47fd3c216d89520aa))

# [5.0.0-alpha.6](https://github.com/niledatabase/nile-js/compare/v5.0.0-alpha.5...v5.0.0-alpha.6) (2025-06-11)

### Bug Fixes

- **server:** move logging to the config object ([6e3e380](https://github.com/niledatabase/nile-js/commit/6e3e38014f5b9795552af0a7b97e2d3fe6cd1a88))

# [5.0.0-alpha.5](https://github.com/niledatabase/nile-js/compare/v5.0.0-alpha.4...v5.0.0-alpha.5) (2025-06-10)

### Bug Fixes

- **nextjs:** build and export correctly ([c522c5e](https://github.com/niledatabase/nile-js/commit/c522c5e485bea75b0fdf86cfcd6b0af662f5a0b5))

# [5.0.0-alpha.4](https://github.com/niledatabase/nile-js/compare/v5.0.0-alpha.3...v5.0.0-alpha.4) (2025-06-10)

### Features

- **server:** invites ([c10f598](https://github.com/niledatabase/nile-js/commit/c10f5980bcbc55ed436ce8cceca4111aa8e6a276))

# [5.0.0-alpha.3](https://github.com/niledatabase/nile-js/compare/v5.0.0-alpha.2...v5.0.0-alpha.3) (2025-05-30)

### Bug Fixes

- **server:** forgot password ([f26917f](https://github.com/niledatabase/nile-js/commit/f26917ff2f83d5edab3fdcbea26f66bf95ce998a))

# [5.0.0-alpha.2](https://github.com/niledatabase/nile-js/compare/v5.0.0-alpha.1...v5.0.0-alpha.2) (2025-05-29)

### Bug Fixes

- **server:** api route fixes ([6bce035](https://github.com/niledatabase/nile-js/commit/6bce0351c006ad06c2149eb6b395ca23d75dabee))
- **server:** handle callback url correctly on sign in ([acbc843](https://github.com/niledatabase/nile-js/commit/acbc84355b4f3aae6154234fd0716782a410c71e))

### Features

- **server:** add sign out ([1739bc9](https://github.com/niledatabase/nile-js/commit/1739bc9fbc4abd8cd1f481eaa14c3fab28b5fc27))

# [5.0.0-alpha.1](https://github.com/niledatabase/nile-js/compare/v4.2.0...v5.0.0-alpha.1) (2025-05-16)

### Bug Fixes

- **server:** update Server, move Auth under Server ([abbca4e](https://github.com/niledatabase/nile-js/commit/abbca4e35915f49437405d11f96d9bda683e081d))

# [5.0.0-alpha.0](https://github.com/niledatabase/nile-js/compare/v4.2.0-alpha.4...v5.0.0-alpha.0) (2025-04-30)

- feat(server)!: remove auto configure ([90ed2ac](https://github.com/niledatabase/nile-js/commit/90ed2ac4a9447be1c4df7715d8327c7b4346e4f2))

### Reverts

- Revert "feat(server)!: remove auto configure" ([61a4999](https://github.com/niledatabase/nile-js/commit/61a4999cfce230ae7116d515644cd045768253a7))

### BREAKING CHANGES

- removes autoconfigure

## [4.1.1](https://github.com/niledatabase/nile-js/compare/v4.1.1-alpha.2...v4.1.1) (2025-04-15)

## [4.1.1-alpha.2](https://github.com/niledatabase/nile-js/compare/v4.1.1-alpha.1...v4.1.1-alpha.2) (2025-04-15)

## [4.1.1-alpha.1](https://github.com/niledatabase/nile-js/compare/v4.1.1-alpha.0...v4.1.1-alpha.1) (2025-04-15)

## [4.1.1-alpha.0](https://github.com/niledatabase/nile-js/compare/v4.1.0...v4.1.1-alpha.0) (2025-04-15)

## [4.0.2](https://github.com/niledatabase/nile-js/compare/v4.0.2-alpha.3...v4.0.2) (2025-04-11)

# [5.0.0-alpha.0](https://github.com/niledatabase/nile-js/compare/v4.1.3...v5.0.0-alpha.0) (2025-04-30)

- feat(server)!: remove auto configure ([90ed2ac](https://github.com/niledatabase/nile-js/commit/90ed2ac4a9447be1c4df7715d8327c7b4346e4f2))

### Reverts

- Revert "feat(server)!: remove auto configure" ([61a4999](https://github.com/niledatabase/nile-js/commit/61a4999cfce230ae7116d515644cd045768253a7))

### BREAKING CHANGES

- removes autoconfigure

# [4.2.0-alpha.1](https://github.com/niledatabase/nile-js/compare/v4.2.0-alpha.0...v4.2.0-alpha.1) (2025-04-16)

### Bug Fixes

- **server:** support Record<string, string> in setContext ([d052f6c](https://github.com/niledatabase/nile-js/commit/d052f6c3ed7268b98e147775bc2901d8c2243a17))

# [4.2.0-alpha.0](https://github.com/niledatabase/nile-js/compare/v4.1.1...v4.2.0-alpha.0) (2025-04-16)

### Bug Fixes

- **server:** stop logging password ([2d92e78](https://github.com/niledatabase/nile-js/commit/2d92e78ac2d184951964cf0a9aba57bba46947bb))

### Features

- **server:** allow id to be passed in server side tenant creation ([f452d5b](https://github.com/niledatabase/nile-js/commit/f452d5b40f79457f63e8a6575b4b69a46f8bddab))

## [4.1.1](https://github.com/niledatabase/nile-js/compare/v4.1.1-alpha.2...v4.1.1) (2025-04-15)

## [4.1.1-alpha.2](https://github.com/niledatabase/nile-js/compare/v4.1.1-alpha.1...v4.1.1-alpha.2) (2025-04-15)

## [4.1.1-alpha.1](https://github.com/niledatabase/nile-js/compare/v4.1.1-alpha.0...v4.1.1-alpha.1) (2025-04-15)

## [4.1.1-alpha.0](https://github.com/niledatabase/nile-js/compare/v4.1.0...v4.1.1-alpha.0) (2025-04-15)

## [4.0.2](https://github.com/niledatabase/nile-js/compare/v4.0.2-alpha.3...v4.0.2) (2025-04-11)

# [4.2.0](https://github.com/niledatabase/nile-js/compare/v4.2.0-alpha.4...v4.2.0) (2025-04-30)

**Note:** Version bump only for package @niledatabase/server

# [4.2.0-alpha.4](https://github.com/niledatabase/nile-js/compare/v4.2.0-alpha.3...v4.2.0-alpha.4) (2025-04-30)

### Bug Fixes

- **server:** do not merge a missing cookie, set user id at login ([aa68534](https://github.com/niledatabase/nile-js/commit/aa685341d5943748ea0b76e22655e4a64e354bfe))

# [4.2.0-alpha.3](https://github.com/niledatabase/nile-js/compare/v4.2.0-alpha.2...v4.2.0-alpha.3) (2025-04-29)

### Bug Fixes

- **server:** update context response ([7820238](https://github.com/niledatabase/nile-js/commit/7820238d5b878926191c2fb017c84aa3626a96c8))

# [4.2.0-alpha.2](https://github.com/niledatabase/nile-js/compare/v4.1.3...v4.2.0-alpha.2) (2025-04-29)

### Bug Fixes

- **react:** redirect on sign up correctly ([c6ae27a](https://github.com/niledatabase/nile-js/commit/c6ae27af3fc0e1f10ed3646aa47b21eae7760172))
- **react:** redirect on sign up correctly ([114b618](https://github.com/niledatabase/nile-js/commit/114b618d9e44f69c6da6423dd652733e5ac994fc))
- **server:** set context better for stateful requests ([7e5808b](https://github.com/niledatabase/nile-js/commit/7e5808b70d09a27fb9db70ba5bdefc2a83310373))
- **server:** set context better for stateful requests ([2a7402b](https://github.com/niledatabase/nile-js/commit/2a7402b9e051c17748f5dfed11119262452cc420))
- **server:** set context better for stateful requests ([099c222](https://github.com/niledatabase/nile-js/commit/099c222b83257d60919c9165ccb5fe3a8a7da1a1))

# [4.2.0-alpha.1](https://github.com/niledatabase/nile-js/compare/v4.2.0-alpha.0...v4.2.0-alpha.1) (2025-04-16)

### Bug Fixes

- **server:** support Record<string, string> in setContext ([d052f6c](https://github.com/niledatabase/nile-js/commit/d052f6c3ed7268b98e147775bc2901d8c2243a17))

# [4.2.0-alpha.0](https://github.com/niledatabase/nile-js/compare/v4.1.0...v4.2.0-alpha.0) (2025-04-16)

### Bug Fixes

- **server:** stop logging password ([2d92e78](https://github.com/niledatabase/nile-js/commit/2d92e78ac2d184951964cf0a9aba57bba46947bb))

### Features

- **server:** allow id to be passed in server side tenant creation ([f452d5b](https://github.com/niledatabase/nile-js/commit/f452d5b40f79457f63e8a6575b4b69a46f8bddab))

# <<<<<<< HEAD

# [4.2.0-alpha.1](https://github.com/niledatabase/nile-js/compare/v4.2.0-alpha.0...v4.2.0-alpha.1) (2025-04-16)

### Bug Fixes

- **server:** support Record<string, string> in setContext ([d052f6c](https://github.com/niledatabase/nile-js/commit/d052f6c3ed7268b98e147775bc2901d8c2243a17))

# [4.2.0-alpha.0](https://github.com/niledatabase/nile-js/compare/v4.1.0...v4.2.0-alpha.0) (2025-04-16)

### Bug Fixes

- **server:** stop logging password ([2d92e78](https://github.com/niledatabase/nile-js/commit/2d92e78ac2d184951964cf0a9aba57bba46947bb))

### Features

- **server:** allow id to be passed in server side tenant creation ([f452d5b](https://github.com/niledatabase/nile-js/commit/f452d5b40f79457f63e8a6575b4b69a46f8bddab))

> > > > > > > v4

## [4.1.3](https://github.com/niledatabase/nile-js/compare/v4.1.0...v4.1.3) (2025-04-19)

**Note:** Version bump only for package @niledatabase/server

## [4.1.1](https://github.com/niledatabase/nile-js/compare/v4.1.1-alpha.2...v4.1.1) (2025-04-15)

## [4.0.2](https://github.com/niledatabase/nile-js/compare/v4.0.2-alpha.3...v4.0.2) (2025-04-11)

**Note:** Version bump only for package @niledatabase/server

## [4.1.1-alpha.2](https://github.com/niledatabase/nile-js/compare/v4.1.1-alpha.1...v4.1.1-alpha.2) (2025-04-15)

**Note:** Version bump only for package @niledatabase/server

## [4.1.1-alpha.1](https://github.com/niledatabase/nile-js/compare/v4.1.1-alpha.0...v4.1.1-alpha.1) (2025-04-15)

**Note:** Version bump only for package @niledatabase/server

## [4.1.1-alpha.0](https://github.com/niledatabase/nile-js/compare/v4.1.0...v4.1.1-alpha.0) (2025-04-15)

**Note:** Version bump only for package @niledatabase/server

# [4.1.0](https://github.com/niledatabase/nile-js/compare/v4.1.0-alpha.5...v4.1.0) (2025-04-14)

**Note:** Version bump only for package @niledatabase/server

# [4.1.0-alpha.5](https://github.com/niledatabase/nile-js/compare/v4.1.0-alpha.4...v4.1.0-alpha.5) (2025-04-14)

**Note:** Version bump only for package @niledatabase/server

# [4.1.0-alpha.4](https://github.com/niledatabase/nile-js/compare/v4.1.0-alpha.3...v4.1.0-alpha.4) (2025-04-14)

### Bug Fixes

- **server:** private tenantId/userId ([7c23148](https://github.com/niledatabase/nile-js/commit/7c23148740846289bdb7e329a038acaf62bcc474))

## [4.0.4](https://github.com/niledatabase/nile-js/compare/v4.0.2-alpha.11...v4.0.4) (2025-04-14)

## [4.0.2-alpha.11](https://github.com/niledatabase/nile-js/compare/v4.1.0-alpha.2...v4.0.2-alpha.11) (2025-04-14)

# [4.1.0-alpha.3](https://github.com/niledatabase/nile-js/compare/v4.1.0-alpha.2...v4.1.0-alpha.3) (2025-04-14)

### Features

- **server:** save headers for subsequent calls ([ecb86b5](https://github.com/niledatabase/nile-js/commit/ecb86b518e84ecd16b2f9a4faeeb5891281fc3f7))

## [4.0.4](https://github.com/niledatabase/nile-js/compare/v4.0.2-alpha.11...v4.0.4) (2025-04-14)

### Features

- **server:** save headers for subsequent calls ([ecb86b5](https://github.com/niledatabase/nile-js/commit/ecb86b518e84ecd16b2f9a4faeeb5891281fc3f7))

## [4.0.2](https://github.com/niledatabase/nile-js/compare/v4.0.2-alpha.3...v4.0.2) (2025-04-11)

**Note:** Version bump only for package @niledatabase/server

## [4.0.2-alpha.11](https://github.com/niledatabase/nile-js/compare/v4.1.0-alpha.2...v4.0.2-alpha.11) (2025-04-14)

**Note:** Version bump only for package @niledatabase/server

# [4.1.0-alpha.2](https://github.com/niledatabase/nile-js/compare/v4.1.0-alpha.1...v4.1.0-alpha.2) (2025-04-11)

**Note:** Version bump only for package @niledatabase/server

# [4.1.0-alpha.1](https://github.com/niledatabase/nile-js/compare/v4.0.2-alpha.9...v4.1.0-alpha.1) (2025-04-11)

### Features

- **server:** save headers for subsequent calls ([8c9547e](https://github.com/niledatabase/nile-js/commit/8c9547e0369d63a87fc3a348bc2079ea7f164d39))

# [4.1.0-alpha.0](https://github.com/niledatabase/nile-js/compare/v4.0.1...v4.1.0-alpha.0) (2025-04-11)

### Features

- **server:** save headers for subsequent calls ([ecb86b5](https://github.com/niledatabase/nile-js/commit/ecb86b518e84ecd16b2f9a4faeeb5891281fc3f7))

## [4.0.2-alpha.10](https://github.com/niledatabase/nile-js/compare/v4.0.2-alpha.9...v4.0.2-alpha.10) (2025-04-14)

**Note:** Version bump only for package @niledatabase/server

## [4.0.2-alpha.9](https://github.com/niledatabase/nile-js/compare/v4.0.2-alpha.8...v4.0.2-alpha.9) (2025-04-11)

**Note:** Version bump only for package @niledatabase/server

## [4.0.2-alpha.8](https://github.com/niledatabase/nile-js/compare/v4.0.2-alpha.7...v4.0.2-alpha.8) (2025-04-11)

**Note:** Version bump only for package @niledatabase/server

## [4.0.2-alpha.7](https://github.com/niledatabase/nile-js/compare/v4.0.2-alpha.6...v4.0.2-alpha.7) (2025-04-11)

### Bug Fixes

- **server:** regex on express path cleaning ([3446e49](https://github.com/niledatabase/nile-js/commit/3446e493e039572cf01175731e92719d46a91f73))

## [4.0.2-alpha.6](https://github.com/niledatabase/nile-js/compare/v4.0.2-alpha.5...v4.0.2-alpha.6) (2025-04-11)

**Note:** Version bump only for package @niledatabase/server

## [4.0.2-alpha.5](https://github.com/niledatabase/nile-js/compare/v4.0.2-alpha.4...v4.0.2-alpha.5) (2025-04-11)

**Note:** Version bump only for package @niledatabase/server

## [4.0.2-alpha.4](https://github.com/niledatabase/nile-js/compare/v4.0.2-alpha.3...v4.0.2-alpha.4) (2025-04-11)

## [4.0.2](https://github.com/niledatabase/nile-js/compare/v4.0.2-alpha.3...v4.0.2) (2025-04-11)

**Note:** Version bump only for package @niledatabase/server

## [4.0.2-alpha.3](https://github.com/niledatabase/nile-js/compare/v4.0.2-alpha.2...v4.0.2-alpha.3) (2025-04-11)

**Note:** Version bump only for package @niledatabase/server

## [4.0.2-alpha.2](https://github.com/niledatabase/nile-js/compare/v4.0.1...v4.0.2-alpha.2) (2025-04-11)

### Bug Fixes

- **server:** add util function for returning the auth cookie ([d62d4f0](https://github.com/niledatabase/nile-js/commit/d62d4f040789f5588a153738011552ec3e398738))
- **server:** update server side create user with correct params ([2dba5dd](https://github.com/niledatabase/nile-js/commit/2dba5ddf9d55989f48455d4de67d0c657da8de37))

## [4.0.2-alpha.1](https://github.com/niledatabase/nile-js/compare/v4.0.2-alpha.0...v4.0.2-alpha.1) (2025-04-11)

**Note:** Version bump only for package @niledatabase/server

## [4.0.2-alpha.0](https://github.com/niledatabase/nile-js/compare/v4.0.1...v4.0.2-alpha.0) (2025-04-11)

### Bug Fixes

- **server:** add util function for returning the auth cookie ([d62d4f0](https://github.com/niledatabase/nile-js/commit/d62d4f040789f5588a153738011552ec3e398738))
- **server:** update server side create user with correct params ([2dba5dd](https://github.com/niledatabase/nile-js/commit/2dba5ddf9d55989f48455d4de67d0c657da8de37))

## [4.0.1](https://github.com/niledatabase/nile-js/compare/v4.0.1-alpha.1...v4.0.1) (2025-04-09)

**Note:** Version bump only for package @niledatabase/server

## [4.0.1-alpha.1](https://github.com/niledatabase/nile-js/compare/v4.0.1-alpha.0...v4.0.1-alpha.1) (2025-04-09)

### Bug Fixes

- **server:** ensure config origin is passed to all server requests ([0bcf0a2](https://github.com/niledatabase/nile-js/commit/0bcf0a20d6ced2620a36580a283cca95ff58e672))

## [4.0.1-alpha.0](https://github.com/niledatabase/nile-js/compare/v4.0.0...v4.0.1-alpha.0) (2025-04-09)

### Bug Fixes

- **server:** surgically update headers ([6a7c39b](https://github.com/niledatabase/nile-js/commit/6a7c39b00b8df99967eb9d1d3c0a8d4c9a7c44c1))

# [4.0.0-alpha.21](https://github.com/niledatabase/nile-js/compare/v4.0.0-alpha.20...v4.0.0-alpha.21) (2025-04-08)

# [4.0.0](https://github.com/niledatabase/nile-js/compare/v4.0.0-alpha.20...v4.0.0) (2025-04-08)

# [4.0.0-alpha.21](https://github.com/niledatabase/nile-js/compare/v4.0.0-alpha.20...v4.0.0-alpha.21) (2025-04-08)

**Note:** Version bump only for package @niledatabase/server

# [4.0.0-alpha.20](https://github.com/niledatabase/nile-js/compare/v4.0.0-alpha.19...v4.0.0-alpha.20) (2025-04-08)

### Bug Fixes

- **server:** handle strings from nile-auth errors ([536fc85](https://github.com/niledatabase/nile-js/commit/536fc855204d13115508ec144b58ab702b06e41a))

# [4.0.0-alpha.19](https://github.com/niledatabase/nile-js/compare/v4.0.0-alpha.18...v4.0.0-alpha.19) (2025-04-07)

### Bug Fixes

- **server:** support /me casting on function ([4fa49d1](https://github.com/niledatabase/nile-js/commit/4fa49d1165af25fe73edd0c198f57377d1b38cac))

# [4.0.0-alpha.18](https://github.com/niledatabase/nile-js/compare/v4.0.0-alpha.17...v4.0.0-alpha.18) (2025-04-07)

### Bug Fixes

- **react:** clean up log client errors ([f5ab51d](https://github.com/niledatabase/nile-js/commit/f5ab51d81332921a0203be52db8b77c3cd0c5037))

# [4.0.0-alpha.17](https://github.com/niledatabase/nile-js/compare/v4.0.0-alpha.16...v4.0.0-alpha.17) (2025-04-03)

### Bug Fixes

- **react:** support more random backends, SSO for express: ([26e23b1](https://github.com/niledatabase/nile-js/commit/26e23b175ce65238bbb9ff0faaf4a8a2f8782669))

# [4.0.0-alpha.16](https://github.com/niledatabase/nile-js/compare/v4.0.0-alpha.15...v4.0.0-alpha.16) (2025-04-03)

### Bug Fixes

- bring back the parameter and return raw response ([df57def](https://github.com/niledatabase/nile-js/commit/df57def579859fbfdc841faf13c62ef8adbc5d7f))
- making sure login returned the auth info all the way to the caller ([b2f654a](https://github.com/niledatabase/nile-js/commit/b2f654a8dd42a78be01614c0aef4a5728775a1b1))
- missed a place during config removal ([6a388cb](https://github.com/niledatabase/nile-js/commit/6a388cb3b98300ec240f932dd692b9ae0ebf5490))
- **server:** support random origin ([7ac191b](https://github.com/niledatabase/nile-js/commit/7ac191b6dba0ff9c203b52775fb4d5048c134f3b))
- **server:** use both headers for csrf ([21bdb1d](https://github.com/niledatabase/nile-js/commit/21bdb1de0d87254df66316aad400cfa8722c9ead))

# [4.0.0-alpha.15](https://github.com/niledatabase/nile-js/compare/v4.0.0-alpha.14...v4.0.0-alpha.15) (2025-04-02)

**Note:** Version bump only for package @niledatabase/server

# [4.0.0-alpha.14](https://github.com/niledatabase/nile-js/compare/v4.0.0-alpha.13...v4.0.0-alpha.14) (2025-03-31)

### Features

- **server:** add sign out, return raw res for login ([6962514](https://github.com/niledatabase/nile-js/commit/6962514e88f2a8c0f7bcd3bf5c549493f2cd6ca9))

# [4.0.0-alpha.13](https://github.com/niledatabase/nile-js/compare/v4.0.0-alpha.12...v4.0.0-alpha.13) (2025-03-28)

### Bug Fixes

- **server:** support bad urls in cookie header for sign in ([ab1d377](https://github.com/niledatabase/nile-js/commit/ab1d377ea3722161251830d11bb18f6f2e187c24))

# [4.0.0-alpha.12](https://github.com/niledatabase/nile-js/compare/v4.0.0-alpha.11...v4.0.0-alpha.12) (2025-03-28)

### Features

- **server:** add sign out ([edc728c](https://github.com/niledatabase/nile-js/commit/edc728cac554f759bce2d52117643618f1cd000e))

# [4.0.0-alpha.11](https://github.com/niledatabase/nile-js/compare/v4.0.0-alpha.10...v4.0.0-alpha.11) (2025-03-25)

**Note:** Version bump only for package @niledatabase/server

# [4.0.0-alpha.10](https://github.com/niledatabase/nile-js/compare/v4.0.0-alpha.9...v4.0.0-alpha.10) (2025-03-24)

### Bug Fixes

- **server:** remove extra qps ([82a3a5f](https://github.com/niledatabase/nile-js/commit/82a3a5ff3791144b83af9ad3551b48627dbdae0f))

# [4.0.0-alpha.9](https://github.com/niledatabase/nile-js/compare/v4.0.0-alpha.8...v4.0.0-alpha.9) (2025-03-24)

**Note:** Version bump only for package @niledatabase/server

# [4.0.0-alpha.8](https://github.com/niledatabase/nile-js/compare/v4.0.0-alpha.7...v4.0.0-alpha.8) (2025-03-21)

**Note:** Version bump only for package @niledatabase/server

# [4.0.0-alpha.7](https://github.com/niledatabase/nile-js/compare/v4.0.0-alpha.6...v4.0.0-alpha.7) (2025-03-21)

**Note:** Version bump only for package @niledatabase/server

# [4.0.0-alpha.6](https://github.com/niledatabase/nile-js/compare/v4.0.0-alpha.5...v4.0.0-alpha.6) (2025-03-21)

**Note:** Version bump only for package @niledatabase/server

# [4.0.0-alpha.5](https://github.com/niledatabase/nile-js/compare/v4.0.0-alpha.4...v4.0.0-alpha.5) (2025-03-20)

**Note:** Version bump only for package @niledatabase/server

# [4.0.0-alpha.4](https://github.com/niledatabase/nile-js/compare/v4.0.0-alpha.3...v4.0.0-alpha.4) (2025-03-19)

**Note:** Version bump only for package @niledatabase/server

# [4.0.0-alpha.3](https://github.com/niledatabase/nile-js/compare/v4.0.0-alpha.2...v4.0.0-alpha.3) (2025-03-19)

**Note:** Version bump only for package @niledatabase/server

# [4.0.0-alpha.2](https://github.com/niledatabase/nile-js/compare/v4.0.0-alpha.1...v4.0.0-alpha.2) (2025-03-19)

### Bug Fixes

- **server:** move route config to server config ([f177236](https://github.com/niledatabase/nile-js/commit/f177236918faa226eb3a18cd993c8a59563b132b))

# [4.0.0-alpha.1](https://github.com/niledatabase/nile-js/compare/v4.0.0-alpha.0...v4.0.0-alpha.1) (2025-03-17)

### Features

- **server:** add nitro converter ([33f1970](https://github.com/niledatabase/nile-js/commit/33f1970c1b64e9a78179476e699475e8bd304bb6))

# [4.0.0-alpha.0](https://github.com/niledatabase/nile-js/compare/v3.1.0-alpha.0...v4.0.0-alpha.0) (2025-03-17)

**Note:** Version bump only for package @niledatabase/server

# [3.1.0-alpha.0](https://github.com/niledatabase/nile-js/compare/v3.0.1-alpha.0...v3.1.0-alpha.0) (2025-03-13)

### Features

- add web components, support x-origin ([3203aa4](https://github.com/niledatabase/nile-js/commit/3203aa49c9d8eccd194f404da7a8a87d8c6996f1))

## [3.0.1-alpha.0](https://github.com/niledatabase/nile-js/compare/v3.0.0-alpha.55...v3.0.1-alpha.0) (2025-03-10)

# [3.0.0](https://github.com/niledatabase/nile-js/compare/v3.0.0-alpha.54...v3.0.0) (2025-03-07)

**Note:** Version bump only for package @niledatabase/server

# [3.0.0](https://github.com/niledatabsae/nile-js/compare/v3.0.0-alpha.55...v3.0.0) (2025-03-07)

# [3.0.0-alpha.55](https://github.com/niledatabsae/nile-js/compare/v3.0.0-alpha.54...v3.0.0-alpha.55) (2025-03-09)

**Note:** Version bump only for package @niledatabase/server

# [3.0.0-alpha.54](https://github.com/niledatabase/nile-js/compare/v3.0.0-alpha.53...v3.0.0-alpha.54) (2025-03-05)

### Bug Fixes

- **server:** clear out db connections when integration completes ([b61a6f1](https://github.com/niledatabase/nile-js/commit/b61a6f1d096ad27cab9d075ec7cca848a9ba7168))

# [3.0.0-alpha.53](https://github.com/niledatabase/nile-js/compare/v3.0.0-alpha.52...v3.0.0-alpha.53) (2025-03-03)

### Bug Fixes

- **react:** bad import/export, make process.env optional ([470e2e0](https://github.com/niledatabase/nile-js/commit/470e2e0926821b65a5da6186874f90a0c5e387d2))

# [3.0.0-alpha.52](https://github.com/niledatabase/nile-js/compare/v3.0.0-alpha.51...v3.0.0-alpha.52) (2025-02-26)

**Note:** Version bump only for package @niledatabase/server

# [3.0.0-alpha.51](https://github.com/niledatabase/nile-js/compare/v3.0.0-alpha.50...v3.0.0-alpha.51) (2025-02-25)

### Features

- **react:** add tenantId support, org switcher ([04a2d7a](https://github.com/niledatabase/nile-js/commit/04a2d7a5bc1657fa36eefb08a437306ffbb5958c))

# [3.0.0-alpha.50](https://github.com/niledatabase/nile-js/compare/v3.0.0-alpha.49...v3.0.0-alpha.50) (2025-02-24)

### Bug Fixes

- **server:** handle more express stuff ([29326cf](https://github.com/niledatabase/nile-js/commit/29326cf0ce57ed9e6e878937f25d7e479a7683c9))

# [3.0.0-alpha.49](https://github.com/niledatabase/nile-js/compare/v3.0.0-alpha.48...v3.0.0-alpha.49) (2025-02-20)

### Bug Fixes

- **server:** support secure cookies in the API ([9e0fb9c](https://github.com/niledatabase/nile-js/commit/9e0fb9ccc66a2c49e3bc4ffc911de572a14c9c52))

# [3.0.0-alpha.48](https://github.com/niledatabase/nile-js/compare/v3.0.0-alpha.47...v3.0.0-alpha.48) (2025-02-20)

**Note:** Version bump only for package @niledatabase/server

# [3.0.0-alpha.47](https://github.com/niledatabase/nile-js/compare/v3.0.0-alpha.46...v3.0.0-alpha.47) (2025-02-19)

**Note:** Version bump only for package @niledatabase/server

# [3.0.0-alpha.46](https://github.com/niledatabase/nile-js/compare/v3.0.0-alpha.45...v3.0.0-alpha.46) (2025-02-19)

### Bug Fixes

- **react:** add more components ([5d97335](https://github.com/niledatabase/nile-js/commit/5d973354339790bcbad2526f5fb16ff64d1b6a62))
- **react:** add more components, reorder env var pickup ([9a68e99](https://github.com/niledatabase/nile-js/commit/9a68e99f995fd0cce1c33f431b51691267acf96b))

# [3.0.0-alpha.45](https://github.com/niledatabase/nile-js/compare/v3.0.0-alpha.44...v3.0.0-alpha.45) (2025-02-13)

### Bug Fixes

- **server:** try json, try text, remove extra clone ([79fe502](https://github.com/niledatabase/nile-js/commit/79fe502fabdb4d1e429f7362180c6326f8ff05bb))

# [3.0.0-alpha.44](https://github.com/niledatabase/nile-js/compare/v3.0.0-alpha.43...v3.0.0-alpha.44) (2025-02-11)

### Features

- add express, sign out button ([0161a50](https://github.com/niledatabase/nile-js/commit/0161a5091870c21d55ea98c82d580f3faa1b02c3))

# [3.0.0-alpha.43](https://github.com/niledatabase/nile-js/compare/v3.0.0-alpha.42...v3.0.0-alpha.43) (2025-02-05)

**Note:** Version bump only for package @niledatabase/server

# [3.0.0-alpha.42](https://github.com/niledatabase/nile-js/compare/v3.0.0-alpha.41...v3.0.0-alpha.42) (2025-02-05)

**Note:** Version bump only for package @niledatabase/server

# [3.0.0-alpha.41](https://github.com/niledatabase/nile-js/compare/v3.0.0-alpha.40...v3.0.0-alpha.41) (2025-02-05)

### Features

- **react:** add password reset ([f933cd5](https://github.com/niledatabase/nile-js/commit/f933cd533614e97fb15784297f8e2092b9f0c55f))

# [3.0.0-alpha.40](https://github.com/niledatabase/nile-js/compare/v3.0.0-alpha.39...v3.0.0-alpha.40) (2025-01-16)

### Bug Fixes

- protect against strings, log errors if nile-auth is missing ([acbf8b4](https://github.com/niledatabase/nile-js/commit/acbf8b4a8e439a7105aeb277f7c265357c370fc4))

# [3.0.0-alpha.39](https://github.com/niledatabase/nile-js/compare/v3.0.0-alpha.38...v3.0.0-alpha.39) (2025-01-10)

**Note:** Version bump only for package @niledatabase/server

# [3.0.0-alpha.38](https://github.com/niledatabase/nile-js/compare/v3.0.0-alpha.37...v3.0.0-alpha.38) (2024-12-19)

### Bug Fixes

- **react:** add email login method ([7b1b582](https://github.com/niledatabase/nile-js/commit/7b1b5821ae94691a28cff010c7b2a3fdbc484fbd))

# [3.0.0-alpha.37](https://github.com/niledatabase/nile-js/compare/v3.0.0-alpha.36...v3.0.0-alpha.37) (2024-12-05)

### Features

- **server:** support postgres creds in postgres url ([6e24c10](https://github.com/niledatabase/nile-js/commit/6e24c107e043456b09a147e5489b889642a65222))

# [3.0.0-alpha.36](https://github.com/niledatabase/nile-js/compare/v3.0.0-alpha.35...v3.0.0-alpha.36) (2024-11-27)

### Bug Fixes

- **server:** only update the token if there is a value ([824887f](https://github.com/niledatabase/nile-js/commit/824887f50d4d38de82cb767a9caa422b2123d2b7))

# [3.0.0-alpha.35](https://github.com/niledatabase/nile-js/compare/v3.0.0-alpha.34...v3.0.0-alpha.35) (2024-11-27)

**Note:** Version bump only for package @niledatabase/server

# [3.0.0-alpha.34](https://github.com/niledatabase/nile-js/compare/v3.0.0-alpha.33...v3.0.0-alpha.34) (2024-10-31)

### Bug Fixes

- **server:** change sign up to log in ([928a439](https://github.com/niledatabase/nile-js/commit/928a4393dcd3749f58408480bc87c9de365c22e6))

# [3.0.0-alpha.33](https://github.com/niledatabase/nile-js/compare/v3.0.0-alpha.32...v3.0.0-alpha.33) (2024-10-18)

### Bug Fixes

- **server:** allow secure cookies to be configured ([5b3250d](https://github.com/niledatabase/nile-js/commit/5b3250deef8dbc7bcb7bc4c82babd0447787fb83))

# [3.0.0-alpha.32](https://github.com/niledatabase/nile-js/compare/v3.0.0-alpha.31...v3.0.0-alpha.32) (2024-10-17)

### Bug Fixes

- **server:** set auth headers, more type exports ([22ab80e](https://github.com/niledatabase/nile-js/commit/22ab80e9700d584ff5420180fa82f02d55c0bcd3))

# [3.0.0-alpha.31](https://github.com/niledatabase/nile-js/compare/v3.0.0-alpha.30...v3.0.0-alpha.31) (2024-10-17)

### Bug Fixes

- **server:** export more types ([bbe9b41](https://github.com/niledatabase/nile-js/commit/bbe9b41ddf16f11bc54b1e40f605497bd42f2bec))

# [3.0.0-alpha.30](https://github.com/niledatabase/nile-js/compare/v3.0.0-alpha.29...v3.0.0-alpha.30) (2024-10-17)

### Bug Fixes

- **server:** update user type ([c2c3b8f](https://github.com/niledatabase/nile-js/commit/c2c3b8fc475b3414866831d1109ad3ed43e3601d))

# [3.0.0-alpha.29](https://github.com/niledatabase/nile-js/compare/v3.0.0-alpha.28...v3.0.0-alpha.29) (2024-10-17)

### Bug Fixes

- **server:** add server side method for getting the session ([c8d496f](https://github.com/niledatabase/nile-js/commit/c8d496f899236813d02d3d31f64172fb6d9265a1))

# [3.0.0-alpha.28](https://github.com/niledatabase/nile-js/compare/v3.0.0-alpha.27...v3.0.0-alpha.28) (2024-10-16)

### Bug Fixes

- **server:** pass query params along ([3a450a8](https://github.com/niledatabase/nile-js/commit/3a450a82b9e66ce69db9c0ee6c6c58d7dfde9c7c))

# [3.0.0-alpha.27](https://github.com/niledatabase/nile-js/compare/v3.0.0-alpha.26...v3.0.0-alpha.27) (2024-10-16)

**Note:** Version bump only for package @niledatabase/server

# [3.0.0-alpha.26](https://github.com/niledatabase/nile-js/compare/v3.0.0-alpha.25...v3.0.0-alpha.26) (2024-10-15)

### Bug Fixes

- **server:** allow api config to mutate ([d54208e](https://github.com/niledatabase/nile-js/commit/d54208e3110b7271116c89688c7bb7408e4a987c))

# [3.0.0-alpha.25](https://github.com/niledatabase/nile-js/compare/v3.0.0-alpha.24...v3.0.0-alpha.25) (2024-10-15)

### Bug Fixes

- **server:** use hostname not host, evict on release ([49e7c7e](https://github.com/niledatabase/nile-js/commit/49e7c7e084625813dc6c682628cd8db1f368134d))

# [3.0.0-alpha.24](https://github.com/niledatabase/nile-js/compare/v3.0.0-alpha.23...v3.0.0-alpha.24) (2024-10-14)

### Bug Fixes

- **server:** split the set-cookie header correctly ([7588125](https://github.com/niledatabase/nile-js/commit/7588125f7518fdfac2bff3a80e99d911e2216e24))

# [3.0.0-alpha.23](https://github.com/niledatabase/nile-js/compare/v3.0.0-alpha.22...v3.0.0-alpha.23) (2024-10-10)

### Bug Fixes

- **server:** keep a single API instance ([1cd5eab](https://github.com/niledatabase/nile-js/commit/1cd5eab252dd9557cb5baa21736374432509d3fb))

# [3.0.0-alpha.22](https://github.com/niledatabase/nile-js/compare/v3.0.0-alpha.21...v3.0.0-alpha.22) (2024-10-09)

### Bug Fixes

- **server:** debug log responses ([aca76ac](https://github.com/niledatabase/nile-js/commit/aca76ac2707fcdb5bb01a231a3fef0847c683a1f))

# [3.0.0-alpha.21](https://github.com/niledatabase/nile-js/compare/v3.0.0-alpha.20...v3.0.0-alpha.21) (2024-10-09)

### Bug Fixes

- **server:** also find tokens in secure cookies ([9bd4c52](https://github.com/niledatabase/nile-js/commit/9bd4c52b89b5bb8eb0704979e321eebe81f5369e))
- **server:** fix tests ([5af03ab](https://github.com/niledatabase/nile-js/commit/5af03abcb46e7b080d1dc20120ad66637c34cb2b))

# [3.0.0-alpha.20](https://github.com/niledatabase/nile-js/compare/v3.0.0-alpha.19...v3.0.0-alpha.20) (2024-10-08)

### Bug Fixes

- **server:** support external logging ([059c8c9](https://github.com/niledatabase/nile-js/commit/059c8c99890afb36fd933482f489b0b8e38059f7))

# [3.0.0-alpha.19](https://github.com/niledatabase/nile-js/compare/v3.0.0-alpha.18...v3.0.0-alpha.19) (2024-10-03)

### Bug Fixes

- **repo:** remove turbo/pnp, fix dbmanager, remove mui, use tailwind ([900270c](https://github.com/niledatabase/nile-js/commit/900270cdff5ad5c87997fe6a930e9bcf891784f8))
- **server:** let the db handle UUIDs, mostly ([0a8bc23](https://github.com/niledatabase/nile-js/commit/0a8bc23f7dedfa3444be583c9ceb923f5d01bded))
- **server:** remove db creds, allow any UUID ([bbc75bf](https://github.com/niledatabase/nile-js/commit/bbc75bf13b1e5d9d2dc0c1a98e31ecd512743133))
- **server:** remove dev creds from requests ([d473275](https://github.com/niledatabase/nile-js/commit/d473275320925d7ef3291f3d90bf5133f1a6e3ee))
- **server:** support random uuids ([2a04619](https://github.com/niledatabase/nile-js/commit/2a04619c43ad8a67c476c421ba721b7823dbb88d))

# [3.0.0-alpha.18](https://github.com/niledatabase/nile-js/compare/v3.0.0-alpha.17...v3.0.0-alpha.18) (2024-08-29)

### Bug Fixes

- **server:** match on path correctly ([753e826](https://github.com/niledatabase/nile-js/commit/753e826c6634aaa64f99952a6c1473f2e2c95133))

# [3.0.0-alpha.17](https://github.com/niledatabase/nile-js/compare/v3.0.0-alpha.16...v3.0.0-alpha.17) (2024-08-29)

**Note:** Version bump only for package @niledatabase/server

# [3.0.0-alpha.16](https://github.com/niledatabase/nile-js/compare/v3.0.0-alpha.15...v3.0.0-alpha.16) (2024-08-29)

### Bug Fixes

- **server:** actually fetch for login ([3f75a81](https://github.com/niledatabase/nile-js/commit/3f75a8101efa4dfad8f15aa33f7de9266d1b0afc))

# [3.0.0-alpha.15](https://github.com/niledatabase/nile-js/compare/v3.0.0-alpha.14...v3.0.0-alpha.15) (2024-08-29)

### Bug Fixes

- **server:** use real proxy routes for server side login ([27f0551](https://github.com/niledatabase/nile-js/commit/27f0551aa7a40d635431a20519df0cdee888729c))

# [3.0.0-alpha.14](https://github.com/niledatabase/nile-js/compare/v3.0.0-alpha.13...v3.0.0-alpha.14) (2024-08-28)

### Bug Fixes

- **server:** consolidate basepath, remove version ([cd3d696](https://github.com/niledatabase/nile-js/commit/cd3d696729d47ea651899f163be49f2830f3cba3))

# [3.0.0-alpha.13](https://github.com/niledatabase/nile-js/compare/v3.0.0-alpha.12...v3.0.0-alpha.13) (2024-08-28)

### Bug Fixes

- **server:** log requests based on the config again ([155bd31](https://github.com/niledatabase/nile-js/commit/155bd314a1f6c62f17658458af106a857b1db9b3))

# [3.0.0-alpha.12](https://github.com/niledatabase/nile-js/compare/v3.0.0-alpha.11...v3.0.0-alpha.12) (2024-08-28)

**Note:** Version bump only for package @niledatabase/server

# [3.0.0-alpha.11](https://github.com/niledatabase/nile-js/compare/v3.0.0-alpha.10...v3.0.0-alpha.11) (2024-08-28)

### Bug Fixes

- **server:** allow autoconfiguration on basepath for routes ([9ad10f5](https://github.com/niledatabase/nile-js/commit/9ad10f5543b3a6cb01200b17aefcef877d15f3a3))

# [3.0.0-alpha.10](https://github.com/niledatabase/nile-js/compare/v3.0.0-alpha.9...v3.0.0-alpha.10) (2024-08-28)

### Bug Fixes

- **server:** swap configure preference, debug migration missing on db ([fa0e846](https://github.com/niledatabase/nile-js/commit/fa0e8469212f8db168f9627010a34fd102bc4440))

# [3.0.0-alpha.9](https://github.com/niledatabase/nile-js/compare/v3.0.0-alpha.8...v3.0.0-alpha.9) (2024-08-27)

### Bug Fixes

- **server:** fix server side login debugger, allow configure url to be configured ([803ecc0](https://github.com/niledatabase/nile-js/commit/803ecc0c4820c002bab23f18b78dd522670cba81))

# [3.0.0-alpha.8](https://github.com/niledatabase/nile-js/compare/v3.0.0-alpha.7...v3.0.0-alpha.8) (2024-08-27)

**Note:** Version bump only for package @niledatabase/server

# [3.0.0-alpha.7](https://github.com/niledatabase/nile-js/compare/v3.0.0-alpha.6...v3.0.0-alpha.7) (2024-08-27)

**Note:** Version bump only for package @niledatabase/server

# [3.0.0-alpha.6](https://github.com/niledatabase/nile-js/compare/v3.0.0-alpha.5...v3.0.0-alpha.6) (2024-08-27)

**Note:** Version bump only for package @niledatabase/server

# [3.0.0-alpha.5](https://github.com/niledatabase/nile-js/compare/v3.0.0-alpha.4...v3.0.0-alpha.5) (2024-08-26)

### Bug Fixes

- **server:** fixes for v3 ([ea360e6](https://github.com/niledatabase/nile-js/commit/ea360e626decb2a0c03e590dff4c890b459e3167))

# [3.0.0-alpha.4](https://github.com/niledatabase/nile-js/compare/v3.0.0-alpha.3...v3.0.0-alpha.4) (2024-08-15)

### Bug Fixes

- **server:** add list tenants ([9b96314](https://github.com/niledatabase/nile-js/commit/9b96314ccb0a1a973f71ce46ab2a836c6471623e))

# [3.0.0-alpha.3](https://github.com/niledatabase/nile-js/compare/v3.0.0-alpha.2...v3.0.0-alpha.3) (2024-08-14)

### Bug Fixes

- **server:** delete by email ([b228358](https://github.com/niledatabase/nile-js/commit/b228358626f6de9f288c384e955a6f9e0d1f7d67))

# [3.0.0-alpha.2](https://github.com/niledatabase/nile-js/compare/v3.0.0-alpha.1...v3.0.0-alpha.2) (2024-08-13)

### Bug Fixes

- **server:** signup and login ([62897d6](https://github.com/niledatabase/nile-js/commit/62897d6ebc4dcb4543e5eff5b3a9a9a0c4a8259f))

# [3.0.0-alpha.1](https://github.com/niledatabase/nile-js/compare/v3.0.0-alpha.0...v3.0.0-alpha.1) (2024-08-13)

### Bug Fixes

- **server:** fix the endpoints ([63c71cd](https://github.com/niledatabase/nile-js/commit/63c71cd2bbbe59ff649e31b70139e919da75d63d))

# [3.0.0-alpha.0](https://github.com/niledatabase/nile-js/compare/v2.5.0-alpha.0...v3.0.0-alpha.0) (2024-08-13)

### Features

- **server:** use new region api ([079415e](https://github.com/niledatabase/nile-js/commit/079415e17e342e30e63481cee79bcb32ed7042bc))
- **server:** use the global control plane ([eb86869](https://github.com/niledatabase/nile-js/commit/eb868696b1f47fa8b26c302c2b531b702a6e9128))

### BREAKING CHANGES

- **server:** URLS for auto configuration changed

# [2.5.0-alpha.0](https://github.com/niledatabase/nile-js/compare/v2.4.2-alpha.4...v2.5.0-alpha.0) (2024-06-27)

**Note:** Version bump only for package @niledatabase/server

## [2.4.2-alpha.4](https://github.com/niledatabase/nile-js/compare/v2.4.2-alpha.3...v2.4.2-alpha.4) (2024-06-27)

### Bug Fixes

- **server:** evict pool when after create fails ([221ea46](https://github.com/niledatabase/nile-js/commit/221ea464b457245ab7c5b14c90f84e317e06b64f))

## [2.4.2-alpha.3](https://github.com/niledatabase/nile-js/compare/v2.4.2-alpha.2...v2.4.2-alpha.3) (2024-05-22)

**Note:** Version bump only for package @niledatabase/server

## [2.4.2-alpha.2](https://github.com/niledatabase/nile-js/compare/v2.4.2-alpha.1...v2.4.2-alpha.2) (2024-05-22)

**Note:** Version bump only for package @niledatabase/server

## [2.4.2-alpha.1](https://github.com/niledatabase/nile-js/compare/v2.4.2-alpha.0...v2.4.2-alpha.1) (2024-05-22)

**Note:** Version bump only for package @niledatabase/server

## [2.4.2-alpha.0](https://github.com/niledatabase/nile-js/compare/v2.4.1...v2.4.2-alpha.0) (2024-05-22)

### Bug Fixes

- **server:** make eviction work ([f3ca437](https://github.com/niledatabase/nile-js/commit/f3ca4370b5f37e4e2d07fcbeea4165cee7a300b0))

## [2.4.1](https://github.com/niledatabase/nile-js/compare/v2.4.1-alpha.0...v2.4.1) (2024-04-11)

**Note:** Version bump only for package @niledatabase/server

## [2.4.1-alpha.0](https://github.com/niledatabase/nile-js/compare/v2.4.0...v2.4.1-alpha.0) (2024-04-11)

### Bug Fixes

- **server:** export nile as named ([2c8ae7b](https://github.com/niledatabase/nile-js/commit/2c8ae7b54153d04a4ff63f92e759cb3db36341de))

# [2.4.0](https://github.com/niledatabase/nile-js/compare/v2.4.0-alpha.1...v2.4.0) (2024-04-10)

**Note:** Version bump only for package @niledatabase/server

# [2.4.0-alpha.1](https://github.com/niledatabase/nile-js/compare/v2.4.0-alpha.0...v2.4.0-alpha.1) (2024-04-10)

### Bug Fixes

- **server:** support copy/pasted urls, fix logging ([974297c](https://github.com/niledatabase/nile-js/commit/974297cfdb345967b5b367f15f2245f810055997))

# [2.4.0-alpha.0](https://github.com/niledatabase/nile-js/compare/v2.3.2...v2.4.0-alpha.0) (2024-04-10)

### Features

- **react:** use appUrl and apiUrl ([ca59ff3](https://github.com/niledatabase/nile-js/commit/ca59ff332cefeb3910ff5122e80f5bc012875c73))

## [2.3.2](https://github.com/niledatabase/nile-js/compare/v2.3.2-alpha.0...v2.3.2) (2024-04-10)

**Note:** Version bump only for package @niledatabase/server

## [2.3.2-alpha.0](https://github.com/niledatabase/nile-js/compare/v2.3.1...v2.3.2-alpha.0) (2024-04-10)

### Bug Fixes

- **server:** remove cjs export ([b74b622](https://github.com/niledatabase/nile-js/commit/b74b622e524ee187573e4b6e59834434b00b6f8d))

## [2.3.1](https://github.com/niledatabase/nile-js/compare/v2.3.0-alpha.4...v2.3.1) (2024-04-09)

# [2.3.0](https://github.com/niledatabase/nile-js/compare/v2.3.0-alpha.0...v2.3.0) (2024-04-05)

**Note:** Version bump only for package @niledatabase/server

# [2.3.0](https://github.com/niledatabase/nile-js/compare/v2.3.0-alpha.0...v2.3.0) (2024-04-05)

**Note:** Version bump only for package @niledatabase/server

# [2.3.0-alpha.0](https://github.com/niledatabase/nile-js/compare/v2.2.1...v2.3.0-alpha.0) (2024-04-05)

### Features

- **server:** async default export, sync server export ([0d0e636](https://github.com/niledatabase/nile-js/commit/0d0e636766275150f03e5ffe4d1d7bb7b397a7c4))

## [2.2.1](https://github.com/niledatabase/nile-js/compare/v2.2.1-alpha.0...v2.2.1) (2024-04-05)

**Note:** Version bump only for package @niledatabase/server

## [2.2.1-alpha.0](https://github.com/niledatabase/nile-js/compare/v2.2.0...v2.2.1-alpha.0) (2024-04-05)

### Bug Fixes

- **server:** export for cjs, better logging for config ([11fc06e](https://github.com/niledatabase/nile-js/commit/11fc06ec1f33e5a12bf2e8d4db0f9115dc8ca2da))

# [2.2.0](https://github.com/niledatabase/nile-js/compare/v2.2.0-alpha.3...v2.2.0) (2024-04-04)

**Note:** Version bump only for package @niledatabase/server

# [2.2.0-alpha.3](https://github.com/niledatabase/nile-js/compare/v2.2.0-alpha.2...v2.2.0-alpha.3) (2024-04-04)

**Note:** Version bump only for package @niledatabase/server

# [2.2.0-alpha.2](https://github.com/niledatabase/nile-js/compare/v2.2.0-alpha.1...v2.2.0-alpha.2) (2024-04-04)

### Bug Fixes

- **repo:** esm modules again ([6f7a32d](https://github.com/niledatabase/nile-js/commit/6f7a32d5da4aab536d9f5beada8d5eb949347751))
- **server:** export types from index ([dac0bee](https://github.com/niledatabase/nile-js/commit/dac0bee516ff30122c5c2473acd85bd7f1abb2bb))

# [2.2.0-alpha.1](https://github.com/niledatabase/nile-js/compare/v2.2.0-alpha.0...v2.2.0-alpha.1) (2024-04-03)

### Bug Fixes

- **server:** remove extra deps ([047aa61](https://github.com/niledatabase/nile-js/commit/047aa613a019a4763360614f8c674cd4a64c952b))

# [2.2.0-alpha.0](https://github.com/niledatabase/nile-js/compare/v2.1.2-alpha.1...v2.2.0-alpha.0) (2024-04-03)

### Features

- **repo:** export esm modules ([8b379a3](https://github.com/niledatabase/nile-js/commit/8b379a34f5e99aad83adb21938b6012522aed93b))
- **server:** use init vs blocking fetch ([19d150d](https://github.com/niledatabase/nile-js/commit/19d150d07887f74660cbfc1140134b1a49ce194b))

## [2.1.2-alpha.1](https://github.com/niledatabase/nile-js/compare/v2.1.2-alpha.0...v2.1.2-alpha.1) (2024-04-02)

**Note:** Version bump only for package @niledatabase/server

## [2.1.2-alpha.0](https://github.com/niledatabase/nile-js/compare/v2.1.1...v2.1.2-alpha.0) (2024-04-02)

### Bug Fixes

- **server:** update types for getInstance ([dc0bbb9](https://github.com/niledatabase/nile-js/commit/dc0bbb9b850eb15c08b291eb7420ac37b8eb05d8))

## [2.1.1](https://github.com/niledatabase/nile-js/compare/v2.1.1-alpha.2...v2.1.1) (2024-04-02)

**Note:** Version bump only for package @niledatabase/server

## [2.1.1-alpha.2](https://github.com/niledatabase/nile-js/compare/v2.1.1-alpha.1...v2.1.1-alpha.2) (2024-04-02)

**Note:** Version bump only for package @niledatabase/server

## [2.1.1-alpha.1](https://github.com/niledatabase/nile-js/compare/v2.1.1-alpha.0...v2.1.1-alpha.1) (2024-04-02)

**Note:** Version bump only for package @niledatabase/server

## [2.1.1-alpha.0](https://github.com/niledatabase/nile-js/compare/v2.1.0...v2.1.1-alpha.0) (2024-04-02)

**Note:** Version bump only for package @niledatabase/server

# [2.1.0](https://github.com/niledatabase/nile-js/compare/v1.0.0...v2.1.0) (2024-04-01)

### Bug Fixes

- **react:** fix storybook build, deps ([bd0db02](https://github.com/niledatabase/nile-js/commit/bd0db02771c3976b31d8204fb0053eea5594e357))
- **server:** use env vars, add fake phone home, integration tests ([1cddfd6](https://github.com/niledatabase/nile-js/commit/1cddfd6e85cdbdc80a79c6818f6fe8461968b684))

### Features

- **server:** being using region apis ([c981d02](https://github.com/niledatabase/nile-js/commit/c981d02fa2e952d5dfcdb8f026d16978d63b4e74))
- **server:** require username and password in initial config ([ad0d56b](https://github.com/niledatabase/nile-js/commit/ad0d56ba624eaa3d211dbc1683bbc2e30acb006c))
- **server:** update user endpoints ([dda45ad](https://github.com/niledatabase/nile-js/commit/dda45ad1863508ebc605ed53912ab23ceb5788cc))
- **server:** use auto-configure endpoint, logging ([51f17d5](https://github.com/niledatabase/nile-js/commit/51f17d56450ca2f0d86c304e11812b28e98863cf))
- **server:** use pg-node instead of knex ([ca38bc0](https://github.com/niledatabase/nile-js/commit/ca38bc0ad5685d7e49e6902d78cba0a98b558af3))

# [2.0.0](https://github.com/niledatabase/nile-js/compare/v1.0.0...v2.0.0) (2024-03-25)

**Note:** Version bump only for package @niledatabase/server

# [1.0.0](https://github.com/niledatabase/nile-js/compare/v1.0.0-alpha.202...v1.0.0) (2024-03-25)

### Reverts

- Revert "v1.0.0" ([6e8b04d](https://github.com/niledatabase/nile-js/commit/6e8b04dd13fe94a7f728bbc337c4d1167bd418f0))
- Revert "v1.0.0" ([5ba064c](https://github.com/niledatabase/nile-js/commit/5ba064c143021867bdfe5c1240719e6b3dd9796e))
- Revert "v2.0.0" ([d9c3663](https://github.com/niledatabase/nile-js/commit/d9c3663bf46a19fdde9ed41f99646755dc989ed1))

# [1.0.0-alpha.202](https://github.com/niledatabase/nile-js/compare/v1.0.0-alpha.201...v1.0.0-alpha.202) (2024-03-23)

### Reverts

- Revert "feat(server): use region apis" ([102f4a5](https://github.com/niledatabase/nile-js/commit/102f4a54fb9c004f083b4b477a0b60450d2ec6d5))

# [1.0.0-alpha.201](https://github.com/niledatabase/nile-js/compare/v1.0.0-alpha.200...v1.0.0-alpha.201) (2024-03-22)

### Bug Fixes

- remove tsdx from server ([ab90a21](https://github.com/niledatabase/nile-js/commit/ab90a21cb01789c2d0694c959a53aa36a230b444))

### Features

- add listUser and updateUser to server API ([fdca116](https://github.com/niledatabase/nile-js/commit/fdca116e925c2d8df4470693e4ad77f389304f42))
- **server:** use region apis ([8d48c16](https://github.com/niledatabase/nile-js/commit/8d48c1672ece33447e068ac466e1832ed626335d))

# [1.0.0-alpha.200](https://github.com/TheNileDev/nile-js/compare/v1.0.0-alpha.199...v1.0.0-alpha.200) (2023-11-08)

### Bug Fixes

- propagage configs on db instances ([c267b9f](https://github.com/TheNileDev/nile-js/commit/c267b9f256b7cbec9c1e59f1a90980dcee618253))

# [1.0.0-alpha.199](https://github.com/TheNileDev/nile-js/compare/v1.0.0-alpha.198...v1.0.0-alpha.199) (2023-10-27)

### Features

- **server:** add get instance ([5c597b4](https://github.com/TheNileDev/nile-js/commit/5c597b4470bedda0deb8fbb44c7bb54e901b251b))

# [1.0.0-alpha.198](https://github.com/TheNileDev/nile-js/compare/v1.0.0-alpha.197...v1.0.0-alpha.198) (2023-10-23)

### Bug Fixes

- clear unneccessary pool timeouts ([d3dd2f6](https://github.com/TheNileDev/nile-js/commit/d3dd2f623699b1e52e814a6ed9cf1a052d60703a))

# [1.0.0-alpha.197](https://github.com/TheNileDev/nile-js/compare/v1.0.0-alpha.196...v1.0.0-alpha.197) (2023-10-20)

### Bug Fixes

- support multiple instances of niledatabase ([f2fa404](https://github.com/TheNileDev/nile-js/commit/f2fa40411e036137343291db146dd8a4fb3d4ca9))

# [1.0.0-alpha.196](https://github.com/TheNileDev/nile-js/compare/v1.0.0-alpha.195...v1.0.0-alpha.196) (2023-10-19)

### Bug Fixes

- allow tenant_id and user_id context to be set ([d2aa140](https://github.com/TheNileDev/nile-js/commit/d2aa140e36303befbf4c67102846546550b645cf))
- tenant isolation ([8eb1e96](https://github.com/TheNileDev/nile-js/commit/8eb1e96cfb4aa024799abee0924c4abb2e680f44))

# [1.0.0-alpha.195](https://github.com/TheNileDev/nile-js/compare/v1.0.0-alpha.194...v1.0.0-alpha.195) (2023-10-11)

### Features

- reflect optional params in signup request ([7693eff](https://github.com/TheNileDev/nile-js/commit/7693effd98585107819d3dfcbddc40a0bff5dd4e))

# [1.0.0-alpha.194](https://github.com/TheNileDev/nile-js/compare/v1.0.0-alpha.193...v1.0.0-alpha.194) (2023-09-08)

**Note:** Version bump only for package @niledatabase/server

# [1.0.0-alpha.193](https://github.com/TheNileDev/nile-js/compare/v1.0.0-alpha.192...v1.0.0-alpha.193) (2023-08-16)

### Bug Fixes

- ignore json errors on initial post ([3fd3206](https://github.com/TheNileDev/nile-js/commit/3fd3206a70e4c99a6ccdfc1754356d65c724e561))

# [1.0.0-alpha.192](https://github.com/TheNileDev/nile-js/compare/v1.0.0-alpha.191...v1.0.0-alpha.192) (2023-08-15)

**Note:** Version bump only for package @niledatabase/server

# [1.0.0-alpha.191](https://github.com/TheNileDev/nile-js/compare/v1.0.0-alpha.190...v1.0.0-alpha.191) (2023-08-11)

### Bug Fixes

- use the email filter for listing providers ([fcf15fb](https://github.com/TheNileDev/nile-js/commit/fcf15fb0f0f2d3bcc9a5c25df9f07e5886049262))

# [1.0.0-alpha.190](https://github.com/TheNileDev/nile-js/compare/v1.0.0-alpha.189...v1.0.0-alpha.190) (2023-08-11)

**Note:** Version bump only for package @niledatabase/server

# [1.0.0-alpha.189](https://github.com/TheNileDev/nile-js/compare/v1.0.0-alpha.188...v1.0.0-alpha.189) (2023-08-11)

**Note:** Version bump only for package @niledatabase/server

# [1.0.0-alpha.188](https://github.com/TheNileDev/nile-js/compare/v1.0.0-alpha.187...v1.0.0-alpha.188) (2023-08-10)

**Note:** Version bump only for package @niledatabase/server

# [1.0.0-alpha.187](https://github.com/TheNileDev/nile-js/compare/v1.0.0-alpha.186...v1.0.0-alpha.187) (2023-08-07)

### Bug Fixes

- add storage for tenantId ([d5435f6](https://github.com/TheNileDev/nile-js/commit/d5435f6de0fed20a87533831e385461165d2eea4))
- enable SSO by default, add sso login function ([28f6ced](https://github.com/TheNileDev/nile-js/commit/28f6ced41d4e1c5ab722e34816af0f631cd41a46))
- error states on login/signup, redirecturi ([7a2163d](https://github.com/TheNileDev/nile-js/commit/7a2163d9491d5f0ec1b019dbd00bd149ef2112dc))
- fix build to use better types ([28785ae](https://github.com/TheNileDev/nile-js/commit/28785ae31699ed5219074c202ff38eee862f244d))
- more descriptions, cookie tokens ([a145947](https://github.com/TheNileDev/nile-js/commit/a1459473591a4f2cd8ef352424de2c86eda2eeff))
- only extend once, allow full config mutation ([9f464df](https://github.com/TheNileDev/nile-js/commit/9f464dff0f69870ae1e87532f0b27b88307e8d70))
- remove redirecturl from base SSO config ([037395e](https://github.com/TheNileDev/nile-js/commit/037395e531f14cb5ecfe405e715d30720ee0da73))
- update spec, add sso login ([f28327b](https://github.com/TheNileDev/nile-js/commit/f28327b3e33caaf01c95970fc95946fdbb007316))
- update sso form ([5e4f984](https://github.com/TheNileDev/nile-js/commit/5e4f984d2cfaed9405974fb876d3bcfd4544168b))

### Features

- add get tenant by id endpoint ([8eb7fe2](https://github.com/TheNileDev/nile-js/commit/8eb7fe252cfd18dbfd930a936356e1d1fc3a9f65))
- add okta rest and form ([1431cb5](https://github.com/TheNileDev/nile-js/commit/1431cb571787b70f50c83d1bf657c64a89d759a8))
- extend knex withUser and withTenant ([81aa72a](https://github.com/TheNileDev/nile-js/commit/81aa72a4026584fd108977bda8e8cb70c63891ce))

# [1.0.0-alpha.186](https://github.com/TheNileDev/nile-js/compare/v1.0.0-alpha.185...v1.0.0-alpha.186) (2023-06-14)

**Note:** Version bump only for package @niledatabase/server

# [1.0.0-alpha.185](https://github.com/TheNileDev/nile-js/compare/v1.0.0-alpha.184...v1.0.0-alpha.185) (2023-06-14)

### Features

- add edge and user list ([96e081e](https://github.com/TheNileDev/nile-js/commit/96e081ea6ad4a1f2b3e2d735db8a23f912f8f8ca))

# [1.0.0-alpha.184](https://github.com/TheNileDev/nile-js/compare/v1.0.0-alpha.183...v1.0.0-alpha.184) (2023-06-02)

### Bug Fixes

- fix token setting from updated api ([c7b0e03](https://github.com/TheNileDev/nile-js/commit/c7b0e038af869fd6f826c2a4a13f987c4f79f180))

# [1.0.0-alpha.183](https://github.com/TheNileDev/nile-js/compare/v1.0.0-alpha.182...v1.0.0-alpha.183) (2023-06-02)

### Features

- **server:** add tenant create ([9344e08](https://github.com/TheNileDev/nile-js/commit/9344e08226756e6c8368861a5c7b9aa4cd285a2a))

# [1.0.0-alpha.182](https://github.com/TheNileDev/nile-js/compare/v1.0.0-alpha.181...v1.0.0-alpha.182) (2023-06-01)

### Bug Fixes

- **server:** type things better ([2eee417](https://github.com/TheNileDev/nile-js/commit/2eee41789c6df717f0ff88c6167033468e11c94e))

# [1.0.0-alpha.181](https://github.com/TheNileDev/nile-js/compare/v1.0.0-alpha.180...v1.0.0-alpha.181) (2023-05-25)

**Note:** Version bump only for package @niledatabase/server

# [1.0.0-alpha.180](https://github.com/TheNileDev/nile-js/compare/v1.0.0-alpha.179...v1.0.0-alpha.180) (2023-05-18)

### Bug Fixes

- handle invalid creds on login ([f18cec6](https://github.com/TheNileDev/nile-js/commit/f18cec609c76804ccc43080d998a62cd34305d76))

# [1.0.0-alpha.179](https://github.com/TheNileDev/nile-js/compare/v1.0.0-alpha.178...v1.0.0-alpha.179) (2023-05-17)

### Bug Fixes

- uuid, code structure, create tenant api ([eb61189](https://github.com/TheNileDev/nile-js/commit/eb61189303aea7d8029f3ce2ae0ae87589b68326))

# [1.0.0-alpha.178](https://github.com/TheNileDev/nile-js/compare/v1.0.0-alpha.177...v1.0.0-alpha.178) (2023-05-17)

**Note:** Version bump only for package @niledatabase/server

# [1.0.0-alpha.177](https://github.com/TheNileDev/nile-js/compare/v1.0.0-alpha.176...v1.0.0-alpha.177) (2023-05-12)

### Bug Fixes

- verbosly build, send back REST data ([e680d21](https://github.com/TheNileDev/nile-js/commit/e680d2108c97ee403eb176db562090702d851bdf))

# [1.0.0-alpha.176](https://github.com/TheNileDev/nile-js/compare/v1.0.0-alpha.175...v1.0.0-alpha.176) (2023-05-12)

### Bug Fixes

- es6 fixes, use latest BE ([950b2c3](https://github.com/TheNileDev/nile-js/commit/950b2c3641932116cc5dd4be555d9662220612fd))

# [1.0.0-alpha.175](https://github.com/TheNileDev/nile-js/compare/v1.0.0-alpha.174...v1.0.0-alpha.175) (2023-05-12)

### Bug Fixes

- more tests, request correctly ([e382e75](https://github.com/TheNileDev/nile-js/commit/e382e75424e01b1f4a28bb8427adf5ee2091600c))

# [1.0.0-alpha.174](https://github.com/TheNileDev/nile-js/compare/v1.0.0-alpha.173...v1.0.0-alpha.174) (2023-05-11)

**Note:** Version bump only for package @niledatabase/server

# [1.0.0-alpha.173](https://github.com/TheNileDev/nile-js/compare/v1.0.0-alpha.172...v1.0.0-alpha.173) (2023-05-11)

**Note:** Version bump only for package @niledatabase/server

# [1.0.0-alpha.172](https://github.com/TheNileDev/nile-js/compare/v1.0.0-alpha.171...v1.0.0-alpha.172) (2023-05-11)

**Note:** Version bump only for package @niledatabase/server

# [1.0.0-alpha.171](https://github.com/TheNileDev/nile-js/compare/v1.0.0-alpha.170...v1.0.0-alpha.171) (2023-05-11)

**Note:** Version bump only for package @niledatabase/server

# [1.0.0-alpha.170](https://github.com/TheNileDev/nile-js/compare/v1.0.0-alpha.169...v1.0.0-alpha.170) (2023-05-11)

**Note:** Version bump only for package @niledatabase/server

# [1.0.0-alpha.169](https://github.com/TheNileDev/nile-js/compare/v1.0.0-alpha.168...v1.0.0-alpha.169) (2023-05-11)

**Note:** Version bump only for package @niledatabase/server

# [1.0.0-alpha.168](https://github.com/TheNileDev/nile-js/compare/v1.0.0-alpha.167...v1.0.0-alpha.168) (2023-05-11)

**Note:** Version bump only for package @niledatabase/server

# [1.0.0-alpha.167](https://github.com/TheNileDev/nile-js/compare/v1.0.0-alpha.166...v1.0.0-alpha.167) (2023-05-11)

**Note:** Version bump only for package @niledatabase/server

# [1.0.0-alpha.166](https://github.com/TheNileDev/nile-js/compare/v1.0.0-alpha.165...v1.0.0-alpha.166) (2023-05-11)

**Note:** Version bump only for package @niledatabase/server

# [1.0.0-alpha.165](https://github.com/TheNileDev/nile-js/compare/v1.0.0-alpha.164...v1.0.0-alpha.165) (2023-05-11)

**Note:** Version bump only for package @niledatabase/server

# [1.0.0-alpha.164](https://github.com/TheNileDev/nile-js/compare/v1.0.0-alpha.163...v1.0.0-alpha.164) (2023-05-11)

**Note:** Version bump only for package @niledatabase/server

# [1.0.0-alpha.163](https://github.com/TheNileDev/nile-js/compare/v1.0.0-alpha.162...v1.0.0-alpha.163) (2023-05-11)

### Bug Fixes

- add sign up ([dd67c3b](https://github.com/TheNileDev/nile-js/commit/dd67c3b3ca90f7cfba7ec1b43ba0333a9f057084))

# [1.0.0-alpha.162](https://github.com/TheNileDev/nile-js/compare/v1.0.0-alpha.161...v1.0.0-alpha.162) (2023-05-10)

**Note:** Version bump only for package @niledatabase/server

# [1.0.0-alpha.161](https://github.com/TheNileDev/nile-js/compare/v1.0.0-alpha.160...v1.0.0-alpha.161) (2023-05-10)

**Note:** Version bump only for package @niledatabase/server

# [1.0.0-alpha.160](https://github.com/TheNileDev/nile-js/compare/v1.0.0-alpha.159...v1.0.0-alpha.160) (2023-05-10)

**Note:** Version bump only for package @niledatabase/server

# [1.0.0-alpha.159](https://github.com/TheNileDev/nile-js/compare/v1.0.0-alpha.158...v1.0.0-alpha.159) (2023-05-10)

**Note:** Version bump only for package @niledatabase/server

# [1.0.0-alpha.158](https://github.com/TheNileDev/nile-js/compare/v1.0.0-alpha.157...v1.0.0-alpha.158) (2023-05-10)

**Note:** Version bump only for package @niledatabase/server

# [1.0.0-alpha.157](https://github.com/TheNileDev/nile-js/compare/v1.0.0-alpha.156...v1.0.0-alpha.157) (2023-05-10)

**Note:** Version bump only for package @niledatabase/server

# [1.0.0-alpha.156](https://github.com/TheNileDev/nile-js/compare/v1.0.0-alpha.155...v1.0.0-alpha.156) (2023-05-10)

**Note:** Version bump only for package @niledatabase/server

# [1.0.0-alpha.155](https://github.com/TheNileDev/nile-js/compare/v1.0.0-alpha.154...v1.0.0-alpha.155) (2023-05-10)

**Note:** Version bump only for package @niledatabase/server

# [1.0.0-alpha.154](https://github.com/TheNileDev/nile-js/compare/v1.0.0-alpha.153...v1.0.0-alpha.154) (2023-05-10)

**Note:** Version bump only for package @niledatabase/server

# [1.0.0-alpha.153](https://github.com/TheNileDev/nile-js/compare/v1.0.0-alpha.152...v1.0.0-alpha.153) (2023-05-10)

**Note:** Version bump only for package @niledatabase/server

# [1.0.0-alpha.152](https://github.com/TheNileDev/nile-js/compare/v1.0.0-alpha.151...v1.0.0-alpha.152) (2023-05-10)

**Note:** Version bump only for package @niledatabase/server

# [1.0.0-alpha.151](https://github.com/TheNileDev/nile-js/compare/v1.0.0-alpha.150...v1.0.0-alpha.151) (2023-05-10)

**Note:** Version bump only for package @niledatabase/server

# [1.0.0-alpha.150](https://github.com/TheNileDev/nile-js/compare/v1.0.0-alpha.149...v1.0.0-alpha.150) (2023-05-10)

**Note:** Version bump only for package @niledatabase/server

# [1.0.0-alpha.149](https://github.com/TheNileDev/nile-js/compare/v1.0.0-alpha.148...v1.0.0-alpha.149) (2023-05-10)

**Note:** Version bump only for package @niledatabase/server

# [1.0.0-alpha.148](https://github.com/TheNileDev/nile-js/compare/v1.0.0-alpha.147...v1.0.0-alpha.148) (2023-05-10)

**Note:** Version bump only for package @niledatabase/server

# [1.0.0-alpha.147](https://github.com/TheNileDev/nile-js/compare/v1.0.0-alpha.146...v1.0.0-alpha.147) (2023-05-10)

**Note:** Version bump only for package @niledatabase/server

# [1.0.0-alpha.146](https://github.com/TheNileDev/nile-js/compare/v1.0.0-alpha.145...v1.0.0-alpha.146) (2023-05-10)

**Note:** Version bump only for package @niledatabase/server

# [1.0.0-alpha.145](https://github.com/TheNileDev/nile-js/compare/v1.0.0-alpha.144...v1.0.0-alpha.145) (2023-05-10)

**Note:** Version bump only for package @niledatabase/server

# [1.0.0-alpha.144](https://github.com/TheNileDev/nile-js/compare/v1.0.0-alpha.143...v1.0.0-alpha.144) (2023-05-10)

**Note:** Version bump only for package @niledatabase/server

# [1.0.0-alpha.143](https://github.com/TheNileDev/nile-js/compare/v1.0.0-alpha.142...v1.0.0-alpha.143) (2023-05-10)

**Note:** Version bump only for package @niledatabase/server

# [1.0.0-alpha.142](https://github.com/TheNileDev/nile-js/compare/v1.0.0-alpha.141...v1.0.0-alpha.142) (2023-05-10)

**Note:** Version bump only for package @niledatabase/server

# [1.0.0-alpha.141](https://github.com/TheNileDev/nile-js/compare/v1.0.0-alpha.140...v1.0.0-alpha.141) (2023-05-10)

**Note:** Version bump only for package @niledatabase/server

# [1.0.0-alpha.140](https://github.com/TheNileDev/nile-js/compare/v1.0.0-alpha.139...v1.0.0-alpha.140) (2023-05-10)

**Note:** Version bump only for package @niledatabase/server

# [1.0.0-alpha.139](https://github.com/TheNileDev/nile-js/compare/v1.0.0-alpha.138...v1.0.0-alpha.139) (2023-05-10)

**Note:** Version bump only for package @niledatabase/server

# [1.0.0-alpha.138](https://github.com/TheNileDev/nile-js/compare/v1.0.0-alpha.137...v1.0.0-alpha.138) (2023-05-10)

**Note:** Version bump only for package @niledatabase/server

# [1.0.0-alpha.137](https://github.com/TheNileDev/nile-js/compare/v1.0.0-alpha.136...v1.0.0-alpha.137) (2023-05-10)

**Note:** Version bump only for package @niledatabase/server

# [1.0.0-alpha.136](https://github.com/TheNileDev/nile-js/compare/v1.0.0-alpha.135...v1.0.0-alpha.136) (2023-05-10)

**Note:** Version bump only for package @niledatabase/server

# [1.0.0-alpha.135](https://github.com/TheNileDev/nile-js/compare/v1.0.0-alpha.134...v1.0.0-alpha.135) (2023-05-10)

**Note:** Version bump only for package @niledatabase/server

# [1.0.0-alpha.134](https://github.com/TheNileDev/nile-js/compare/v1.0.0-alpha.133...v1.0.0-alpha.134) (2023-05-10)

**Note:** Version bump only for package @niledatabase/server

# [1.0.0-alpha.133](https://github.com/TheNileDev/nile-js/compare/v1.0.0-alpha.132...v1.0.0-alpha.133) (2023-05-10)

**Note:** Version bump only for package @niledatabase/server

# [1.0.0-alpha.132](https://github.com/TheNileDev/nile-js/compare/v1.0.0-alpha.131...v1.0.0-alpha.132) (2023-05-10)

**Note:** Version bump only for package @niledatabase/server

# [1.0.0-alpha.131](https://github.com/TheNileDev/nile-js/compare/v1.0.0-alpha.130...v1.0.0-alpha.131) (2023-05-10)

**Note:** Version bump only for package @niledatabase/server

# [1.0.0-alpha.130](https://github.com/TheNileDev/nile-js/compare/v1.0.0-alpha.129...v1.0.0-alpha.130) (2023-05-10)

**Note:** Version bump only for package @niledatabase/server

# [1.0.0-alpha.129](https://github.com/TheNileDev/nile-js/compare/v1.0.0-alpha.128...v1.0.0-alpha.129) (2023-05-10)

**Note:** Version bump only for package @niledatabase/server

# [1.0.0-alpha.128](https://github.com/TheNileDev/nile-js/compare/v1.0.0-alpha.127...v1.0.0-alpha.128) (2023-05-10)

**Note:** Version bump only for package @niledatabase/server

# [1.0.0-alpha.127](https://github.com/TheNileDev/nile-js/compare/v1.0.0-alpha.126...v1.0.0-alpha.127) (2023-05-10)

**Note:** Version bump only for package @niledatabase/server

# [1.0.0-alpha.126](https://github.com/TheNileDev/nile-js/compare/v1.0.0-alpha.125...v1.0.0-alpha.126) (2023-05-10)

**Note:** Version bump only for package @niledatabase/server

# [1.0.0-alpha.125](https://github.com/TheNileDev/nile-js/compare/v1.0.0-alpha.124...v1.0.0-alpha.125) (2023-05-10)

**Note:** Version bump only for package @niledatabase/server

# [1.0.0-alpha.124](https://github.com/TheNileDev/nile-js/compare/v1.0.0-alpha.123...v1.0.0-alpha.124) (2023-05-10)

**Note:** Version bump only for package @niledatabase/server

# [1.0.0-alpha.123](https://github.com/TheNileDev/nile-js/compare/v1.0.0-alpha.122...v1.0.0-alpha.123) (2023-05-10)

**Note:** Version bump only for package @niledatabase/server

# [1.0.0-alpha.122](https://github.com/TheNileDev/nile-js/compare/v1.0.0-alpha.121...v1.0.0-alpha.122) (2023-05-10)

**Note:** Version bump only for package @niledatabase/server

# [1.0.0-alpha.121](https://github.com/TheNileDev/nile-js/compare/v1.0.0-alpha.120...v1.0.0-alpha.121) (2023-05-10)

**Note:** Version bump only for package @niledatabase/server

# [1.0.0-alpha.120](https://github.com/TheNileDev/nile-js/compare/v1.0.0-alpha.119...v1.0.0-alpha.120) (2023-05-10)

**Note:** Version bump only for package @niledatabase/server

# [1.0.0-alpha.119](https://github.com/TheNileDev/nile-js/compare/v1.0.0-alpha.118...v1.0.0-alpha.119) (2023-05-10)

**Note:** Version bump only for package @niledatabase/server

# [1.0.0-alpha.118](https://github.com/TheNileDev/nile-js/compare/v1.0.0-alpha.117...v1.0.0-alpha.118) (2023-05-10)

**Note:** Version bump only for package @niledatabase/server

# [1.0.0-alpha.117](https://github.com/TheNileDev/nile-js/compare/v1.0.0-alpha.116...v1.0.0-alpha.117) (2023-05-10)

**Note:** Version bump only for package @niledatabase/server

# [1.0.0-alpha.116](https://github.com/TheNileDev/nile-js/compare/v1.0.0-alpha.115...v1.0.0-alpha.116) (2023-05-10)

**Note:** Version bump only for package @niledatabase/server

# [1.0.0-alpha.115](https://github.com/TheNileDev/nile-js/compare/v1.0.0-alpha.114...v1.0.0-alpha.115) (2023-05-10)

**Note:** Version bump only for package @niledatabase/server

# [1.0.0-alpha.114](https://github.com/TheNileDev/nile-js/compare/v1.0.0-alpha.113...v1.0.0-alpha.114) (2023-05-10)

**Note:** Version bump only for package @niledatabase/server

# [1.0.0-alpha.113](https://github.com/TheNileDev/nile-js/compare/v1.0.0-alpha.112...v1.0.0-alpha.113) (2023-05-10)

**Note:** Version bump only for package @niledatabase/server

# [1.0.0-alpha.112](https://github.com/TheNileDev/nile-js/compare/v1.0.0-alpha.111...v1.0.0-alpha.112) (2023-05-10)

**Note:** Version bump only for package @niledatabase/server

# [1.0.0-alpha.111](https://github.com/TheNileDev/nile-js/compare/v1.0.0-alpha.110...v1.0.0-alpha.111) (2023-05-10)

**Note:** Version bump only for package @niledatabase/server

# [1.0.0-alpha.110](https://github.com/TheNileDev/nile-js/compare/v1.0.0-alpha.109...v1.0.0-alpha.110) (2023-05-10)

**Note:** Version bump only for package @niledatabase/server

# [1.0.0-alpha.109](https://github.com/TheNileDev/nile-js/compare/v1.0.0-alpha.108...v1.0.0-alpha.109) (2023-05-10)

**Note:** Version bump only for package @niledatabase/server

# [1.0.0-alpha.108](https://github.com/TheNileDev/nile-js/compare/v1.0.0-alpha.107...v1.0.0-alpha.108) (2023-05-10)

**Note:** Version bump only for package @niledatabase/server

# [1.0.0-alpha.107](https://github.com/TheNileDev/nile-js/compare/v1.0.0-alpha.106...v1.0.0-alpha.107) (2023-05-10)

**Note:** Version bump only for package @niledatabase/server

# [1.0.0-alpha.106](https://github.com/TheNileDev/nile-js/compare/v1.0.0-alpha.105...v1.0.0-alpha.106) (2023-05-10)

**Note:** Version bump only for package @niledatabase/server

# [1.0.0-alpha.105](https://github.com/TheNileDev/nile-js/compare/v1.0.0-alpha.104...v1.0.0-alpha.105) (2023-05-10)

**Note:** Version bump only for package @niledatabase/server

# [1.0.0-alpha.104](https://github.com/TheNileDev/nile-js/compare/v1.0.0-alpha.103...v1.0.0-alpha.104) (2023-05-10)

**Note:** Version bump only for package @niledatabase/server

# [1.0.0-alpha.103](https://github.com/TheNileDev/nile-js/compare/v1.0.0-alpha.102...v1.0.0-alpha.103) (2023-05-10)

**Note:** Version bump only for package @niledatabase/server

# [1.0.0-alpha.102](https://github.com/TheNileDev/nile-js/compare/v1.0.0-alpha.101...v1.0.0-alpha.102) (2023-05-10)

**Note:** Version bump only for package @niledatabase/server

# [1.0.0-alpha.101](https://github.com/TheNileDev/nile-js/compare/v1.0.0-alpha.100...v1.0.0-alpha.101) (2023-05-10)

**Note:** Version bump only for package @niledatabase/server

# [1.0.0-alpha.100](https://github.com/TheNileDev/nile-js/compare/v1.0.0-alpha.99...v1.0.0-alpha.100) (2023-05-10)

**Note:** Version bump only for package @niledatabase/server

# [1.0.0-alpha.99](https://github.com/TheNileDev/nile-js/compare/v1.0.0-alpha.98...v1.0.0-alpha.99) (2023-05-10)

**Note:** Version bump only for package @niledatabase/server

# [1.0.0-alpha.98](https://github.com/TheNileDev/nile-js/compare/v1.0.0-alpha.97...v1.0.0-alpha.98) (2023-05-10)

**Note:** Version bump only for package @niledatabase/server

# [1.0.0-alpha.97](https://github.com/TheNileDev/nile-js/compare/v1.0.0-alpha.96...v1.0.0-alpha.97) (2023-05-10)

**Note:** Version bump only for package @niledatabase/server

# [1.0.0-alpha.96](https://github.com/TheNileDev/nile-js/compare/v1.0.0-alpha.95...v1.0.0-alpha.96) (2023-05-10)

**Note:** Version bump only for package @niledatabase/server

# [1.0.0-alpha.95](https://github.com/TheNileDev/nile-js/compare/v1.0.0-alpha.94...v1.0.0-alpha.95) (2023-05-10)

**Note:** Version bump only for package @niledatabase/server

# [1.0.0-alpha.94](https://github.com/TheNileDev/nile-js/compare/v1.0.0-alpha.93...v1.0.0-alpha.94) (2023-05-10)

**Note:** Version bump only for package @niledatabase/server

# [1.0.0-alpha.93](https://github.com/TheNileDev/nile-js/compare/v1.0.0-alpha.92...v1.0.0-alpha.93) (2023-05-10)

**Note:** Version bump only for package @niledatabase/server

# [1.0.0-alpha.92](https://github.com/TheNileDev/nile-js/compare/v1.0.0-alpha.91...v1.0.0-alpha.92) (2023-05-10)

**Note:** Version bump only for package @niledatabase/server

# [1.0.0-alpha.91](https://github.com/TheNileDev/nile-js/compare/v1.0.0-alpha.90...v1.0.0-alpha.91) (2023-05-10)

**Note:** Version bump only for package @niledatabase/server

# [1.0.0-alpha.90](https://github.com/TheNileDev/nile-js/compare/v1.0.0-alpha.89...v1.0.0-alpha.90) (2023-05-10)

**Note:** Version bump only for package @niledatabase/server

# [1.0.0-alpha.89](https://github.com/TheNileDev/nile-js/compare/v1.0.0-alpha.88...v1.0.0-alpha.89) (2023-05-10)

**Note:** Version bump only for package @niledatabase/server

# [1.0.0-alpha.88](https://github.com/TheNileDev/nile-js/compare/v1.0.0-alpha.87...v1.0.0-alpha.88) (2023-05-10)

**Note:** Version bump only for package @niledatabase/server

# [1.0.0-alpha.87](https://github.com/TheNileDev/nile-js/compare/v1.0.0-alpha.86...v1.0.0-alpha.87) (2023-05-10)

**Note:** Version bump only for package @niledatabase/server

# [1.0.0-alpha.86](https://github.com/TheNileDev/nile-js/compare/v1.0.0-alpha.85...v1.0.0-alpha.86) (2023-05-10)

**Note:** Version bump only for package @niledatabase/server

# [1.0.0-alpha.85](https://github.com/TheNileDev/nile-js/compare/v1.0.0-alpha.84...v1.0.0-alpha.85) (2023-05-10)

**Note:** Version bump only for package @niledatabase/server

# [1.0.0-alpha.84](https://github.com/TheNileDev/nile-js/compare/v1.0.0-alpha.83...v1.0.0-alpha.84) (2023-05-10)

**Note:** Version bump only for package @niledatabase/server

# [1.0.0-alpha.83](https://github.com/TheNileDev/nile-js/compare/v1.0.0-alpha.82...v1.0.0-alpha.83) (2023-05-10)

**Note:** Version bump only for package @niledatabase/server

# [1.0.0-alpha.82](https://github.com/TheNileDev/nile-js/compare/v1.0.0-alpha.81...v1.0.0-alpha.82) (2023-05-10)

**Note:** Version bump only for package @niledatabase/server

# [1.0.0-alpha.81](https://github.com/TheNileDev/nile-js/compare/v1.0.0-alpha.80...v1.0.0-alpha.81) (2023-05-10)

**Note:** Version bump only for package @niledatabase/server

# [1.0.0-alpha.80](https://github.com/TheNileDev/nile-js/compare/v1.0.0-alpha.79...v1.0.0-alpha.80) (2023-05-10)

**Note:** Version bump only for package @niledatabase/server

# [1.0.0-alpha.79](https://github.com/TheNileDev/nile-js/compare/v1.0.0-alpha.78...v1.0.0-alpha.79) (2023-05-10)

**Note:** Version bump only for package @niledatabase/server

# [1.0.0-alpha.78](https://github.com/TheNileDev/nile-js/compare/v1.0.0-alpha.77...v1.0.0-alpha.78) (2023-05-10)

**Note:** Version bump only for package @niledatabase/server

# [1.0.0-alpha.77](https://github.com/TheNileDev/nile-js/compare/v1.0.0-alpha.76...v1.0.0-alpha.77) (2023-05-10)

**Note:** Version bump only for package @niledatabase/server

# [1.0.0-alpha.76](https://github.com/TheNileDev/nile-js/compare/v1.0.0-alpha.75...v1.0.0-alpha.76) (2023-05-10)

**Note:** Version bump only for package @niledatabase/server

# [1.0.0-alpha.75](https://github.com/TheNileDev/nile-js/compare/v1.0.0-alpha.74...v1.0.0-alpha.75) (2023-05-10)

**Note:** Version bump only for package @niledatabase/server

# [1.0.0-alpha.74](https://github.com/TheNileDev/nile-js/compare/v1.0.0-alpha.73...v1.0.0-alpha.74) (2023-05-10)

**Note:** Version bump only for package @niledatabase/server

# [1.0.0-alpha.73](https://github.com/TheNileDev/nile-js/compare/v1.0.0-alpha.72...v1.0.0-alpha.73) (2023-05-10)

**Note:** Version bump only for package @niledatabase/server

# [1.0.0-alpha.72](https://github.com/TheNileDev/nile-js/compare/v1.0.0-alpha.71...v1.0.0-alpha.72) (2023-05-10)

**Note:** Version bump only for package @niledatabase/server

# [1.0.0-alpha.71](https://github.com/TheNileDev/nile-js/compare/v1.0.0-alpha.70...v1.0.0-alpha.71) (2023-05-10)

**Note:** Version bump only for package @niledatabase/server

# [1.0.0-alpha.70](https://github.com/TheNileDev/nile-js/compare/v1.0.0-alpha.69...v1.0.0-alpha.70) (2023-05-10)

**Note:** Version bump only for package @niledatabase/server

# [1.0.0-alpha.69](https://github.com/TheNileDev/nile-js/compare/v1.0.0-alpha.68...v1.0.0-alpha.69) (2023-05-10)

**Note:** Version bump only for package @niledatabase/server

# [1.0.0-alpha.68](https://github.com/TheNileDev/nile-js/compare/v1.0.0-alpha.67...v1.0.0-alpha.68) (2023-05-10)

**Note:** Version bump only for package @niledatabase/server

# [1.0.0-alpha.67](https://github.com/TheNileDev/nile-js/compare/v1.0.0-alpha.66...v1.0.0-alpha.67) (2023-05-10)

**Note:** Version bump only for package @niledatabase/server

# [1.0.0-alpha.66](https://github.com/TheNileDev/nile-js/compare/v1.0.0-alpha.65...v1.0.0-alpha.66) (2023-05-10)

**Note:** Version bump only for package @niledatabase/server

# [1.0.0-alpha.65](https://github.com/TheNileDev/nile-js/compare/v1.0.0-alpha.64...v1.0.0-alpha.65) (2023-05-10)

**Note:** Version bump only for package @niledatabase/server

# [1.0.0-alpha.64](https://github.com/TheNileDev/nile-js/compare/v1.0.0-alpha.63...v1.0.0-alpha.64) (2023-05-10)

**Note:** Version bump only for package @niledatabase/server

# [1.0.0-alpha.63](https://github.com/TheNileDev/nile-js/compare/v1.0.0-alpha.62...v1.0.0-alpha.63) (2023-05-10)

**Note:** Version bump only for package @niledatabase/server

# [1.0.0-alpha.62](https://github.com/TheNileDev/nile-js/compare/v1.0.0-alpha.61...v1.0.0-alpha.62) (2023-05-10)

**Note:** Version bump only for package @niledatabase/server

# [1.0.0-alpha.61](https://github.com/TheNileDev/nile-js/compare/v1.0.0-alpha.60...v1.0.0-alpha.61) (2023-05-10)

**Note:** Version bump only for package @niledatabase/server

# [1.0.0-alpha.60](https://github.com/TheNileDev/nile-js/compare/v1.0.0-alpha.59...v1.0.0-alpha.60) (2023-05-10)

**Note:** Version bump only for package @niledatabase/server

# [1.0.0-alpha.59](https://github.com/TheNileDev/nile-js/compare/v1.0.0-alpha.58...v1.0.0-alpha.59) (2023-05-10)

**Note:** Version bump only for package @niledatabase/server

# [1.0.0-alpha.58](https://github.com/TheNileDev/nile-js/compare/v1.0.0-alpha.57...v1.0.0-alpha.58) (2023-05-10)

**Note:** Version bump only for package @niledatabase/server

# [1.0.0-alpha.57](https://github.com/TheNileDev/nile-js/compare/v1.0.0-alpha.56...v1.0.0-alpha.57) (2023-05-10)

**Note:** Version bump only for package @niledatabase/server

# [1.0.0-alpha.56](https://github.com/TheNileDev/nile-js/compare/v1.0.0-alpha.55...v1.0.0-alpha.56) (2023-05-10)

**Note:** Version bump only for package @niledatabase/server

# [1.0.0-alpha.55](https://github.com/TheNileDev/nile-js/compare/v1.0.0-alpha.54...v1.0.0-alpha.55) (2023-05-10)

**Note:** Version bump only for package @niledatabase/server

# [1.0.0-alpha.54](https://github.com/TheNileDev/nile-js/compare/v1.0.0-alpha.53...v1.0.0-alpha.54) (2023-05-10)

**Note:** Version bump only for package @niledatabase/server

# [1.0.0-alpha.53](https://github.com/TheNileDev/nile-js/compare/v1.0.0-alpha.52...v1.0.0-alpha.53) (2023-05-10)

**Note:** Version bump only for package @niledatabase/server

# [1.0.0-alpha.52](https://github.com/TheNileDev/nile-js/compare/v1.0.0-alpha.51...v1.0.0-alpha.52) (2023-05-10)

**Note:** Version bump only for package @niledatabase/server

# [1.0.0-alpha.51](https://github.com/TheNileDev/nile-js/compare/v1.0.0-alpha.50...v1.0.0-alpha.51) (2023-05-10)

**Note:** Version bump only for package @niledatabase/server

# [1.0.0-alpha.50](https://github.com/TheNileDev/nile-js/compare/v1.0.0-alpha.49...v1.0.0-alpha.50) (2023-05-10)

**Note:** Version bump only for package @niledatabase/server

# [1.0.0-alpha.49](https://github.com/TheNileDev/nile-js/compare/v1.0.0-alpha.48...v1.0.0-alpha.49) (2023-05-10)

**Note:** Version bump only for package @niledatabase/server

# [1.0.0-alpha.48](https://github.com/TheNileDev/nile-js/compare/v1.0.0-alpha.47...v1.0.0-alpha.48) (2023-05-10)

**Note:** Version bump only for package @niledatabase/server

# [1.0.0-alpha.47](https://github.com/TheNileDev/nile-js/compare/v1.0.0-alpha.46...v1.0.0-alpha.47) (2023-05-10)

**Note:** Version bump only for package @niledatabase/server

# [1.0.0-alpha.46](https://github.com/TheNileDev/nile-js/compare/v1.0.0-alpha.45...v1.0.0-alpha.46) (2023-05-10)

**Note:** Version bump only for package @niledatabase/server

# [1.0.0-alpha.45](https://github.com/TheNileDev/nile-js/compare/v1.0.0-alpha.44...v1.0.0-alpha.45) (2023-05-10)

**Note:** Version bump only for package @niledatabase/server

# [1.0.0-alpha.44](https://github.com/TheNileDev/nile-js/compare/v1.0.0-alpha.43...v1.0.0-alpha.44) (2023-05-09)

**Note:** Version bump only for package @niledatabase/server

# [1.0.0-alpha.43](https://github.com/TheNileDev/nile-js/compare/v1.0.0-alpha.42...v1.0.0-alpha.43) (2023-05-09)

**Note:** Version bump only for package @niledatabase/server

# [1.0.0-alpha.42](https://github.com/TheNileDev/nile-js/compare/v1.0.0-alpha.41...v1.0.0-alpha.42) (2023-05-09)

**Note:** Version bump only for package @niledatabase/server

# [1.0.0-alpha.41](https://github.com/TheNileDev/nile-js/compare/v1.0.0-alpha.40...v1.0.0-alpha.41) (2023-05-09)

**Note:** Version bump only for package @niledatabase/server

# [1.0.0-alpha.40](https://github.com/TheNileDev/nile-js/compare/v1.0.0-alpha.39...v1.0.0-alpha.40) (2023-05-09)

**Note:** Version bump only for package @niledatabase/server

# [1.0.0-alpha.39](https://github.com/TheNileDev/nile-js/compare/v1.0.0-alpha.38...v1.0.0-alpha.39) (2023-05-09)

**Note:** Version bump only for package @niledatabase/server

# [1.0.0-alpha.38](https://github.com/TheNileDev/nile-js/compare/v1.0.0-alpha.37...v1.0.0-alpha.38) (2023-05-09)

**Note:** Version bump only for package @niledatabase/server

# [1.0.0-alpha.37](https://github.com/TheNileDev/nile-js/compare/v1.0.0-alpha.36...v1.0.0-alpha.37) (2023-05-09)

**Note:** Version bump only for package @niledatabase/server

# [1.0.0-alpha.36](https://github.com/TheNileDev/nile-js/compare/v1.0.0-alpha.35...v1.0.0-alpha.36) (2023-05-09)

**Note:** Version bump only for package @niledatabase/server

# [1.0.0-alpha.35](https://github.com/TheNileDev/nile-js/compare/v1.0.0-alpha.34...v1.0.0-alpha.35) (2023-05-09)

**Note:** Version bump only for package @niledatabase/server

# [1.0.0-alpha.34](https://github.com/TheNileDev/nile-js/compare/v1.0.0-alpha.33...v1.0.0-alpha.34) (2023-05-09)

**Note:** Version bump only for package @niledatabase/server

# [1.0.0-alpha.33](https://github.com/TheNileDev/nile-js/compare/v1.0.0-alpha.32...v1.0.0-alpha.33) (2023-05-09)

**Note:** Version bump only for package @niledatabase/server

# [1.0.0-alpha.32](https://github.com/TheNileDev/nile-js/compare/v1.0.0-alpha.31...v1.0.0-alpha.32) (2023-05-09)

**Note:** Version bump only for package @niledatabase/server

# [1.0.0-alpha.31](https://github.com/TheNileDev/nile-js/compare/v1.0.0-alpha.30...v1.0.0-alpha.31) (2023-05-09)

**Note:** Version bump only for package @niledatabase/server

# [1.0.0-alpha.30](https://github.com/TheNileDev/nile-js/compare/v1.0.0-alpha.29...v1.0.0-alpha.30) (2023-05-09)

**Note:** Version bump only for package @niledatabase/server

# [1.0.0-alpha.29](https://github.com/TheNileDev/nile-js/compare/v1.0.0-alpha.28...v1.0.0-alpha.29) (2023-05-09)

**Note:** Version bump only for package @niledatabase/server

# [1.0.0-alpha.28](https://github.com/TheNileDev/nile-js/compare/v1.0.0-alpha.27...v1.0.0-alpha.28) (2023-05-09)

**Note:** Version bump only for package @niledatabase/server

# [1.0.0-alpha.27](https://github.com/TheNileDev/nile-js/compare/v1.0.0-alpha.26...v1.0.0-alpha.27) (2023-05-09)

**Note:** Version bump only for package @niledatabase/server

# [1.0.0-alpha.26](https://github.com/TheNileDev/nile-js/compare/v1.0.0-alpha.25...v1.0.0-alpha.26) (2023-05-09)

**Note:** Version bump only for package @niledatabase/server

# [1.0.0-alpha.25](https://github.com/TheNileDev/nile-js/compare/v1.0.0-alpha.24...v1.0.0-alpha.25) (2023-05-09)

**Note:** Version bump only for package @niledatabase/server

# [1.0.0-alpha.24](https://github.com/TheNileDev/nile-js/compare/v1.0.0-alpha.23...v1.0.0-alpha.24) (2023-05-09)

**Note:** Version bump only for package @niledatabase/server

# [1.0.0-alpha.23](https://github.com/TheNileDev/nile-js/compare/v1.0.0-alpha.22...v1.0.0-alpha.23) (2023-05-09)

**Note:** Version bump only for package @niledatabase/server

# [1.0.0-alpha.22](https://github.com/TheNileDev/nile-js/compare/v1.0.0-alpha.21...v1.0.0-alpha.22) (2023-05-09)

**Note:** Version bump only for package @niledatabase/server

# [1.0.0-alpha.21](https://github.com/TheNileDev/nile-js/compare/v1.0.0-alpha.20...v1.0.0-alpha.21) (2023-05-09)

**Note:** Version bump only for package @niledatabase/server

# [1.0.0-alpha.20](https://github.com/TheNileDev/nile-js/compare/v1.0.0-alpha.19...v1.0.0-alpha.20) (2023-05-09)

**Note:** Version bump only for package @niledatabase/server

# [1.0.0-alpha.19](https://github.com/TheNileDev/nile-js/compare/v1.0.0-alpha.18...v1.0.0-alpha.19) (2023-05-09)

**Note:** Version bump only for package @niledatabase/server

# [1.0.0-alpha.18](https://github.com/TheNileDev/nile-js/compare/v1.0.0-alpha.17...v1.0.0-alpha.18) (2023-05-09)

**Note:** Version bump only for package @niledatabase/server

# [1.0.0-alpha.17](https://github.com/TheNileDev/nile-js/compare/v1.0.0-alpha.16...v1.0.0-alpha.17) (2023-05-09)

**Note:** Version bump only for package @niledatabase/server

# [1.0.0-alpha.16](https://github.com/TheNileDev/nile-js/compare/v1.0.0-alpha.15...v1.0.0-alpha.16) (2023-05-09)

**Note:** Version bump only for package @niledatabase/server

# [1.0.0-alpha.15](https://github.com/TheNileDev/nile-js/compare/v1.0.0-alpha.14...v1.0.0-alpha.15) (2023-05-09)

**Note:** Version bump only for package @niledatabase/server

# [1.0.0-alpha.14](https://github.com/TheNileDev/nile-js/compare/v1.0.0-alpha.13...v1.0.0-alpha.14) (2023-05-09)

**Note:** Version bump only for package @niledatabase/server

# [1.0.0-alpha.13](https://github.com/TheNileDev/nile-js/compare/v1.0.0-alpha.12...v1.0.0-alpha.13) (2023-05-09)

**Note:** Version bump only for package @niledatabase/server

# [1.0.0-alpha.12](https://github.com/TheNileDev/nile-js/compare/v1.0.0-alpha.11...v1.0.0-alpha.12) (2023-05-09)

**Note:** Version bump only for package @niledatabase/server

# [1.0.0-alpha.11](https://github.com/TheNileDev/nile-js/compare/v1.0.0-alpha.10...v1.0.0-alpha.11) (2023-05-09)

**Note:** Version bump only for package @niledatabase/server

# [1.0.0-alpha.10](https://github.com/TheNileDev/nile-js/compare/v1.0.0-alpha.9...v1.0.0-alpha.10) (2023-05-09)

**Note:** Version bump only for package @niledatabase/server

# [1.0.0-alpha.9](https://github.com/TheNileDev/nile-js/compare/v1.0.0-alpha.8...v1.0.0-alpha.9) (2023-05-09)

**Note:** Version bump only for package @niledatabase/server

# [1.0.0-alpha.8](https://github.com/TheNileDev/nile-js/compare/v1.0.0-alpha.7...v1.0.0-alpha.8) (2023-05-09)

**Note:** Version bump only for package @niledatabase/server

# [1.0.0-alpha.7](https://github.com/TheNileDev/nile-js/compare/v1.0.0-alpha.6...v1.0.0-alpha.7) (2023-05-09)

**Note:** Version bump only for package @niledatabase/server

# [1.0.0-alpha.6](https://github.com/TheNileDev/nile-js/compare/v1.0.0-alpha.5...v1.0.0-alpha.6) (2023-05-09)

**Note:** Version bump only for package @niledatabase/server

# [1.0.0-alpha.5](https://github.com/TheNileDev/nile-js/compare/v1.0.0-alpha.4...v1.0.0-alpha.5) (2023-05-09)

**Note:** Version bump only for package @niledatabase/server

# [1.0.0-alpha.4](https://github.com/TheNileDev/nile-js/compare/v1.0.0-alpha.3...v1.0.0-alpha.4) (2023-05-09)

**Note:** Version bump only for package @niledatabase/server

# [1.0.0-alpha.3](https://github.com/TheNileDev/nile-js/compare/v1.0.0-alpha.2...v1.0.0-alpha.3) (2023-05-09)

**Note:** Version bump only for package @niledatabase/server

# [1.0.0-alpha.2](https://github.com/TheNileDev/nile-js/compare/v1.0.0-alpha.1...v1.0.0-alpha.2) (2023-05-09)

**Note:** Version bump only for package @niledatabase/server

# [1.0.0-alpha.1](https://github.com/TheNileDev/nile-js/compare/v2.0.0-alpha.0...v1.0.0-alpha.1) (2023-05-09)

### Reverts

- Revert "v2.0.0-alpha.0" ([622bc7c](https://github.com/TheNileDev/nile-js/commit/622bc7c4162dca6359c379a15efbbe1073df9715))

# [1.0.0-alpha.0](https://github.com/TheNileDev/nile-js/compare/v0.38.2...v1.0.0-alpha.0) (2023-05-09)

### Features

- add server/browser ([e858d3d](https://github.com/TheNileDev/nile-js/commit/e858d3d93f1edd55a3efaa7ce37a8a3b359ffec2))
