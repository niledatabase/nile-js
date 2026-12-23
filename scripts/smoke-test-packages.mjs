#!/usr/bin/env node
/**
 * End-to-end consumer smoke test for all 7 publishable @niledatabase/* packages.
 *
 * Installs the packages into a completely isolated temporary directory via
 * `npm install` (NO workspace symlinks, NO --legacy-peer-deps, NO --force) and
 * proves that every package:
 *   1. Installs cleanly with real peer dependencies and zero `workspace:` leaks.
 *   2. Resolves and typechecks under NodeNext ESM (.d.mts), NodeNext CJS (.d.ts),
 *      Bundler (.d.mts), and browser-only TypeScript (no @types/node for client).
 *   3. Loads cleanly via both ESM `import()` and CJS `require()`.
 *   4. Works end-to-end at runtime (live HTTP Express/Elysia/Nitro/Server/Client
 *      chain, Next.js extension, React SSR rendering + "use client" + styles.css).
 *
 * Modes:
 *   --mode=pack                       Pack local packages/* tarballs and install them (default; for PR CI)
 *   --mode=registry --version=<ver>   Wait for and install published packages from npm (for post-publish CI)
 *   --mode=registry --tag=<tag>       Install latest dist-tag (e.g. alpha or latest) from npm
 *   --registry=<url>                  Registry URL (default: https://registry.npmjs.org)
 *   --timeout-ms=<ms>                 Registry propagation wait timeout (default: 420000)
 *   --keep-tmp                        Do not delete the temporary consumer directory on exit
 */

import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(__dirname, '..');

const PACKAGES = [
  'client',
  'server',
  'react',
  'express',
  'elysia',
  'nextjs',
  'nitro',
];

function parseArgs(argv) {
  const opts = {
    mode: 'pack',
    version: null,
    tag: null,
    registry: 'https://registry.npmjs.org',
    timeoutMs: 420_000,
    keepTmp: false,
  };
  for (const arg of argv) {
    if (arg === '--') continue;
    else if (arg.startsWith('--mode=')) opts.mode = arg.slice('--mode='.length);
    else if (arg.startsWith('--version=')) {
      const value = arg.slice('--version='.length).trim();
      if (!value) throw new Error('--version requires a non-empty value.');
      opts.version = value;
    } else if (arg.startsWith('--tag=')) {
      const value = arg.slice('--tag='.length).trim();
      if (!value) throw new Error('--tag requires a non-empty value.');
      opts.tag = value;
    } else if (arg.startsWith('--registry=')) {
      const value = arg.slice('--registry='.length).trim().replace(/\/+$/, '');
      if (!value) throw new Error('--registry requires a non-empty value.');
      opts.registry = value;
    } else if (arg.startsWith('--timeout-ms=')) {
      const value = Number(arg.slice('--timeout-ms='.length));
      if (!Number.isFinite(value) || value <= 0) {
        throw new Error(
          `Invalid --timeout-ms="${arg.slice('--timeout-ms='.length)}". Expected a positive number.`
        );
      }
      opts.timeoutMs = value;
    } else if (arg === '--keep-tmp') opts.keepTmp = true;
    else throw new Error(`Unknown argument: ${arg}`);
  }
  if (!['pack', 'registry'].includes(opts.mode)) {
    throw new Error(
      `Invalid --mode="${opts.mode}". Expected pack or registry.`
    );
  }
  return opts;
}

function buildCleanEnv(extraEnv = {}) {
  const cleanEnv = {};
  for (const [key, value] of Object.entries(process.env)) {
    if (/^npm_config_/i.test(key)) continue;
    cleanEnv[key] = value;
  }
  return { ...cleanEnv, ...extraEnv };
}

function run(cmd, args, cwd, extraEnv = {}) {
  console.log(`$ ${cmd} ${args.join(' ')}`);
  return execFileSync(cmd, args, {
    cwd,
    env: buildCleanEnv(extraEnv),
    stdio: 'inherit',
  });
}

function runCapture(cmd, args, cwd, extraEnv = {}) {
  return execFileSync(cmd, args, {
    cwd,
    env: buildCleanEnv(extraEnv),
    encoding: 'utf8',
    stdio: ['ignore', 'pipe', 'pipe'],
  }).trim();
}

