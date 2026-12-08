// Copy the parts of the site the Wire's pages need into .wrangler/dev-assets
// (ignored by git), for `npm run dev`. Includes the site's _headers, so the
// local pages get the production CSP.
import { cpSync, mkdirSync, readdirSync, rmSync } from 'node:fs';
import { resolve } from 'node:path';

const site = resolve(import.meta.dirname, '../..');
const out = resolve(import.meta.dirname, '../.wrangler/dev-assets');
mkdirSync(out, { recursive: true });
for (const entry of readdirSync(out)) rmSync(resolve(out, entry), { recursive: true, force: true });
for (const p of ['_headers', '404.html', 'style.css', 'theme.css', 'favicon.ico', 'favicon.svg', 'apple-touch-icon.png', 'site.webmanifest', 'icon-192.png', 'icon-512.png', 'fonts', 'js', 'play/play.css', 'play/fronts', 'play/stack', 'play/sea', 'play/dots', 'play/mancala', 'play/hunt', 'play/reversi', 'wire', 'games', 'accessibility']) {
  cpSync(resolve(site, p), resolve(out, p), { recursive: true });
}
console.log('Dev assets ready in', out);
