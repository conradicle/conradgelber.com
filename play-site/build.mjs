// Builds play.conradgelber.com into dist/: the games in pages.mjs, the files
// they share with the main site, and the pages in static/. Everything is
// copied from the repo, so each game has one source. Links to the rest of the
// site are made absolute.
import { cpSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { ELSEWHERE, PAGES } from './pages.mjs';

const HERE = import.meta.dirname;
const SITE = resolve(HERE, '..');
const MAIN = 'https://conradgelber.com';

export const SHARED = [
  'style.css', 'theme.css', 'fonts', '404.html',
  'favicon.ico', 'favicon.svg', 'apple-touch-icon.png', 'icon-192.png', 'icon-512.png', 'site.webmanifest',
  'js/site.js', 'js/site-ui.js', 'js/site-ui.css', 'js/site-xray.js', 'js/site-index.json', 'js/theme-preference.js',
  'play/play.css', 'games/games.css', 'wire',
];

/** Where a root path leads from here: a game served here and the games list stay, the rest is the main site. */
function target(path, pages) {
  const bare = path.split(/[?#]/)[0];
  if (bare === '/games/') return path.replace('/games/', '/');
  return [...pages, ...ELSEWHERE].some((p) => bare === `/${p}/`) ? path : MAIN + path;
}

/** Point every <a> at the right site. <link> and <script> name files that are copied, so they stay. */
export function rewriteLinks(html, pages) {
  return html.replace(/(<a\b[^>]*?\shref=")(\/(?!\/)[^"]*)(")/g, (_, before, path, after) => before + target(path, pages) + after);
}

/** An address written out for people to type ("join at conradgelber.com/chancellery") names this site when the page is served here. */
const nameThisSite = (html, pages) => html.replace(/(?<![\w./@-])conradgelber\.com(?=\/([\w/-]*\w))/g, (host, path) => (pages.includes(path) ? `play.${host}` : host));

/** Lines a page shows only here are kept in the source as comments that say so. */
const showPlayOnly = (html) => html.replace(/<!-- play\.conradgelber\.com only:\s*([\s\S]*?)\s*-->/g, '$1');

function edit(file, change) {
  writeFileSync(file, change(readFileSync(file, 'utf8')));
}

export function build({ pages = PAGES, outDir = join(HERE, 'dist') } = {}) {
  mkdirSync(outDir, { recursive: true });
  for (const entry of readdirSync(outDir)) rmSync(join(outDir, entry), { recursive: true, force: true });
  for (const p of [...SHARED, ...pages]) {
    if (!existsSync(join(SITE, p))) throw new Error(`Missing from the site: ${p}`);
    cpSync(join(SITE, p), join(outDir, p), { recursive: true });
  }
  for (const p of pages) edit(join(outDir, p, 'index.html'), (s) => rewriteLinks(nameThisSite(showPlayOnly(s), pages), pages));
  // The front page is the main site's Games page.
  writeFileSync(join(outDir, 'index.html'), rewriteLinks(readFileSync(join(SITE, 'games/index.html'), 'utf8'), pages));
  edit(join(outDir, '404.html'), (s) => rewriteLinks(s, pages));
  // The keyboard shortcuts (GO in site.js) and the search list hold paths too.
  edit(join(outDir, 'js/site.js'), (s) => s.replace(/^(\s+(?:h|\d): ")(\/[^"]*)(",)$/gm, (_, a, path, b) => a + target(path, pages) + b));
  edit(join(outDir, 'js/site-index.json'), (s) => {
    const index = JSON.parse(s);
    for (const item of index.items) if (item.url?.startsWith('/')) item.url = target(item.url, pages);
    return JSON.stringify(index);
  });
  cpSync(join(HERE, 'static'), outDir, { recursive: true });
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  build();
  console.log('Built', join(HERE, 'dist'));
}
