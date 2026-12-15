// Lets Node import the Workers' own source: stands in for the few runtime
// pieces Node lacks (cloudflare:workers, WebSocketPair, a 101 Response, and
// wrangler's text modules). Import this before the Worker.
import { registerHooks } from 'node:module';

const STUB = 'data:text/javascript,' + encodeURIComponent('export class DurableObject { constructor(ctx, env) { this.ctx = ctx; this.env = env; } }');

registerHooks({
  resolve(specifier, context, next) {
    if (specifier === 'cloudflare:workers') return { url: STUB, shortCircuit: true };
    return next(specifier, context);
  },
  load(url, context, next) {
    if (!url.endsWith('.txt')) return next(url, context);
    return { format: 'module', shortCircuit: true, source: "import { readFileSync } from 'node:fs';\nexport default readFileSync(new URL(" + JSON.stringify(url) + "), 'utf8');" };
  },
});

const NodeResponse = globalThis.Response;
globalThis.Response = class Response extends NodeResponse {
  constructor(body, init = {}) {
    super(body, init.status === 101 ? { ...init, status: 200 } : init);
    if (init.status === 101) Object.defineProperty(this, 'status', { value: 101 });
    this.webSocket = init.webSocket;
  }
};

/** Both ends of a socket. The server end records how it was closed. */
globalThis.WebSocketPair = class WebSocketPair {
  constructor() {
    const client = { closed: null };
    this[0] = client;
    this[1] = { accept() {}, send() {}, close: (code, reason) => (client.closed = { code, reason }) };
  }
};

/** A Durable Object namespace: one instance per name, built on first use. */
export function namespace(make) {
  const all = new Map();
  return {
    all,
    idFromName: (name) => name,
    get(name) {
      if (!all.has(name)) all.set(name, make(name));
      const object = all.get(name);
      return { fetch: async (input, init) => object.fetch(input instanceof Request ? input : new Request(input, init)) };
    },
  };
}

/** Durable Object storage, as far as these Workers use it. */
export function storage(initial = {}) {
  const data = new Map(Object.entries(initial));
  return { data, alarm: null, async setAlarm(at) { this.alarm = at; }, deleteAll: async () => data.clear(), get: async (k) => structuredClone(data.get(k)), put: async (k, v) => void data.set(k, structuredClone(v)), delete: async (k) => data.delete(k) };
}