async function waitForRegistryVersion(registry, version, tag, timeoutMs) {
  const deadline = Date.now() + timeoutMs;
  const resolved = {};

  const targetDesc =
    version && tag
      ? `version=${version}, dist-tag=${tag}`
      : version
        ? `version=${version}`
        : `tag=${tag || 'alpha'}`;
  console.log(
    `Waiting for all ${PACKAGES.length} @niledatabase/* packages on ${registry} (${targetDesc})...`
  );

  while (true) {
    const missing = [];
    for (const pkg of PACKAGES) {
      const url = `${registry}/@niledatabase/${pkg}?_=${Date.now()}`;
      try {
        // Check both full packument and abbreviated install packument used by `npm install`
        const [fullRes, installRes] = await Promise.all([
          fetch(url, {
            headers: { accept: 'application/json' },
            signal: AbortSignal.timeout(15_000),
          }),
          fetch(url, {
            headers: { accept: 'application/vnd.npm.install-v1+json' },
            signal: AbortSignal.timeout(15_000),
          }),
        ]);
        if (!fullRes.ok || !installRes.ok) {
          missing.push(
            `${pkg} (HTTP full=${fullRes.status}, install=${installRes.status})`
          );
          continue;
        }
        const [meta, installMeta] = await Promise.all([
          fullRes.json(),
          installRes.json(),
        ]);
        const distTags = meta['dist-tags'] || {};
        const installDistTags = installMeta['dist-tags'] || {};
        const targetVersion = version || distTags[tag || 'alpha'];
        const hasFull = Boolean(
          targetVersion && meta.versions?.[targetVersion]?.dist?.tarball
        );
        const hasInstall = Boolean(
          targetVersion && installMeta.versions?.[targetVersion]?.dist?.tarball
        );
        const tagMatches =
          !tag ||
          (distTags[tag] === targetVersion &&
            installDistTags[tag] === targetVersion);
        if (hasFull && hasInstall && tagMatches) {
          resolved[pkg] = targetVersion;
        } else {
          missing.push(
            `${pkg} (want ${targetDesc}, full=${hasFull}, install=${hasInstall}, dist-tags=${JSON.stringify(distTags)})`
          );
        }
      } catch (err) {
        missing.push(`${pkg} (${err.message})`);
      }
    }

    if (missing.length === 0) {
      console.log('All 7 packages available on registry:', resolved);
      return resolved;
    }

    if (Date.now() >= deadline) {
      throw new Error(
        `Timed out waiting for packages on ${registry}: ${missing.join(', ')}`
      );
    }

    console.log(`Still waiting for: ${missing.join(', ')} (retrying in 5s)...`);
    await new Promise((r) => setTimeout(r, 5000));
  }
}

const SKIP_COPY_NAMES = new Set([
  'node_modules',
  '.yarn',
  '.turbo',
  'storybook-static',
  'coverage',
]);

function packLocalPackages(tmpDir, npmEnv) {
  const stageDir = path.join(tmpDir, 'stage');
  const tarballDir = path.join(tmpDir, 'tarballs');
  fs.mkdirSync(stageDir, { recursive: true });
  fs.mkdirSync(tarballDir, { recursive: true });

  const specs = {};
  for (const pkg of PACKAGES) {
    const srcDir = path.join(REPO_ROOT, 'packages', pkg);
    const dstDir = path.join(stageDir, pkg);
    const distDir = path.join(srcDir, 'dist');
    if (!fs.existsSync(distDir)) {
      throw new Error(
        `Missing build output at ${distDir}. Run "yarn build" before smoke testing.`
      );
    }

    // Copy the package directory (excluding dev/env cruft) so `npm pack`
    // evaluates each package's actual `files` field, README.md, LICENSE, etc.
    fs.cpSync(srcDir, dstDir, {
      recursive: true,
      filter: (src) => {
        const base = path.basename(src);
        if (SKIP_COPY_NAMES.has(base)) return false;
        if (base.startsWith('.env') || base.endsWith('.log')) return false;
        return true;
      },
    });

    const pkgJsonPath = path.join(dstDir, 'package.json');
    const pkgJson = JSON.parse(fs.readFileSync(pkgJsonPath, 'utf8'));

    // Mirror publish.yaml prerelease peerDependencies sync for alpha/prerelease versions
    if (pkgJson.version.includes('-') && pkgJson.peerDependencies) {
      for (const [dep, range] of Object.entries(pkgJson.peerDependencies)) {
        if (
          dep.startsWith('@niledatabase/') &&
          !range.includes(pkgJson.version)
        ) {
          pkgJson.peerDependencies[dep] = `${range} || ^${pkgJson.version}`;
        }
      }
      fs.writeFileSync(pkgJsonPath, JSON.stringify(pkgJson, null, 2) + '\n');
    }

    const tgzName = runCapture(
      'npm',
      ['pack', '--pack-destination', tarballDir, '--silent'],
      dstDir,
      npmEnv
    )
      .split('\n')
      .pop()
      .trim();

    specs[`@niledatabase/${pkg}`] = `file:${path.join(tarballDir, tgzName)}`;
  }

  return specs;
}

