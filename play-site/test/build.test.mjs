import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, mkdtempSync, readFileSync, readdirSync, rmSync, statSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { build, rewriteLinks } from '../build.mjs';
import { PAGES } from '../pages.mjs';

const outDir = mkdtempSync(join(tmpdir(), 'play-site-'));
test.after(() => rmSync(outDir, { recursive: true, force: true }));
build({ pages: PAGES, outDir });

const walk = (dir) => readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(join(dir, e.name)) : [join(dir, e.name)]));
const read = (p) => readFileSync(join(outDir, p), 'utf8');
const config = JSON.parse(readFileSync(resolve(import.meta.dirname, '../vercel.json'), 'utf8'));

/** The file a site path serves, or null. */
function served(path) {
  const p = join(outDir, decodeURIComponent(path.split(/[?#]/)[0]));
  if (!p.startsWith(outDir) || !existsSync(p)) return null;
  if (!statSync(p).isDirectory()) return p;
  return existsSync(join(p, 'index.html')) ? join(p, 'index.html') : null;
}

test('links to the rest of the site go to conradgelber.com', () => {
  const pages = ['play/stack'];
  assert.equal(rewriteLinks('<a href="/work/">', pages), '<a href="https://conradgelber.com/work/">');
  assert.equal(rewriteLinks('<a class="x" href="/">', pages), '<a class="x" href="https://conradgelber.com/">');
  assert.equal(rewriteLinks('<a href="/pool/#rules">', pages), '<a href="https://conradgelber.com/pool/#rules">');
});

test('links to a game served here, and to the games list, stay here', () => {
  const pages = ['play/stack'];
  assert.equal(rewriteLinks('<a href="/play/stack/">', pages), '<a href="/play/stack/">');
  assert.equal(rewriteLinks('<a class="back" href="/games/">', pages), '<a class="back" href="/">');
  // Serving Pin drop (/play/) must not claim every game under it.
  assert.equal(rewriteLinks('<a href="/play/sea/">', ['play']), '<a href="https://conradgelber.com/play/sea/">');
});

test('shared files, outside links and page anchors are left alone', () => {
  for (const s of ['<link rel="stylesheet" href="/style.css?v=16">', '<script src="/js/site.js?v=2" data-app>', '<a href="#main">', '<a href="mailto:a@b.c">', '<a href="https://github.com/x">', '<a href="//example.com/">']) {
    assert.equal(rewriteLinks(s, ['play/stack']), s);
  }
});

test('every local file a built page or stylesheet asks for exists', () => {
  const missing = [];
  let checked = 0;
  for (const file of walk(outDir)) {
    const found = [];
    if (file.endsWith('.html')) for (const m of readFileSync(file, 'utf8').matchAll(/\b(?:href|src)="(\/[^"/][^"]*|\/)"/g)) found.push(m[1]);
    if (file.endsWith('.css')) for (const m of readFileSync(file, 'utf8').matchAll(/url\(["']?(\/[^"')]+)/g)) found.push(m[1]);
    for (const p of found) {
      checked++;
      if (!served(p)) missing.push(`${file.slice(outDir.length)} -> ${p}`);
    }
  }
  assert.ok(checked > 20);
  assert.deepEqual(missing, []);
});

test('every module a built script imports exists', () => {
  const missing = [];
  for (const file of walk(join(outDir, 'wire')).filter((f) => f.endsWith('.js'))) {
    for (const m of readFileSync(file, 'utf8').matchAll(/(?:from|import)\s*\(?\s*['"](\.{1,2}\/[^'"]+)['"]/g)) {
      if (!existsSync(resolve(file, '..', m[1].split('?')[0]))) missing.push(`${file} -> ${m[1]}`);
    }
  }
  assert.deepEqual(missing, []);
});

test('the keyboard shortcuts and search list send visitors to the right site', () => {
  const js = read('js/site.js');
  assert.match(js, /1: "https:\/\/conradgelber\.com\/work\/"/);
  assert.match(js, /h: "https:\/\/conradgelber\.com\/"/);
  assert.match(js, /6: "\/"/);
  const items = JSON.parse(read('js/site-index.json')).items;
  assert.ok(items.some((i) => i.url === '/play/stack/'));
  assert.ok(items.some((i) => i.url === 'https://conradgelber.com/pool/'));
  for (const i of items) assert.ok(i.url === '/' || i.url.startsWith('https://') || served(i.url), i.url);
});

test('nothing but the games site is copied', () => {
  for (const p of ['hub', 'functions', 'wire-worker', 'db', 'hurricanes', 'observatory', 'test', 'CLAUDE.md', 'changelog.json', '_headers']) {
    assert.equal(existsSync(join(outDir, p)), false, p);
  }
});

test('a room link serves its game page, and only a real room code does', () => {
  const rule = config.rewrites.find((r) => r.destination.startsWith('/play/'));
  // Vercel's path-to-regexp source, as a plain pattern: named groups with their own patterns.
  const re = new RegExp(`^${rule.source.replace(/:(\w+)\(([^)]*)\)/g, '(?<$1>$2)')}$`);
  const m = '/play/stack/K7Q2'.match(re);
  assert.equal(rule.destination.replace(':game', m.groups.game), '/play/stack/index.html');
  for (const p of ['/play/stack/', '/play/stack/K7Q', '/play/stack/K0Q2', '/play/stack/K7Q2X', '/play/snake/K7Q2', '/play/stack/k7q2']) assert.doesNotMatch(p, re);
});

test('the security headers match the main site, with sharing allowed', () => {
  const main = readFileSync(resolve(import.meta.dirname, '../../_headers'), 'utf8');
  const all = Object.fromEntries(config.headers.find((h) => h.source === '/(.*)').headers.map((h) => [h.key, h.value]));
  for (const key of ['Content-Security-Policy', 'X-Content-Type-Options', 'Referrer-Policy', 'Cross-Origin-Opener-Policy', 'Strict-Transport-Security']) {
    assert.ok(main.includes(`  ${key}: ${all[key]}\n`), key);
  }
  const play = main.slice(main.indexOf('\n/play/*'));
  // The school test keeps the screen on.
  assert.ok(play.includes(`  Permissions-Policy: ${all['Permissions-Policy'].replace('screen-wake-lock=(self)', 'screen-wake-lock=()')}\n`));
  assert.match(all['X-Robots-Tag'], /noindex/);
});
