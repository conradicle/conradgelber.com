import { DurableObject } from 'cloudflare:workers';
import { playTime } from './limiter.js';
import { isPlayer, secretMatches } from './relay.js';

/**
 * Counts the Vercel memory the relay uses and says when it must stop. The
 * relay shares a Vercel account with other sites, so it is kept far below the
 * plan's 360 GB-hours a month. An instance pays for its minutes before it uses
 * them; with no clear yes from here, the relay stays off. The month is the last
 * 31 days, so the cap holds whichever day Vercel's billing month starts.
 *
 * Whatever goes wrong, the answer is never "allowed": a count that cannot be
 * read, or makes no sense, is a 503 and is left as it is.
 */

export const DAY_GBH = 10;
export const MONTH_GBH = 240;
/** Vercel Hobby functions are always 2 GB. */
const GB = 2;
const MAX_DRILL_S = 900;
const MONTH_DAYS = 31;

const dateOf = (ms) => new Date(ms).toISOString().slice(0, 10);
const toMinutes = (gbh) => (gbh * 60) / GB;
const toGbh = (minutes) => Math.round(((minutes * GB) / 60) * 1000) / 1000;
const isCount = (n) => Number.isFinite(n) && n >= 0;
const isObject = (v) => typeof v === 'object' && v !== null && !Array.isArray(v);

export class RelayMeter extends DurableObject {
  async fetch(request) {
    try {
      const { pathname } = new URL(request.url);
      const ask = request.method === 'POST' ? await request.json() : null;
      if (pathname === '/use') return Response.json(await this.use(ask));
      if (ask) await this.setDrill(ask);
      return Response.json(this.report(await this.load()));
    } catch (e) {
      if (e instanceof BadRequest) return Response.json({ error: 'Bad request' }, { status: 400 });
      return Response.json({ error: 'The usage count cannot be read' }, { status: 503 });
    }
  }

  /** The saved minutes by UTC day, moved on to today. Throws if they make no sense. */
  async load() {
    const now = Date.now();
    const saved = await this.ctx.storage.get('use');
    const use = saved === undefined ? { days: {}, paid: {} } : saved;
    if (!isObject(use) || !isObject(use.days) || !isObject(use.paid)) throw new Error('damaged count');
    for (const [day, minutes] of Object.entries(use.days)) if (!/^\d{4}-\d\d-\d\d$/.test(day) || !isCount(minutes)) throw new Error('damaged count');
    const oldest = dateOf(now - (MONTH_DAYS - 1) * 86_400_000);
    use.days = Object.fromEntries(Object.entries(use.days).filter(([day]) => day >= oldest));
    use.paid = Object.fromEntries(Object.entries(use.paid).filter(([, until]) => until > now));

    const drill = await this.ctx.storage.get('drill');
    if (drill !== undefined && (!isObject(drill) || !isCount(drill.dayGbh) || drill.dayGbh >= DAY_GBH || !isCount(drill.until))) throw new Error('damaged drill');
    const today = dateOf(now);
    const dayMin = use.days[today] ?? 0;
    const monthMin = Object.values(use.days).reduce((sum, minutes) => sum + minutes, 0);
    return { use, now, today, dayMin, monthMin, capDay: drill && drill.until > now ? drill.dayGbh : DAY_GBH };
  }

  report({ use, dayMin, monthMin, capDay }) {
    return { dayGbh: toGbh(dayMin), monthGbh: toGbh(monthMin), capDayGbh: capDay, capMonthGbh: MONTH_GBH, instances: Object.keys(use.paid).length };
  }

  async use({ instance, minutes } = {}) {
    if (typeof instance !== 'string' || !/^[\w-]{1,64}$/.test(instance) || !Number.isInteger(minutes) || minutes < 1 || minutes > 60) throw new BadRequest();
    const state = await this.load();
    const { use, now, today, capDay } = state;
    const allowed = state.dayMin + minutes <= toMinutes(capDay) && state.monthMin + minutes <= toMinutes(MONTH_GBH);
    if (allowed) {
      state.dayMin += minutes;
      state.monthMin += minutes;
      use.days[today] = state.dayMin;
      use.paid[instance] = Math.max(now, use.paid[instance] ?? 0) + minutes * 60_000;
      await this.ctx.storage.put('use', use);
    }
    return { allowed, ...this.report(state) };
  }

  /** Testing the shutoff: a lower day cap for a while. It can only go down, and it ends by itself. */
  async setDrill({ restore, dayGbh, seconds }) {
    if (restore === true) return void (await this.ctx.storage.delete('drill'));
    if (!isCount(dayGbh) || dayGbh >= DAY_GBH || !Number.isInteger(seconds) || seconds < 1 || seconds > MAX_DRILL_S) throw new BadRequest();
    await this.ctx.storage.put('drill', { dayGbh, until: Date.now() + seconds * 1000 });
  }
}

class BadRequest extends Error {}

/** /play/ws/usage (the relay reports here), /usage/player (may this player go on today?) and /usage/drill. null for any other path. */
export async function usageRoute(request, env, path) {
  const drill = path === '/play/ws/usage/drill';
  const onePlayer = path === '/play/ws/usage/player';
  if (!drill && !onePlayer && path !== '/play/ws/usage') return null;
  const headers = { 'cache-control': 'no-store' };
  const given = request.headers.get(drill ? 'x-drill-secret' : 'x-relay-secret');
  const known = drill ? await secretMatches(given, env.DRILL_SECRET) : (await secretMatches(given, env.RELAY_SECRET)) || (await secretMatches(given, env.RELAY_SECRET_PREVIOUS));
  if (!known) return Response.json({ error: 'Forbidden' }, { status: 403, headers });
  if (request.method !== 'POST' && !(drill && request.method === 'GET')) return Response.json({ error: 'Method not allowed' }, { status: 405, headers });
  let body;
  if (request.method === 'POST') {
    body = await request.text();
    try {
      if (body.length > 500 || !isObject(JSON.parse(body))) throw new Error();
    } catch {
      return Response.json({ error: 'Bad request' }, { status: 400, headers });
    }
  }
  if (onePlayer) {
    const { player, ip } = JSON.parse(body);
    if (typeof player !== 'string' || typeof ip !== 'string' || !isPlayer(player, ip)) return Response.json({ error: 'Bad request' }, { status: 400, headers });
    try {
      return Response.json(await playTime(env, { player, ip }), { headers });
    } catch {
      return Response.json({ error: 'The time played cannot be read' }, { status: 503, headers });
    }
  }
  const meter = env.METER.get(env.METER.idFromName('relay'));
  const res = await meter.fetch(`https://meter/${drill ? 'drill' : 'use'}`, { method: request.method, body });
  return new Response(res.body, { status: res.status, headers: { ...headers, 'content-type': 'application/json' } });
}