function writeConsumerFiles(consumerDir, nileSpecs) {
  const pkgJson = {
    name: 'nile-published-smoke-consumer',
    version: '1.0.0',
    private: true,
    dependencies: {
      ...nileSpecs,
      elysia: '^1.4.32',
      express: '^5.3.0',
      h3: '^1.15.11',
      next: '^16.5.0',
      react: '^19.1.0',
      'react-dom': '^19.1.0',
    },
    devDependencies: {
      '@types/express': '^5.0.0',
      '@types/node': '^22.0.0',
      '@types/pg': '^8.11.0',
      '@types/react': '^19.1.0',
      '@types/react-dom': '^19.1.0',
      typescript: '^5.9.3',
    },
  };

  fs.writeFileSync(
    path.join(consumerDir, 'package.json'),
    JSON.stringify(pkgJson, null, 2) + '\n'
  );

  // 1. TypeScript consumer checks across NodeNext ESM, NodeNext CJS, Bundler, and Browser-only
  const allPackagesTypeCheck = `
import { Nile, ctx, Server } from '@niledatabase/server';
import type { ExtensionResult, NileConfig } from '@niledatabase/server';
import { Authorizer, getStatus, sanitizeRedirectUrl } from '@niledatabase/client';
import type { CtxOrReq, RequestLike, SignInResponse } from '@niledatabase/client';
import {
  SessionProvider,
  SignedIn,
  SignedOut,
  SignInForm,
  SignUpForm,
  Google,
  TenantSelector,
  MultiFactorVerify,
} from '@niledatabase/react';
import { express } from '@niledatabase/express';
import { nilePlugin } from '@niledatabase/elysia';
import { nextJs } from '@niledatabase/nextjs';
import type { Handlers } from '@niledatabase/nextjs';
import { nitro, withNitroContext } from '@niledatabase/nitro';
import type { withNitro } from '@niledatabase/nitro';
import type { IncomingMessage } from 'node:http';

const cfg: NileConfig = { user: 'u', password: 'p', databaseName: 'd', apiUrl: 'https://api.example.com' };
const ext: ExtensionResult<Response> = {
  id: 'smoke',
  onResponse: async (res) => res,
  withTenantId: async () => 't1',
  withUserId: async () => 'u1',
};
const reqLike: RequestLike = {} as IncomingMessage;
const ctxOrReq: CtxOrReq = { req: reqLike };
const signInRes: SignInResponse = {
  error: null,
  status: 200,
  ok: true,
  url: null,
  data: {
    expiresAt: new Date(),
    method: 'authenticator',
    otpauthUrl: 'otpauth://totp/test',
    scope: 'setup',
    secret: 'abc',
    token: 'tok',
  },
};

export {
  Nile,
  ctx,
  Server,
  Authorizer,
  getStatus,
  sanitizeRedirectUrl,
  SessionProvider,
  SignedIn,
  SignedOut,
  SignInForm,
  SignUpForm,
  Google,
  TenantSelector,
  MultiFactorVerify,
  express,
  nilePlugin,
  nextJs,
  nitro,
  withNitroContext,
  cfg,
  ext,
  ctxOrReq,
  signInRes,
};
export type { Handlers, withNitro };
`;

  fs.writeFileSync(
    path.join(consumerDir, 'check-esm.mts'),
    allPackagesTypeCheck
  );
  fs.writeFileSync(
    path.join(consumerDir, 'check-cjs.cts'),
    allPackagesTypeCheck
  );
  fs.writeFileSync(
    path.join(consumerDir, 'check-bundler.ts'),
    allPackagesTypeCheck
  );
  fs.writeFileSync(
    path.join(consumerDir, 'check-browser-client.ts'),
    `
import { Authorizer, getStatus, sanitizeRedirectUrl } from '@niledatabase/client';
import type { CtxOrReq, SignInResponse } from '@niledatabase/client';

const auth = new Authorizer({ baseUrl: 'https://example.com', basePath: '/api' });
const status: 'loading' | 'authenticated' | 'unauthenticated' = getStatus(false, null);
const safeUrl: string = sanitizeRedirectUrl('/dashboard');
const req: CtxOrReq = { req: { headers: { cookie: 'a=1' } } };
const res: SignInResponse | null = null;
export { auth, status, safeUrl, req, res };
`
  );

  fs.writeFileSync(
    path.join(consumerDir, 'tsconfig.esm.json'),
    JSON.stringify(
      {
        compilerOptions: {
          module: 'nodenext',
          moduleResolution: 'nodenext',
          target: 'es2022',
          strict: true,
          noEmit: true,
          skipLibCheck: true,
          jsx: 'react-jsx',
        },
        files: ['check-esm.mts'],
      },
      null,
      2
    )
  );
  fs.writeFileSync(
    path.join(consumerDir, 'tsconfig.cjs.json'),
    JSON.stringify(
      {
        compilerOptions: {
          module: 'nodenext',
          moduleResolution: 'nodenext',
          target: 'es2022',
          strict: true,
          noEmit: true,
          skipLibCheck: true,
          jsx: 'react-jsx',
        },
        files: ['check-cjs.cts'],
      },
      null,
      2
    )
  );
  fs.writeFileSync(
    path.join(consumerDir, 'tsconfig.bundler.json'),
    JSON.stringify(
      {
        compilerOptions: {
          module: 'esnext',
          moduleResolution: 'bundler',
          target: 'es2022',
          strict: true,
          noEmit: true,
          skipLibCheck: true,
          jsx: 'react-jsx',
        },
        files: ['check-bundler.ts'],
      },
      null,
      2
    )
  );
  fs.writeFileSync(
    path.join(consumerDir, 'check-node10.ts'),
    `
import { Nile, ctx, Server } from '@niledatabase/server';
import { Authorizer, sanitizeRedirectUrl } from '@niledatabase/client';
import { SessionProvider, SignInForm, Google, TenantSelector } from '@niledatabase/react';

export { Nile, ctx, Server, Authorizer, sanitizeRedirectUrl, SessionProvider, SignInForm, Google, TenantSelector };
`
  );
  fs.writeFileSync(
    path.join(consumerDir, 'tsconfig.node10.json'),
    JSON.stringify(
      {
        compilerOptions: {
          module: 'commonjs',
          moduleResolution: 'node',
          target: 'es2022',
          esModuleInterop: false,
          allowSyntheticDefaultImports: false,
          strict: true,
          noEmit: true,
          skipLibCheck: false,
          jsx: 'react-jsx',
        },
        files: ['check-node10.ts'],
      },
      null,
      2
    )
  );
  fs.writeFileSync(
    path.join(consumerDir, 'tsconfig.browser.json'),
    JSON.stringify(
      {
        compilerOptions: {
          module: 'esnext',
          moduleResolution: 'bundler',
          target: 'es2022',
          lib: ['es2022', 'dom'],
          types: [],
          strict: true,
          noEmit: true,
          skipLibCheck: false,
        },
        files: ['check-browser-client.ts'],
      },
      null,
      2
    )
  );

  // 2. CJS require() smoke test for all 7 packages
  fs.writeFileSync(
    path.join(consumerDir, 'smoke-cjs.cjs'),
    `
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const server = require('@niledatabase/server');
const client = require('@niledatabase/client');
const react = require('@niledatabase/react');
const expressExt = require('@niledatabase/express');
const elysiaExt = require('@niledatabase/elysia');
const nextjsExt = require('@niledatabase/nextjs');
const nitroExt = require('@niledatabase/nitro');

assert.equal(typeof server.Nile, 'function', '@niledatabase/server CJS missing Nile');
assert.equal(typeof client.Authorizer, 'function', '@niledatabase/client CJS missing Authorizer');
assert.equal(typeof react.SessionProvider, 'function', '@niledatabase/react CJS missing SessionProvider');
assert.equal(typeof react.MultiFactorVerify, 'function', '@niledatabase/react CJS missing MultiFactorVerify');
assert.equal(typeof expressExt.express, 'function', '@niledatabase/express CJS missing express');
assert.equal(typeof elysiaExt.nilePlugin, 'function', '@niledatabase/elysia CJS missing nilePlugin');
assert.equal(typeof nextjsExt.nextJs, 'function', '@niledatabase/nextjs CJS missing nextJs');
assert.equal(typeof nitroExt.nitro, 'function', '@niledatabase/nitro CJS missing nitro');
assert.equal(typeof nitroExt.withNitroContext, 'function', '@niledatabase/nitro CJS missing withNitroContext');

// Verify no workspace: specifiers or source/env files leaked into any installed package
const pkgs = ['client', 'server', 'react', 'express', 'elysia', 'nextjs', 'nitro'];
for (const pkg of pkgs) {
  const pkgDir = path.join(__dirname, 'node_modules', '@niledatabase', pkg);
  const pkgJsonPath = path.join(pkgDir, 'package.json');
  const pkgJson = JSON.parse(fs.readFileSync(pkgJsonPath, 'utf8'));
  for (const field of ['dependencies', 'peerDependencies', 'optionalDependencies']) {
    for (const [dep, range] of Object.entries(pkgJson[field] || {})) {
      assert.ok(
        !String(range).includes('workspace:'),
        \`Leaked workspace: specifier in @niledatabase/\${pkg} \${field}.\${dep}: \${range}\`
      );
    }
  }
  assert.ok(
    fs.existsSync(path.join(pkgDir, 'README.md')),
    \`Missing README.md in published @niledatabase/\${pkg} tarball\`
  );
  assert.ok(
    !fs.existsSync(path.join(pkgDir, 'src')),
    \`Unexpected src/ directory leaked into @niledatabase/\${pkg} tarball\`
  );
  assert.ok(
    !fs.existsSync(path.join(pkgDir, '.env')),
    \`Unexpected .env file leaked into @niledatabase/\${pkg} tarball\`
  );
}

// Verify @niledatabase/react "use client" directive & styles.css export
const reactCjs = fs.readFileSync(path.join(__dirname, 'node_modules/@niledatabase/react/dist/index.js'), 'utf8');
const reactEsm = fs.readFileSync(path.join(__dirname, 'node_modules/@niledatabase/react/dist/index.mjs'), 'utf8');
assert.ok(reactCjs.startsWith('"use client"'), '@niledatabase/react CJS missing leading "use client"');
assert.ok(reactEsm.startsWith('"use client"'), '@niledatabase/react ESM missing leading "use client"');
const cssPath = require.resolve('@niledatabase/react/styles.css');
assert.ok(fs.statSync(cssPath).size > 1000, '@niledatabase/react/styles.css should be non-empty');

console.log('✓ CJS require(), package manifest hygiene, "use client", and styles.css verified for all 7 packages');
`
  );

  // 3. Full ESM end-to-end runtime proof for all 7 packages
  fs.writeFileSync(
    path.join(consumerDir, 'smoke-runtime.mjs'),
    `
import assert from 'node:assert/strict';
import http from 'node:http';
import zlib from 'node:zlib';

import expressApp from 'express';
import { Elysia } from 'elysia';
import { createApp, eventHandler, toWebHandler } from 'h3';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';

import { Nile, Server, ctx } from '@niledatabase/server';
import { Authorizer, getStatus, sanitizeRedirectUrl } from '@niledatabase/client';
import {
  SessionProvider,
  SignedIn,
  SignedOut,
  SignInForm,
  SignUpForm,
  Google,
  TenantSelector,
  useSession,
} from '@niledatabase/react';
import { express as nileExpress } from '@niledatabase/express';
import { nilePlugin } from '@niledatabase/elysia';
import { nextJs } from '@niledatabase/nextjs';
import { nitro, withNitroContext } from '@niledatabase/nitro';

const TENANT_A = '11111111-1111-4111-8111-111111111111';
const TENANT_B = '22222222-2222-4222-8222-222222222222';
const DB_ID = '00000000-0000-4000-8000-000000000000';

let sessionCalls = 0;

function readBody(req) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    req.on('data', (c) => chunks.push(c));
    req.on('end', () => resolve(Buffer.concat(chunks).toString('utf8')));
    req.on('error', reject);
  });
}

// Start a real local mock Nile upstream API server
const upstream = http.createServer(async (req, res) => {
  const url = new URL(req.url, 'http://127.0.0.1');
  const pathname = url.pathname.replace(\`/v2/databases/\${DB_ID}\`, '');

  if (pathname === '/auth/csrf' && req.method === 'GET') {
    res.writeHead(200, {
      'content-type': 'application/json',
      'set-cookie': ['nile.csrf-token=csrf123; Path=/; HttpOnly'],
    });
    res.end(JSON.stringify({ csrfToken: 'csrf123' }));
    return;
  }

  if (pathname === '/auth/providers' && req.method === 'GET') {
    res.writeHead(200, { 'content-type': 'application/json' });
    res.end(
      JSON.stringify({
        credentials: {
          id: 'credentials',
          name: 'Credentials',
          type: 'credentials',
          signinUrl: '/api/auth/signin/credentials',
          callbackUrl: '/api/auth/callback/credentials',
        },
      })
    );
    return;
  }

  if (pathname === '/auth/session' && req.method === 'GET') {
    sessionCalls += 1;
    await new Promise((r) => setTimeout(r, 25));
    res.writeHead(200, { 'content-type': 'application/json' });
    res.end(
      JSON.stringify({
        id: 'user-1',
        email: 'smoke@example.com',
        expires: '2030-01-01T00:00:00.000Z',
        user: { id: 'user-1', email: 'smoke@example.com', name: 'Smoke User' },
      })
    );
    return;
  }

  if (pathname === '/me' && req.method === 'GET') {
    // Deliberately gzip response to prove content-encoding/content-length stripping
    const payload = zlib.gzipSync(
      JSON.stringify({ id: 'user-1', email: 'smoke@example.com' })
    );
    res.writeHead(200, {
      'content-type': 'application/json',
      'content-encoding': 'gzip',
      'content-length': String(payload.length),
      'set-cookie': [
        'nile.session-token=sess-a; Path=/; HttpOnly',
        'nile.tenant-id=' + TENANT_A + '; Path=/',
      ],
    });
    res.end(payload);
    return;
  }

  if (pathname === '/auth/mfa' && req.method === 'DELETE') {
    const raw = await readBody(req);
    const parsed = raw ? JSON.parse(raw) : null;
    res.writeHead(200, { 'content-type': 'application/json' });
    res.end(JSON.stringify({ receivedMethod: req.method, receivedBody: parsed }));
    return;
  }

  if (pathname === '/auth/callback/google' && req.method === 'GET') {
    res.writeHead(204);
    res.end();
    return;
  }

  res.writeHead(404, { 'content-type': 'application/json' });
  res.end(JSON.stringify({ error: 'not_found', pathname, method: req.method }));
});

await new Promise((resolve) => upstream.listen(0, '127.0.0.1', resolve));
const upstreamPort = upstream.address().port;
const API_URL = \`http://127.0.0.1:\${upstreamPort}/v2/databases/\${DB_ID}\`;

const baseConfig = {
  user: 'smoke-user',
  password: 'smoke-password',
  databaseName: 'smoke-db',
  apiUrl: API_URL,
  secureCookies: false,
};

try {
  // === 1. @niledatabase/server ===
  {
    const nile = Nile(baseConfig);
    const meRes = await nile.handlers.GET(
      new Request('http://127.0.0.1/api/me', { method: 'GET' })
    );
    assert.equal(meRes.status, 200);
    assert.equal(meRes.headers.get('content-encoding'), null, 'server must strip stale content-encoding');
    assert.equal(meRes.headers.get('content-length'), null, 'server must strip stale content-length');
    assert.equal(meRes.headers.getSetCookie().length, 2, 'server must preserve multiple Set-Cookie headers');
    const meData = await meRes.json();
    assert.equal(meData.email, 'smoke@example.com');

    const mfaRes = await nile.handlers.DELETE(
      new Request('http://127.0.0.1/api/auth/mfa', {
        method: 'DELETE',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ remove: true, method: 'authenticator' }),
      })
    );
    assert.equal(mfaRes.status, 200);
    const mfaData = await mfaRes.json();
    assert.deepEqual(mfaData, {
      receivedMethod: 'DELETE',
      receivedBody: { remove: true, method: 'authenticator' },
    });

    // Concurrent ALS tenant context isolation
    const [ctxA, ctxB] = await Promise.all([
      nile.withContext({ tenantId: TENANT_A }, async () => {
        await new Promise((r) => setTimeout(r, 25));
        return ctx.get().tenantId;
      }),
      nile.withContext({ tenantId: TENANT_B }, async () => {
        await new Promise((r) => setTimeout(r, 5));
        return ctx.get().tenantId;
      }),
    ]);
    assert.equal(ctxA, TENANT_A);
    assert.equal(ctxB, TENANT_B);
    console.log('✓ @niledatabase/server runtime smoke passed');
  }

  // === 2. @niledatabase/express + 3. @niledatabase/client (real live TCP HTTP stack!) ===
  {
    const app = expressApp();
    app.use(expressApp.json());
    // nileExpress(app) automatically registers all Nile routes + middleware on app
    new Server({ ...baseConfig, extensions: [nileExpress(app)] });
    app.get('/custom/:tenantId/check', async (req, res) => {
      const delay = req.params.tenantId === TENANT_A ? 30 : 5;
      await new Promise((r) => setTimeout(r, delay));
      res.json({ param: req.params.tenantId, alsTenant: ctx.get().tenantId });
    });

    const expressServer = await new Promise((resolve) => {
      const srv = app.listen(0, '127.0.0.1', () => resolve(srv));
    });
    const expressUrl = \`http://127.0.0.1:\${expressServer.address().port}\`;

    try {
      // Real HTTP GET /api/me (gzip upstream -> clean Express JSON + 2 Set-Cookies)
      const meRes = await fetch(\`\${expressUrl}/api/me\`, { signal: AbortSignal.timeout(5000) });
      assert.equal(meRes.status, 200);
      assert.equal((await meRes.json()).email, 'smoke@example.com');
      assert.equal(meRes.headers.getSetCookie().length, 2, 'express must preserve multiple Set-Cookie headers');

      // Real HTTP DELETE /api/auth/mfa with JSON body through express.json()
      const delRes = await fetch(\`\${expressUrl}/api/auth/mfa\`, {
        method: 'DELETE',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ remove: true, method: 'authenticator' }),
        signal: AbortSignal.timeout(5000),
      });
      assert.equal(delRes.status, 200);
      assert.deepEqual(await delRes.json(), {
        receivedMethod: 'DELETE',
        receivedBody: { remove: true, method: 'authenticator' },
      });

      // Real HTTP 204 No Content
      const noContentRes = await fetch(\`\${expressUrl}/api/auth/callback/google\`, { signal: AbortSignal.timeout(5000) });
      assert.equal(noContentRes.status, 204);
      assert.equal(await noContentRes.text(), '');

      // Real concurrent tenant ALS isolation over TCP
      const [isoA, isoB] = await Promise.all([
        fetch(\`\${expressUrl}/custom/\${TENANT_A}/check\`, { signal: AbortSignal.timeout(5000) }).then((r) => r.json()),
        fetch(\`\${expressUrl}/custom/\${TENANT_B}/check\`, { signal: AbortSignal.timeout(5000) }).then((r) => r.json()),
      ]);
      assert.deepEqual(isoA, { param: TENANT_A, alsTenant: TENANT_A });
      assert.deepEqual(isoB, { param: TENANT_B, alsTenant: TENANT_B });
      console.log('✓ @niledatabase/express live HTTP server smoke passed');

      // === @niledatabase/client talking to the live Express + Server stack ===
      const auth = new Authorizer({ baseUrl: expressUrl, basePath: '/api' });
      const providers = await auth.getProviders();
      assert.equal(providers?.credentials?.type, 'credentials');

      const csrf = await auth.getCsrfToken();
      assert.equal(csrf, 'csrf123');

      sessionCalls = 0;
      const [s1, s2] = await Promise.all([
        auth.getSession({ broadcast: false }),
        auth.getSession({ broadcast: false }),
      ]);
      assert.equal(s1?.email, 'smoke@example.com');
      assert.equal(s2?.email, 'smoke@example.com');
      assert.equal(sessionCalls, 1, 'concurrent getSession() calls must deduplicate');

      const mfaClientRes = await auth.mfa({
        method: 'authenticator',
        remove: true,
      });
      assert.equal(mfaClientRes?.receivedMethod, 'DELETE');
      assert.equal(mfaClientRes?.receivedBody?.method, 'authenticator');

      assert.equal(sanitizeRedirectUrl('javascript:alert(1)'), '/');
      assert.equal(sanitizeRedirectUrl('/dashboard'), '/dashboard');
      assert.equal(getStatus(false, null), 'unauthenticated');
      assert.equal(getStatus(false, s1), 'authenticated');
      console.log('✓ @niledatabase/client end-to-end HTTP smoke passed');
    } finally {
      expressServer.closeAllConnections?.();
      await new Promise((resolve) => expressServer.close(resolve));
    }
  }

  // === 4. @niledatabase/elysia ===
  {
    const nile = new Server(baseConfig);
    const app = new Elysia()
      .use(nilePlugin(nile))
      .get('/elysia-check/:tenantId', async ({ params, nile: scopedNile }) => {
        await new Promise((r) => setTimeout(r, params.tenantId === TENANT_A ? 25 : 5));
        return { param: params.tenantId, scopedTenant: scopedNile.getContext().tenantId };
      });

    const meRes = await app.handle(new Request('http://localhost/api/me'));
    assert.equal(meRes.status, 200);
    assert.equal((await meRes.json()).email, 'smoke@example.com');
    assert.equal(meRes.headers.getSetCookie().length, 2);

    const delRes = await app.handle(
      new Request('http://localhost/api/auth/mfa', {
        method: 'DELETE',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ remove: true, method: 'email' }),
      })
    );
    assert.equal(delRes.status, 200);
    assert.deepEqual(await delRes.json(), {
      receivedMethod: 'DELETE',
      receivedBody: { remove: true, method: 'email' },
    });

    const [isoA, isoB] = await Promise.all([
      app.handle(new Request(\`http://localhost/elysia-check/\${TENANT_A}\`)).then((r) => r.json()),
      app.handle(new Request(\`http://localhost/elysia-check/\${TENANT_B}\`)).then((r) => r.json()),
    ]);
    assert.deepEqual(isoA, { param: TENANT_A, scopedTenant: TENANT_A });
    assert.deepEqual(isoB, { param: TENANT_B, scopedTenant: TENANT_B });
    console.log('✓ @niledatabase/elysia runtime smoke passed');
  }

  // === 5. @niledatabase/nitro ===
  {
    const nile = new Server({ ...baseConfig, extensions: [nitro] });
    const h3App = createApp();
    h3App.use(
      '/api',
      eventHandler((event) => nile.handlers(event))
    );
    h3App.use(
      '/nitro-ctx',
      eventHandler((event) =>
        withNitroContext(event, () => ({
          header: ctx.get().headers.get('x-smoke'),
        }))
      )
    );
    const handler = toWebHandler(h3App);

    const meRes = await handler(new Request('http://localhost/api/me'));
    assert.equal(meRes.status, 200);
    assert.equal(meRes.headers.get('content-encoding'), null);
    assert.equal(meRes.headers.getSetCookie().length, 2);
    assert.equal((await meRes.json()).email, 'smoke@example.com');

    const delRes = await handler(
      new Request('http://localhost/api/auth/mfa', {
        method: 'DELETE',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ remove: true, method: 'authenticator' }),
      })
    );
    assert.equal(delRes.status, 200);
    assert.equal((await delRes.json()).receivedMethod, 'DELETE');

    const methodNotAllowed = await handler(
      new Request('http://localhost/api/me', { method: 'PATCH' })
    );
    assert.equal(methodNotAllowed.status, 405);

    const ctxRes = await handler(
      new Request('http://localhost/nitro-ctx', {
        headers: { 'x-smoke': 'nitro-ok' },
      })
    );
    assert.deepEqual(await ctxRes.json(), { header: 'nitro-ok' });
    console.log('✓ @niledatabase/nitro runtime smoke passed');
  }

  // === 6. @niledatabase/nextjs ===
  {
    const nile = new Server({ ...baseConfig, extensions: [nextJs] });
    // Must gracefully no-op outside Next.js request scope
    const scopedTenant = await nile.withContext({ tenantId: TENANT_A }, async () => {
      return ctx.get().tenantId;
    });
    assert.equal(scopedTenant, TENANT_A);

    const meRes = await nile.handlers.GET(new Request('http://localhost/api/me'));
    assert.equal(meRes.status, 200);
    assert.equal((await meRes.json()).email, 'smoke@example.com');
    console.log('✓ @niledatabase/nextjs runtime smoke passed');
  }

  // === 7. @niledatabase/react ===
  {
    function SessionSnapshotProbe() {
      const s = useSession();
      return React.createElement(
        'span',
        { 'data-ssr-base-url': s.state.baseUrl, 'data-ssr-base-path': s.state.basePath },
        s.status
      );
    }
    const html = renderToStaticMarkup(
      React.createElement(
        SessionProvider,
        { session: null, baseUrl: 'http://localhost:3000' },
        React.createElement(SessionSnapshotProbe, null),
        React.createElement(
          SignedOut,
          { session: null, baseUrl: 'http://localhost:3000' },
          React.createElement(SignInForm, null),
          React.createElement(SignUpForm, null),
          React.createElement(Google, null),
          React.createElement(TenantSelector, { disableQuery: true, tenants: [] })
        ),
        React.createElement(
          SignedIn,
          { session: null, baseUrl: 'http://localhost:3000' },
          'ONLY_WHEN_SIGNED_IN'
        )
      )
    );
    assert.ok(html.includes('data-ssr-base-url=""'), 'SSR snapshot baseUrl must be environment-independent');
    assert.ok(html.includes('data-ssr-base-path="/api"'), 'SSR snapshot basePath must be deterministic');
    assert.ok(html.includes('Sign in') || html.includes('Sign up'), 'React SSR should render auth forms');
    assert.ok(html.includes('Google'), 'React SSR should render Google SSO button');
    assert.ok(!html.includes('ONLY_WHEN_SIGNED_IN'), 'SignedIn must not render when session is null');
    console.log('✓ @niledatabase/react SSR render smoke passed');
  }

  console.log('\\nALL 7 @niledatabase/* PACKAGES PASSED END-TO-END RUNTIME SMOKE TESTS!');
} finally {
  upstream.closeAllConnections?.();
  await new Promise((resolve) => upstream.close(resolve));
}
`
  );
}

