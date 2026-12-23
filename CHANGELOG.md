# Change Log

All notable changes to this project will be documented in this file.
See [Conventional Commits](https://conventionalcommits.org) for commit guidelines.

## [5.3.4](https://github.com/niledatabase/nile-js/compare/v5.3.4-alpha.0...v5.3.4) (2026-12-23)

**Note:** Version bump only for package @niledatabase/packages

## [5.3.4-alpha.0](https://github.com/niledatabase/nile-js/compare/v5.3.3...v5.3.4-alpha.0) (2026-12-23)

### Bug Fixes

- **adapters:** fix Express, Next.js, Elysia, and Nitro v5.3.3 regressions ([2cbfb4b](https://github.com/niledatabase/nile-js/commit/2cbfb4b7c4c49ceecac184806ed4dc038545542b))
- **client:** preserve background session state, baseUrl paths, and redirects ([6e3b4d8](https://github.com/niledatabase/nile-js/commit/6e3b4d8abeec743be0cff1e24507b4cedc2fe4ac))
- **react:** fix SessionProvider, MFA, typing, and packaging regressions ([5cecc5d](https://github.com/niledatabase/nile-js/commit/5cecc5d7ac70a26334683bbbf03b3b157f8902d6))
- **react:** sync controlled activeTenant and avoid stale-cache clobber ([9b107ce](https://github.com/niledatabase/nile-js/commit/9b107ce407bd7cb2855bb17869c95cd402aa4bcd))
- **server:** restore Nile SET context and fix v5.3.3 regressions ([4bdd378](https://github.com/niledatabase/nile-js/commit/4bdd378d08f38871333b3b1cf23ceae473bd942c)), closes [#1091](https://github.com/niledatabase/nile-js/issues/1091)

## [5.3.3](https://github.com/niledatabase/nile-js/compare/v5.3.3-alpha.5...v5.3.3) (2026-12-03)

## 5.3.2 (2026-12-01)

### Bug Fixes

- **ci:** use conventional release commit message for lerna version ([0fc3598](https://github.com/niledatabase/nile-js/commit/0fc35984677731ed0d05622189e6cb60216ec4ac))

## [5.3.3-alpha.5](https://github.com/niledatabase/nile-js/compare/v5.3.3-alpha.4...v5.3.3-alpha.5) (2026-12-03)

### Bug Fixes

- **react:** make SessionProvider SSR snapshot environment-independent ([e9bd84d](https://github.com/niledatabase/nile-js/commit/e9bd84d7f28b45a3042906814adbdec4f30de3fe)), closes [#418](https://github.com/niledatabase/nile-js/issues/418)

## [5.3.3-alpha.4](https://github.com/niledatabase/nile-js/compare/v5.3.3-alpha.3...v5.3.3-alpha.4) (2026-12-03)

**Note:** Version bump only for package @niledatabase/packages

## [5.3.3-alpha.3](https://github.com/niledatabase/nile-js/compare/v5.3.3-alpha.2...v5.3.3-alpha.3) (2026-12-03)

### Bug Fixes

- **ci,test:** make unit tests and typecheck hermetic on clean runners ([4ba99fa](https://github.com/niledatabase/nile-js/commit/4ba99fa47e2fcf3bb1777ef7aa3355b5a6dab0e6))
- **packaging:** standardize exports, peerDependencies, and build order ([9e4dce5](https://github.com/niledatabase/nile-js/commit/9e4dce53e64e981cdc06e1a9d9d6c4e68dc7e7b3)), closes [#1064](https://github.com/niledatabase/nile-js/issues/1064)
- **ts,packaging:** fix public types, tsconfigs, and workspace hygiene ([6a2d39f](https://github.com/niledatabase/nile-js/commit/6a2d39fc493e38e667aa48fcde677a924f776927)), closes [#1068](https://github.com/niledatabase/nile-js/issues/1068)

## [5.3.3-alpha.2](https://github.com/niledatabase/nile-js/compare/v5.3.3-alpha.1...v5.3.3-alpha.2) (2026-12-03)

### Bug Fixes

- **client:** harden Authorizer, proxyLogger, SSR, headers, and URL parsing ([37564ce](https://github.com/niledatabase/nile-js/commit/37564ce450e2f7da0a39d87d74cb7df4d5fda7ad)), closes [#1062](https://github.com/niledatabase/nile-js/issues/1062)
- **nextjs:** guard request scope, clear stale tenantId, support Next 16, add tests ([fc2df7a](https://github.com/niledatabase/nile-js/commit/fc2df7a7d024b2f982ef0c63610d32fdcb4ad629)), closes [#1061](https://github.com/niledatabase/nile-js/issues/1061)
- **nextjs:** rethrow Next.js dynamic rendering signals in nextJsHeaders ([208668d](https://github.com/niledatabase/nile-js/commit/208668d996a6605f553588cd8d2d82a0965ca93f))
- **react,client:** fix form a11y, SSO buttons, observable, and broadcast ([dd93757](https://github.com/niledatabase/nile-js/commit/dd93757ba70d4a59f4feec136a5b752b61c9f7bd)), closes [#1067](https://github.com/niledatabase/nile-js/issues/1067)
- **react:** fix EmailSignInButton, SessionProvider, fetch utils, and components ([ff0d9c9](https://github.com/niledatabase/nile-js/commit/ff0d9c9e28dc4e314d841fd48932909ef4c201be)), closes [#1063](https://github.com/niledatabase/nile-js/issues/1063)
- **server,client,react:** address review findings and scoped-context nesting ([2efb561](https://github.com/niledatabase/nile-js/commit/2efb56190c48624c4ba76107099a9d0b7284ef45))
- **server,client,react:** fix swagger specs, dead files, and SDK ergonomics ([e32f795](https://github.com/niledatabase/nile-js/commit/e32f7955b7cb5c8563b066df791051b86e02359c)), closes [#1069](https://github.com/niledatabase/nile-js/issues/1069)
- **server,express:** harden cookie parsing, postgres URLs, 204 responses, and Express bodies ([446fbf3](https://github.com/niledatabase/nile-js/commit/446fbf3e83dba1e493bb57a0bc271507d5f7d80a)), closes [#1066](https://github.com/niledatabase/nile-js/issues/1066)
- **server:** avoid per-request Server leaks and origin corruption in handlers.withContext ([5c06332](https://github.com/niledatabase/nile-js/commit/5c0633247df4407f4509724828af355a388b7ccb)), closes [#1059](https://github.com/niledatabase/nile-js/issues/1059)
- **server:** fix DB pool teardown, idle timeout race, and bounded LRU eviction ([5e8e060](https://github.com/niledatabase/nile-js/commit/5e8e060f3c7c7f4aae360d35bd65c4c223679341)), closes [#1058](https://github.com/niledatabase/nile-js/issues/1058)
- **server:** fix secureCookies parsing, DELETE bodies, extensions, auth, users, and tenants bugs ([202176b](https://github.com/niledatabase/nile-js/commit/202176bb70e7bad601b0681dd133c567c7c9467d)), closes [#1060](https://github.com/niledatabase/nile-js/issues/1060)

## [5.3.3-alpha.1](https://github.com/niledatabase/nile-js/compare/v5.3.3-alpha.0...v5.3.3-alpha.1) (2026-12-01)

### Bug Fixes

- address PR review findings across server, adapters, and kitchensink ([18e9a56](https://github.com/niledatabase/nile-js/commit/18e9a5654724be2be37a6b7089661b89246cf682))
- **client,react:** fix SessionProvider snapshot reactivity and session cache freeze ([b40196a](https://github.com/niledatabase/nile-js/commit/b40196a90b8a4daa1dd416e8bf114bf9ebf2956a)), closes [#1052](https://github.com/niledatabase/nile-js/issues/1052)
- **client,react:** sanitize redirect URLs and harden MFA challenge flows ([92ec22a](https://github.com/niledatabase/nile-js/commit/92ec22a3bf013d1d74268e2a20816be5e60b3d49)), closes [#1053](https://github.com/niledatabase/nile-js/issues/1053)
- **elysia:** prevent body loss, duplicate Set-Cookie headers, and propagate user-route context ([98d3544](https://github.com/niledatabase/nile-js/commit/98d35447e5391ed66167cab5e2418ccb3944f98b)), closes [#1050](https://github.com/niledatabase/nile-js/issues/1050)
- **express:** preserve SDK request bodies and isolate request context via ALS ([473ffda](https://github.com/niledatabase/nile-js/commit/473ffda68d41bee964ac079f9204b5ae6c12f30c)), closes [#1049](https://github.com/niledatabase/nile-js/issues/1049)
- **kitchensink:** authenticate invite actions, scope tenant queries, and fix unsafe examples ([0038e9a](https://github.com/niledatabase/nile-js/commit/0038e9a68cdcd4fdbada654af6008a723c50b80c)), closes [#1054](https://github.com/niledatabase/nile-js/issues/1054)
- **nitro:** use portable H3 responses, strip stale headers, add context and tests ([57767ad](https://github.com/niledatabase/nile-js/commit/57767adf551c500ff30a7496af32dd2b6dd63564)), closes [#1051](https://github.com/niledatabase/nile-js/issues/1051)
- **react:** deduplicate peer dependencies and eliminate SSR QueryClient singletons ([1c78acb](https://github.com/niledatabase/nile-js/commit/1c78acb2e0a1076eddc805e15de07bf35f97993f)), closes [#1056](https://github.com/niledatabase/nile-js/issues/1056)
- **server:** eliminate cross-request and cross-tenant context leakage ([dd557a5](https://github.com/niledatabase/nile-js/commit/dd557a57483b40fd84f4d4278f76925c43dd40d8)), closes [#1045](https://github.com/niledatabase/nile-js/issues/1045)
- **server:** fix routing matchers, double query strings, callbacks, and Config.paths ([1090e39](https://github.com/niledatabase/nile-js/commit/1090e39dd7e425ed796943cedc446876dd3ad22b)), closes [#1048](https://github.com/niledatabase/nile-js/issues/1048)
- **server:** harden proxy SSRF, origin spoofing, secret logging, and /api/\_log ([e97cac5](https://github.com/niledatabase/nile-js/commit/e97cac5f035d156347e493ec1643639997f2ddee)), closes [#1047](https://github.com/niledatabase/nile-js/issues/1047)
- **server:** prevent SQLi and tenant bypass in DB context setup ([a5edf47](https://github.com/niledatabase/nile-js/commit/a5edf47e0bf1737f0de6099dae585cfdae4850ec)), closes [#1044](https://github.com/niledatabase/nile-js/issues/1044)
- **server:** reject non-2xx and null sessions in auth and getSession ([3689fc1](https://github.com/niledatabase/nile-js/commit/3689fc11f38638fee8679c3b1e4a5fa714f6e296)), closes [#1046](https://github.com/niledatabase/nile-js/issues/1046)

## [5.3.3-alpha.0](https://github.com/niledatabase/nile-js/compare/v5.3.2-alpha.2...v5.3.3-alpha.0) (2026-12-01)

### Bug Fixes

- **ci:** migrate to unified npm Trusted Publishing (OIDC) workflow ([0a3e424](https://github.com/niledatabase/nile-js/commit/0a3e424d8c5dc552c9faed901bcced4892c06031))
- **ci:** use conventional release commit message for lerna version ([b84073d](https://github.com/niledatabase/nile-js/commit/b84073d21b1f2e2156ed1064cf85e0e7a105d1cc))

## [5.3.2](https://github.com/niledatabase/nile-js/compare/v5.3.2-alpha.2...v5.3.2) (2026-12-01)

### Bug Fixes

- **ci:** use conventional release commit message for lerna version ([0fc3598](https://github.com/niledatabase/nile-js/commit/0fc35984677731ed0d05622189e6cb60216ec4ac))

## [5.3.2-alpha.2](https://github.com/niledatabase/nile-js/compare/v5.3.2-alpha.1...v5.3.2-alpha.2) (2026-12-01)

### Bug Fixes

- **ci:** fix GitHub Packages publish and stable release workflow ([8e62957](https://github.com/niledatabase/nile-js/commit/8e629578628b676fa963ceb9d27decde854076c2))

## [5.3.2-alpha.1](https://github.com/niledatabase/nile-js/compare/v5.3.2-alpha.0...v5.3.2-alpha.1) (2026-12-01)

### Bug Fixes

- **server:** preserve caller session during tenantId signup and csrf refresh ([3a68494](https://github.com/niledatabase/nile-js/commit/3a68494b7f7363fc3f6dd5edf33d7f27ca5ba480))
- **server:** strip stale content-encoding headers on proxied responses ([d26cf35](https://github.com/niledatabase/nile-js/commit/d26cf35c8cf0b943d7eb7c2f4de53016798dd56a))

## [5.3.2-alpha.0](https://github.com/niledatabase/nile-js/compare/v5.3.1...v5.3.2-alpha.0) (2026-02-04)

### Bug Fixes

- **server:** refactor proxy -> pg pool class ([6a25e06](https://github.com/niledatabase/nile-js/commit/6a25e0611c187654f9c37272b2224424a10a12e6))
- **server:** simplify getTokenFromCookie ([bb7f031](https://github.com/niledatabase/nile-js/commit/bb7f031e4636b11ce3e2974dea4fad582ea6a52b))

## [5.3.1](https://github.com/niledatabase/nile-js/compare/v5.3.1-alpha.5...v5.3.1) (2026-01-07)

**Note:** Version bump only for package @niledatabase/packages

## [5.3.1-alpha.5](https://github.com/niledatabase/nile-js/compare/v5.3.1-alpha.4...v5.3.1-alpha.5) (2026-01-07)

### Bug Fixes

- **elysia:** def request body usage, real elysia plugin ([2f784a6](https://github.com/niledatabase/nile-js/commit/2f784a62e0050de78fb47e2116bf86be28b78a85))

## [5.3.1-alpha.4](https://github.com/niledatabase/nile-js/compare/v5.3.1-alpha.3...v5.3.1-alpha.4) (2026-01-06)

**Note:** Version bump only for package @niledatabase/packages

## [5.3.1-alpha.3](https://github.com/niledatabase/nile-js/compare/v5.3.1-alpha.2...v5.3.1-alpha.3) (2026-01-06)

### Bug Fixes

- **elysia:** better bun support ([79bd741](https://github.com/niledatabase/nile-js/commit/79bd7412370ff4197e2b536f0900a3a0efa5dade))

## [5.3.1-alpha.2](https://github.com/niledatabase/nile-js/compare/v5.3.1-alpha.1...v5.3.1-alpha.2) (2026-01-05)

**Note:** Version bump only for package @niledatabase/packages

## [5.3.1-alpha.1](https://github.com/niledatabase/nile-js/compare/v5.3.1-alpha.0...v5.3.1-alpha.1) (2026-01-05)

**Note:** Version bump only for package @niledatabase/packages

## [5.3.1-alpha.0](https://github.com/niledatabase/nile-js/compare/v5.3.0...v5.3.1-alpha.0) (2026-01-05)

**Note:** Version bump only for package @niledatabase/packages

# [5.3.0](https://github.com/niledatabase/nile-js/compare/v5.3.0-alpha.0...v5.3.0) (2026-01-02)

**Note:** Version bump only for package @niledatabase/packages

# [5.3.0-alpha.0](https://github.com/niledatabase/nile-js/compare/v5.2.1-alpha.0...v5.3.0-alpha.0) (2026-01-02)

### Features

- **elysia:** add support for elysia ([bd36ee6](https://github.com/niledatabase/nile-js/commit/bd36ee62581eae4ab65cadde5b701b51653f090a))

## [5.2.1-alpha.0](https://github.com/niledatabase/nile-js/compare/v5.2.0...v5.2.1-alpha.0) (2026-01-02)

**Note:** Version bump only for package @niledatabase/packages

# [5.2.0](https://github.com/niledatabase/nile-js/compare/v5.2.0-alpha.3...v5.2.0) (2025-12-31)

**Note:** Version bump only for package @niledatabase/packages

# [5.2.0-alpha.3](https://github.com/niledatabase/nile-js/compare/v5.2.0-alpha.2...v5.2.0-alpha.3) (2025-12-31)

**Note:** Version bump only for package @niledatabase/packages

# [5.2.0-alpha.2](https://github.com/niledatabase/nile-js/compare/v5.2.0-alpha.1...v5.2.0-alpha.2) (2025-12-31)

**Note:** Version bump only for package @niledatabase/packages

# [5.2.0-alpha.1](https://github.com/niledatabase/nile-js/compare/v5.2.0-alpha.0...v5.2.0-alpha.1) (2025-12-31)

### Bug Fixes

- **express:** use the correct typings for the extension ([ab7d7fc](https://github.com/niledatabase/nile-js/commit/ab7d7fc3b3d5b4c67e1a7bafe2cc273a637ea19e))

# [5.2.0-alpha.0](https://github.com/niledatabase/nile-js/compare/v5.1.0...v5.2.0-alpha.0) (2025-11-25)

### Features

- add MFA ([cd9556d](https://github.com/niledatabase/nile-js/commit/cd9556d51323916fe3407a5b7c5ccd87035e68cf))

# [5.1.0](https://github.com/niledatabase/nile-js/compare/v5.1.0-alpha.1...v5.1.0) (2025-11-20)

**Note:** Version bump only for package @niledatabase/packages

# [5.1.0-alpha.1](https://github.com/niledatabase/nile-js/compare/v5.1.0-alpha.0...v5.1.0-alpha.1) (2025-11-20)

### Bug Fixes

- **server:** log better problems from auth ([f29142e](https://github.com/niledatabase/nile-js/commit/f29142eb9ffab83bf4a7998ec246f8715d9c4ef2))

# [5.1.0-alpha.0](https://github.com/niledatabase/nile-js/compare/v5.0.3...v5.1.0-alpha.0) (2025-11-20)

### Features

- **react:** add okta button ([a4c589c](https://github.com/niledatabase/nile-js/commit/a4c589c59c03f9f0a8a19e3b9be1c1ffa69a9dde))

## [5.0.3](https://github.com/niledatabase/nile-js/compare/v5.0.3-alpha.1...v5.0.3) (2025-11-20)

**Note:** Version bump only for package @niledatabase/packages

## [5.0.3-alpha.1](https://github.com/niledatabase/nile-js/compare/v5.0.3-alpha.0...v5.0.3-alpha.1) (2025-11-19)

### Bug Fixes

- **server:** sync the context all the time from extensions ([b172de2](https://github.com/niledatabase/nile-js/commit/b172de2975ad276cc37000e399840feda4ae6d54))

## [5.0.3-alpha.0](https://github.com/niledatabase/nile-js/compare/v5.0.2...v5.0.3-alpha.0) (2025-11-13)

**Note:** Version bump only for package @niledatabase/packages

## [5.0.2](https://github.com/niledatabase/nile-js/compare/v5.0.1-alpha.2...v5.0.2) (2025-11-13)

## [5.0.1](https://github.com/niledatabase/nile-js/compare/v5.0.1-alpha.0...v5.0.1) (2025-07-31)

**Note:** Version bump only for package @niledatabase/packages

## [5.0.1-alpha.2](https://github.com/niledatabase/nile-js/compare/v5.0.1-alpha.1...v5.0.1-alpha.2) (2025-11-13)

### Bug Fixes

- **react:** use internal authorizer for react provider state ([4d6c0b8](https://github.com/niledatabase/nile-js/commit/4d6c0b8fecd6d3ba27ff7fbef02f90d47c90a442))

## [5.0.1-alpha.1](https://github.com/niledatabase/nile-js/compare/v5.0.1-alpha.0...v5.0.1-alpha.1) (2025-11-12)

### Bug Fixes

- **react:** types, standalone react-query calls ([b43e2c2](https://github.com/niledatabase/nile-js/commit/b43e2c2f2f539efd2543fc4be3168568e3f177c7))

## [5.0.1](https://github.com/niledatabase/nile-js/compare/v5.0.1-alpha.0...v5.0.1) (2025-07-31)

**Note:** Version bump only for package @niledatabase/packages

## [5.0.1-alpha.0](https://github.com/niledatabase/nile-js/compare/v5.0.0...v5.0.1-alpha.0) (2025-07-31)

### Bug Fixes

- **express:** express can call from the server side ([bcf785c](https://github.com/niledatabase/nile-js/commit/bcf785c98c48bebe4b3a3ec703504ba8aca5a8d2))

# [5.0.0](https://github.com/niledatabase/nile-js/compare/v5.0.0-alpha.33...v5.0.0) (2025-07-31)

**Note:** Version bump only for package @niledatabase/packages

# [5.0.0-alpha.33](https://github.com/niledatabase/nile-js/compare/v5.0.0-alpha.32...v5.0.0-alpha.33) (2025-07-30)

### Bug Fixes

- **server:** make nile.query and nile.db.query proxy for context ([5c55ff7](https://github.com/niledatabase/nile-js/commit/5c55ff7d4e55c8d5f687a5a36040ba8b4d54ac82))

# [5.0.0-alpha.32](https://github.com/niledatabase/nile-js/compare/v5.0.0-alpha.31...v5.0.0-alpha.32) (2025-07-30)

### Features

- **server:** default preserve headers, extensions for userId and tenantId ([e023391](https://github.com/niledatabase/nile-js/commit/e02339109f168bdf6e477a2a5aca057d89e303dc))
- **server:** support a function as the first param withContext ([9960ea7](https://github.com/niledatabase/nile-js/commit/9960ea71637df81bfef00cebb16a418dec4a5f04))

# [5.0.0-alpha.31](https://github.com/niledatabase/nile-js/compare/v5.0.0-alpha.30...v5.0.0-alpha.31) (2025-07-29)

**Note:** Version bump only for package @niledatabase/packages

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

**Note:** Version bump only for package @niledatabase/packages

# [5.0.0-alpha.25](https://github.com/niledatabase/nile-js/compare/v5.0.0-alpha.24...v5.0.0-alpha.25) (2025-07-18)

**Note:** Version bump only for package @niledatabase/packages

# [5.0.0-alpha.24](https://github.com/niledatabase/nile-js/compare/v5.0.0-alpha.23...v5.0.0-alpha.24) (2025-07-18)

**Note:** Version bump only for package @niledatabase/packages

# [5.0.0-alpha.23](https://github.com/niledatabase/nile-js/compare/v5.0.0-alpha.22...v5.0.0-alpha.23) (2025-07-18)

### Bug Fixes

- **nitro:** get nitro to work ([e171dfb](https://github.com/niledatabase/nile-js/commit/e171dfb0f7bee30100596be69ff188f76891b945))

# [5.0.0-alpha.22](https://github.com/niledatabase/nile-js/compare/v5.0.0-alpha.21...v5.0.0-alpha.22) (2025-07-07)

### Bug Fixes

- **nextjs:** update onResponse to handle cookies ([6b3317e](https://github.com/niledatabase/nile-js/commit/6b3317e26d35bedcadbbdbedcd82662e399a82f6))

# [5.0.0-alpha.21](https://github.com/niledatabase/nile-js/compare/v5.0.0-alpha.20...v5.0.0-alpha.21) (2025-07-02)

### Bug Fixes

- **client:** split forgotPassword and resetPassword ([f6e36f2](https://github.com/niledatabase/nile-js/commit/f6e36f258bff9f0a814291b2e288ae59170cdcbc))

# [5.0.0-alpha.20](https://github.com/niledatabase/nile-js/compare/v5.0.0-alpha.19...v5.0.0-alpha.20) (2025-06-30)

### Bug Fixes

- **server:** better types ([efe821d](https://github.com/niledatabase/nile-js/commit/efe821d7844ea714d7149c6867101cf6816af429))

# [5.0.0-alpha.19](https://github.com/niledatabase/nile-js/compare/v5.0.0-alpha.18...v5.0.0-alpha.19) (2025-06-30)

**Note:** Version bump only for package @niledatabase/packages

# [5.0.0-alpha.18](https://github.com/niledatabase/nile-js/compare/v5.0.0-alpha.17...v5.0.0-alpha.18) (2025-06-30)

### Bug Fixes

- **server:** better types, peer deps ([e50f232](https://github.com/niledatabase/nile-js/commit/e50f2320289c67fc445522f5a9746d20517f097f))

# [5.0.0-alpha.17](https://github.com/niledatabase/nile-js/compare/v5.0.0-alpha.16...v5.0.0-alpha.17) (2025-06-26)

### Bug Fixes

- **server:** allow full override for context ([2a2885a](https://github.com/niledatabase/nile-js/commit/2a2885aa8053e38759005d417a085bf7a606986c))

# [5.0.0-alpha.16](https://github.com/niledatabase/nile-js/compare/v5.0.0-alpha.15...v5.0.0-alpha.16) (2025-06-26)

**Note:** Version bump only for package @niledatabase/packages

# [5.0.0-alpha.15](https://github.com/niledatabase/nile-js/compare/v5.0.0-alpha.14...v5.0.0-alpha.15) (2025-06-25)

### Bug Fixes

- **server:** add better extensions ([2dd7417](https://github.com/niledatabase/nile-js/commit/2dd741726e2336b042d06a36ad091e6749098454))

# [5.0.0-alpha.14](https://github.com/niledatabase/nile-js/compare/v5.0.0-alpha.13...v5.0.0-alpha.14) (2025-06-16)

**Note:** Version bump only for package @niledatabase/packages

# [5.0.0-alpha.13](https://github.com/niledatabase/nile-js/compare/v5.0.0-alpha.12...v5.0.0-alpha.13) (2025-06-16)

**Note:** Version bump only for package @niledatabase/packages

# [5.0.0-alpha.12](https://github.com/niledatabase/nile-js/compare/v5.0.0-alpha.11...v5.0.0-alpha.12) (2025-06-16)

**Note:** Version bump only for package @niledatabase/packages

# [5.0.0-alpha.11](https://github.com/niledatabase/nile-js/compare/v5.0.0-alpha.10...v5.0.0-alpha.11) (2025-06-16)

### Bug Fixes

- bind getSession in sync ([140ea85](https://github.com/niledatabase/nile-js/commit/140ea853a3e49c77e77f99cb25f5fda38839e014))

# [5.0.0-alpha.10](https://github.com/niledatabase/nile-js/compare/v5.0.0-alpha.9...v5.0.0-alpha.10) (2025-06-16)

### Bug Fixes

- correct signIn helper function name ([5ea4946](https://github.com/niledatabase/nile-js/commit/5ea494631b8cf5d312fa1eb5608d506a200c7ee7))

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

- **react:** update deps, fix sign in ([8083bef](https://github.com/niledatabase/nile-js/commit/8083beffe93f887b9c441f075f3fc497291ec7c1))
- **server:** api route fixes ([6bce035](https://github.com/niledatabase/nile-js/commit/6bce0351c006ad06c2149eb6b395ca23d75dabee))
- **server:** handle callback url correctly on sign in ([acbc843](https://github.com/niledatabase/nile-js/commit/acbc84355b4f3aae6154234fd0716782a410c71e))

### Features

- **client:** remove web, make client ([455ba97](https://github.com/niledatabase/nile-js/commit/455ba97d5923743f6880b5ad8f8d2b714d649373))
- **server:** add sign out ([1739bc9](https://github.com/niledatabase/nile-js/commit/1739bc9fbc4abd8cd1f481eaa14c3fab28b5fc27))

# [5.0.0-alpha.1](https://github.com/niledatabase/nile-js/compare/v4.2.0...v5.0.0-alpha.1) (2025-05-16)

### Bug Fixes

- **server:** update Server, move Auth under Server ([abbca4e](https://github.com/niledatabase/nile-js/commit/abbca4e35915f49437405d11f96d9bda683e081d))

# [5.0.0-alpha.0](https://github.com/niledatabase/nile-js/compare/v4.2.0-alpha.4...v5.0.0-alpha.0) (2025-04-30)

### Bug Fixes

- **react:** user may not return from useMe hook ([9e23277](https://github.com/niledatabase/nile-js/commit/9e232774313f8dffcd7899fc6cb37e90e5dacf33))

- feat(server)!: remove auto configure ([90ed2ac](https://github.com/niledatabase/nile-js/commit/90ed2ac4a9447be1c4df7715d8327c7b4346e4f2))

### Reverts

- Revert "feat(server)!: remove auto configure" ([61a4999](https://github.com/niledatabase/nile-js/commit/61a4999cfce230ae7116d515644cd045768253a7))

### BREAKING CHANGES

- removes autoconfigure

## [4.1.2](https://github.com/niledatabase/nile-js/compare/v4.2.0-alpha.1...v4.1.2) (2025-04-19)

### Bug Fixes

- clean up userinfo error ([#944](https://github.com/niledatabase/nile-js/issues/944)) ([5a58866](https://github.com/niledatabase/nile-js/commit/5a58866d852893396f59198bb023ac497929b174))

## [4.1.1](https://github.com/niledatabase/nile-js/compare/v4.1.1-alpha.2...v4.1.1) (2025-04-15)

## [4.1.1-alpha.2](https://github.com/niledatabase/nile-js/compare/v4.1.1-alpha.1...v4.1.1-alpha.2) (2025-04-15)

## [4.1.1-alpha.1](https://github.com/niledatabase/nile-js/compare/v4.1.1-alpha.0...v4.1.1-alpha.1) (2025-04-15)

## [4.1.1-alpha.0](https://github.com/niledatabase/nile-js/compare/v4.1.0...v4.1.1-alpha.0) (2025-04-15)

## [4.0.2](https://github.com/niledatabase/nile-js/compare/v4.0.2-alpha.3...v4.0.2) (2025-04-11)

# [5.0.0-alpha.0](https://github.com/niledatabase/nile-js/compare/v4.1.3...v5.0.0-alpha.0) (2025-04-30)

### Bug Fixes

- **react:** user may not return from useMe hook ([9e23277](https://github.com/niledatabase/nile-js/commit/9e232774313f8dffcd7899fc6cb37e90e5dacf33))

- feat(server)!: remove auto configure ([90ed2ac](https://github.com/niledatabase/nile-js/commit/90ed2ac4a9447be1c4df7715d8327c7b4346e4f2))

### Reverts

- Revert "feat(server)!: remove auto configure" ([61a4999](https://github.com/niledatabase/nile-js/commit/61a4999cfce230ae7116d515644cd045768253a7))

### BREAKING CHANGES

- removes autoconfigure

## [4.1.2](https://github.com/niledatabase/nile-js/compare/v4.2.0-alpha.1...v4.1.2) (2025-04-19)

### Bug Fixes

- clean up userinfo error ([#944](https://github.com/niledatabase/nile-js/issues/944)) ([5a58866](https://github.com/niledatabase/nile-js/commit/5a58866d852893396f59198bb023ac497929b174))

# [4.2.0](https://github.com/niledatabase/nile-js/compare/v4.2.0-alpha.4...v4.2.0) (2025-04-30)

**Note:** Version bump only for package @niledatabase/packages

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

# [4.2.0-alpha.1](https://github.com/niledatabase/nile-js/compare/v4.2.0-alpha.0...v4.2.0-alpha.1) (2025-04-16)

### Bug Fixes

- **server:** support Record<string, string> in setContext ([d052f6c](https://github.com/niledatabase/nile-js/commit/d052f6c3ed7268b98e147775bc2901d8c2243a17))

# [4.2.0-alpha.0](https://github.com/niledatabase/nile-js/compare/v4.1.0...v4.2.0-alpha.0) (2025-04-16)

### Bug Fixes

- **server:** stop logging password ([2d92e78](https://github.com/niledatabase/nile-js/commit/2d92e78ac2d184951964cf0a9aba57bba46947bb))

### Features

- **server:** allow id to be passed in server side tenant creation ([f452d5b](https://github.com/niledatabase/nile-js/commit/f452d5b40f79457f63e8a6575b4b69a46f8bddab))

## [4.1.3](https://github.com/niledatabase/nile-js/compare/v4.1.0...v4.1.3) (2025-04-19)

### Bug Fixes

- **react:** clean up userinfo error ([c0fe591](https://github.com/niledatabase/nile-js/commit/c0fe591a3c247d733d1ca130daea35284cd85adf))
- **react:** user may not return from useMe hook ([878e13f](https://github.com/niledatabase/nile-js/commit/878e13f04c775925b35c4368a1210f663943a8a6))

## [4.1.2](https://github.com/niledatabase/nile-js/compare/v4.1.1...v4.1.2) (2025-04-19)

### Bug Fixes

- clean up userinfo error ([#944](https://github.com/niledatabase/nile-js/issues/944)) ([5a58866](https://github.com/niledatabase/nile-js/commit/5a58866d852893396f59198bb023ac497929b174))

## [4.1.1](https://github.com/niledatabase/nile-js/compare/v4.1.1-alpha.2...v4.1.1) (2025-04-15)

## [4.0.2](https://github.com/niledatabase/nile-js/compare/v4.0.2-alpha.3...v4.0.2) (2025-04-11)

**Note:** Version bump only for package @niledatabase/packages

## [4.1.1-alpha.2](https://github.com/niledatabase/nile-js/compare/v4.1.1-alpha.1...v4.1.1-alpha.2) (2025-04-15)

**Note:** Version bump only for package @niledatabase/packages

## [4.1.1-alpha.1](https://github.com/niledatabase/nile-js/compare/v4.1.1-alpha.0...v4.1.1-alpha.1) (2025-04-15)

**Note:** Version bump only for package @niledatabase/packages

## [4.1.1-alpha.0](https://github.com/niledatabase/nile-js/compare/v4.1.0...v4.1.1-alpha.0) (2025-04-15)

**Note:** Version bump only for package @niledatabase/packages

# [4.1.0](https://github.com/niledatabase/nile-js/compare/v4.1.0-alpha.5...v4.1.0) (2025-04-14)

**Note:** Version bump only for package @niledatabase/packages

# [4.1.0-alpha.5](https://github.com/niledatabase/nile-js/compare/v4.1.0-alpha.4...v4.1.0-alpha.5) (2025-04-14)

**Note:** Version bump only for package @niledatabase/packages

# [4.1.0-alpha.4](https://github.com/niledatabase/nile-js/compare/v4.1.0-alpha.3...v4.1.0-alpha.4) (2025-04-14)

### Bug Fixes

- **server:** private tenantId/userId ([7c23148](https://github.com/niledatabase/nile-js/commit/7c23148740846289bdb7e329a038acaf62bcc474))

## [4.0.4](https://github.com/niledatabase/nile-js/compare/v4.0.2-alpha.11...v4.0.4) (2025-04-14)

## [4.0.2-alpha.11](https://github.com/niledatabase/nile-js/compare/v4.1.0-alpha.2...v4.0.2-alpha.11) (2025-04-14)

# [4.1.0-alpha.3](https://github.com/niledatabase/nile-js/compare/v4.1.0-alpha.2...v4.1.0-alpha.3) (2025-04-14)

### Features

- **server:** save headers for subsequent calls ([8c9547e](https://github.com/niledatabase/nile-js/commit/8c9547e0369d63a87fc3a348bc2079ea7f164d39))

## [4.0.4](https://github.com/niledatabase/nile-js/compare/v4.0.2-alpha.11...v4.0.4) (2025-04-14)

### Features

- **server:** save headers for subsequent calls ([8c9547e](https://github.com/niledatabase/nile-js/commit/8c9547e0369d63a87fc3a348bc2079ea7f164d39))

## [4.0.2-alpha.11](https://github.com/niledatabase/nile-js/compare/v4.1.0-alpha.2...v4.0.2-alpha.11) (2025-04-14)

**Note:** Version bump only for package @niledatabase/packages

# [4.1.0-alpha.2](https://github.com/niledatabase/nile-js/compare/v4.1.0-alpha.1...v4.1.0-alpha.2) (2025-04-11)

**Note:** Version bump only for package @niledatabase/packages

# [4.1.0-alpha.1](https://github.com/niledatabase/nile-js/compare/v4.0.2-alpha.9...v4.1.0-alpha.1) (2025-04-11)

### Features

- **server:** save headers for subsequent calls ([8c9547e](https://github.com/niledatabase/nile-js/commit/8c9547e0369d63a87fc3a348bc2079ea7f164d39))

# [4.1.0-alpha.0](https://github.com/niledatabase/nile-js/compare/v4.0.1...v4.1.0-alpha.0) (2025-04-11)

### Features

- **server:** save headers for subsequent calls ([ecb86b5](https://github.com/niledatabase/nile-js/commit/ecb86b518e84ecd16b2f9a4faeeb5891281fc3f7))

## [4.0.2-alpha.10](https://github.com/niledatabase/nile-js/compare/v4.0.2-alpha.9...v4.0.2-alpha.10) (2025-04-14)

**Note:** Version bump only for package @niledatabase/packages

## [4.0.2-alpha.9](https://github.com/niledatabase/nile-js/compare/v4.0.2-alpha.8...v4.0.2-alpha.9) (2025-04-11)

**Note:** Version bump only for package @niledatabase/packages

## [4.0.2-alpha.8](https://github.com/niledatabase/nile-js/compare/v4.0.2-alpha.7...v4.0.2-alpha.8) (2025-04-11)

**Note:** Version bump only for package @niledatabase/packages

## [4.0.2-alpha.7](https://github.com/niledatabase/nile-js/compare/v4.0.2-alpha.6...v4.0.2-alpha.7) (2025-04-11)

### Bug Fixes

- **server:** regex on express path cleaning ([3446e49](https://github.com/niledatabase/nile-js/commit/3446e493e039572cf01175731e92719d46a91f73))

## [4.0.2-alpha.6](https://github.com/niledatabase/nile-js/compare/v4.0.2-alpha.5...v4.0.2-alpha.6) (2025-04-11)

**Note:** Version bump only for package @niledatabase/packages

## [4.0.2-alpha.5](https://github.com/niledatabase/nile-js/compare/v4.0.2-alpha.4...v4.0.2-alpha.5) (2025-04-11)

### Bug Fixes

- **react:** tenant selector baseurl ([687d798](https://github.com/niledatabase/nile-js/commit/687d798efb80b5986720896de3efdf903d2179df))

## [4.0.2-alpha.4](https://github.com/niledatabase/nile-js/compare/v4.0.2-alpha.3...v4.0.2-alpha.4) (2025-04-11)

## [4.0.2](https://github.com/niledatabase/nile-js/compare/v4.0.2-alpha.3...v4.0.2) (2025-04-11)

**Note:** Version bump only for package @niledatabase/packages

## [4.0.2-alpha.3](https://github.com/niledatabase/nile-js/compare/v4.0.2-alpha.2...v4.0.2-alpha.3) (2025-04-11)

**Note:** Version bump only for package @niledatabase/packages

## [4.0.2-alpha.2](https://github.com/niledatabase/nile-js/compare/v4.0.1...v4.0.2-alpha.2) (2025-04-11)

### Bug Fixes

- **server:** add util function for returning the auth cookie ([d62d4f0](https://github.com/niledatabase/nile-js/commit/d62d4f040789f5588a153738011552ec3e398738))
- **server:** update server side create user with correct params ([2dba5dd](https://github.com/niledatabase/nile-js/commit/2dba5ddf9d55989f48455d4de67d0c657da8de37))

## [4.0.2-alpha.1](https://github.com/niledatabase/nile-js/compare/v4.0.2-alpha.0...v4.0.2-alpha.1) (2025-04-11)

**Note:** Version bump only for package @niledatabase/packages

## [4.0.2-alpha.0](https://github.com/niledatabase/nile-js/compare/v4.0.1...v4.0.2-alpha.0) (2025-04-11)

### Bug Fixes

- **server:** add util function for returning the auth cookie ([d62d4f0](https://github.com/niledatabase/nile-js/commit/d62d4f040789f5588a153738011552ec3e398738))
- **server:** update server side create user with correct params ([2dba5dd](https://github.com/niledatabase/nile-js/commit/2dba5ddf9d55989f48455d4de67d0c657da8de37))

## [4.0.1](https://github.com/niledatabase/nile-js/compare/v4.0.1-alpha.1...v4.0.1) (2025-04-09)

**Note:** Version bump only for package @niledatabase/packages

## [4.0.1-alpha.1](https://github.com/niledatabase/nile-js/compare/v4.0.1-alpha.0...v4.0.1-alpha.1) (2025-04-09)

### Bug Fixes

- **server:** ensure config origin is passed to all server requests ([0bcf0a2](https://github.com/niledatabase/nile-js/commit/0bcf0a20d6ced2620a36580a283cca95ff58e672))

## [4.0.1-alpha.0](https://github.com/niledatabase/nile-js/compare/v4.0.0...v4.0.1-alpha.0) (2025-04-09)

### Bug Fixes

- **server:** surgically update headers ([6a7c39b](https://github.com/niledatabase/nile-js/commit/6a7c39b00b8df99967eb9d1d3c0a8d4c9a7c44c1))

# [4.0.0-alpha.21](https://github.com/niledatabase/nile-js/compare/v4.0.0-alpha.20...v4.0.0-alpha.21) (2025-04-08)

# [4.0.0](https://github.com/niledatabase/nile-js/compare/v4.0.0-alpha.20...v4.0.0) (2025-04-08)

# [4.0.0-alpha.21](https://github.com/niledatabase/nile-js/compare/v4.0.0-alpha.20...v4.0.0-alpha.21) (2025-04-08)

**Note:** Version bump only for package @niledatabase/packages

# [4.0.0-alpha.20](https://github.com/niledatabase/nile-js/compare/v4.0.0-alpha.19...v4.0.0-alpha.20) (2025-04-08)

### Bug Fixes

- **server:** handle strings from nile-auth errors ([536fc85](https://github.com/niledatabase/nile-js/commit/536fc855204d13115508ec144b58ab702b06e41a))

# [4.0.0-alpha.19](https://github.com/niledatabase/nile-js/compare/v4.0.0-alpha.18...v4.0.0-alpha.19) (2025-04-07)

### Bug Fixes

- **server:** support /me casting on function ([4fa49d1](https://github.com/niledatabase/nile-js/commit/4fa49d1165af25fe73edd0c198f57377d1b38cac))

# [4.0.0-alpha.18](https://github.com/niledatabase/nile-js/compare/v4.0.0-alpha.17...v4.0.0-alpha.18) (2025-04-07)

### Bug Fixes

- **react:** clean up log client errors ([f5ab51d](https://github.com/niledatabase/nile-js/commit/f5ab51d81332921a0203be52db8b77c3cd0c5037))
- **react:** support callbackUrl in sign up ([f3c380d](https://github.com/niledatabase/nile-js/commit/f3c380d167bc97dd0e597894a72d6fb6bfa3c778))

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

### Bug Fixes

- include baseURL when getting session for signedin/signedout components ([39f6d4c](https://github.com/niledatabase/nile-js/commit/39f6d4c4aa2f0650436357de52b9e6e07156f24d))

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

**Note:** Version bump only for package @niledatabase/packages

# [4.0.0-alpha.10](https://github.com/niledatabase/nile-js/compare/v4.0.0-alpha.9...v4.0.0-alpha.10) (2025-03-24)

### Bug Fixes

- **server:** remove extra qps ([82a3a5f](https://github.com/niledatabase/nile-js/commit/82a3a5ff3791144b83af9ad3551b48627dbdae0f))

# [4.0.0-alpha.9](https://github.com/niledatabase/nile-js/compare/v4.0.0-alpha.8...v4.0.0-alpha.9) (2025-03-24)

### Bug Fixes

- **react:** enable csrf fetch by default ([6b84c56](https://github.com/niledatabase/nile-js/commit/6b84c5674fab16b4da3fd2ec80c50a3d6d7204ea))

# [4.0.0-alpha.8](https://github.com/niledatabase/nile-js/compare/v4.0.0-alpha.7...v4.0.0-alpha.8) (2025-03-21)

### Bug Fixes

- **react:** use css media for theme ([f8e38d1](https://github.com/niledatabase/nile-js/commit/f8e38d13748d54b92c89739334a7b9f4527f48db))

# [4.0.0-alpha.7](https://github.com/niledatabase/nile-js/compare/v4.0.0-alpha.6...v4.0.0-alpha.7) (2025-03-21)

**Note:** Version bump only for package @niledatabase/packages

# [4.0.0-alpha.6](https://github.com/niledatabase/nile-js/compare/v4.0.0-alpha.5...v4.0.0-alpha.6) (2025-03-21)

### Features

- **react:** use tailwind v4 ([93f59bc](https://github.com/niledatabase/nile-js/commit/93f59bc3f6d3898714cad7c41bbc482b2771f3aa))

# [4.0.0-alpha.5](https://github.com/niledatabase/nile-js/compare/v4.0.0-alpha.4...v4.0.0-alpha.5) (2025-03-20)

### Bug Fixes

- **react:** redirect to the correct oauth url ([4db4021](https://github.com/niledatabase/nile-js/commit/4db40215828847ede5672532841162238a8d86fa))

# [4.0.0-alpha.4](https://github.com/niledatabase/nile-js/compare/v4.0.0-alpha.3...v4.0.0-alpha.4) (2025-03-19)

### Bug Fixes

- **react:** remove type module ([ef7d6a3](https://github.com/niledatabase/nile-js/commit/ef7d6a317f2a0ea0f91ea503649fd55dcfdf45a4))

# [4.0.0-alpha.3](https://github.com/niledatabase/nile-js/compare/v4.0.0-alpha.2...v4.0.0-alpha.3) (2025-03-19)

### Bug Fixes

- **react:** use lodash-es protect against missing window ([86e4b24](https://github.com/niledatabase/nile-js/commit/86e4b24f2bbfdffec5d70078f4eece3ea5e06ece))

# [4.0.0-alpha.2](https://github.com/niledatabase/nile-js/compare/v4.0.0-alpha.1...v4.0.0-alpha.2) (2025-03-19)

### Bug Fixes

- **server:** move route config to server config ([f177236](https://github.com/niledatabase/nile-js/commit/f177236918faa226eb3a18cd993c8a59563b132b))

# [4.0.0-alpha.1](https://github.com/niledatabase/nile-js/compare/v4.0.0-alpha.0...v4.0.0-alpha.1) (2025-03-17)

### Features

- **server:** add nitro converter ([33f1970](https://github.com/niledatabase/nile-js/commit/33f1970c1b64e9a78179476e699475e8bd304bb6))

# [4.0.0-alpha.0](https://github.com/niledatabase/nile-js/compare/v3.1.0-alpha.0...v4.0.0-alpha.0) (2025-03-17)

### Features

- **react:** use js to manage state ([3196305](https://github.com/niledatabase/nile-js/commit/3196305d088fa0fe9058b97c8b5812a4fa71a7b2))

### BREAKING CHANGES

- **react:** splits react and js to make supporting other libraries easier

# [3.1.0-alpha.0](https://github.com/niledatabase/nile-js/compare/v3.0.1-alpha.0...v3.1.0-alpha.0) (2025-03-13)

### Features

- add web components, support x-origin ([3203aa4](https://github.com/niledatabase/nile-js/commit/3203aa49c9d8eccd194f404da7a8a87d8c6996f1))
- **react:** auth state handler ([e71d85e](https://github.com/niledatabase/nile-js/commit/e71d85ebf74b32449395ac0536148fc2e52d92cf))

## [3.0.1-alpha.0](https://github.com/niledatabase/nile-js/compare/v3.0.0-alpha.55...v3.0.1-alpha.0) (2025-03-10)

# [3.0.0](https://github.com/niledatabase/nile-js/compare/v3.0.0-alpha.54...v3.0.0) (2025-03-07)

**Note:** Version bump only for package @niledatabase/packages

# [3.0.0](https://github.com/niledatabase/nile-js/compare/v3.0.0-alpha.55...v3.0.0) (2025-03-07)

# [3.0.0-alpha.55](https://github.com/niledatabase/nile-js/compare/v3.0.0-alpha.54...v3.0.0-alpha.55) (2025-03-09)

**Note:** Version bump only for package @niledatabase/packages

# [3.0.0-alpha.54](https://github.com/niledatabase/nile-js/compare/v3.0.0-alpha.53...v3.0.0-alpha.54) (2025-03-05)

### Bug Fixes

- **server:** clear out db connections when integration completes ([b61a6f1](https://github.com/niledatabase/nile-js/commit/b61a6f1d096ad27cab9d075ec7cca848a9ba7168))

# [3.0.0-alpha.53](https://github.com/niledatabase/nile-js/compare/v3.0.0-alpha.52...v3.0.0-alpha.53) (2025-03-03)

### Bug Fixes

- **react:** bad import/export, make process.env optional ([470e2e0](https://github.com/niledatabase/nile-js/commit/470e2e0926821b65a5da6186874f90a0c5e387d2))

# [3.0.0-alpha.52](https://github.com/niledatabase/nile-js/compare/v3.0.0-alpha.51...v3.0.0-alpha.52) (2025-02-26)

### Bug Fixes

- **react:** better create tenant interaction ([7435540](https://github.com/niledatabase/nile-js/commit/7435540b880483ca3d107ced351768fb1b08b789))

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

### Bug Fixes

- **react:** better components, refresh on sign in ([7fbd496](https://github.com/niledatabase/nile-js/commit/7fbd496b9bd399aa0930c68c3957efaa9b9d8911))

# [3.0.0-alpha.47](https://github.com/niledatabase/nile-js/compare/v3.0.0-alpha.46...v3.0.0-alpha.47) (2025-02-19)

### Bug Fixes

- **react:** package css ([fb866ea](https://github.com/niledatabase/nile-js/commit/fb866ea105209fb59d1176b3daa4a0370ca9714f))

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

### Features

- **react:** clone next-auth for sign in, improve error messages ([84cf086](https://github.com/niledatabase/nile-js/commit/84cf0866ca9cea4521c4a6411eed3b5023dddaae))

# [3.0.0-alpha.42](https://github.com/niledatabase/nile-js/compare/v3.0.0-alpha.41...v3.0.0-alpha.42) (2025-02-05)

### Bug Fixes

- **react:** pass props to reset password form ([18c2d72](https://github.com/niledatabase/nile-js/commit/18c2d72bb3e5bc9e0c04d9c4f033c0ea61834e91))

# [3.0.0-alpha.41](https://github.com/niledatabase/nile-js/compare/v3.0.0-alpha.40...v3.0.0-alpha.41) (2025-02-05)

### Features

- **react:** add password reset ([f933cd5](https://github.com/niledatabase/nile-js/commit/f933cd533614e97fb15784297f8e2092b9f0c55f))

# [3.0.0-alpha.40](https://github.com/niledatabase/nile-js/compare/v3.0.0-alpha.39...v3.0.0-alpha.40) (2025-01-16)

### Bug Fixes

- protect against strings, log errors if nile-auth is missing ([acbf8b4](https://github.com/niledatabase/nile-js/commit/acbf8b4a8e439a7105aeb277f7c265357c370fc4))

# [3.0.0-alpha.39](https://github.com/niledatabase/nile-js/compare/v3.0.0-alpha.38...v3.0.0-alpha.39) (2025-01-10)

### Features

- **react:** add more providers ([ce515e0](https://github.com/niledatabase/nile-js/commit/ce515e020b4fca9c11146fd36092bc302d52d3b4))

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

**Note:** Version bump only for package @niledatabase/packages

# [3.0.0-alpha.34](https://github.com/niledatabase/nile-js/compare/v3.0.0-alpha.33...v3.0.0-alpha.34) (2024-10-31)

### Bug Fixes

- **browser:** update test ([854eb63](https://github.com/niledatabase/nile-js/commit/854eb632defe8b773acf1c3870a05874d16d8f7a))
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

### Bug Fixes

- **react:** support qps for sign up ([aef23b7](https://github.com/niledatabase/nile-js/commit/aef23b7ccd550fd8fc9502c1cd4ff526f40a1e91))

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

**Note:** Version bump only for package @niledatabase/packages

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

**Note:** Version bump only for package @niledatabase/packages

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

**Note:** Version bump only for package @niledatabase/packages

# [3.0.0-alpha.7](https://github.com/niledatabase/nile-js/compare/v3.0.0-alpha.6...v3.0.0-alpha.7) (2024-08-27)

**Note:** Version bump only for package @niledatabase/packages

# [3.0.0-alpha.6](https://github.com/niledatabase/nile-js/compare/v3.0.0-alpha.5...v3.0.0-alpha.6) (2024-08-27)

### Bug Fixes

- **react:** make callbackURL a first class citizen ([3ec8797](https://github.com/niledatabase/nile-js/commit/3ec8797c7bfdf04b39a80beee1c088d530610ff4))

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

### Features

- **react:** export nextauth for simplicity ([9e356d3](https://github.com/niledatabase/nile-js/commit/9e356d3d2f5bbb237e24dca83c0e3c7ffccb2ac5))

## [2.4.2-alpha.4](https://github.com/niledatabase/nile-js/compare/v2.4.2-alpha.3...v2.4.2-alpha.4) (2024-06-27)

### Bug Fixes

- **server:** evict pool when after create fails ([221ea46](https://github.com/niledatabase/nile-js/commit/221ea464b457245ab7c5b14c90f84e317e06b64f))

## [2.4.2-alpha.3](https://github.com/niledatabase/nile-js/compare/v2.4.2-alpha.2...v2.4.2-alpha.3) (2024-05-22)

### Bug Fixes

- **build:** github packages ([5b4b9e4](https://github.com/niledatabase/nile-js/commit/5b4b9e4d004f6a7a1b7c9b3afde83aa0683bb01e))

## [2.4.2-alpha.2](https://github.com/niledatabase/nile-js/compare/v2.4.2-alpha.1...v2.4.2-alpha.2) (2024-05-22)

### Bug Fixes

- **build:** github packages ([4519d2a](https://github.com/niledatabase/nile-js/commit/4519d2a467b9d9bac32a05796708400f643bc254))

## [2.4.2-alpha.1](https://github.com/niledatabase/nile-js/compare/v2.4.2-alpha.0...v2.4.2-alpha.1) (2024-05-22)

### Bug Fixes

- **build:** add token to github packaging ([f5409ce](https://github.com/niledatabase/nile-js/commit/f5409ce3eb019d464d3785d8ee8a0c43f280a58e))

## [2.4.2-alpha.0](https://github.com/niledatabase/nile-js/compare/v2.4.1...v2.4.2-alpha.0) (2024-05-22)

### Bug Fixes

- **repo:** publish to git, fix build ([d329fa6](https://github.com/niledatabase/nile-js/commit/d329fa6a152b9008e3e4438ac1493ecad71f219c))
- **repo:** update packaging action ([763890d](https://github.com/niledatabase/nile-js/commit/763890d91ce1aeecd41b21243a01684a00a0b92f))
- **server:** make eviction work ([f3ca437](https://github.com/niledatabase/nile-js/commit/f3ca4370b5f37e4e2d07fcbeea4165cee7a300b0))

## [2.4.1](https://github.com/niledatabase/nile-js/compare/v2.4.1-alpha.0...v2.4.1) (2024-04-11)

**Note:** Version bump only for package @niledatabase/packages

## [2.4.1-alpha.0](https://github.com/niledatabase/nile-js/compare/v2.4.0...v2.4.1-alpha.0) (2024-04-11)

### Bug Fixes

- **server:** export nile as named ([2c8ae7b](https://github.com/niledatabase/nile-js/commit/2c8ae7b54153d04a4ff63f92e759cb3db36341de))

# [2.4.0](https://github.com/niledatabase/nile-js/compare/v2.4.0-alpha.1...v2.4.0) (2024-04-10)

**Note:** Version bump only for package @niledatabase/packages

# [2.4.0-alpha.1](https://github.com/niledatabase/nile-js/compare/v2.4.0-alpha.0...v2.4.0-alpha.1) (2024-04-10)

### Bug Fixes

- **server:** support copy/pasted urls, fix logging ([974297c](https://github.com/niledatabase/nile-js/commit/974297cfdb345967b5b367f15f2245f810055997))

# [2.4.0-alpha.0](https://github.com/niledatabase/nile-js/compare/v2.3.2...v2.4.0-alpha.0) (2024-04-10)

### Features

- **react:** use appUrl and apiUrl ([ca59ff3](https://github.com/niledatabase/nile-js/commit/ca59ff332cefeb3910ff5122e80f5bc012875c73))

## [2.3.2](https://github.com/niledatabase/nile-js/compare/v2.3.2-alpha.0...v2.3.2) (2024-04-10)

**Note:** Version bump only for package @niledatabase/packages

## [2.3.2-alpha.0](https://github.com/niledatabase/nile-js/compare/v2.3.1...v2.3.2-alpha.0) (2024-04-10)

### Bug Fixes

- **server:** remove cjs export ([b74b622](https://github.com/niledatabase/nile-js/commit/b74b622e524ee187573e4b6e59834434b00b6f8d))

## [2.3.1](https://github.com/niledatabase/nile-js/compare/v2.3.0-alpha.4...v2.3.1) (2024-04-09)

# [2.3.0](https://github.com/niledatabase/nile-js/compare/v2.3.0-alpha.0...v2.3.0) (2024-04-05)

**Note:** Version bump only for package @niledatabase/packages

# [2.3.0](https://github.com/niledatabase/nile-js/compare/v2.3.0-alpha.0...v2.3.0) (2024-04-05)

**Note:** Version bump only for package @niledatabase/packages

# [2.3.0-alpha.0](https://github.com/niledatabase/nile-js/compare/v2.2.1...v2.3.0-alpha.0) (2024-04-05)

### Features

- **server:** async default export, sync server export ([0d0e636](https://github.com/niledatabase/nile-js/commit/0d0e636766275150f03e5ffe4d1d7bb7b397a7c4))

## [2.2.1](https://github.com/niledatabase/nile-js/compare/v2.2.1-alpha.0...v2.2.1) (2024-04-05)

**Note:** Version bump only for package @niledatabase/packages

## [2.2.1-alpha.0](https://github.com/niledatabase/nile-js/compare/v2.2.0...v2.2.1-alpha.0) (2024-04-05)

### Bug Fixes

- **react:** relagate theming to storybook alone ([5318b19](https://github.com/niledatabase/nile-js/commit/5318b197e3b766afc05801a4334469afd69d227f))
- **server:** export for cjs, better logging for config ([11fc06e](https://github.com/niledatabase/nile-js/commit/11fc06ec1f33e5a12bf2e8d4db0f9115dc8ca2da))

# [2.2.0](https://github.com/niledatabase/nile-js/compare/v2.2.0-alpha.3...v2.2.0) (2024-04-04)

**Note:** Version bump only for package @niledatabase/packages

# [2.2.0-alpha.3](https://github.com/niledatabase/nile-js/compare/v2.2.0-alpha.2...v2.2.0-alpha.3) (2024-04-04)

**Note:** Version bump only for package @niledatabase/packages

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

### Bug Fixes

- **react:** add @mui/utils ([aacc06a](https://github.com/niledatabase/nile-js/commit/aacc06ad7940ea99e5b41ce3e8ce639b294c941e))

## [2.1.2-alpha.0](https://github.com/niledatabase/nile-js/compare/v2.1.1...v2.1.2-alpha.0) (2024-04-02)

### Bug Fixes

- **server:** update types for getInstance ([dc0bbb9](https://github.com/niledatabase/nile-js/commit/dc0bbb9b850eb15c08b291eb7420ac37b8eb05d8))

## [2.1.1](https://github.com/niledatabase/nile-js/compare/v2.1.1-alpha.2...v2.1.1) (2024-04-02)

**Note:** Version bump only for package @niledatabase/packages

## [2.1.1-alpha.2](https://github.com/niledatabase/nile-js/compare/v2.1.1-alpha.1...v2.1.1-alpha.2) (2024-04-02)

**Note:** Version bump only for package @niledatabase/packages

## [2.1.1-alpha.1](https://github.com/niledatabase/nile-js/compare/v2.1.1-alpha.0...v2.1.1-alpha.1) (2024-04-02)

**Note:** Version bump only for package @niledatabase/packages

## [2.1.1-alpha.0](https://github.com/niledatabase/nile-js/compare/v2.1.0...v2.1.1-alpha.0) (2024-04-02)

**Note:** Version bump only for package @niledatabase/packages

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

# [2.0.0](https://github.com/TheNileDev/nile-js/compare/v1.0.0...v2.0.0) (2024-03-25)

**Note:** Version bump only for package @niledatabase/packages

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
- use the right user schema ([3294a21](https://github.com/niledatabase/nile-js/commit/3294a211e578add77562cf0712a8c15b53cb54b9))

### Features

- add listUser and updateUser to server API ([fdca116](https://github.com/niledatabase/nile-js/commit/fdca116e925c2d8df4470693e4ad77f389304f42))
- **server:** use region apis ([8d48c16](https://github.com/niledatabase/nile-js/commit/8d48c1672ece33447e068ac466e1832ed626335d))

# [1.0.0-alpha.200](https://github.com/niledatabase/nile-js/compare/v1.0.0-alpha.199...v1.0.0-alpha.200) (2023-11-08)

### Bug Fixes

- propagage configs on db instances ([c267b9f](https://github.com/niledatabase/nile-js/commit/c267b9f256b7cbec9c1e59f1a90980dcee618253))

# [1.0.0-alpha.199](https://github.com/niledatabase/nile-js/compare/v1.0.0-alpha.198...v1.0.0-alpha.199) (2023-10-27)

### Features

- **server:** add get instance ([5c597b4](https://github.com/niledatabase/nile-js/commit/5c597b4470bedda0deb8fbb44c7bb54e901b251b))

# [1.0.0-alpha.198](https://github.com/niledatabase/nile-js/compare/v1.0.0-alpha.197...v1.0.0-alpha.198) (2023-10-23)

### Bug Fixes

- clear unneccessary pool timeouts ([d3dd2f6](https://github.com/niledatabase/nile-js/commit/d3dd2f623699b1e52e814a6ed9cf1a052d60703a))

# [1.0.0-alpha.197](https://github.com/niledatabase/nile-js/compare/v1.0.0-alpha.196...v1.0.0-alpha.197) (2023-10-20)

### Bug Fixes

- support multiple instances of niledatabase ([f2fa404](https://github.com/niledatabase/nile-js/commit/f2fa40411e036137343291db146dd8a4fb3d4ca9))

# [1.0.0-alpha.196](https://github.com/niledatabase/nile-js/compare/v1.0.0-alpha.195...v1.0.0-alpha.196) (2023-10-19)

### Bug Fixes

- allow tenant_id and user_id context to be set ([d2aa140](https://github.com/niledatabase/nile-js/commit/d2aa140e36303befbf4c67102846546550b645cf))
- tenant isolation ([8eb1e96](https://github.com/niledatabase/nile-js/commit/8eb1e96cfb4aa024799abee0924c4abb2e680f44))

# [1.0.0-alpha.195](https://github.com/niledatabase/nile-js/compare/v1.0.0-alpha.194...v1.0.0-alpha.195) (2023-10-11)

### Features

- reflect optional params in signup request ([7693eff](https://github.com/niledatabase/nile-js/commit/7693effd98585107819d3dfcbddc40a0bff5dd4e))

# [1.0.0-alpha.194](https://github.com/niledatabase/nile-js/compare/v1.0.0-alpha.193...v1.0.0-alpha.194) (2023-09-08)

### Bug Fixes

- encode URI components in google login url ([4cee80c](https://github.com/niledatabase/nile-js/commit/4cee80c9ab20ab2d1d853568d3aa1c7bc40a4ebc))

### Features

- support new tenant query param in google login button ([f77b320](https://github.com/niledatabase/nile-js/commit/f77b320e52f6fbbfd1391fb1326e983c992595de))

# [1.0.0-alpha.193](https://github.com/niledatabase/nile-js/compare/v1.0.0-alpha.192...v1.0.0-alpha.193) (2023-08-16)

### Bug Fixes

- ignore json errors on initial post ([3fd3206](https://github.com/niledatabase/nile-js/commit/3fd3206a70e4c99a6ccdfc1754356d65c724e561))

# [1.0.0-alpha.192](https://github.com/niledatabase/nile-js/compare/v1.0.0-alpha.191...v1.0.0-alpha.192) (2023-08-15)

### Bug Fixes

- allow boolean attributes, read configured boolean ([a38b661](https://github.com/niledatabase/nile-js/commit/a38b661be0772ced44fa054df8e083341cd1882c))
- track enabled state as boolean, not string ([4ef2cfe](https://github.com/niledatabase/nile-js/commit/4ef2cfe700e3a4f30e6bfb0896aa3652d6e3d4a0))

# [1.0.0-alpha.191](https://github.com/niledatabase/nile-js/compare/v1.0.0-alpha.190...v1.0.0-alpha.191) (2023-08-11)

### Bug Fixes

- use the email filter for listing providers ([fcf15fb](https://github.com/niledatabase/nile-js/commit/fcf15fb0f0f2d3bcc9a5c25df9f07e5886049262))

# [1.0.0-alpha.190](https://github.com/niledatabase/nile-js/compare/v1.0.0-alpha.189...v1.0.0-alpha.190) (2023-08-11)

**Note:** Version bump only for package @niledatabase/packages

# [1.0.0-alpha.189](https://github.com/niledatabase/nile-js/compare/v1.0.0-alpha.188...v1.0.0-alpha.189) (2023-08-11)

### Bug Fixes

- add edge dependency to sso example ([589d7c3](https://github.com/niledatabase/nile-js/commit/589d7c3bb9f3f05b281e00902364aabbeac99279))

# [1.0.0-alpha.188](https://github.com/niledatabase/nile-js/compare/v1.0.0-alpha.187...v1.0.0-alpha.188) (2023-08-10)

### Bug Fixes

- include example .env file ([01bbf5f](https://github.com/niledatabase/nile-js/commit/01bbf5f76273e9be5229c26b76f855dcc779d94a))
- use environment var for nile base path ([f928714](https://github.com/niledatabase/nile-js/commit/f9287143738984b1bc99ab58181c7c29ea5f7d96))

# [1.0.0-alpha.187](https://github.com/niledatabase/nile-js/compare/v1.0.0-alpha.186...v1.0.0-alpha.187) (2023-08-07)

### Bug Fixes

- add storage for tenantId ([d5435f6](https://github.com/niledatabase/nile-js/commit/d5435f6de0fed20a87533831e385461165d2eea4))
- enable SSO by default, add sso login function ([28f6ced](https://github.com/niledatabase/nile-js/commit/28f6ced41d4e1c5ab722e34816af0f631cd41a46))
- error states on login/signup, redirecturi ([7a2163d](https://github.com/niledatabase/nile-js/commit/7a2163d9491d5f0ec1b019dbd00bd149ef2112dc))
- fix build to use better types ([28785ae](https://github.com/niledatabase/nile-js/commit/28785ae31699ed5219074c202ff38eee862f244d))
- more descriptions, cookie tokens ([a145947](https://github.com/niledatabase/nile-js/commit/a1459473591a4f2cd8ef352424de2c86eda2eeff))
- only extend once, allow full config mutation ([9f464df](https://github.com/niledatabase/nile-js/commit/9f464dff0f69870ae1e87532f0b27b88307e8d70))
- remove redirecturl from base SSO config ([037395e](https://github.com/niledatabase/nile-js/commit/037395e531f14cb5ecfe405e715d30720ee0da73))
- update spec, add sso login ([f28327b](https://github.com/niledatabase/nile-js/commit/f28327b3e33caaf01c95970fc95946fdbb007316))
- update sso form ([5e4f984](https://github.com/niledatabase/nile-js/commit/5e4f984d2cfaed9405974fb876d3bcfd4544168b))

### Features

- add get tenant by id endpoint ([8eb7fe2](https://github.com/niledatabase/nile-js/commit/8eb7fe252cfd18dbfd930a936356e1d1fc3a9f65))
- add okta example ([b7e8a69](https://github.com/niledatabase/nile-js/commit/b7e8a6991238c293ef8e80d5cac69b87a9986c3b))
- add okta rest and form ([1431cb5](https://github.com/niledatabase/nile-js/commit/1431cb571787b70f50c83d1bf657c64a89d759a8))
- extend knex withUser and withTenant ([81aa72a](https://github.com/niledatabase/nile-js/commit/81aa72a4026584fd108977bda8e8cb70c63891ce))

# [1.0.0-alpha.186](https://github.com/TheNileDev/nile-js/compare/v1.0.0-alpha.185...v1.0.0-alpha.186) (2023-06-14)

### Features

- add user list example ([ccdc421](https://github.com/TheNileDev/nile-js/commit/ccdc421eb90c2bf4360d749e95f47ddde4cc2472))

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

**Note:** Version bump only for package @niledatabase/packages

# [1.0.0-alpha.180](https://github.com/TheNileDev/nile-js/compare/v1.0.0-alpha.179...v1.0.0-alpha.180) (2023-05-18)

### Bug Fixes

- handle invalid creds on login ([f18cec6](https://github.com/TheNileDev/nile-js/commit/f18cec609c76804ccc43080d998a62cd34305d76))

# [1.0.0-alpha.179](https://github.com/TheNileDev/nile-js/compare/v1.0.0-alpha.178...v1.0.0-alpha.179) (2023-05-17)

### Bug Fixes

- uuid, code structure, create tenant api ([eb61189](https://github.com/TheNileDev/nile-js/commit/eb61189303aea7d8029f3ce2ae0ae87589b68326))

# [1.0.0-alpha.178](https://github.com/TheNileDev/nile-js/compare/v1.0.0-alpha.177...v1.0.0-alpha.178) (2023-05-17)

**Note:** Version bump only for package @niledatabase/packages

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

**Note:** Version bump only for package @niledatabase/packages

# [1.0.0-alpha.173](https://github.com/TheNileDev/nile-js/compare/v1.0.0-alpha.172...v1.0.0-alpha.173) (2023-05-11)

**Note:** Version bump only for package @niledatabase/packages

# [1.0.0-alpha.172](https://github.com/TheNileDev/nile-js/compare/v1.0.0-alpha.171...v1.0.0-alpha.172) (2023-05-11)

**Note:** Version bump only for package @niledatabase/packages

# [1.0.0-alpha.171](https://github.com/TheNileDev/nile-js/compare/v1.0.0-alpha.170...v1.0.0-alpha.171) (2023-05-11)

**Note:** Version bump only for package @niledatabase/packages

# [1.0.0-alpha.170](https://github.com/TheNileDev/nile-js/compare/v1.0.0-alpha.169...v1.0.0-alpha.170) (2023-05-11)

**Note:** Version bump only for package @niledatabase/packages

# [1.0.0-alpha.169](https://github.com/TheNileDev/nile-js/compare/v1.0.0-alpha.168...v1.0.0-alpha.169) (2023-05-11)

**Note:** Version bump only for package @niledatabase/packages

# [1.0.0-alpha.168](https://github.com/TheNileDev/nile-js/compare/v1.0.0-alpha.167...v1.0.0-alpha.168) (2023-05-11)

**Note:** Version bump only for package @niledatabase/packages

# [1.0.0-alpha.167](https://github.com/TheNileDev/nile-js/compare/v1.0.0-alpha.166...v1.0.0-alpha.167) (2023-05-11)

**Note:** Version bump only for package @niledatabase/packages

# [1.0.0-alpha.166](https://github.com/TheNileDev/nile-js/compare/v1.0.0-alpha.165...v1.0.0-alpha.166) (2023-05-11)

**Note:** Version bump only for package @niledatabase/packages

# [1.0.0-alpha.165](https://github.com/TheNileDev/nile-js/compare/v1.0.0-alpha.164...v1.0.0-alpha.165) (2023-05-11)

**Note:** Version bump only for package @niledatabase/packages

# [1.0.0-alpha.164](https://github.com/TheNileDev/nile-js/compare/v1.0.0-alpha.163...v1.0.0-alpha.164) (2023-05-11)

**Note:** Version bump only for package @niledatabase/packages

# [1.0.0-alpha.163](https://github.com/TheNileDev/nile-js/compare/v1.0.0-alpha.162...v1.0.0-alpha.163) (2023-05-11)

### Bug Fixes

- add sign up ([dd67c3b](https://github.com/TheNileDev/nile-js/commit/dd67c3b3ca90f7cfba7ec1b43ba0333a9f057084))
- build storybook after build changes ([08ed2de](https://github.com/TheNileDev/nile-js/commit/08ed2defd5edb24ac9483d448d3f260aba7a21f6))

# [1.0.0-alpha.162](https://github.com/TheNileDev/nile-js/compare/v1.0.0-alpha.161...v1.0.0-alpha.162) (2023-05-10)

**Note:** Version bump only for package @niledatabase/packages

# [1.0.0-alpha.161](https://github.com/TheNileDev/nile-js/compare/v1.0.0-alpha.160...v1.0.0-alpha.161) (2023-05-10)

**Note:** Version bump only for package @niledatabase/packages

# [1.0.0-alpha.160](https://github.com/TheNileDev/nile-js/compare/v1.0.0-alpha.159...v1.0.0-alpha.160) (2023-05-10)

**Note:** Version bump only for package @niledatabase/packages

# [1.0.0-alpha.159](https://github.com/TheNileDev/nile-js/compare/v1.0.0-alpha.158...v1.0.0-alpha.159) (2023-05-10)

**Note:** Version bump only for package @niledatabase/packages

# [1.0.0-alpha.158](https://github.com/TheNileDev/nile-js/compare/v1.0.0-alpha.157...v1.0.0-alpha.158) (2023-05-10)

**Note:** Version bump only for package @niledatabase/packages

# [1.0.0-alpha.157](https://github.com/TheNileDev/nile-js/compare/v1.0.0-alpha.156...v1.0.0-alpha.157) (2023-05-10)

**Note:** Version bump only for package @niledatabase/packages

# [1.0.0-alpha.156](https://github.com/TheNileDev/nile-js/compare/v1.0.0-alpha.155...v1.0.0-alpha.156) (2023-05-10)

**Note:** Version bump only for package @niledatabase/packages

# [1.0.0-alpha.155](https://github.com/TheNileDev/nile-js/compare/v1.0.0-alpha.154...v1.0.0-alpha.155) (2023-05-10)

**Note:** Version bump only for package @niledatabase/packages

# [1.0.0-alpha.154](https://github.com/TheNileDev/nile-js/compare/v1.0.0-alpha.153...v1.0.0-alpha.154) (2023-05-10)

**Note:** Version bump only for package @niledatabase/packages

# [1.0.0-alpha.153](https://github.com/TheNileDev/nile-js/compare/v1.0.0-alpha.152...v1.0.0-alpha.153) (2023-05-10)

**Note:** Version bump only for package @niledatabase/packages

# [1.0.0-alpha.152](https://github.com/TheNileDev/nile-js/compare/v1.0.0-alpha.151...v1.0.0-alpha.152) (2023-05-10)

**Note:** Version bump only for package @niledatabase/packages

# [1.0.0-alpha.151](https://github.com/TheNileDev/nile-js/compare/v1.0.0-alpha.150...v1.0.0-alpha.151) (2023-05-10)

**Note:** Version bump only for package @niledatabase/packages

# [1.0.0-alpha.150](https://github.com/TheNileDev/nile-js/compare/v1.0.0-alpha.149...v1.0.0-alpha.150) (2023-05-10)

**Note:** Version bump only for package @niledatabase/packages

# [1.0.0-alpha.149](https://github.com/TheNileDev/nile-js/compare/v1.0.0-alpha.148...v1.0.0-alpha.149) (2023-05-10)

**Note:** Version bump only for package @niledatabase/packages

# [1.0.0-alpha.148](https://github.com/TheNileDev/nile-js/compare/v1.0.0-alpha.147...v1.0.0-alpha.148) (2023-05-10)

**Note:** Version bump only for package @niledatabase/packages

# [1.0.0-alpha.147](https://github.com/TheNileDev/nile-js/compare/v1.0.0-alpha.146...v1.0.0-alpha.147) (2023-05-10)

**Note:** Version bump only for package @niledatabase/packages

# [1.0.0-alpha.146](https://github.com/TheNileDev/nile-js/compare/v1.0.0-alpha.145...v1.0.0-alpha.146) (2023-05-10)

**Note:** Version bump only for package @niledatabase/packages

# [1.0.0-alpha.145](https://github.com/TheNileDev/nile-js/compare/v1.0.0-alpha.144...v1.0.0-alpha.145) (2023-05-10)

**Note:** Version bump only for package @niledatabase/packages

# [1.0.0-alpha.144](https://github.com/TheNileDev/nile-js/compare/v1.0.0-alpha.143...v1.0.0-alpha.144) (2023-05-10)

**Note:** Version bump only for package @niledatabase/packages

# [1.0.0-alpha.143](https://github.com/TheNileDev/nile-js/compare/v1.0.0-alpha.142...v1.0.0-alpha.143) (2023-05-10)

**Note:** Version bump only for package @niledatabase/packages

# [1.0.0-alpha.142](https://github.com/TheNileDev/nile-js/compare/v1.0.0-alpha.141...v1.0.0-alpha.142) (2023-05-10)

**Note:** Version bump only for package @niledatabase/packages

# [1.0.0-alpha.141](https://github.com/TheNileDev/nile-js/compare/v1.0.0-alpha.140...v1.0.0-alpha.141) (2023-05-10)

**Note:** Version bump only for package @niledatabase/packages

# [1.0.0-alpha.140](https://github.com/TheNileDev/nile-js/compare/v1.0.0-alpha.139...v1.0.0-alpha.140) (2023-05-10)

**Note:** Version bump only for package @niledatabase/packages

# [1.0.0-alpha.139](https://github.com/TheNileDev/nile-js/compare/v1.0.0-alpha.138...v1.0.0-alpha.139) (2023-05-10)

**Note:** Version bump only for package @niledatabase/packages

# [1.0.0-alpha.138](https://github.com/TheNileDev/nile-js/compare/v1.0.0-alpha.137...v1.0.0-alpha.138) (2023-05-10)

**Note:** Version bump only for package @niledatabase/packages

# [1.0.0-alpha.137](https://github.com/TheNileDev/nile-js/compare/v1.0.0-alpha.136...v1.0.0-alpha.137) (2023-05-10)

**Note:** Version bump only for package @niledatabase/packages

# [1.0.0-alpha.136](https://github.com/TheNileDev/nile-js/compare/v1.0.0-alpha.135...v1.0.0-alpha.136) (2023-05-10)

**Note:** Version bump only for package @niledatabase/packages

# [1.0.0-alpha.135](https://github.com/TheNileDev/nile-js/compare/v1.0.0-alpha.134...v1.0.0-alpha.135) (2023-05-10)

**Note:** Version bump only for package @niledatabase/packages

# [1.0.0-alpha.134](https://github.com/TheNileDev/nile-js/compare/v1.0.0-alpha.133...v1.0.0-alpha.134) (2023-05-10)

**Note:** Version bump only for package @niledatabase/packages

# [1.0.0-alpha.133](https://github.com/TheNileDev/nile-js/compare/v1.0.0-alpha.132...v1.0.0-alpha.133) (2023-05-10)

**Note:** Version bump only for package @niledatabase/packages

# [1.0.0-alpha.132](https://github.com/TheNileDev/nile-js/compare/v1.0.0-alpha.131...v1.0.0-alpha.132) (2023-05-10)

**Note:** Version bump only for package @niledatabase/packages

# [1.0.0-alpha.131](https://github.com/TheNileDev/nile-js/compare/v1.0.0-alpha.130...v1.0.0-alpha.131) (2023-05-10)

**Note:** Version bump only for package @niledatabase/packages

# [1.0.0-alpha.130](https://github.com/TheNileDev/nile-js/compare/v1.0.0-alpha.129...v1.0.0-alpha.130) (2023-05-10)

**Note:** Version bump only for package @niledatabase/packages

# [1.0.0-alpha.129](https://github.com/TheNileDev/nile-js/compare/v1.0.0-alpha.128...v1.0.0-alpha.129) (2023-05-10)

**Note:** Version bump only for package @niledatabase/packages

# [1.0.0-alpha.128](https://github.com/TheNileDev/nile-js/compare/v1.0.0-alpha.127...v1.0.0-alpha.128) (2023-05-10)

**Note:** Version bump only for package @niledatabase/packages

# [1.0.0-alpha.127](https://github.com/TheNileDev/nile-js/compare/v1.0.0-alpha.126...v1.0.0-alpha.127) (2023-05-10)

**Note:** Version bump only for package @niledatabase/packages

# [1.0.0-alpha.126](https://github.com/TheNileDev/nile-js/compare/v1.0.0-alpha.125...v1.0.0-alpha.126) (2023-05-10)

**Note:** Version bump only for package @niledatabase/packages

# [1.0.0-alpha.125](https://github.com/TheNileDev/nile-js/compare/v1.0.0-alpha.124...v1.0.0-alpha.125) (2023-05-10)

**Note:** Version bump only for package @niledatabase/packages

# [1.0.0-alpha.124](https://github.com/TheNileDev/nile-js/compare/v1.0.0-alpha.123...v1.0.0-alpha.124) (2023-05-10)

**Note:** Version bump only for package @niledatabase/packages

# [1.0.0-alpha.123](https://github.com/TheNileDev/nile-js/compare/v1.0.0-alpha.122...v1.0.0-alpha.123) (2023-05-10)

**Note:** Version bump only for package @niledatabase/packages

# [1.0.0-alpha.122](https://github.com/TheNileDev/nile-js/compare/v1.0.0-alpha.121...v1.0.0-alpha.122) (2023-05-10)

**Note:** Version bump only for package @niledatabase/packages

# [1.0.0-alpha.121](https://github.com/TheNileDev/nile-js/compare/v1.0.0-alpha.120...v1.0.0-alpha.121) (2023-05-10)

**Note:** Version bump only for package @niledatabase/packages

# [1.0.0-alpha.120](https://github.com/TheNileDev/nile-js/compare/v1.0.0-alpha.119...v1.0.0-alpha.120) (2023-05-10)

**Note:** Version bump only for package @niledatabase/packages

# [1.0.0-alpha.119](https://github.com/TheNileDev/nile-js/compare/v1.0.0-alpha.118...v1.0.0-alpha.119) (2023-05-10)

**Note:** Version bump only for package @niledatabase/packages

# [1.0.0-alpha.118](https://github.com/TheNileDev/nile-js/compare/v1.0.0-alpha.117...v1.0.0-alpha.118) (2023-05-10)

**Note:** Version bump only for package @niledatabase/packages

# [1.0.0-alpha.117](https://github.com/TheNileDev/nile-js/compare/v1.0.0-alpha.116...v1.0.0-alpha.117) (2023-05-10)

**Note:** Version bump only for package @niledatabase/packages

# [1.0.0-alpha.116](https://github.com/TheNileDev/nile-js/compare/v1.0.0-alpha.115...v1.0.0-alpha.116) (2023-05-10)

**Note:** Version bump only for package @niledatabase/packages

# [1.0.0-alpha.115](https://github.com/TheNileDev/nile-js/compare/v1.0.0-alpha.114...v1.0.0-alpha.115) (2023-05-10)

**Note:** Version bump only for package @niledatabase/packages

# [1.0.0-alpha.114](https://github.com/TheNileDev/nile-js/compare/v1.0.0-alpha.113...v1.0.0-alpha.114) (2023-05-10)

**Note:** Version bump only for package @niledatabase/packages

# [1.0.0-alpha.113](https://github.com/TheNileDev/nile-js/compare/v1.0.0-alpha.112...v1.0.0-alpha.113) (2023-05-10)

**Note:** Version bump only for package @niledatabase/packages

# [1.0.0-alpha.112](https://github.com/TheNileDev/nile-js/compare/v1.0.0-alpha.111...v1.0.0-alpha.112) (2023-05-10)

**Note:** Version bump only for package @niledatabase/packages

# [1.0.0-alpha.111](https://github.com/TheNileDev/nile-js/compare/v1.0.0-alpha.110...v1.0.0-alpha.111) (2023-05-10)

**Note:** Version bump only for package @niledatabase/packages

# [1.0.0-alpha.110](https://github.com/TheNileDev/nile-js/compare/v1.0.0-alpha.109...v1.0.0-alpha.110) (2023-05-10)

**Note:** Version bump only for package @niledatabase/packages

# [1.0.0-alpha.109](https://github.com/TheNileDev/nile-js/compare/v1.0.0-alpha.108...v1.0.0-alpha.109) (2023-05-10)

**Note:** Version bump only for package @niledatabase/packages

# [1.0.0-alpha.108](https://github.com/TheNileDev/nile-js/compare/v1.0.0-alpha.107...v1.0.0-alpha.108) (2023-05-10)

**Note:** Version bump only for package @niledatabase/packages

# [1.0.0-alpha.107](https://github.com/TheNileDev/nile-js/compare/v1.0.0-alpha.106...v1.0.0-alpha.107) (2023-05-10)

**Note:** Version bump only for package @niledatabase/packages

# [1.0.0-alpha.106](https://github.com/TheNileDev/nile-js/compare/v1.0.0-alpha.105...v1.0.0-alpha.106) (2023-05-10)

**Note:** Version bump only for package @niledatabase/packages

# [1.0.0-alpha.105](https://github.com/TheNileDev/nile-js/compare/v1.0.0-alpha.104...v1.0.0-alpha.105) (2023-05-10)

**Note:** Version bump only for package @niledatabase/packages

# [1.0.0-alpha.104](https://github.com/TheNileDev/nile-js/compare/v1.0.0-alpha.103...v1.0.0-alpha.104) (2023-05-10)

**Note:** Version bump only for package @niledatabase/packages

# [1.0.0-alpha.103](https://github.com/TheNileDev/nile-js/compare/v1.0.0-alpha.102...v1.0.0-alpha.103) (2023-05-10)

**Note:** Version bump only for package @niledatabase/packages

# [1.0.0-alpha.102](https://github.com/TheNileDev/nile-js/compare/v1.0.0-alpha.101...v1.0.0-alpha.102) (2023-05-10)

**Note:** Version bump only for package @niledatabase/packages

# [1.0.0-alpha.101](https://github.com/TheNileDev/nile-js/compare/v1.0.0-alpha.100...v1.0.0-alpha.101) (2023-05-10)

**Note:** Version bump only for package @niledatabase/packages

# [1.0.0-alpha.100](https://github.com/TheNileDev/nile-js/compare/v1.0.0-alpha.99...v1.0.0-alpha.100) (2023-05-10)

**Note:** Version bump only for package @niledatabase/packages

# [1.0.0-alpha.99](https://github.com/TheNileDev/nile-js/compare/v1.0.0-alpha.98...v1.0.0-alpha.99) (2023-05-10)

**Note:** Version bump only for package @niledatabase/packages

# [1.0.0-alpha.98](https://github.com/TheNileDev/nile-js/compare/v1.0.0-alpha.97...v1.0.0-alpha.98) (2023-05-10)

**Note:** Version bump only for package @niledatabase/packages

# [1.0.0-alpha.97](https://github.com/TheNileDev/nile-js/compare/v1.0.0-alpha.96...v1.0.0-alpha.97) (2023-05-10)

**Note:** Version bump only for package @niledatabase/packages

# [1.0.0-alpha.96](https://github.com/TheNileDev/nile-js/compare/v1.0.0-alpha.95...v1.0.0-alpha.96) (2023-05-10)

**Note:** Version bump only for package @niledatabase/packages

# [1.0.0-alpha.95](https://github.com/TheNileDev/nile-js/compare/v1.0.0-alpha.94...v1.0.0-alpha.95) (2023-05-10)

**Note:** Version bump only for package @niledatabase/packages

# [1.0.0-alpha.94](https://github.com/TheNileDev/nile-js/compare/v1.0.0-alpha.93...v1.0.0-alpha.94) (2023-05-10)

**Note:** Version bump only for package @niledatabase/packages

# [1.0.0-alpha.93](https://github.com/TheNileDev/nile-js/compare/v1.0.0-alpha.92...v1.0.0-alpha.93) (2023-05-10)

**Note:** Version bump only for package @niledatabase/packages

# [1.0.0-alpha.92](https://github.com/TheNileDev/nile-js/compare/v1.0.0-alpha.91...v1.0.0-alpha.92) (2023-05-10)

**Note:** Version bump only for package @niledatabase/packages

# [1.0.0-alpha.91](https://github.com/TheNileDev/nile-js/compare/v1.0.0-alpha.90...v1.0.0-alpha.91) (2023-05-10)

**Note:** Version bump only for package @niledatabase/packages

# [1.0.0-alpha.90](https://github.com/TheNileDev/nile-js/compare/v1.0.0-alpha.89...v1.0.0-alpha.90) (2023-05-10)

**Note:** Version bump only for package @niledatabase/packages

# [1.0.0-alpha.89](https://github.com/TheNileDev/nile-js/compare/v1.0.0-alpha.88...v1.0.0-alpha.89) (2023-05-10)

**Note:** Version bump only for package @niledatabase/packages

# [1.0.0-alpha.88](https://github.com/TheNileDev/nile-js/compare/v1.0.0-alpha.87...v1.0.0-alpha.88) (2023-05-10)

**Note:** Version bump only for package @niledatabase/packages

# [1.0.0-alpha.87](https://github.com/TheNileDev/nile-js/compare/v1.0.0-alpha.86...v1.0.0-alpha.87) (2023-05-10)

**Note:** Version bump only for package @niledatabase/packages

# [1.0.0-alpha.86](https://github.com/TheNileDev/nile-js/compare/v1.0.0-alpha.85...v1.0.0-alpha.86) (2023-05-10)

**Note:** Version bump only for package @niledatabase/packages

# [1.0.0-alpha.85](https://github.com/TheNileDev/nile-js/compare/v1.0.0-alpha.84...v1.0.0-alpha.85) (2023-05-10)

**Note:** Version bump only for package @niledatabase/packages

# [1.0.0-alpha.84](https://github.com/TheNileDev/nile-js/compare/v1.0.0-alpha.83...v1.0.0-alpha.84) (2023-05-10)

**Note:** Version bump only for package @niledatabase/packages

# [1.0.0-alpha.83](https://github.com/TheNileDev/nile-js/compare/v1.0.0-alpha.82...v1.0.0-alpha.83) (2023-05-10)

**Note:** Version bump only for package @niledatabase/packages

# [1.0.0-alpha.82](https://github.com/TheNileDev/nile-js/compare/v1.0.0-alpha.81...v1.0.0-alpha.82) (2023-05-10)

**Note:** Version bump only for package @niledatabase/packages

# [1.0.0-alpha.81](https://github.com/TheNileDev/nile-js/compare/v1.0.0-alpha.80...v1.0.0-alpha.81) (2023-05-10)

**Note:** Version bump only for package @niledatabase/packages

# [1.0.0-alpha.80](https://github.com/TheNileDev/nile-js/compare/v1.0.0-alpha.79...v1.0.0-alpha.80) (2023-05-10)

**Note:** Version bump only for package @niledatabase/packages

# [1.0.0-alpha.79](https://github.com/TheNileDev/nile-js/compare/v1.0.0-alpha.78...v1.0.0-alpha.79) (2023-05-10)

**Note:** Version bump only for package @niledatabase/packages

# [1.0.0-alpha.78](https://github.com/TheNileDev/nile-js/compare/v1.0.0-alpha.77...v1.0.0-alpha.78) (2023-05-10)

**Note:** Version bump only for package @niledatabase/packages

# [1.0.0-alpha.77](https://github.com/TheNileDev/nile-js/compare/v1.0.0-alpha.76...v1.0.0-alpha.77) (2023-05-10)

**Note:** Version bump only for package @niledatabase/packages

# [1.0.0-alpha.76](https://github.com/TheNileDev/nile-js/compare/v1.0.0-alpha.75...v1.0.0-alpha.76) (2023-05-10)

**Note:** Version bump only for package @niledatabase/packages

# [1.0.0-alpha.75](https://github.com/TheNileDev/nile-js/compare/v1.0.0-alpha.74...v1.0.0-alpha.75) (2023-05-10)

**Note:** Version bump only for package @niledatabase/packages

# [1.0.0-alpha.74](https://github.com/TheNileDev/nile-js/compare/v1.0.0-alpha.73...v1.0.0-alpha.74) (2023-05-10)

**Note:** Version bump only for package @niledatabase/packages

# [1.0.0-alpha.73](https://github.com/TheNileDev/nile-js/compare/v1.0.0-alpha.72...v1.0.0-alpha.73) (2023-05-10)

**Note:** Version bump only for package @niledatabase/packages

# [1.0.0-alpha.72](https://github.com/TheNileDev/nile-js/compare/v1.0.0-alpha.71...v1.0.0-alpha.72) (2023-05-10)

**Note:** Version bump only for package @niledatabase/packages

# [1.0.0-alpha.71](https://github.com/TheNileDev/nile-js/compare/v1.0.0-alpha.70...v1.0.0-alpha.71) (2023-05-10)

**Note:** Version bump only for package @niledatabase/packages

# [1.0.0-alpha.70](https://github.com/TheNileDev/nile-js/compare/v1.0.0-alpha.69...v1.0.0-alpha.70) (2023-05-10)

**Note:** Version bump only for package @niledatabase/packages

# [1.0.0-alpha.69](https://github.com/TheNileDev/nile-js/compare/v1.0.0-alpha.68...v1.0.0-alpha.69) (2023-05-10)

**Note:** Version bump only for package @niledatabase/packages

# [1.0.0-alpha.68](https://github.com/TheNileDev/nile-js/compare/v1.0.0-alpha.67...v1.0.0-alpha.68) (2023-05-10)

**Note:** Version bump only for package @niledatabase/packages

# [1.0.0-alpha.67](https://github.com/TheNileDev/nile-js/compare/v1.0.0-alpha.66...v1.0.0-alpha.67) (2023-05-10)

**Note:** Version bump only for package @niledatabase/packages

# [1.0.0-alpha.66](https://github.com/TheNileDev/nile-js/compare/v1.0.0-alpha.65...v1.0.0-alpha.66) (2023-05-10)

**Note:** Version bump only for package @niledatabase/packages

# [1.0.0-alpha.65](https://github.com/TheNileDev/nile-js/compare/v1.0.0-alpha.64...v1.0.0-alpha.65) (2023-05-10)

**Note:** Version bump only for package @niledatabase/packages

# [1.0.0-alpha.64](https://github.com/TheNileDev/nile-js/compare/v1.0.0-alpha.63...v1.0.0-alpha.64) (2023-05-10)

**Note:** Version bump only for package @niledatabase/packages

# [1.0.0-alpha.63](https://github.com/TheNileDev/nile-js/compare/v1.0.0-alpha.62...v1.0.0-alpha.63) (2023-05-10)

**Note:** Version bump only for package @niledatabase/packages

# [1.0.0-alpha.62](https://github.com/TheNileDev/nile-js/compare/v1.0.0-alpha.61...v1.0.0-alpha.62) (2023-05-10)

**Note:** Version bump only for package @niledatabase/packages

# [1.0.0-alpha.61](https://github.com/TheNileDev/nile-js/compare/v1.0.0-alpha.60...v1.0.0-alpha.61) (2023-05-10)

**Note:** Version bump only for package @niledatabase/packages

# [1.0.0-alpha.60](https://github.com/TheNileDev/nile-js/compare/v1.0.0-alpha.59...v1.0.0-alpha.60) (2023-05-10)

**Note:** Version bump only for package @niledatabase/packages

# [1.0.0-alpha.59](https://github.com/TheNileDev/nile-js/compare/v1.0.0-alpha.58...v1.0.0-alpha.59) (2023-05-10)

**Note:** Version bump only for package @niledatabase/packages

# [1.0.0-alpha.58](https://github.com/TheNileDev/nile-js/compare/v1.0.0-alpha.57...v1.0.0-alpha.58) (2023-05-10)

**Note:** Version bump only for package @niledatabase/packages

# [1.0.0-alpha.57](https://github.com/TheNileDev/nile-js/compare/v1.0.0-alpha.56...v1.0.0-alpha.57) (2023-05-10)

**Note:** Version bump only for package @niledatabase/packages

# [1.0.0-alpha.56](https://github.com/TheNileDev/nile-js/compare/v1.0.0-alpha.55...v1.0.0-alpha.56) (2023-05-10)

**Note:** Version bump only for package @niledatabase/packages

# [1.0.0-alpha.55](https://github.com/TheNileDev/nile-js/compare/v1.0.0-alpha.54...v1.0.0-alpha.55) (2023-05-10)

**Note:** Version bump only for package @niledatabase/packages

# [1.0.0-alpha.54](https://github.com/TheNileDev/nile-js/compare/v1.0.0-alpha.53...v1.0.0-alpha.54) (2023-05-10)

**Note:** Version bump only for package @niledatabase/packages

# [1.0.0-alpha.53](https://github.com/TheNileDev/nile-js/compare/v1.0.0-alpha.52...v1.0.0-alpha.53) (2023-05-10)

**Note:** Version bump only for package @niledatabase/packages

# [1.0.0-alpha.52](https://github.com/TheNileDev/nile-js/compare/v1.0.0-alpha.51...v1.0.0-alpha.52) (2023-05-10)

**Note:** Version bump only for package @niledatabase/packages

# [1.0.0-alpha.51](https://github.com/TheNileDev/nile-js/compare/v1.0.0-alpha.50...v1.0.0-alpha.51) (2023-05-10)

**Note:** Version bump only for package @niledatabase/packages

# [1.0.0-alpha.50](https://github.com/TheNileDev/nile-js/compare/v1.0.0-alpha.49...v1.0.0-alpha.50) (2023-05-10)

**Note:** Version bump only for package @niledatabase/packages

# [1.0.0-alpha.49](https://github.com/TheNileDev/nile-js/compare/v1.0.0-alpha.48...v1.0.0-alpha.49) (2023-05-10)

**Note:** Version bump only for package @niledatabase/packages

# [1.0.0-alpha.48](https://github.com/TheNileDev/nile-js/compare/v1.0.0-alpha.47...v1.0.0-alpha.48) (2023-05-10)

**Note:** Version bump only for package @niledatabase/packages

# [1.0.0-alpha.47](https://github.com/TheNileDev/nile-js/compare/v1.0.0-alpha.46...v1.0.0-alpha.47) (2023-05-10)

**Note:** Version bump only for package @niledatabase/packages

# [1.0.0-alpha.46](https://github.com/TheNileDev/nile-js/compare/v1.0.0-alpha.45...v1.0.0-alpha.46) (2023-05-10)

**Note:** Version bump only for package @niledatabase/packages

# [1.0.0-alpha.45](https://github.com/TheNileDev/nile-js/compare/v1.0.0-alpha.44...v1.0.0-alpha.45) (2023-05-10)

**Note:** Version bump only for package @niledatabase/packages

# [1.0.0-alpha.44](https://github.com/TheNileDev/nile-js/compare/v1.0.0-alpha.43...v1.0.0-alpha.44) (2023-05-09)

**Note:** Version bump only for package @niledatabase/packages

# [1.0.0-alpha.43](https://github.com/TheNileDev/nile-js/compare/v1.0.0-alpha.42...v1.0.0-alpha.43) (2023-05-09)

**Note:** Version bump only for package @niledatabase/packages

# [1.0.0-alpha.42](https://github.com/TheNileDev/nile-js/compare/v1.0.0-alpha.41...v1.0.0-alpha.42) (2023-05-09)

**Note:** Version bump only for package @niledatabase/packages

# [1.0.0-alpha.41](https://github.com/TheNileDev/nile-js/compare/v1.0.0-alpha.40...v1.0.0-alpha.41) (2023-05-09)

**Note:** Version bump only for package @niledatabase/packages

# [1.0.0-alpha.40](https://github.com/TheNileDev/nile-js/compare/v1.0.0-alpha.39...v1.0.0-alpha.40) (2023-05-09)

**Note:** Version bump only for package @niledatabase/packages

# [1.0.0-alpha.39](https://github.com/TheNileDev/nile-js/compare/v1.0.0-alpha.38...v1.0.0-alpha.39) (2023-05-09)

**Note:** Version bump only for package @niledatabase/packages

# [1.0.0-alpha.38](https://github.com/TheNileDev/nile-js/compare/v1.0.0-alpha.37...v1.0.0-alpha.38) (2023-05-09)

**Note:** Version bump only for package @niledatabase/packages

# [1.0.0-alpha.37](https://github.com/TheNileDev/nile-js/compare/v1.0.0-alpha.36...v1.0.0-alpha.37) (2023-05-09)

**Note:** Version bump only for package @niledatabase/packages

# [1.0.0-alpha.36](https://github.com/TheNileDev/nile-js/compare/v1.0.0-alpha.35...v1.0.0-alpha.36) (2023-05-09)

**Note:** Version bump only for package @niledatabase/packages

# [1.0.0-alpha.35](https://github.com/TheNileDev/nile-js/compare/v1.0.0-alpha.34...v1.0.0-alpha.35) (2023-05-09)

**Note:** Version bump only for package @niledatabase/packages

# [1.0.0-alpha.34](https://github.com/TheNileDev/nile-js/compare/v1.0.0-alpha.33...v1.0.0-alpha.34) (2023-05-09)

**Note:** Version bump only for package @niledatabase/packages

# [1.0.0-alpha.33](https://github.com/TheNileDev/nile-js/compare/v1.0.0-alpha.32...v1.0.0-alpha.33) (2023-05-09)

**Note:** Version bump only for package @niledatabase/packages

# [1.0.0-alpha.32](https://github.com/TheNileDev/nile-js/compare/v1.0.0-alpha.31...v1.0.0-alpha.32) (2023-05-09)

**Note:** Version bump only for package @niledatabase/packages

# [1.0.0-alpha.31](https://github.com/TheNileDev/nile-js/compare/v1.0.0-alpha.30...v1.0.0-alpha.31) (2023-05-09)

**Note:** Version bump only for package @niledatabase/packages

# [1.0.0-alpha.30](https://github.com/TheNileDev/nile-js/compare/v1.0.0-alpha.29...v1.0.0-alpha.30) (2023-05-09)

**Note:** Version bump only for package @niledatabase/packages

# [1.0.0-alpha.29](https://github.com/TheNileDev/nile-js/compare/v1.0.0-alpha.28...v1.0.0-alpha.29) (2023-05-09)

**Note:** Version bump only for package @niledatabase/packages

# [1.0.0-alpha.28](https://github.com/TheNileDev/nile-js/compare/v1.0.0-alpha.27...v1.0.0-alpha.28) (2023-05-09)

**Note:** Version bump only for package @niledatabase/packages

# [1.0.0-alpha.27](https://github.com/TheNileDev/nile-js/compare/v1.0.0-alpha.26...v1.0.0-alpha.27) (2023-05-09)

**Note:** Version bump only for package @niledatabase/packages

# [1.0.0-alpha.26](https://github.com/TheNileDev/nile-js/compare/v1.0.0-alpha.25...v1.0.0-alpha.26) (2023-05-09)

**Note:** Version bump only for package @niledatabase/packages

# [1.0.0-alpha.25](https://github.com/TheNileDev/nile-js/compare/v1.0.0-alpha.24...v1.0.0-alpha.25) (2023-05-09)

**Note:** Version bump only for package @niledatabase/packages

# [1.0.0-alpha.24](https://github.com/TheNileDev/nile-js/compare/v1.0.0-alpha.23...v1.0.0-alpha.24) (2023-05-09)

**Note:** Version bump only for package @niledatabase/packages

# [1.0.0-alpha.23](https://github.com/TheNileDev/nile-js/compare/v1.0.0-alpha.22...v1.0.0-alpha.23) (2023-05-09)

**Note:** Version bump only for package @niledatabase/packages

# [1.0.0-alpha.22](https://github.com/TheNileDev/nile-js/compare/v1.0.0-alpha.21...v1.0.0-alpha.22) (2023-05-09)

**Note:** Version bump only for package @niledatabase/packages

# [1.0.0-alpha.21](https://github.com/TheNileDev/nile-js/compare/v1.0.0-alpha.20...v1.0.0-alpha.21) (2023-05-09)

**Note:** Version bump only for package @niledatabase/packages

# [1.0.0-alpha.20](https://github.com/TheNileDev/nile-js/compare/v1.0.0-alpha.19...v1.0.0-alpha.20) (2023-05-09)

**Note:** Version bump only for package @niledatabase/packages

# [1.0.0-alpha.19](https://github.com/TheNileDev/nile-js/compare/v1.0.0-alpha.18...v1.0.0-alpha.19) (2023-05-09)

**Note:** Version bump only for package @niledatabase/packages

# [1.0.0-alpha.18](https://github.com/TheNileDev/nile-js/compare/v1.0.0-alpha.17...v1.0.0-alpha.18) (2023-05-09)

**Note:** Version bump only for package @niledatabase/packages

# [1.0.0-alpha.17](https://github.com/TheNileDev/nile-js/compare/v1.0.0-alpha.16...v1.0.0-alpha.17) (2023-05-09)

**Note:** Version bump only for package @niledatabase/packages

# [1.0.0-alpha.16](https://github.com/TheNileDev/nile-js/compare/v1.0.0-alpha.15...v1.0.0-alpha.16) (2023-05-09)

**Note:** Version bump only for package @niledatabase/packages

# [1.0.0-alpha.15](https://github.com/TheNileDev/nile-js/compare/v1.0.0-alpha.14...v1.0.0-alpha.15) (2023-05-09)

**Note:** Version bump only for package @niledatabase/packages

# [1.0.0-alpha.14](https://github.com/TheNileDev/nile-js/compare/v1.0.0-alpha.13...v1.0.0-alpha.14) (2023-05-09)

**Note:** Version bump only for package @niledatabase/packages

# [1.0.0-alpha.13](https://github.com/TheNileDev/nile-js/compare/v1.0.0-alpha.12...v1.0.0-alpha.13) (2023-05-09)

**Note:** Version bump only for package @niledatabase/packages

# [1.0.0-alpha.12](https://github.com/TheNileDev/nile-js/compare/v1.0.0-alpha.11...v1.0.0-alpha.12) (2023-05-09)

**Note:** Version bump only for package @niledatabase/packages

# [1.0.0-alpha.11](https://github.com/TheNileDev/nile-js/compare/v1.0.0-alpha.10...v1.0.0-alpha.11) (2023-05-09)

**Note:** Version bump only for package @niledatabase/packages

# [1.0.0-alpha.10](https://github.com/TheNileDev/nile-js/compare/v1.0.0-alpha.9...v1.0.0-alpha.10) (2023-05-09)

**Note:** Version bump only for package @niledatabase/packages

# [1.0.0-alpha.9](https://github.com/TheNileDev/nile-js/compare/v1.0.0-alpha.8...v1.0.0-alpha.9) (2023-05-09)

**Note:** Version bump only for package @niledatabase/packages

# [1.0.0-alpha.8](https://github.com/TheNileDev/nile-js/compare/v1.0.0-alpha.7...v1.0.0-alpha.8) (2023-05-09)

**Note:** Version bump only for package @niledatabase/packages

# [1.0.0-alpha.7](https://github.com/TheNileDev/nile-js/compare/v1.0.0-alpha.6...v1.0.0-alpha.7) (2023-05-09)

**Note:** Version bump only for package @niledatabase/packages

# [1.0.0-alpha.6](https://github.com/TheNileDev/nile-js/compare/v1.0.0-alpha.5...v1.0.0-alpha.6) (2023-05-09)

**Note:** Version bump only for package @niledatabase/packages

# [1.0.0-alpha.5](https://github.com/TheNileDev/nile-js/compare/v1.0.0-alpha.4...v1.0.0-alpha.5) (2023-05-09)

**Note:** Version bump only for package @niledatabase/packages

# [1.0.0-alpha.4](https://github.com/TheNileDev/nile-js/compare/v1.0.0-alpha.3...v1.0.0-alpha.4) (2023-05-09)

**Note:** Version bump only for package @niledatabase/packages

# [1.0.0-alpha.3](https://github.com/TheNileDev/nile-js/compare/v1.0.0-alpha.2...v1.0.0-alpha.3) (2023-05-09)

**Note:** Version bump only for package @niledatabase/packages

# [1.0.0-alpha.2](https://github.com/TheNileDev/nile-js/compare/v1.0.0-alpha.1...v1.0.0-alpha.2) (2023-05-09)

**Note:** Version bump only for package @niledatabase/packages

# [1.0.0-alpha.1](https://github.com/TheNileDev/nile-js/compare/v2.0.0-alpha.0...v1.0.0-alpha.1) (2023-05-09)

### Reverts

- Revert "v2.0.0-alpha.0" ([622bc7c](https://github.com/TheNileDev/nile-js/commit/622bc7c4162dca6359c379a15efbbe1073df9715))

# [1.0.0-alpha.0](https://github.com/TheNileDev/nile-js/compare/v0.38.2...v1.0.0-alpha.0) (2023-05-09)

### Features

- add server/browser ([e858d3d](https://github.com/TheNileDev/nile-js/commit/e858d3d93f1edd55a3efaa7ce37a8a3b359ffec2))

## [0.38.2](https://github.com/TheNileDev/nile-js/compare/v0.38.1...v0.38.2) (2023-05-04)

### Bug Fixes

- set cookie params to strings ([3a311c7](https://github.com/TheNileDev/nile-js/commit/3a311c70f3a841d16156ac19cfbe9b25a6e5a5f2))

## [0.38.1](https://github.com/TheNileDev/nile-js/compare/v0.38.0...v0.38.1) (2023-05-04)

### Bug Fixes

- export new sso forms ([af7dd39](https://github.com/TheNileDev/nile-js/commit/af7dd39f486cdedecd897497dbea1bd5d8e0ae9c))

# [0.38.0](https://github.com/TheNileDev/nile-js/compare/v0.37.5...v0.38.0) (2023-05-04)

### Features

- add db login ([399e910](https://github.com/TheNileDev/nile-js/commit/399e910b36e8fe3926acb0494d8ae1cdf8eb9578))
- add db-sso ([04ae56e](https://github.com/TheNileDev/nile-js/commit/04ae56ea52dedba2e542ee86124949b6b0c3197e))

## [0.37.5](https://github.com/TheNileDev/nile-js/compare/v0.37.4...v0.37.5) (2023-05-02)

### Bug Fixes

- set base url for react package ([7b68a46](https://github.com/TheNileDev/nile-js/commit/7b68a46e84c3cc2a57b5a8097de29a651fe0ebf1))

## [0.37.4](https://github.com/TheNileDev/nile-js/compare/v0.37.3...v0.37.4) (2023-05-02)

**Note:** Version bump only for package @niledatabase/packages

## [0.37.3](https://github.com/TheNileDev/nile-js/compare/v0.37.2...v0.37.3) (2023-05-02)

**Note:** Version bump only for package @niledatabase/packages

## [0.37.2](https://github.com/TheNileDev/nile-js/compare/v0.37.1...v0.37.2) (2023-05-02)

**Note:** Version bump only for package @niledatabase/packages

## [0.37.1](https://github.com/TheNileDev/nile-js/compare/v0.37.0...v0.37.1) (2023-05-02)

**Note:** Version bump only for package @niledatabase/packages

# [0.37.0](https://github.com/TheNileDev/nile-js/compare/v0.36.0...v0.37.0) (2023-05-01)

### Features

- update context and google sso ([08e5ad9](https://github.com/TheNileDev/nile-js/commit/08e5ad9a9275d4373922a9b2ea7aaf6a0d89c9d0))

# [0.36.0](https://github.com/TheNileDev/nile-js/compare/v0.35.5...v0.36.0) (2023-04-04)

### Features

- remove examples, export more src ([da85422](https://github.com/TheNileDev/nile-js/commit/da85422338d86a27b209f12436a50a6e01b47f2e))

## [0.35.5](https://github.com/TheNileDev/nile-js/compare/v0.35.4...v0.35.5) (2023-04-03)

### Bug Fixes

- **react:** google sso independent button ([28c4b8b](https://github.com/TheNileDev/nile-js/commit/28c4b8b0a1397da6cf927f3553a5fdb3235d9e8b))

## [0.35.4](https://github.com/TheNileDev/nile-js/compare/v0.35.3...v0.35.4) (2023-02-13)

### Bug Fixes

- allow null auth token ([fea2bae](https://github.com/TheNileDev/nile-js/commit/fea2bae9d31dbe0db258e6e9d3437803a9b0953a))

## [0.35.3](https://github.com/TheNileDev/nile-js/compare/v0.35.2...v0.35.3) (2023-01-26)

### Bug Fixes

- add state to oidc verify ([1904e45](https://github.com/TheNileDev/nile-js/commit/1904e4503ca54d6f96500eb82c4a82454ddd2140))

## [0.35.2](https://github.com/TheNileDev/nile-js/compare/v0.35.1...v0.35.2) (2023-01-26)

### Bug Fixes

- update spec ([5fec2ca](https://github.com/TheNileDev/nile-js/commit/5fec2ca324b58bc192c76a3fdad5203da2e60813))

## [0.35.1](https://github.com/TheNileDev/nile-js/compare/v0.35.0...v0.35.1) (2023-01-26)

### Bug Fixes

- **nile-js:** set token on Nile create ([f1da2e9](https://github.com/TheNileDev/nile-js/commit/f1da2e9dff7e7bd72e18c9d06b5021936bb0a5d0))

# [0.35.0](https://github.com/TheNileDev/nile-js/compare/v0.34.1...v0.35.0) (2023-01-25)

### Bug Fixes

- **react:** use default values correctly ([d020b40](https://github.com/TheNileDev/nile-js/commit/d020b40d06469514fad5bbb21d45c7d16468723e))
- set authToken after login by default ([de6992a](https://github.com/TheNileDev/nile-js/commit/de6992a6521177ceca8673276c55c5e71bc37928))

### Features

- **nile-js:** add option for token storage ([7329144](https://github.com/TheNileDev/nile-js/commit/7329144e7c9799e08f1bda44526543bbe5d862e5))

### Reverts

- Revert "Revert "fix(react): add success to useVerifyToken"" ([4f4f7ee](https://github.com/TheNileDev/nile-js/commit/4f4f7eea3be054f78e8f22fab1a1e9fd9bb89201))

## [0.34.1](https://github.com/TheNileDev/nile-js/compare/v0.34.0...v0.34.1) (2023-01-25)

### Bug Fixes

- **react:** add success to useVerifyToken ([38853a4](https://github.com/TheNileDev/nile-js/commit/38853a4a4a7b0f96527eb691167961ea0cb0c62f))

# [0.34.0](https://github.com/TheNileDev/nile-js/compare/v0.33.1...v0.34.0) (2023-01-25)

### Features

- add enum support via checkboxes ([4f3e5f3](https://github.com/TheNileDev/nile-js/commit/4f3e5f38fba3664ca31a770ace828efde71ea0ca))
- add useVerifyToken ([0b059a3](https://github.com/TheNileDev/nile-js/commit/0b059a35e13c5f73c593d9ab9742aef6e67ecb7f))

## [0.33.1](https://github.com/TheNileDev/nile-js/compare/v0.33.0...v0.33.1) (2022-12-13)

### Bug Fixes

- **nile-js:** add logout to oidc ([f1fd65e](https://github.com/TheNileDev/nile-js/commit/f1fd65ee466eda4b3523aa7cbb9a0177bed87951))
- **react:** support org oidc, update docs ([1e3ef0e](https://github.com/TheNileDev/nile-js/commit/1e3ef0e810fa8a2fca126021366e52d28a6d91ca))

# [0.33.0](https://github.com/TheNileDev/nile-js/compare/v0.32.3...v0.33.0) (2022-12-05)

### Bug Fixes

- add response log when network errors occur ([9c6fc08](https://github.com/TheNileDev/nile-js/commit/9c6fc08790c5774f4f3832b94c30561219772018))
- make theme orange ([329ff3e](https://github.com/TheNileDev/nile-js/commit/329ff3ed54a8c85fff422627ef978d4e7196ccbd))

### Features

- add oidc urls to client ([97b88a3](https://github.com/TheNileDev/nile-js/commit/97b88a397d2c9a092f055a4f816b5b7698152b0e))

## [0.32.3](https://github.com/TheNileDev/nile-js/compare/v0.32.2...v0.32.3) (2022-11-23)

### Bug Fixes

- **react:** update AggregateMetricsRequest type ([245c528](https://github.com/TheNileDev/nile-js/commit/245c5288e3f47db1a76a264fb6ddd1874c68f71c))

## [0.32.2](https://github.com/TheNileDev/nile-js/compare/v0.32.1...v0.32.2) (2022-11-23)

### Bug Fixes

- **react:** make basePath optional, set default to prod ([bbf41f8](https://github.com/TheNileDev/nile-js/commit/bbf41f8f550af91352d25d54d8a9db6edc344840))

## [0.32.1](https://github.com/TheNileDev/nile-js/compare/v0.32.0...v0.32.1) (2022-11-23)

### Bug Fixes

- add google login button, svgs in storybook, export Nile config ([3ea3ff3](https://github.com/TheNileDev/nile-js/commit/3ea3ff3954441238cdab3b8e49f1db2af1819129))
- un-require workspace ([f7b569d](https://github.com/TheNileDev/nile-js/commit/f7b569dc2211b1e7a2b0fa759e982b64cc7ddfbb))

# [0.32.0](https://github.com/TheNileDev/nile-js/compare/v0.31.0...v0.32.0) (2022-11-22)

### Features

- add empty state to the charts ([b3fe2e1](https://github.com/TheNileDev/nile-js/commit/b3fe2e19c62bafa3f094434a7514fea937aa0282))
- add IntervalSelect and global refresh ([90842ef](https://github.com/TheNileDev/nile-js/commit/90842ef33b13e923038cc44faad6e031c106fa4a))
- update spec for oidc ([f1aad39](https://github.com/TheNileDev/nile-js/commit/f1aad395ddd9af3add5d28fc438acce3da5c8c4e))

# [0.31.0](https://github.com/TheNileDev/nile-js/compare/v0.30.2...v0.31.0) (2022-11-18)

### Features

- **react:** add moving time windows ([0b76e7a](https://github.com/TheNileDev/nile-js/commit/0b76e7ad8d0bf238a15184a7588278f9ff6d270d))

## [0.30.2](https://github.com/TheNileDev/nile-js/compare/v0.30.1...v0.30.2) (2022-11-08)

**Note:** Version bump only for package @niledatabase/packages

## [0.30.1](https://github.com/TheNileDev/nile-js/compare/v0.30.0...v0.30.1) (2022-11-04)

### Bug Fixes

- add generated models back ([e0bf781](https://github.com/TheNileDev/nile-js/commit/e0bf7818f1afafffc1fd859a7fd8a5a94ff84381))

# [0.30.0](https://github.com/TheNileDev/nile-js/compare/v0.29.0...v0.30.0) (2022-11-04)

### Bug Fixes

- use js-yaml not sed ([3a02860](https://github.com/TheNileDev/nile-js/commit/3a02860c9ab6aceb296225426389ca6ac53b054a))

### Features

- upgrade generator and spec ([10c9f9f](https://github.com/TheNileDev/nile-js/commit/10c9f9f314f09cf2aa11f8e4146ce3743302ccd9))

# [0.29.0](https://github.com/TheNileDev/nile-js/compare/v0.28.2...v0.29.0) (2022-11-02)

### Bug Fixes

- **react:** hide controls on charts by default ([f4d443c](https://github.com/TheNileDev/nile-js/commit/f4d443c1b5a7f742f11b0069b66e7c61399a4e26))
- **react:** set default bar color to nile blue ([33d2e55](https://github.com/TheNileDev/nile-js/commit/33d2e551dd6da743f4f9c52807ee891d3e7ab918))

### Features

- **react:** add bar chart ([9e17eab](https://github.com/TheNileDev/nile-js/commit/9e17eabb2aa2ecf3a8b4fd551a172d116ae62754))

## [0.28.2](https://github.com/TheNileDev/nile-js/compare/v0.28.1...v0.28.2) (2022-10-27)

**Note:** Version bump only for package @niledatabase/packages

## [0.28.1](https://github.com/TheNileDev/nile-js/compare/v0.28.0...v0.28.1) (2022-10-27)

**Note:** Version bump only for package @niledatabase/packages

# [0.28.0](https://github.com/TheNileDev/nile-js/compare/v0.27.2...v0.28.0) (2022-10-27)

### Features

- query keys for workspace access tokens ([dc9afa5](https://github.com/TheNileDev/nile-js/commit/dc9afa50cd7aa0cb370e018a2e923b22cdc27e7b))

## [0.27.2](https://github.com/TheNileDev/nile-js/compare/v0.27.1...v0.27.2) (2022-10-25)

### Bug Fixes

- **react:** pass config props to charts ([b036d2f](https://github.com/TheNileDev/nile-js/commit/b036d2f744baa0a08b37f9ac373688d62105c5d6))
- **react:** send the token back in the login response ([dc9b467](https://github.com/TheNileDev/nile-js/commit/dc9b4673dff1dac899140e42f62e60a2a5712c93))

## [0.27.1](https://github.com/TheNileDev/nile-js/compare/v0.27.0...v0.27.1) (2022-10-24)

### Bug Fixes

- **nile-js:** update spec for accurate metrics aggregate ([3593bf6](https://github.com/TheNileDev/nile-js/commit/3593bf6dbc3f4ea62f7f9ef14ba4bc9099bc8b2a))

# [0.27.0](https://github.com/TheNileDev/nile-js/compare/v0.26.0...v0.27.0) (2022-10-19)

### Bug Fixes

- **react:** remove circular dep with simple form types ([5245ad5](https://github.com/TheNileDev/nile-js/commit/5245ad59c2acb8f60bf81409c3670456da72e22b))
- **react:** update useFetch examples ([6038400](https://github.com/TheNileDev/nile-js/commit/60384003b51a0c491a5249b2a4f692504a5905be))
- **react:** update useMetrics to prevent loops ([6a53f93](https://github.com/TheNileDev/nile-js/commit/6a53f93dcda13e7b5f75ac45fb9ac185f57092f6))

### Features

- add useFetch to default credentials ([2902dbd](https://github.com/TheNileDev/nile-js/commit/2902dbd840ebf97f5b44b8da9e2a816cfd59a9f1))
- **react:** add aggregations ([#652](https://github.com/TheNileDev/nile-js/issues/652)) ([110d8b6](https://github.com/TheNileDev/nile-js/commit/110d8b6f149ef8ee9c95bc09066ca7ebcf362c2c))

# [0.26.0](https://github.com/TheNileDev/nile-js/compare/v0.25.2...v0.26.0) (2022-10-12)

### Features

- **react:** accept a whole react-query provider, remove re-exports ([c10acd6](https://github.com/TheNileDev/nile-js/commit/c10acd660e87048ac40ef7de948eee35d9f68829))

## [0.25.2](https://github.com/TheNileDev/nile-js/compare/v0.25.1...v0.25.2) (2022-10-11)

### Bug Fixes

- share provider context, add metric query keys ([4b17ce7](https://github.com/TheNileDev/nile-js/commit/4b17ce79e5ea0de277b737bfdeb7ba64587e8dc4))

## [0.25.1](https://github.com/TheNileDev/nile-js/compare/v0.25.0...v0.25.1) (2022-10-11)

### Bug Fixes

- **react:** change cancel link to a button ([d99012b](https://github.com/TheNileDev/nile-js/commit/d99012b8bf6959dfd8347d0c0718e2b42c0b3d5b))
- **react:** remove Component in favor of useInstances ([3748468](https://github.com/TheNileDev/nile-js/commit/3748468d7651e464273abb4733fd9b6f2f9aca85))

# [0.25.0](https://github.com/TheNileDev/nile-js/compare/v0.24.0...v0.25.0) (2022-10-06)

### Bug Fixes

- **react:** export org form ([ca24586](https://github.com/TheNileDev/nile-js/commit/ca2458676b1fab86a14a771ee5a61c55620e32dd))

### Features

- **react:** change InstanceTable -> InstanceList, refreshInterval ([4a68661](https://github.com/TheNileDev/nile-js/commit/4a686617a4422d38da7a95d20642be8a33febc28))

# [0.24.0](https://github.com/TheNileDev/nile-js/compare/v0.23.0...v0.24.0) (2022-09-30)

### Features

- removeUserFromOrg ([f763130](https://github.com/TheNileDev/nile-js/commit/f763130e31edeb52b7b6a317abf72919c1d5155a))
- removeUserFromOrg, dynamic spec pull ([9672ce7](https://github.com/TheNileDev/nile-js/commit/9672ce7bdfa296f6f29b2674543bb557942c6f66))

# [0.23.0](https://github.com/TheNileDev/nile-js/compare/v0.22.3...v0.23.0) (2022-09-28)

### Bug Fixes

- add metrics readme ([9140271](https://github.com/TheNileDev/nile-js/commit/9140271692153cad99813cc28d35cab4c8e914b2))

### Features

- **react:** add function for forms ([29d4f90](https://github.com/TheNileDev/nile-js/commit/29d4f906b91e02d1c64a29ed05427dc59d17a7be))
- **react:** add org form ([077fe5d](https://github.com/TheNileDev/nile-js/commit/077fe5d4355399465d43c4c42796d8b4b4aefd62))
- update spec, add metric aggregate ([856baf5](https://github.com/TheNileDev/nile-js/commit/856baf5cbc098611f48f756687160e862d33955b))

## [0.22.3](https://github.com/TheNileDev/nile-js/compare/v0.22.2...v0.22.3) (2022-09-26)

### Bug Fixes

- **react:** remove requirement for authtoken on metrics ([dfbf34d](https://github.com/TheNileDev/nile-js/commit/dfbf34defc56fc7fb7585197aa8e67b01a407c38))

## [0.22.2](https://github.com/TheNileDev/nile-js/compare/v0.22.1...v0.22.2) (2022-09-26)

### Bug Fixes

- **react:** add refresh and style customizations to line chart ([17b83a7](https://github.com/TheNileDev/nile-js/commit/17b83a71cd127ec37a5018f73db98730d22ca175))

## [0.22.1](https://github.com/TheNileDev/nile-js/compare/v0.22.0...v0.22.1) (2022-09-23)

### Bug Fixes

- make form fields match their config on save ([798f40e](https://github.com/TheNileDev/nile-js/commit/798f40e9f2610dd022a9cfdece8158f8ba159a00))

# [0.22.0](https://github.com/TheNileDev/nile-js/compare/v0.21.0...v0.22.0) (2022-09-22)

### Features

- **react:** add dynamic form component ([8552b34](https://github.com/TheNileDev/nile-js/commit/8552b34dc8a816e7c8457064956896dbafbc020b))

# [0.21.0](https://github.com/TheNileDev/nile-js/compare/v0.20.2...v0.21.0) (2022-09-21)

### Bug Fixes

- flow types on storybook ([0fa5f7d](https://github.com/TheNileDev/nile-js/commit/0fa5f7dce54174ab3fd4aa65605383c34485c9a5))
- story type ([805c79f](https://github.com/TheNileDev/nile-js/commit/805c79fc6359a4648611529291ff2b073021cd55))

### Features

- add metrics ([0291eaa](https://github.com/TheNileDev/nile-js/commit/0291eaa36d63daaf1eb051923a94fa436fe8ca9b))

## [0.20.2](https://github.com/TheNileDev/nile-js/compare/v0.20.1...v0.20.2) (2022-09-19)

### Bug Fixes

- types ([d798c10](https://github.com/TheNileDev/nile-js/commit/d798c10f2fc298a44f1a05d1f086202d952bec58))
- update readme ([4ac7ed9](https://github.com/TheNileDev/nile-js/commit/4ac7ed98b00ecf60bbb7e36ba4ce4c26b25deabc))
- use columns order on instance table ([2b27be8](https://github.com/TheNileDev/nile-js/commit/2b27be884d13fcc0596ab3dba565d01d89c0dc1b))

## [0.20.1](https://github.com/TheNileDev/nile-js/compare/v0.20.0...v0.20.1) (2022-09-16)

### Bug Fixes

- update spec, export types ([f04ef17](https://github.com/TheNileDev/nile-js/commit/f04ef176ef5e7f95121dc8fcb8a48fbf623ee5e1))

# [0.20.0](https://github.com/TheNileDev/nile-js/compare/v0.19.1...v0.20.0) (2022-09-16)

### Bug Fixes

- add webpack rule for storybook ([427da87](https://github.com/TheNileDev/nile-js/commit/427da87a2fbabcc1c87d84a4a6684dd7f424a8df))

### Features

- add metrics methods to nile ([923f785](https://github.com/TheNileDev/nile-js/commit/923f785ec0ecfdee1f2b8344a0c316c96dcfa974))
- update deps ([a76df31](https://github.com/TheNileDev/nile-js/commit/a76df317687977f667f84bb0affd03d0cc6edd18))

## [0.19.1](https://github.com/TheNileDev/nile-js/compare/v0.19.0...v0.19.1) (2022-09-12)

### Bug Fixes

- user bag of options in spec ([29d0230](https://github.com/TheNileDev/nile-js/commit/29d023002c9761872c0680636126824a28c704f1))

# [0.19.0](https://github.com/TheNileDev/nile-js/compare/v0.18.0...v0.19.0) (2022-09-12)

### Bug Fixes

- add lib test to pre-commit ([024fe3c](https://github.com/TheNileDev/nile-js/commit/024fe3c1621dad0699f8bed738fa837b26bf25ee))
- import useQuery from nile ([f18ad9a](https://github.com/TheNileDev/nile-js/commit/f18ad9a37ffc99967c76db1c4976cd2ff7815adb))

### Features

- rename to authz -> policies, user metadata bag ([e5cfb77](https://github.com/TheNileDev/nile-js/commit/e5cfb7775e0f4097de78dc0a53ced81269b3e342))

# [0.18.0](https://github.com/TheNileDev/nile-js/compare/v0.17.1...v0.18.0) (2022-09-06)

### Bug Fixes

- add query keys for new endpoints ([77be4a5](https://github.com/TheNileDev/nile-js/commit/77be4a5dcec9f5db233854930ace0c112c172334))
- show better auth error on rebuild ([a983f18](https://github.com/TheNileDev/nile-js/commit/a983f18945057c98fdda980ac7baaddbe6217e80))

### Features

- add useQueries from react-query ([43a2cbf](https://github.com/TheNileDev/nile-js/commit/43a2cbf2fc4f3c00cf7981863b270af29d550bd6))
- add useQueries from react-query ([7386352](https://github.com/TheNileDev/nile-js/commit/7386352f5359ed81da59cf4c5da9fe8021f555f0))

## [0.17.1](https://github.com/TheNileDev/nile-js/compare/v0.17.0...v0.17.1) (2022-09-01)

### Bug Fixes

- add reasonable hover to instance table ([da5ccd4](https://github.com/TheNileDev/nile-js/commit/da5ccd40a1b2fd4943afb0ec29895c165987d2a2))

# [0.17.0](https://github.com/TheNileDev/nile-js/compare/v0.16.3...v0.17.0) (2022-08-30)

### Bug Fixes

- add example for Nile.connect ([4932cc2](https://github.com/TheNileDev/nile-js/commit/4932cc28677bcd6c8099467b729ebed6a45d13d9))
- **events-example:** update package.json to remove reference to events-example in build scripts ([9739331](https://github.com/TheNileDev/nile-js/commit/9739331d6cff426ef6fe64cdee42e025ca5fe418))

### Features

- **events-example:** move the events-example to the examples repo ([cc2bfc8](https://github.com/TheNileDev/nile-js/commit/cc2bfc831ca9e0a756c1379ac431b9e7b9d56f1e))
- **nile-js:** spec, connect interface, add authz ([4b431ce](https://github.com/TheNileDev/nile-js/commit/4b431ce6fad7a159cec2063eca200c7e15c95f51))
- **nile-js:** support for auth token in rebuild ([82f9ccd](https://github.com/TheNileDev/nile-js/commit/82f9ccdb1aa805a182fc13b1ae72c54c5479bc68))

## [0.16.3](https://github.com/TheNileDev/nile-js/compare/v0.16.2...v0.16.3) (2022-08-25)

**Note:** Version bump only for package @niledatabase/packages

## [0.16.2](https://github.com/TheNileDev/nile-js/compare/v0.16.1...v0.16.2) (2022-08-25)

### Bug Fixes

- add new packages to top-level build ([41b9e64](https://github.com/TheNileDev/nile-js/commit/41b9e64ac785d18525cff6b16fe2f3ebcc77aecd))
- remove nile-agent, pulumi package for self-contained events example ([09f809b](https://github.com/TheNileDev/nile-js/commit/09f809b102ff6a3c44d9a5620c7d88caa4be6841))

## [0.16.1](https://github.com/TheNileDev/nile-js/compare/v0.16.0...v0.16.1) (2022-08-18)

### Bug Fixes

- **react:** support rendering unknown columns ([6a2ec0b](https://github.com/TheNileDev/nile-js/commit/6a2ec0bceae5d652dd7df3eda13fbcd6a93218eb))

# [0.16.0](https://github.com/TheNileDev/nile-js/compare/v0.15.0...v0.16.0) (2022-08-18)

### Bug Fixes

- **react:** use correct names for user form ([d70a9ef](https://github.com/TheNileDev/nile-js/commit/d70a9ef2edd36bbb6c0bb46e0a5cb277f063d610))

### Features

- **react:** export useQuery and useMutation ([0f229e4](https://github.com/TheNileDev/nile-js/commit/0f229e4901e25d63c013ad42531bc98b71cad881))

# [0.15.0](https://github.com/TheNileDev/nile-js/compare/v0.14.2...v0.15.0) (2022-08-17)

### Bug Fixes

- **react:** add more padding height to instance table ([d73a16d](https://github.com/TheNileDev/nile-js/commit/d73a16daf53ba44bb25f7c9ac7df43ad65f11ffd))

### Features

- **react:** allow a custom react-query queryclient ([3e3da5a](https://github.com/TheNileDev/nile-js/commit/3e3da5ab50ef3cd6917c7aa26ccc50d39bb96a05))

## [0.14.2](https://github.com/TheNileDev/nile-js/compare/v0.14.1...v0.14.2) (2022-08-17)

### Bug Fixes

- expect a full config object when provided ([0565f30](https://github.com/TheNileDev/nile-js/commit/0565f30ad19b32dd91462aa52e6a73e7038bd64f))

## [0.14.1](https://github.com/TheNileDev/nile-js/compare/v0.14.0...v0.14.1) (2022-08-17)

**Note:** Version bump only for package @niledatabase/packages

# [0.14.0](https://github.com/TheNileDev/nile-js/compare/v0.13.1...v0.14.0) (2022-08-16)

### Bug Fixes

- clean up deployment code ([e585045](https://github.com/TheNileDev/nile-js/commit/e585045496da2062869bb58e8ccf12b49801a62c))
- correct pulumi project name and clarify reconciliation plan ([fd00feb](https://github.com/TheNileDev/nile-js/commit/fd00feb63b65ba872077bea58054a7fa071cc4ae))
- **events-example:** linting on events, documentation ([fa464e5](https://github.com/TheNileDev/nile-js/commit/fa464e5a77aedd987aa996b9d47c571908f62ce3))
- **nile-js:** add typedoc to events class ([e4f66e8](https://github.com/TheNileDev/nile-js/commit/e4f66e8f495d4936432f6a0fb00ed82125ee4bdb))
- remove commented code from reconciler ([952c86d](https://github.com/TheNileDev/nile-js/commit/952c86dc31743260853724174156c1a5f9830878))

### Features

- add instance table ([ed0a057](https://github.com/TheNileDev/nile-js/commit/ed0a057856a88c11797f99c3a6e8955905f478dc))
- **react:** have opinions about libs, upgrade to use them ([498af4e](https://github.com/TheNileDev/nile-js/commit/498af4e80b0dc880488c14aa89062acd5cac652d))

## [0.13.1](https://github.com/TheNileDev/nile-js/compare/v0.13.0...v0.13.1) (2022-08-02)

### Bug Fixes

- spec update ([544039f](https://github.com/TheNileDev/nile-js/commit/544039f5bc1055bde0f6a57879d09201bcb40e4d))

# [0.13.0](https://github.com/TheNileDev/nile-js/compare/v0.12.7...v0.13.0) (2022-07-22)

### Features

- default to using credentials ([b1900df](https://github.com/TheNileDev/nile-js/commit/b1900dfc98068ea14c31edc64b542e47160e7713))

## [0.12.7](https://github.com/TheNileDev/nile-js/compare/v0.12.6...v0.12.7) (2022-07-19)

### Bug Fixes

- update demo to use strings ([5898a4c](https://github.com/TheNileDev/nile-js/commit/5898a4ccc506432622ae9f2ced9c2344f4b8713d))

## [0.12.6](https://github.com/TheNileDev/nile-js/compare/v0.12.5...v0.12.6) (2022-07-14)

**Note:** Version bump only for package @niledatabase/packages

## [0.12.5](https://github.com/TheNileDev/nile-js/compare/v0.12.4...v0.12.5) (2022-06-14)

### Bug Fixes

- make types less voidable ([d3ba4d5](https://github.com/TheNileDev/nile-js/commit/d3ba4d5f4824183bc05dbb17449874158334417a))

## [0.12.4](https://github.com/TheNileDev/nile-js/compare/v0.12.3...v0.12.4) (2022-06-14)

### Bug Fixes

- use initial workspace ([824c039](https://github.com/TheNileDev/nile-js/commit/824c0399db2dcb360b0599375c5e613c99f051b3))

## [0.12.3](https://github.com/TheNileDev/nile-js/compare/v0.12.2...v0.12.3) (2022-06-14)

### Bug Fixes

- document API ([6860995](https://github.com/TheNileDev/nile-js/commit/686099541a8acea527fcb485eb0fcf92b036f8de))

## [0.12.2](https://github.com/TheNileDev/nile-js/compare/v0.12.1...v0.12.2) (2022-06-07)

### Bug Fixes

- update spec ([123a149](https://github.com/TheNileDev/nile-js/commit/123a149a42abe11dd66089128fcff566650d65f2))

## [0.12.1](https://github.com/TheNileDev/nile-js/compare/v0.12.0...v0.12.1) (2022-05-31)

### Bug Fixes

- updateInstances -> updateInstance ([f9f5427](https://github.com/TheNileDev/nile-js/commit/f9f54276ab610033fb2dddc1e4e86a4e7ce8c498))

# [0.12.0](https://github.com/TheNileDev/nile-js/compare/v0.11.1...v0.12.0) (2022-05-31)

- feat!: add support for workspaces ([8818bab](https://github.com/TheNileDev/nile-js/commit/8818babcdbb58d0e52e826fdfbdebda002bb9e88))

### BREAKING CHANGES

- workspaces are a whole different structure and spec.

## [0.11.1](https://github.com/TheNileDev/nile-js/compare/v0.11.0...v0.11.1) (2022-05-19)

### Bug Fixes

- show errors from the API, add better examples ([fec034f](https://github.com/TheNileDev/nile-js/commit/fec034f427d0712c3c1be5a34602e305180c041c))

# [0.11.0](https://github.com/TheNileDev/nile-js/compare/v0.10.1...v0.11.0) (2022-05-12)

### Features

- remove useFetch, implement react-query ([26cc6d4](https://github.com/TheNileDev/nile-js/commit/26cc6d4014aa831bf5781bc281636986c1344bc3))

## [0.10.1](https://github.com/TheNileDev/nile-js/compare/v0.10.0...v0.10.1) (2022-05-11)

### Bug Fixes

- add missing promises, fix forms ([d802d54](https://github.com/TheNileDev/nile-js/commit/d802d5467e869068f45188e6de7ed9105fd38f3c))
- fix type for handle failure ([d119cbd](https://github.com/TheNileDev/nile-js/commit/d119cbdf4be6e1cec43bf48ba8d546abd4a9b205))
- remove readOnly from spec ([5a89baf](https://github.com/TheNileDev/nile-js/commit/5a89baf86bb20c4a0a16a0de055d62e16a69f787))

# [0.10.0](https://github.com/TheNileDev/nile-js/compare/v0.9.0...v0.10.0) (2022-05-11)

### Bug Fixes

- add tighter selectors to components ([7d76652](https://github.com/TheNileDev/nile-js/commit/7d76652572126f84432e1abdc804631f8213f840))

### Features

- add useNileFetch hook ([471a0e9](https://github.com/TheNileDev/nile-js/commit/471a0e9c9055015b531f797ce99bbd31972c1d32))

### BREAKING CHANGES

- changed sdk interface, added \*Raw functions and cancellation

# [0.9.0](https://github.com/TheNileDev/nile-js/compare/v0.8.0...v0.9.0) (2022-05-02)

### Bug Fixes

- **examples:** add typescript defs ([de1e89f](https://github.com/TheNileDev/nile-js/commit/de1e89fe0ebda5ddb41e9d5d5e2cfe2b0837f43b))
- types in example, remove unused lint ([9f082f7](https://github.com/TheNileDev/nile-js/commit/9f082f728690eb4693437c5045d77d7eb2b7631e))

### Features

- update cli and api spec ([b8afbd5](https://github.com/TheNileDev/nile-js/commit/b8afbd534c22cb651000f2f06c472fc7f3ba078e))

# [0.8.0](https://github.com/TheNileDev/nile-js/compare/v0.7.3...v0.8.0) (2022-04-26)

### Features

- fetch latest spec, add cli ([8b03527](https://github.com/TheNileDev/nile-js/commit/8b03527468b76acf8a8f4579d94606c949c9b87f))

## [0.7.3](https://github.com/TheNileDev/nile-js/compare/v0.7.2...v0.7.3) (2022-04-12)

### Bug Fixes

- add more deps to js lib ([82e4269](https://github.com/TheNileDev/nile-js/commit/82e4269d5640816be3eac293592ef01c0ebfa8fb))

## [0.7.2](https://github.com/TheNileDev/nile-js/compare/v0.7.1...v0.7.2) (2022-04-12)

### Bug Fixes

- add url-parse as dep, not peer-dep ([f6aecaa](https://github.com/TheNileDev/nile-js/commit/f6aecaa9654572ceff41d7926f069cb0e293b1bc))

## [0.7.1](https://github.com/TheNileDev/nile-js/compare/v0.7.0...v0.7.1) (2022-04-12)

### Bug Fixes

- add url-parse to deps ([99935de](https://github.com/TheNileDev/nile-js/commit/99935de80cdedd3d890d0f931531190262b0deb5))

# [0.7.0](https://github.com/TheNileDev/nile-js/compare/v0.6.1...v0.7.0) (2022-04-11)

### Features

- fix theming, make it easier, add docs ([7953e55](https://github.com/TheNileDev/nile-js/commit/7953e55cd8e71db997ffa326b013ccf18160c64d))

## [0.6.1](https://github.com/TheNileDev/nile-js/compare/v0.6.0...v0.6.1) (2022-04-08)

### Bug Fixes

- only add bearer when auth token is set ([55a03ed](https://github.com/TheNileDev/nile-js/commit/55a03ed73c10608cdbad2af1a1171cd7d59e1867))

# [0.6.0](https://github.com/TheNileDev/nile-js/compare/v0.5.5...v0.6.0) (2022-04-07)

### Bug Fixes

- cleanup examples from old api ([4ba0d0d](https://github.com/TheNileDev/nile-js/commit/4ba0d0d7f46e60c3fad8c85bc4031a570b0b7d41))

### Features

- add invites ([c948a3e](https://github.com/TheNileDev/nile-js/commit/c948a3eacbdb9b4d30d43726282680f7767b7663))

## [0.5.5](https://github.com/TheNileDev/nile-js/compare/v0.5.4...v0.5.5) (2022-04-07)

**Note:** Version bump only for package @niledatabase/packages

### Bug Fixes

- cleanup examples from old api ([4ba0d0d](https://github.com/TheNileDev/nile-js/commit/4ba0d0d7f46e60c3fad8c85bc4031a570b0b7d41))

### Features

- add invites ([c948a3e](https://github.com/TheNileDev/nile-js/commit/c948a3eacbdb9b4d30d43726282680f7767b7663))

## [0.5.5](https://github.com/TheNileDev/nile-js/compare/v0.5.4...v0.5.5) (2022-04-07)

**Note:** Version bump only for package @niledatabase/packages

## [0.5.4](https://github.com/TheNileDev/nile-js/compare/v0.5.3...v0.5.4) (2022-04-07)

**Note:** Version bump only for package @niledatabase/packages

## [0.5.3](https://github.com/TheNileDev/nile-js/compare/v0.5.2...v0.5.3) (2022-04-07)

**Note:** Version bump only for package @niledatabase/packages

## [0.5.2](https://github.com/TheNileDev/nile-js/compare/v0.5.1...v0.5.2) (2022-04-07)

**Note:** Version bump only for package @niledatabase/packages

## [0.5.1](https://github.com/TheNileDev/nile-js/compare/v0.5.0...v0.5.1) (2022-04-07)

**Note:** Version bump only for package @niledatabase/packages

# [0.5.0](https://github.com/TheNileDev/nile-js/compare/v0.4.0...v0.5.0) (2022-04-07)

### Bug Fixes

- request data from generated files correctly ([2c7be86](https://github.com/TheNileDev/nile-js/commit/2c7be86b2fbab45f26d61fd7596460f0600c4cc0))

### Features

- add autogenerated openapi spec ([17c2557](https://github.com/TheNileDev/nile-js/commit/17c2557040f4b00648d934610f1c2cb3d1f3e240))
- add theming ([d04e1fa](https://github.com/TheNileDev/nile-js/commit/d04e1fa841315f4d98e2ba22fc27458eebc276f0))

# [0.4.0](https://github.com/TheNileDev/nile-js/compare/v0.3.1...v0.4.0) (2022-03-30)

### Features

- update interface types, add tests ([31e860e](https://github.com/TheNileDev/nile-js/commit/31e860e95b1bcd49da6b06ab05a50cdcf11cd1e0))

## [0.3.1](https://github.com/TheNileDev/nile-js/compare/v0.3.0...v0.3.1) (2022-03-29)

### Bug Fixes

- update prepare for building types ([1f0b814](https://github.com/TheNileDev/nile-js/commit/1f0b814801a382b14e06f0432b15d987daa1a073))

## [0.2.2](https://github.com/TheNileDev/nile-js/compare/v0.2.1...v0.2.2) (2022-03-29)

## [0.2.1](https://github.com/TheNileDev/nile-js/compare/v0.2.0...v0.2.1) (2022-03-29)

# [0.2.0](https://github.com/TheNileDev/nile-js/compare/v0.1.1...v0.2.0) (2022-03-28)

## [0.1.1](https://github.com/TheNileDev/nile-js/compare/v0.1.0...v0.1.1) (2022-03-24)

# 0.1.0 (2022-03-24)

# 0.3.0 (2022-03-29)

### Bug Fixes

- add force version to lerna ([b823e11](https://github.com/TheNileDev/nile-js/commit/b823e113952767c07b1802e1acc926c4cfe0171d))
- auto-release ([fb9e86a](https://github.com/TheNileDev/nile-js/commit/fb9e86aab898300f6b240c74290ea164776ac131))
- auto-release ([2d3eeda](https://github.com/TheNileDev/nile-js/commit/2d3eeda31883f9e6404be7d9ae7f2eda68911a5c))
- export types, better docs ([161ff49](https://github.com/TheNileDev/nile-js/commit/161ff495f889e1d91e02f1c32be0f21fb5255b52))
- packaging of multiple packages ([cb8b85f](https://github.com/TheNileDev/nile-js/commit/cb8b85f6354afc084087930899662469040c22e3))

### Features

- add create and read to lib, placeholder UI ([a0f9051](https://github.com/TheNileDev/nile-js/commit/a0f90510e142b0b41881b7906837089f7cc6ffea))
- **dashboard:** add editor, it does nothing ([6769540](https://github.com/TheNileDev/nile-js/commit/676954058acb3ad0771b91d4bed8151e962dd995))
- **nile-js:** add delete ([fd41d68](https://github.com/TheNileDev/nile-js/commit/fd41d68a663c4e778deae3c6d636af12a04a54a6))
- **nile-js:** add update ([1e8985a](https://github.com/TheNileDev/nile-js/commit/1e8985adb36882bbc7b038af601118c76fb9c3e7))
- **react:** add SignUpForm and LoginForm ([04f730d](https://github.com/TheNileDev/nile-js/commit/04f730daa35909296cfc6a470237b5d1c1ab2f80))

### Reverts

- Revert "chore: add nile lib to base package" ([e243cf2](https://github.com/TheNileDev/nile-js/commit/e243cf29d8ecdbb362e88631d4a4b025158219ed))

## [0.2.2](https://github.com/TheNileDev/nile-js/compare/v0.2.1...v0.2.2) (2022-03-29)

### Bug Fixes

- add force version to lerna ([b823e11](https://github.com/TheNileDev/nile-js/commit/b823e113952767c07b1802e1acc926c4cfe0171d))
- auto-release ([fb9e86a](https://github.com/TheNileDev/nile-js/commit/fb9e86aab898300f6b240c74290ea164776ac131))
- auto-release ([2d3eeda](https://github.com/TheNileDev/nile-js/commit/2d3eeda31883f9e6404be7d9ae7f2eda68911a5c))

## [0.2.1](https://github.com/TheNileDev/nile-js/compare/v0.2.0...v0.2.1) (2022-03-29)

### Bug Fixes

- export types, better docs ([161ff49](https://github.com/TheNileDev/nile-js/commit/161ff495f889e1d91e02f1c32be0f21fb5255b52))

# [0.2.0](https://github.com/TheNileDev/nile-js/compare/v0.1.1...v0.2.0) (2022-03-28)

### Features

- **react:** add SignUpForm and LoginForm ([04f730d](https://github.com/TheNileDev/nile-js/commit/04f730daa35909296cfc6a470237b5d1c1ab2f80))

## [0.1.1](https://github.com/TheNileDev/nile-js/compare/v0.1.0...v0.1.1) (2022-03-24)

### Bug Fixes

- packaging of multiple packages ([cb8b85f](https://github.com/TheNileDev/nile-js/commit/cb8b85f6354afc084087930899662469040c22e3))

# 0.1.0 (2022-03-24)

### Features

- add create and read to lib, placeholder UI ([a0f9051](https://github.com/TheNileDev/nile-js/commit/a0f90510e142b0b41881b7906837089f7cc6ffea))
- **dashboard:** add editor, it does nothing ([6769540](https://github.com/TheNileDev/nile-js/commit/676954058acb3ad0771b91d4bed8151e962dd995))
- **nile-js:** add delete ([fd41d68](https://github.com/TheNileDev/nile-js/commit/fd41d68a663c4e778deae3c6d636af12a04a54a6))
- **nile-js:** add update ([1e8985a](https://github.com/TheNileDev/nile-js/commit/1e8985adb36882bbc7b038af601118c76fb9c3e7))

### Reverts

- Revert "chore: add nile lib to base package" ([e243cf2](https://github.com/TheNileDev/nile-js/commit/e243cf29d8ecdbb362e88631d4a4b025158219ed))

## 0.0.1 (2022-03-23)

**Note:** Version bump only for package @niledatabase/packages
