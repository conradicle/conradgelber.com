import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { build, rewriteLinks, SHARED } from '../build.mjs';
import { ELSEWHERE, PAGES } from '../pages.mjs';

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
      if (!served(p) && !ELSEWHERE.some((g) => p === `/${g}/`)) missing.push(`${file.slice(outDir.length)} -> ${p}`);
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

test('every two-player and single-player game without its own server is served here', () => {
  for (const g of ['fronts', 'stack', 'sea', 'dots', 'mancala', 'hunt', 'reversi', 'snake']) assert.ok(served(`/play/${g}/`), g);
  for (const p of ['/play/', '/long-light/', '/tidewright/', '/flight-path/', '/borderline/', '/12axes/', '/pool/', '/historybowl/', '/chancellery/', '/chancellery/teacher/']) assert.ok(served(p), p);
});

test('every data file a game loads exists', () => {
  const missing = [];
  let checked = 0;
  for (const p of ['play', ...PAGES]) for (const file of walk(join(outDir, p)).filter((f) => f.endsWith('.js'))) {
    for (const m of readFileSync(file, 'utf8').matchAll(/["'`](\/(?!\/)[\w./-]+\.(?:json|txt|js))["'`?]/g)) {
      checked++;
      if (!served(m[1])) missing.push(`${file.slice(outDir.length)} -> ${m[1]}`);
    }
  }
  assert.ok(checked > 3);
  assert.deepEqual(missing, []);
});

test('the front page is the Games page, with each game on the site that serves it', () => {
  const home = read('index.html');
  assert.match(home, /<h1 class="page-title">Games<\/h1>/);
  assert.match(home, /<a href="\/" aria-current="page">Games<\/a>/);
  assert.match(home, /<a href="https:\/\/conradgelber\.com\/work\/">/);
  const links = [...home.matchAll(/class="gname"><a href="([^"]+)"/g)].map((m) => m[1]);
  assert.ok(links.length >= 15);
  for (const l of links) assert.ok(l.startsWith('https://conradgelber.com/') ? !PAGES.includes(l.slice(25, -1)) : served(l) || ELSEWHERE.map((g) => `/${g}/`).includes(l), l);
  for (const l of ['/cambio/', '/poker/']) assert.ok(links.includes(l), l);
  assert.equal(served('/games/'), null, 'one address for the list');
});

test('the keyboard shortcuts and search list send visitors to the right site', () => {
  const js = read('js/site.js');
  assert.match(js, /1: "https:\/\/conradgelber\.com\/work\/"/);
  assert.match(js, /h: "https:\/\/conradgelber\.com\/"/);
  assert.match(js, /6: "\/"/);
  const items = JSON.parse(read('js/site-index.json')).items;
  assert.ok(items.some((i) => i.url === '/play/stack/'));
  assert.ok(items.some((i) => i.url === 'https://conradgelber.com/work/'));
  for (const i of items) assert.ok(i.url === '/' || i.url.startsWith('https://') || served(i.url) || ELSEWHERE.map((g) => `/${g}/`).includes(i.url), i.url);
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

test("each online game's socket goes to the relay", () => {
  for (const [path, up] of [['/play/ws', 'wire'], ['/pool/ws', 'pool'], ['/cambio/ws', 'cambio'], ['/poker/ws', 'poker']]) assert.ok(config.rewrites.some((r) => r.source === path && r.destination === `/api/relay?up=${up}`), path);
});

test('History Bowl says how to bring progress over, here and not on the main site', () => {
  const line = /Played on conradgelber\.com before\?/;
  assert.match(read('historybowl/index.html'), line);
  const source = readFileSync(resolve(import.meta.dirname, '../../historybowl/index.html'), 'utf8');
  assert.doesNotMatch(source.replace(/<!--[\s\S]*?-->/g, ''), line);
});

test('the address a page tells people to visit is this one', () => {
  assert.match(read('chancellery/teacher/index.html'), /play\.conradgelber\.com\/chancellery/);
  for (const p of PAGES) {
    const words = read(`${p}/index.html`).replace(/<!--[\s\S]*?-->/g, '').replace(/<[^>]*>/g, ' ');
    for (const other of PAGES) assert.ok(!new RegExp(`(?<!play\\.)conradgelber\\.com/${other}\\b`).test(words), `${p} sends people to the old ${other}`);
  }
});

/** Where a request is passed on to: the first route that matches decides, as at Vercel. */
function passedTo(path) {
  const route = config.routes.find((r) => new RegExp(r.src).test(path));
  return route && (route.status ?? path.replace(new RegExp(route.src), route.dest));
}

test("requests to a game's own server are passed on with the secret, and never kept", () => {
  for (const p of ['/historybowl/api/tossups', '/historybowl/api/iac/packet', '/chancellery/api/wars', '/chancellery/api/start', '/chancellery/api/teacher/login', '/chancellery/api/teacher/class', '/chancellery/api/teacher/classes', '/chancellery/api/teacher/csv', '/cambio/seat', '/poker/seat']) {
    assert.equal(passedTo(p), `https://conradgelber.com${p}`);
  }
  for (const r of config.routes.filter((r) => r.transforms)) {
    assert.deepEqual(r.transforms, [{ type: 'request.headers', op: 'set', target: { key: 'x-relay-secret' }, args: '$RELAY_SECRET', env: ['RELAY_SECRET'] }]);
    assert.equal(r.headers['x-vercel-enable-rewrite-caching'], '0');
  }
});

test('nothing else of the main site can be reached with the secret', () => {
  for (const p of ['/chancellery/api/', '/chancellery/api/teacher', '/chancellery/api/teacher/', '/chancellery/api/teacher/other', '/chancellery/api/wars/../../../hub', '/chancellery/api/classes', '/chancellery/api/startx', '/historybowl/api/', '/historybowl/api/../../hub', '/historybowl/api/%2e%2e/%2e%2e/hub']) assert.equal(passedTo(p), 404, p);
  for (const p of ['/cambio/ws', '/cambio/other', '/cambio/seat/', '/poker/assets/', '/poker/assets/../seat', '/', '/historybowl/', '/chancellery/', '/chancellery/teacher/', '/hub/', '/hub/api/desk', '/login', '/x/chancellery/api/wars']) assert.equal(passedTo(p), undefined, p);
});

test("Cambio's and Poker's pages come from their own Workers, without the secret", () => {
  for (const p of ['/cambio', '/cambio/', '/cambio/assets/index-WkKun23_.js', '/cambio/sounds/cambio.mp3', '/poker', '/poker/', '/poker/assets/index-CNFoxMWG.css']) {
    assert.equal(passedTo(p), `https://conradgelber.com${p}`);
    assert.equal(config.routes.find((r) => new RegExp(r.src).test(p)).transforms, undefined);
  }
});

test("their Games link, /games/, leads to this site's list", () => {
  for (const p of ['/games', '/games/']) {
    const route = config.routes.find((r) => new RegExp(r.src).test(p));
    assert.deepEqual([route.status, route.headers.Location], [308, '/']);
  }
});

test('every Chancellery endpoint is one of the routes', () => {
  const dir = resolve(import.meta.dirname, '../../functions/chancellery/api');
  for (const file of walk(dir).filter((f) => !f.endsWith('_middleware.js'))) {
    const p = `/chancellery/api${file.slice(dir.length, -3)}`;
    assert.equal(passedTo(p), `https://conradgelber.com${p}`);
  }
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

test('Long Light may use a gamepad and full screen here too', () => {
  const at = (source) => config.headers.findIndex((h) => h.source === source);
  // after the rule for every path, so its policy is the one that stands
  assert.ok(at('/long-light/(.*)') > at('/(.*)'));
  const all = config.headers[at('/(.*)')].headers.find((h) => h.key === 'Permissions-Policy').value;
  const mine = config.headers[at('/long-light/(.*)')].headers;
  assert.deepEqual(mine, [{ key: 'Permissions-Policy', value: all.replace('fullscreen=()', 'fullscreen=(self)').replace('gamepad=()', 'gamepad=(self)') }]);
  assert.match(all, /fullscreen=\(\)/);
  assert.match(all, /gamepad=\(\)/);
});

test('a push is only skipped when nothing the site is built from changed since the last deploy', (t) => {
  const repo = mkdtempSync(join(tmpdir(), 'play-ignore-'));
  t.after(() => rmSync(repo, { recursive: true, force: true }));
  const git = (...a) => execFileSync('git', ['-c', 'user.name=t', '-c', 'user.email=t@example.com', ...a], { cwd: repo, encoding: 'utf8' }).trim();
  const commit = (file) => {
    mkdirSync(dirname(join(repo, file)), { recursive: true });
    writeFileSync(join(repo, file), String(Math.random()));
    git('add', '-A');
    git('commit', '-qm', file);
    return git('rev-parse', 'HEAD');
  };
  git('init', '-q');
  commit('play-site/a');
  for (const f of ['ignore.mjs', 'build.mjs', 'pages.mjs']) cpSync(new URL(`../${f}`, import.meta.url), join(repo, 'play-site', f));
  const { ignoreCommand } = JSON.parse(readFileSync(new URL('../vercel.json', import.meta.url), 'utf8'));
  assert.ok(ignoreCommand.length <= 256, 'Vercel takes no more');
  const skipped = (previous) => spawnSync('sh', ['-c', ignoreCommand], { cwd: join(repo, 'play-site'), env: { ...process.env, VERCEL_GIT_PREVIOUS_SHA: previous } }).status;
  const deployed = commit('unrelated/a');
  assert.equal(skipped(deployed), 0);
  commit('unrelated/b');
  assert.equal(skipped(deployed), 0);
  commit('wire/online.js');
  commit('unrelated/c');
  assert.equal(skipped(deployed), 1, 'an earlier commit in the push counts');
  assert.equal(skipped('0'.repeat(40)), 1, 'a last deploy that is not in this copy builds');
  assert.equal(skipped(''), 1, 'the first deploy builds');
  for (const file of [...SHARED, ...PAGES, 'games/index.html']) {
    const before = git('rev-parse', 'HEAD');
    commit(file.endsWith('/') || !file.includes('.') ? `${file}/x` : file);
    assert.equal(skipped(before), 1, file);
  }
});