async function main() {
  const opts = parseArgs(process.argv.slice(2));
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'nile-smoke-'));
  const consumerDir = path.join(tmpDir, 'consumer');
  const npmCacheDir = path.join(tmpDir, 'npm-cache');
  const emptyNpmrc = path.join(tmpDir, '.npmrc');
  fs.mkdirSync(consumerDir, { recursive: true });
  fs.mkdirSync(npmCacheDir, { recursive: true });
  fs.writeFileSync(emptyNpmrc, '');

  const npmEnv = {
    NPM_CONFIG_USERCONFIG: emptyNpmrc,
    NPM_CONFIG_CACHE: npmCacheDir,
    NPM_CONFIG_LEGACY_PEER_DEPS: 'false',
    NPM_CONFIG_FORCE: 'false',
  };

  let cleaned = false;
  const cleanup = () => {
    if (cleaned) return;
    cleaned = true;
    if (opts.keepTmp) {
      console.log(`Kept temp directory: ${tmpDir}`);
    } else {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  };
  const onSignal = (signal) => {
    cleanup();
    process.exit(signal === 'SIGINT' ? 130 : 143);
  };
  process.on('SIGINT', onSignal);
  process.on('SIGTERM', onSignal);

  console.log(`Smoke test workspace: ${consumerDir} (mode=${opts.mode})`);

  try {
    let nileSpecs;
    if (opts.mode === 'pack') {
      nileSpecs = packLocalPackages(tmpDir, npmEnv);
    } else {
      const resolved = await waitForRegistryVersion(
        opts.registry,
        opts.version,
        opts.tag,
        opts.timeoutMs
      );
      nileSpecs = Object.fromEntries(
        Object.entries(resolved).map(([pkg, ver]) => [
          `@niledatabase/${pkg}`,
          ver,
        ])
      );
    }

    writeConsumerFiles(consumerDir, nileSpecs);

    // Real npm install with NO --legacy-peer-deps and NO --force!
    const installArgs = ['install', '--no-audit', '--no-fund'];
    if (opts.mode === 'registry') {
      installArgs.push('--prefer-online', '--registry', opts.registry);
    }
    const maxAttempts = opts.mode === 'registry' ? 8 : 3;
    const retryDelayMs = opts.mode === 'registry' ? 15_000 : 10_000;
    for (let attempt = 1; attempt <= maxAttempts; attempt += 1) {
      try {
        if (attempt > 1) {
          fs.rmSync(path.join(consumerDir, 'node_modules'), {
            recursive: true,
            force: true,
          });
          fs.rmSync(path.join(consumerDir, 'package-lock.json'), {
            force: true,
          });
          fs.rmSync(npmCacheDir, { recursive: true, force: true });
          fs.mkdirSync(npmCacheDir, { recursive: true });
        }
        run('npm', installArgs, consumerDir, npmEnv);
        break;
      } catch (err) {
        if (attempt === maxAttempts) {
          throw err;
        }
        console.warn(
          `npm install attempt ${attempt}/${maxAttempts} failed; retrying in ${retryDelayMs / 1000}s...`
        );
        await new Promise((r) => setTimeout(r, retryDelayMs));
      }
    }

    // 1. CJS require() + package manifest hygiene + "use client" + styles.css
    run('node', ['smoke-cjs.cjs'], consumerDir);

    // 2. Full ESM runtime proof across all 7 packages
    run('node', ['smoke-runtime.mjs'], consumerDir);

    // 3. TypeScript consumer checks (ESM NodeNext, CJS NodeNext, Bundler, Browser-only client)
    const tscBin = path.join(consumerDir, 'node_modules', '.bin', 'tsc');
    for (const cfg of [
      'tsconfig.esm.json',
      'tsconfig.cjs.json',
      'tsconfig.bundler.json',
      'tsconfig.browser.json',
      'tsconfig.node10.json',
    ]) {
      run(tscBin, ['-p', cfg], consumerDir);
      console.log(`✓ TypeScript consumer check passed: ${cfg}`);
    }

    console.log(
      '\n✅ ALL CONSUMER INSTALL, RUNTIME, AND TYPESCRIPT SMOKE CHECKS PASSED!'
    );
  } finally {
    process.off('SIGINT', onSignal);
    process.off('SIGTERM', onSignal);
    cleanup();
  }
}

main().catch((err) => {
  console.error('\n❌ Smoke test failed:', err);
  process.exit(1);
});
