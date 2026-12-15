// The whole thing on this computer, nothing online:
//   node scripts/dev.mjs            http://localhost:8799
// Builds the pages, runs the games' Workers (wrangler dev) and stands
// in for Vercel: vercel.json's rewrites and headers, api/player.js and the
// relay itself. Secrets are made up for each run and the usage count starts
// at zero. PLAY_TIMINGS='{"renewMs":10000,"maxMs":13000}' shortens the waits.
import { execFileSync, spawn } from 'node:child_process';
import { randomBytes } from 'node:crypto';
import { createReadStream, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import http from 'node:http';
import { tmpdir } from 'node:os';
import { extname, join, resolve } from 'node:path';
import { handlePlayer } from '../api/player.js';
import { build } from '../build.mjs';
import { createRelay } from '../lib/relay.js';

const HERE = resolve(import.meta.dirname, '..');
const DIST = join(HERE, 'dist');
/** Each game's Worker: its folder, its port here and the socket path it serves. */
const WORKERS = [
  { dir: 'wire-worker', port: 8798, path: '/play/ws' },
  { dir: 'pool-worker', port: 8797, path: '/pool/ws' },
  { dir: 'historybowl-worker', port: 8801, path: '/historybowl/api' },
  // Chancellery's server is the main site's Pages Functions.
  { dir: '.', port: 8802, path: '/chancellery/api', pages: true },
  // Cambio and Poker are another repo, conradicle/cambio-game, cloned beside this one. Build each first: npm run build:assets.
  ...[['cambio', 'worker', 8803], ['poker', 'poker-worker', 8804]].map(([game, name, port]) => ({ dir: `../cambio-game/packages/${name}`, port, path: `/${game}/ws`, under: `/${game}`, config: 'wrangler.jsonc' })),
].filter(({ dir }) => existsSync(resolve(HERE, '..', dir)));
const WRANGLER = resolve(HERE, '../wire-worker/node_modules/.bin/wrangler');
const SECRETS = join(HERE, '.dev-secrets.json');
const config = JSON.parse(readFileSync(join(HERE, 'vercel.json'), 'utf8'));
const TYPES = { '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.json': 'application/json', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.png': 'image/png', '.ico': 'image/x-icon', '.txt': 'text/plain; charset=utf-8', '.webmanifest': 'application/manifest+json' };

build();
const secrets = Object.fromEntries(['RELAY_SECRET', 'PLAYER_SECRET', 'DRILL_SECRET', 'CHANCELLERY_SECRET', 'TEACHER_PASSWORD'].map((k) => [k, randomBytes(32).toString('base64url')]));
writeFileSync(SECRETS, JSON.stringify(secrets), { mode: 0o600 });
const state = mkdtempSync(join(tmpdir(), 'play-dev-'));
const env = { ...process.env, WRANGLER_SEND_METRICS: 'false', CI: '1' };
const workers = WORKERS.map(({ dir, port, pages, config: settings = 'wrangler.dev.jsonc' }) => {
  const cwd = resolve(HERE, '..', dir);
  const data = join(state, pages ? 'pages' : String(port));
  const ports = ['--port', String(port), '--inspector-port', String(port + 1000), '--persist-to', data];
  if (pages) execFileSync(WRANGLER, ['d1', 'migrations', 'apply', 'CHANCELLERY_DB', '--local', '--persist-to', data], { cwd, env, stdio: 'ignore' });
  else if (settings === 'wrangler.dev.jsonc') mkdirSync(join(cwd, '.wrangler/dev-assets'), { recursive: true }); // the dev settings name this folder; the pages come from here instead
  const args = pages
    ? ['pages', 'dev', ...ports, ...['RELAY_SECRET', 'CHANCELLERY_SECRET', 'TEACHER_PASSWORD'].flatMap((k) => ['--binding', `${k}=${secrets[k]}`])]
    : ['dev', '-c', settings, ...ports, ...['RELAY_SECRET', 'DRILL_SECRET'].flatMap((k) => ['--var', `${k}:${secrets[k]}`])];
  return spawn(WRANGLER, args, { cwd, stdio: ['ignore', 'ignore', 'inherit'], env });
});

const pattern = (source) => new RegExp(`^${source.replace(/:(\w+)\(([^)]*)\)/g, '(?<$1>$2)')}$`);
/** vercel.json's rewrites, as Vercel applies them: only when no file matches. */
function rewrite(url) {
  const [path, query = ''] = url.split('?');
  for (const r of config.rewrites) {
    const m = path.match(pattern(r.source));
    if (!m) continue;
    const to = r.destination.replace(/:(\w+)/g, (_, name) => m.groups[name]);
    return query ? `${to}${to.includes('?') ? '&' : '?'}${query}` : to;
  }
  return url;
}

/** vercel.json's routes: requests passed straight on, with the secret added, to the Worker that answers them. */
function passOn(req, res) {
  const route = config.routes.find((r) => new RegExp(r.src).test(req.url.split('?')[0]));
  if (!route) return false;
  if (route.status) return res.writeHead(route.status, route.headers).end(), true;
  const { port } = WORKERS.find((w) => req.url.startsWith(w.under ?? w.path));
  const headers = { ...req.headers, host: `localhost:${port}`, 'x-vercel-forwarded-for': '127.0.0.1' };
  if (headers.origin === 'http://localhost:8799') headers.origin = 'https://play.conradgelber.com';
  for (const t of route.transforms ?? []) headers[t.target.key] = t.args.replace(/\$(\w+)/g, (_, name) => secrets[name]);
  const up = http.request({ port, path: req.url, method: req.method, headers }, (answer) => {
    res.writeHead(answer.statusCode, answer.headers);
    answer.pipe(res);
  });
  up.on('error', () => res.writeHead(502).end());
  req.pipe(up);
  return true;
}

const relay = createRelay({ env: { ...secrets, RELAY_UPSTREAM: 'http://localhost:8798' }, hosts: Object.fromEntries(WORKERS.map((w) => [w.path, `http://localhost:${w.port}`])), timings: JSON.parse(process.env.PLAY_TIMINGS || '{}') });
const server = http.createServer((req, res) => {
  if (passOn(req, res)) return;
  res.setHeader('x-vercel-id', 'local::dev');
  for (const h of config.headers) if (pattern(h.source).test(req.url.split('?')[0])) for (const { key, value } of h.headers) res.setHeader(key, value);
  const path = rewrite(req.url).split('?')[0];
  if (path === '/api/player') return handlePlayer(req, res, secrets);
  if (path === '/api/relay') return relay.emit('request', req, res);
  let file = resolve(DIST, `.${decodeURIComponent(path)}`);
  if (!file.startsWith(DIST)) file = DIST;
  if (existsSync(file) && statSync(file).isDirectory()) file = join(file, 'index.html');
  if (!existsSync(file)) {
    res.statusCode = 404;
    file = join(DIST, '404.html');
  }
  res.setHeader('content-type', TYPES[extname(file)] ?? 'application/octet-stream');
  createReadStream(file).pipe(res);
});
server.on('upgrade', (req, socket, head) => {
  req.url = rewrite(req.url);
  relay.emit('upgrade', req, socket, head);
});
server.listen(8799, () => console.log('http://localhost:8799'));

function stop() {
  for (const w of workers) w.kill();
  for (const f of [SECRETS, state]) rmSync(f, { recursive: true, force: true });
  process.exit();
}
for (const signal of ['SIGINT', 'SIGTERM']) process.on(signal, stop);
for (const w of workers) w.on('exit', stop);
