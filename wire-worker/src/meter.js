import { DurableObject } from 'cloudflare:workers';
import { secretMatches } from './relay.js';

/**
 * Counts the Vercel memory the relay uses and says when it must stop. The
 * relay shares a Vercel account with other sites, so it is kept far below the
 * plan's 360 GB-hours a month. An instance pays for its minutes before it uses
 * them; with no clear yes from here, the relay stays off.
 *
 * Whatever goes wrong, the answer is never "allowed": a count that cannot be
 * read, or makes no sense, is a 503 and is left as it is.
 */

export const DAY_GBH = 10;
export const MONTH_GBH = 240;
/** Vercel Hobby functions are always 2 GB. */
const GB = 2;
const MAX_DRILL_S = 900;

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

  /** The saved counts, moved on to today. Throws if they make no sense. */
  async load() {
    const now = Date.now();
    const month = new Date(now).toISOString().slice(0, 7);
    const day = new Date(now).toISOString().slice(0, 10);
    const saved = await this.ctx.storage.get('use');
    const use = saved === undefined ? { day, dayMin: 0, month, monthMin: 0, paid: {} } : saved;
    if (!isObject(use) || !/^\d{4}-\d\d-\d\d$/.test(use.day) || !/^\d{4}-\d\d$/.test(use.month) || !isCount(use.dayMin) || !isCount(use.monthMin) || !isObject(use.paid)) throw new Error('damaged count');
    if (use.day !== day) Object.assign(use, { day, dayMin: 0 });
    if (use.month !== month) Object.assign(use, { month, monthMin: 0 });
    use.paid = Object.fromEntries(Object.entries(use.paid).filter(([, until]) => until > now));

    const drill = await this.ctx.storage.get('drill');
    if (drill !== undefined && (!isObject(drill) || !isCount(drill.dayGbh) || drill.dayGbh >= DAY_GBH || !isCount(drill.until))) throw new Error('damaged drill');
    return { use, now, capDay: drill && drill.until > now ? drill.dayGbh : DAY_GBH };
  }

  report({ use, capDay }) {
    return { dayGbh: toGbh(use.dayMin), monthGbh: toGbh(use.monthMin), capDayGbh: capDay, capMonthGbh: MONTH_GBH, instances: Object.keys(use.paid).length };
  }

  async use({ instance, minutes } = {}) {
    if (typeof instance !== 'string' || !/^[\w-]{1,64}$/.test(instance) || !Number.isInteger(minutes) || minutes < 1 || minutes > 60) throw new BadRequest();
    const state = await this.load();
    const { use, now, capDay } = state;
    const allowed = use.dayMin + minutes <= toMinutes(capDay) && use.monthMin + minutes <= toMinutes(MONTH_GBH);
    if (allowed) {
      use.dayMin += minutes;
      use.monthMin += minutes;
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

/** /play/ws/usage (the relay reports here) and /play/ws/usage/drill. null for any other path. */
export async function usageRoute(request, env, path) {
  const drill = path === '/play/ws/usage/drill';
  if (!drill && path !== '/play/ws/usage') return null;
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
  const meter = env.METER.get(env.METER.idFromName('relay'));
  const res = await meter.fetch(`https://meter/${drill ? 'drill' : 'use'}`, { method: request.method, body });
  return new Response(res.body, { status: res.status, headers: { ...headers, 'content-type': 'application/json' } });
}
