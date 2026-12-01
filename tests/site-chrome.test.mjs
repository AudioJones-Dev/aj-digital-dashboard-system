import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { createRequire } from 'node:module';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import ts from 'typescript';

const require = createRequire(import.meta.url);
const root = path.resolve('.');

/** Render actual layout/chrome modules with synthetic Clerk identity and navigation. */
async function renderLayout(pathname, role) {
  const cache = new Map();
  const mocks = {
    'next/navigation': { usePathname: () => pathname },
    'next/link': ({ children, href, ...props }) => React.createElement('a', { href, ...props }, children),
    '@clerk/themes': { dark: {} },
    '@clerk/nextjs/server': { currentUser: async () => ({ publicMetadata: { role } }) },
    '@clerk/nextjs': {
      ClerkProvider: ({ children }) => children,
      SignedIn: ({ children }) => children,
      UserButton: () => React.createElement('button', null, 'Account menu'),
    },
  };
  function load(file) {
    if (cache.has(file)) return cache.get(file).exports;
    const module = { exports: {} };
    cache.set(file, module);
    const code = ts.transpileModule(fs.readFileSync(file, 'utf8'), {
      compilerOptions: { module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX, target: ts.ScriptTarget.ES2020, esModuleInterop: true },
    }).outputText;
    function localRequire(name) {
      if (name in mocks) return mocks[name];
      if (name.endsWith('.css')) return {};
      if (name.startsWith('@/') || name.startsWith('.')) {
        const base = name.startsWith('@/') ? path.join(root, 'src', name.slice(2)) : path.resolve(path.dirname(file), name);
        const resolved = [base + '.tsx', base + '.ts'].find(candidate => fs.existsSync(candidate));
        if (!resolved) throw new Error(`Missing owned test module: ${name}`);
        return load(resolved);
      }
      return require(name);
    }
    vm.runInNewContext(code, { module, exports: module.exports, require: localRequire, console,
      process: { env: { NODE_ENV: 'production', NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY: 'pk_test_synthetic_fixture' } },
    }, { filename: file });
    return module.exports;
  }
  const { default: RootLayout } = load(path.join(root, 'app/layout.tsx'));
  return renderToStaticMarkup(await RootLayout({ children: React.createElement('main', null, 'Private gallery content') }));
}

test('denied gallery access retains actual account recovery and hub navigation', async () => {
  const html = await renderLayout('/design-system', 'viewer');
  assert.match(html, /Operator access only/);
  assert.match(html, /Account menu/);
  assert.match(html, /href="\/"/);
  assert.doesNotMatch(html, /Private gallery content/);
});

test('authorized gallery keeps isolated chrome and its content', async () => {
  const html = await renderLayout('/design-system', 'admin');
  assert.match(html, /Private gallery content/);
  assert.doesNotMatch(html, /Account menu/);
  assert.doesNotMatch(html, /Operator access only/);
});

test('authorized hub retains its existing account controls', async () => {
  const html = await renderLayout('/', 'admin');
  assert.match(html, /Private gallery content/);
  assert.match(html, /Account menu/);
});
