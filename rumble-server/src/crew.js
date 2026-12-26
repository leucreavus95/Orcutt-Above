/* Orcutt Above: students see each other in the Realm (Cloudflare Durable Object).

   One of these per class, or per group of classes the teacher has linked. Every
   student in the Realm keeps one WebSocket open to
   wss://rumble.orcuttabove.com/r/<room>, says who they are once, and then sends
   where they are a few times a second while they walk. This passes it on.

   Nobody gets in on their word alone: the first message holds the student's
   Firebase sign-in, and this reads their session, class and name from the
   database with it, so the database's own rules decide who they are and which
   room is theirs. Names come from there too, never from the browser.
   There is no chat: the only things students can send are a place, a look
   (what they wear), one of the EMOTES, and their player card (level, team and
   the team's numbers) when a classmate asks to see it. Two or three of them can
   fight a boss together: coop.js, or each other: pvp.js. The roaming bosses the class fights together
   are kept here too: realm-roamrules.js.

   Free of charge, Cloudflare counts messages that come in, not those that go
   out, so browsers send little and this gathers what goes out. */
import { DurableObject } from 'cloudflare:workers';
import { Coop } from './coop.js';
import { Pvp } from './pvp.js';
import { Roam, ROAMERS, VISIT, visitAt, ofTag } from '../../realm-roamrules.js';   // the roaming bosses: the same rules the page uses

const PROJECT = 'orcuttabove-88244';
// the labyrinths lie far out beside the world, the last one at x 7050 (realm-maze.js), so a place may be up to 20,000 away
const MAX_HERE = 150, MAX_MSG = 6000, MAX_LOOK = 1400;
// what the browsers know is in realm-emotes.js. HOLD: these go on until the student walks, so whoever comes later sees them too
const HOLD = ['dance', 'disco', 'sit'], EMOTES = ['wave', 'cheer', 'clap', 'laugh', 'bow', 'flex', ...HOLD, 'leap', 'spin', 'salute', 'shrug', 'facepalm', 'jump'], FLUSH = 100;
const MAX_CARD = 1500, ASK = 8000;
const MON = /^[a-z](?:[0-8]|r[0-3])$/, AWAY = k => k[1] === 'r' ? 3e3 : REST, FIGHT = 15 * 60e3, REST = 2 * 60e3;   // the nine monsters at home in each land and those that walk through all of it (r0 to r3: the next one is there at once); how long a fight holds one, and how long a beaten one is away
const TRAV = /^\d[0-2]-\d{1,9}$/, TRAVS = 80, OLD = 40 * 60e3;   // a traveler (realm-caravan.js: way, lane, how manyth); how many are remembered, and for how long
const ID = /^[A-Za-z0-9_-]{1,64}$/;
const num = (v, m) => typeof v === 'number' && isFinite(v) && Math.abs(v) < m;

// reads the database with somebody's sign-in: {uid, get(path, ...fields)}, or null. The uid is only what the sign-in claims; it is proven once the database lets it read something of theirs
function reader(env, tok) {
  if (typeof tok !== 'string' || tok.length > 4000) return null;
  let uid; try { const p = JSON.parse(atob(tok.split('.')[1].replace(/-/g, '+').replace(/_/g, '/'))); uid = p.user_id || p.sub; } catch (e) { return null; }
  if (!ID.test(uid || '')) return null;
  const get = async (path, ...fields) => {
    const r = await fetch(`${env.FIRESTORE || 'https://firestore.googleapis.com'}/v1/projects/${env.PROJECT || PROJECT}/databases/(default)/documents/${path}?` + fields.map(f => 'mask.fieldPaths=' + f).join('&'), { headers: { authorization: 'Bearer ' + tok } });
    if (!r.ok) { await r.body?.cancel(); return null; }
    const f = (await r.json()).fields || {}; return Object.fromEntries(Object.keys(f).map(k => [k, f[k].stringValue]));
  };
  return { uid, get };
}
// the teacher of a class, by their own sign-in: the room of that class, or null. A student can read the class record too, but is never its owner
export async function teacherOf(env, tok, cid) {
  const R = reader(env, tok); if (!R || !ID.test(cid)) return null;
  const c = await R.get('classes/' + cid, 'owner', 'isle'); return c && c.owner === R.uid ? c.isle || cid : null;
}
// who does this sign-in belong to? {sid, name, room}, or null
export async function whoIs(env, tok, as) {
  const R = reader(env, tok); if (!R) return null;
  const { uid, get } = R;
  let sid, cid;
  if (as != null) {   // the teacher, looking in as one of their students: only the owner can read this record
    if (!ID.test(as)) return null;
    const p = await get('pins/' + as, 'cid'); if (!p) return null; sid = as; cid = p.cid;
  } else { const s = await get('sessions/' + uid, 'sid', 'cid'); if (!s) return null; sid = s.sid; cid = s.cid; }
  if (!ID.test(sid || '') || !ID.test(cid || '')) return null;
  const [c, st] = await Promise.all([get('classes/' + cid, 'isle'), get('students/' + sid, 'name')]);
  return c && st ? { sid, name: String(st.name || '').slice(0, 40), room: c.isle || cid } : null;
}

