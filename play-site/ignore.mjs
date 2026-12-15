// Vercel's ignored build step: exit 0 skips the build. A push is skipped only
// when nothing the site is built from changed since the last deploy.
import { spawnSync } from 'node:child_process';
import { SHARED } from './build.mjs';
import { PAGES } from './pages.mjs';

const since = process.env.VERCEL_GIT_PREVIOUS_SHA || 'none';
const paths = ['.', ...[...SHARED, ...PAGES, 'games/index.html'].map((p) => `../${p}`)];
process.exit(spawnSync('git', ['diff', '--quiet', since, 'HEAD', '--', ...paths]).status === 0 ? 0 : 1);
