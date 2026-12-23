/* Orcutt Above: who is a supporter (Cloudflare Worker + Durable Object).

   POST /stripe     Stripe's messages about payments and cancellations. Only
                    messages signed with STRIPE_WEBHOOK_SECRET count.
   GET  /s/<code>   {on: true or false} for a student's supporter code.

   It keeps a subscription's id, its status and the student's code. No names,
   emails or card details. A code says nothing about who the student is.      */
import { DurableObject } from 'cloudflare:workers';

const ORIGINS = [/^https:\/\/(www\.)?orcuttabove\.com$/, /^https:\/\/leucreavus95\.github\.io$/, /^http:\/\/localhost(:\d+)?$/];
const CODE = /^[A-Z0-9]{8}$/;
const MAX_AGE = 300;            // seconds a signed message stays good, so an old one can't be sent again
const MAX_BODY = 256 * 1024;
// a card that fails once keeps the row open while Stripe tries it again (past_due)
const ON = ['active', 'trialing', 'past_due'];

export class Book extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
    this.sql = ctx.storage.sql;
    // at: when Stripe made the message that set the status. live: 1 for real money
    this.sql.exec('CREATE TABLE IF NOT EXISTS subs (id TEXT PRIMARY KEY, live INTEGER NOT NULL, code TEXT, status TEXT, at INTEGER NOT NULL DEFAULT 0)');
    this.sql.exec('CREATE INDEX IF NOT EXISTS by_code ON subs (code)');
  }
  // the payment page's message is the only one that knows the code. The subscription's own messages may come first
  paid(id, live, code) {
    this.sql.exec(`INSERT INTO subs (id, live, code, status) VALUES (?, ?, ?, 'active') ON CONFLICT (id) DO UPDATE SET code = excluded.code`, id, live, code);
  }
  // messages can come late or twice: an older one never replaces a newer one, and nothing follows an ended subscription
  status(id, live, status, at) {
    const had = this.sql.exec('SELECT status, at FROM subs WHERE id = ?', id).toArray()[0];
    if (had && (had.status === 'canceled' || at < had.at || (at === had.at && ON.includes(had.status) && !ON.includes(status) && status !== 'canceled'))) return;
    this.sql.exec('INSERT INTO subs (id, live, status, at) VALUES (?, ?, ?, ?) ON CONFLICT (id) DO UPDATE SET status = excluded.status, at = excluded.at', id, live, status, at);
  }
  on(code, live) {
    return this.sql.exec('SELECT status FROM subs WHERE code = ? AND live = ?', code, live).toArray().some(r => ON.includes(r.status));
  }
}

const hex = s => Uint8Array.from(s.match(/../g) || [], h => parseInt(h, 16));
// https://docs.stripe.com/webhooks/signature : the header holds t=<time>,v1=<hmac of "time.body">, and more than one v1 while a secret is being changed
export async function signed(body, header, secret, now) {
  if (!secret || !header) return false;
  const parts = header.split(',').map(p => p.split('=')), t = (parts.find(p => p[0] === 't') || [])[1];
  if (!/^\d+$/.test(t || '') || Math.abs(now - t) > MAX_AGE) return false;
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['verify']);
  for (const [k, v] of parts) if (k === 'v1' && /^[0-9a-f]{64}$/.test(v) && await crypto.subtle.verify('HMAC', key, hex(v), new TextEncoder().encode(t + '.' + body))) return true;
  return false;
}

async function stripe(req, env, book) {
  const body = await req.text();
  if (body.length > MAX_BODY) return new Response('Too long', { status: 413 });
  if (!await signed(body, req.headers.get('Stripe-Signature'), env.STRIPE_WEBHOOK_SECRET, Date.now() / 1000)) return new Response('Not signed by Stripe', { status: 400 });
  const e = JSON.parse(body), o = e.data.object, live = e.livemode ? 1 : 0;
  if (live !== (env.LIVE === 'yes' ? 1 : 0)) return new Response('Other mode, ignored');
  if (e.type === 'checkout.session.completed') {
    const code = String(o.client_reference_id || '').toUpperCase();
    if (o.subscription && o.payment_status !== 'unpaid' && CODE.test(code)) await book.paid(o.subscription, live, code);
  } else if (/^customer\.subscription\.(created|updated|deleted)$/.test(e.type)) await book.status(o.id, live, e.type.endsWith('deleted') ? 'canceled' : o.status, e.created);
  return new Response('ok');
}

export default {
  async fetch(req, env) {
    const path = new URL(req.url).pathname, book = env.BOOK.get(env.BOOK.idFromName('all'), { locationHint: 'wnam' });
    if (path === '/stripe') return req.method === 'POST' ? stripe(req, env, book) : new Response('Only Stripe writes here', { status: 405 });
    const m = path.match(/^\/s\/([A-Za-z0-9]{8})$/), origin = req.headers.get('Origin') || '';
    if (!m || req.method !== 'GET') return new Response('Not found', { status: 404 });
    const h = { 'content-type': 'application/json', 'cache-control': 'no-store', vary: 'Origin' };
    if (ORIGINS.some(r => r.test(origin))) h['access-control-allow-origin'] = origin;
    return new Response(JSON.stringify({ on: await book.on(m[1].toUpperCase(), env.LIVE === 'yes' ? 1 : 0) }), { headers: h });
  },
};