export class Crew extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
    this.ctx.setWebSocketAutoResponse(new WebSocketRequestResponsePair('ping', 'pong'));
    this.news = new Map(); this.rate = new Map(); this.asks = new Map(); this.timer = 0;
    const of = id => this.here().find(w => this.at(w).id === id);
    this.coop = new Coop((id, o) => { const w = of(id); if (w) this.say(w, o); }, id => { const w = of(id); return w && this.at(w).n; }, id => { const w = of(id); return w && this.at(w); }, id => { const w = of(id); return w && this.at(w).sid; });
    // the roaming bosses, one in each land, walk by the clock, so nothing has to run until a student fights it. When one comes back, and who did what in its last fight, is kept in storage: a student whose line was gone at the end is paid even after the room has slept.
    // At most one is out at a time (visitAt). call: the one the teacher summoned last, kept in storage. wait: one that was summoned in the middle of a fight, and comes when that is over
    // The Play page and the teacher's page hear about whichever it is
    this.call = null; this.wait = '';
    this.roams = Object.fromEntries(Object.entries(ROAMERS).map(([r, boss]) => { const f = new Roam({ now: () => Date.now(), boss, out: t => { const v = visitAt(t, this.call); return v && v.r === r ? v : null; }, tell: (id, o) => { const w = of(id); if (w) return this.say(w, o); if (o.e === 's' || o.e === 'hit') for (const v of this.watching(id)) this.say(v, o); }, where: id => { const w = of(id), a = w && this.at(w); return a && a.p === 'w' ? a : null; } });
      f.hears = () => [...this.here().map(w => this.at(w).id), ...this.watching().map(w => this.at(w).watch)]; f.over = (won, back) => { this.ctx.storage.put(f.k, { back, past: f.past() }); if (this.wait) this.summon(this.wait, 15e3); }; return [r, f]; })); this.beat = 0;
    this.pvp = new Pvp((id, o) => { const w = of(id); if (w) this.say(w, o); }, id => { const w = of(id); return w && this.at(w).n; }, () => this.here().map(w => this.at(w).id), id => { const w = of(id); return w && this.at(w).sid; });
    // the roaming monsters that are not simply walking about: key -> [how often it has come back, who is fighting it, where, until when, for r0 to r3: where on its trail it began].
    // Kept in storage, because everything else here is forgotten when the room sleeps
    this.mon = {};
    // the travelers whom somebody helped or whose pack was taken: key -> [who fights the bandit, since when, ms in earlier fights, when it was beaten, when the pack was taken, by whom, last news]
    this.trav = {}; this.ctx.blockConcurrencyWhile(async () => { this.mon = await this.ctx.storage.get('mon') || {}; this.trav = await this.ctx.storage.get('trav') || {}; this.call = await this.ctx.storage.get('call') || null; for (const f of Object.values(this.roams)) { const o = await this.ctx.storage.get(f.k), t = o && (o.back || o); if (t > Date.now()) f.away(t, o.past); } });
  }
  // what is known of a student is kept on their connection, so it is still there after this has slept
  at(w) { return w.deserializeAttachment() || {}; }
  here(skip) { return this.ctx.getWebSockets().filter(w => w !== skip && w.readyState === 1 && this.at(w).id); }
  // the website's Play page shows the roaming boss's health. It only listens: it is nobody in the room, and what it sends is not read
  watching(id) { return this.ctx.getWebSockets().filter(w => { const v = this.at(w).watch; return v && w.readyState === 1 && (id == null || v === id); }); }
  // the teacher summons a boss: it takes the place of whichever is out, except in the middle of a fight. later: how long until it is there, ms
  summon(r, later = VISIT.lead) {
    if (Object.values(this.roams).some(f => f.on === 'fight')) this.wait = r;
    else { const from = Date.now() + later, f = this.roams[r]; this.wait = ''; this.ctx.storage.put('call', this.call = { r, from }); if (f.again(from)) this.ctx.storage.put(f.k, { back: from, past: f.past() }); }
    const s = JSON.stringify(this.calls()); for (const w of [...this.here(), ...this.watching()]) this.say(w, s);
  }
  calls() { return { k: 'rbv', now: Date.now(), call: this.call, wait: this.wait }; }
  say(w, o) { try { w.send(typeof o === 'string' ? o : JSON.stringify(o)); } catch (e) {} }
  card(a) { return { id: a.id, n: a.n, look: a.look, at: this.spot(a) }; }
  spot(a) { const m = [a.id, a.p, a.x, a.z, a.t, a.up, a.f, a.e ? a.e[0] : 0, a.w || 0]; if (a.h) m.push(a.h); return m; }
  async fetch(req) {
    if (req.headers.get('Upgrade') !== 'websocket') return new Response('Expected a WebSocket', { status: 426 });
    if (this.ctx.getWebSockets().length >= MAX_HERE) return new Response('Full', { status: 429 });
    const [client, server] = Object.values(new WebSocketPair());
    this.ctx.acceptWebSocket(server);
    server.serializeAttachment({ r: decodeURIComponent(new URL(req.url).pathname.split('/')[2]) });
    return new Response(null, { status: 101, webSocket: client });
  }
  async webSocketMessage(ws, msg) {
    if (typeof msg !== 'string' || msg.length > MAX_MSG) return;
    let x; try { x = JSON.parse(msg); } catch (e) { return; }
    const a = this.at(ws);
    if (!a.id) {
      if (a.boss && x && x.k === 'rbv' && typeof x.r === 'string' && Object.hasOwn(ROAMERS, x.r)) { const now = Date.now(); if (now - (this.called || 0) > 1000) { this.called = now; this.summon(x.r); } return; }
      if (!x || x.k !== 'hi' || a.busy) return;
      ws.serializeAttachment({ ...a, busy: 1 });
      // cls: a teacher's page. It only listens, like the Play page, and may summon a boss for that class (boss)
      const own = typeof x.cls === 'string', who = own ? await teacherOf(this.env, x.tok, x.cls).then(room => room && { room }).catch(() => null) : await whoIs(this.env, x.tok, x.as).catch(() => null);
      if (ws.readyState !== 1) return;   // they closed the page in the meantime: nobody would ever take them away again
      if (!who || who.room !== a.r) { try { ws.close(4003, 'not yours'); } catch (e) {} return; }
      if (x.watch || own) { const id = 'watch ' + crypto.randomUUID().slice(0, 8); ws.serializeAttachment({ r: a.r, busy: 1, watch: id, ...(own ? { boss: 1 } : {}) }); this.say(ws, this.calls()); for (const f of Object.values(this.roams)) f.state(id); return; }
      // one place per student: a second tab takes over
      for (const w of this.here(ws)) if (this.at(w).sid === who.sid) { this.gone(w); try { w.close(4001, 'opened again'); } catch (e) {} }
      const me = { r: a.r, id: crypto.randomUUID().slice(0, 8), sid: who.sid, n: who.name, look: this.look(x.look), p: '', x: 0, z: 0, t: 0, up: 0, f: 0 };
      ws.serializeAttachment(me);
      const all = this.here(ws);
      this.say(ws, { k: 'all', me: me.id, now: Date.now(), who: all.map(w => this.card(this.at(w))), mon: Object.keys(this.mon).map(k => this.monSpot(k)), tv: Object.keys(this.trav).map(k => this.travSpot(k)) });
      const s = JSON.stringify({ k: 'in', who: this.card(me) }); for (const w of all) this.say(w, s);
      this.say(ws, this.calls());
      for (const f of Object.values(this.roams)) f.meet(me.id, me.sid);
      this.pvp.meet(me.id);
      return;
    }
    // a browser sends 2 or 3 a second; anything far above that is dropped
    const now = Date.now(), b = this.rate.get(a.id) || { n: 20, t: now }; b.n = Math.min(20, b.n + (now - b.t) * .008); b.t = now; this.rate.set(a.id, b); if (b.n < 1) return; b.n--;
    if (Array.isArray(x)) {   // [place, x, z, their clock in ms, height above the ground, in battle, emote, which way they face, doors and gates they keep open: 'd3,gg1']
      const [p, X, z, t, up, f, e, w, h = ''] = x;
      if (typeof p !== 'string' || p.length > 24 || !num(X, 2e4) || !num(z, 2e4) || !num(t, 1e14) || !num(up || 0, 100) || !num(w || 0, 7) || typeof h !== 'string' || h.length > 80 || /[^\w,-]/.test(h)) return;
      const moved = p !== a.p, me = { ...a, p, x: X, z, t, up: up || 0, f: f ? 1 : 0, w: w || 0, h };
      if (HOLD.includes(e)) me.e = [e, X, z]; else if (me.e && (e || moved || Math.hypot(X - me.e[1], z - me.e[2]) > .3)) delete me.e;
      ws.serializeAttachment(me);
      const m = this.spot(me); if (EMOTES.includes(e)) m[7] = e;
      if (moved) {   // everyone hears who went where, and the student hears where the others in the new place are now
        this.news.delete(me.id); const s = JSON.stringify({ k: 'at', m: [m] }); for (const w of this.here(ws)) this.say(w, s);
        const there = this.here(ws).map(w => this.at(w)).filter(o => o.p === p); if (there.length) this.say(ws, { k: 'at', m: there.map(o => this.spot(o)) });
        return;
      }
      const old = this.news.get(me.id); if (old && old[7] && !m[7]) m[7] = old[7];
      this.news.set(me.id, m); this.timer ||= setTimeout(() => this.flush(), FLUSH);
    } else if (x && x.k === 'look') { const me = { ...a, look: this.look(x.look) }; ws.serializeAttachment(me); const s = JSON.stringify({ k: 'in', who: this.card(me) }); for (const w of this.here(ws)) this.say(w, s); }
    else if (x && x.k === 'now') this.say(ws, { k: 'now', now });   // what time it is here: the villagers go by it (rlLvTime in realm-live.js)
    else if (x && x.k === 'mon' && typeof x.m === 'string' && MON.test(x.m)) this.monster(a, x, now);
    else if (x && x.k === 'tv' && typeof x.t === 'string' && TRAV.test(x.t)) this.traveler(a, x, now);
    else if (x && x.k === 'co' && typeof x.s === 'string') this.coop.on(a.id, x);
    else if (x && ofTag(x.k)) { this.roams[ofTag(x.k)].say(a.id, { ...x, n: a.n, key: a.sid }); const fights = () => Object.values(this.roams).filter(f => f.on === 'fight');
      if (fights().length) this.beat ||= setInterval(() => { for (const f of fights()) f.tick(); if (!fights().length) { clearInterval(this.beat); this.beat = 0; } }, 200); }
    else if (x && x.k === 'pv' && typeof x.s === 'string') this.pvp.on(a.id, x);
    // one student looks at another's card: the question goes to that student's browser, and only an answer to a question comes back
    else if (x && x.k === 'see' && typeof x.id === 'string') { const w = this.here(ws).find(w => this.at(w).id === x.id); if (w) { if (this.asks.size > 500) this.asks.clear(); this.asks.set(a.id + ' ' + x.id, now); this.say(w, { k: 'ask', id: a.id }); } }
    else if (x && x.k === 'card' && typeof x.to === 'string') { const k = x.to + ' ' + a.id, t = this.asks.get(k); this.asks.delete(k); if (!t || now - t > ASK || !x.c || JSON.stringify(x.c).length > MAX_CARD) return; const w = this.here(ws).find(w => this.at(w).id === x.to); if (w) this.say(w, { k: 'card', id: a.id, c: x.c }); }
  }
  look(l) { try { const s = JSON.stringify(l); return l && typeof l === 'object' && s.length <= MAX_LOOK ? JSON.parse(s) : null; } catch (e) { return null; } }
  // a roaming monster: a student starts to fight it ('on'), beats it ('won') or loses ('lost'). While it is fought nobody else can take it;
  // beaten, it is gone for a while and comes back somewhere else. The first to say 'on' has it
  monster(a, x, now) {
    const [n = 0, by = '', , , end = 0, was] = this.mon[x.m] || [], busy = end > now, b = x.m[1] === 'r' && num(x.b, 5000) ? x.b : was;
    if (x.s === 'on') { if (busy || !num(x.x, 5000) || !num(x.z, 5000)) return; this.mon[x.m] = [n, a.id, x.x, x.z, now + FIGHT, was]; }
    else if (x.s === 'won' && (by === a.id || !busy)) this.mon[x.m] = [n + 1, '', 0, 0, now + AWAY(x.m), b];
    else if (x.s === 'lost' && by === a.id) this.mon[x.m] = [n, '', 0, 0, 0, b];
    else return;
    this.monTell([x.m]);
  }
  monSpot(k) { const [n, by, x, z, end, base] = this.mon[k], left = Math.max(0, end - Date.now()); return [k, n, left ? by : '', x, z, left, base]; }   // time left, as every clock is a little different
  monTell(L) { this.ctx.storage.put('mon', this.mon); const s = JSON.stringify({ k: 'mon', l: L.map(k => this.monSpot(k)) }); for (const w of this.here()) this.say(w, s); }
  // a traveler: a student starts to fight the bandit ('on'), beats it ('won'), loses or leaves ('lost'), or takes the pack of one who died ('got'). The first to say it has it.
  // Where the travelers are and when the bandit comes, the browsers work out by the clock
  traveler(a, x, now) {
    const o = this.trav[x.t] || ['', 0, 0, 0, 0, '', 0], [by, f, , won, got] = o, busy = by && now - f < FIGHT;
    if (won || got) return void this.say(this.here().find(w => this.at(w).id === a.id), { k: 'tv', l: [[x.t, ...o.slice(0, 6)]] });   // too late: they hear how it is
    if (x.s === 'on') { if (busy) return; if (by) o[2] += FIGHT; o[0] = a.id; o[1] = now; }
    else if (x.s === 'won') { if (busy && by !== a.id) return; o[0] = ''; o[1] = 0; o[3] = now; }
    else if (x.s === 'lost') { if (by !== a.id) return; o[2] += Math.min(FIGHT, now - f); o[0] = ''; o[1] = 0; }
    else if (x.s === 'got') { if (busy) return; o[4] = now; o[5] = a.id; }
    else return;
    o[6] = now; this.trav[x.t] = o; this.travTell([x.t]);
  }
  travSpot(k) { return [k, ...this.trav[k].slice(0, 6)]; }
  travTell(L) {
    const now = Date.now(), K = Object.keys(this.trav).sort((a, b) => this.trav[b][6] - this.trav[a][6]); K.forEach((k, i) => { if (!L.includes(k) && (i >= TRAVS || now - this.trav[k][6] > OLD)) delete this.trav[k]; });
    this.ctx.storage.put('trav', this.trav); const s = JSON.stringify({ k: 'tv', l: L.map(k => this.travSpot(k)) }); for (const w of this.here()) this.say(w, s);
  }
  flush() {
    this.timer = 0; const by = {}; for (const m of this.news.values()) (by[m[1]] ??= []).push(m); this.news.clear();
    for (const p in by) by[p] = JSON.stringify({ k: 'at', m: by[p] });
    for (const w of this.here()) { const s = by[this.at(w).p]; if (s) this.say(w, s); }
  }
  // 1000 and 1001: they left the Realm or closed the page. 4010: an update sent them out (rlLeaveLine in realm-leave.js). Anything else is a line that broke
  webSocketClose(ws, code) { this.gone(ws, code === 1000 || code === 1001, code === 4010); try { ws.close(code === 1005 || code === 1006 ? 1000 : code, 'bye'); } catch (e) {} }
  webSocketError(ws) { this.gone(ws); }
  gone(ws, left, sent) { const a = this.at(ws); if (!a.id) return; this.coop[left ? 'leave' : 'away'](a.id); for (const f of Object.values(this.roams)) f.leave(a.id, !left); this.pvp[sent ? 'sent' : left ? 'leave' : 'away'](a.id); ws.serializeAttachment({ r: a.r, busy: 1 }); this.news.delete(a.id); this.rate.delete(a.id); const s = JSON.stringify({ k: 'out', id: a.id }); for (const w of this.here(ws)) this.say(w, s);
    // whoever leaves in the middle of a fight lets the monster go
    const L = Object.keys(this.mon).filter(k => this.mon[k][1] === a.id); if (L.length) { for (const k of L) this.mon[k] = [this.mon[k][0], '', 0, 0, 0, this.mon[k][5]]; this.monTell(L); }
    const T = Object.keys(this.trav).filter(k => this.trav[k][0] === a.id), now = Date.now(); if (T.length) { for (const k of T) { const o = this.trav[k]; o[2] += Math.min(FIGHT, now - o[1]); o[0] = ''; o[1] = 0; o[6] = now; } this.travTell(T); } }
}
