/* Orcutt Above: two students against each other, live (the Realm's Live Arena, realm-pvp.js in the browser).

   The room (crew.js) hands every message that starts with k:'pv' to this. It finds an opponent, by queue or by
   invitation, gives both browsers the same teams and the same seed, and then passes on one move at a time.
   Both browsers work the whole battle out for themselves with the same engine and the same dice, so both must
   come to the same result. Before every move each says whose turn it is and sends a number made from everybody's
   health: if the two don't agree, the match is called off and changes nothing.
     - A move takes at most MOVE. Without one the champion strikes weakly; MISS of those in a row lose the match.
     - Whoever leaves, or shows no sign of life for REST, loses.
     - A line that breaks is not leaving: the place is kept for HOLD at a time, HOLDS in one match, and the other one sees it ('gap').
       Everything said to a student in a match is numbered (nr) and kept, so the page that comes back says how much it has heard
       ('back') and gets the rest, the result too, up to LAST after the end. Whoever doesn't come back keeps the rating, the other one wins.
       p.id is who they were when the match began, p.at the line they are on now.
     - A page that an update sends out has neither left nor lost its line: the match is called off for both at once ('update').
       The other page may hear of the update much later, or be back first, and must not win by that.
   Matches live in memory only: the timers keep the room awake, and one that is lost to a restart costs nobody anything. */
const MOVE = 62e3, REST = 60e3, FIRST = 120e3, ASK = 40e3, TEAMS = 15e3, MISS = 3, MAX_TEAM = 1200, HOLD = 30e3, HOLDS = 60e3, LAST = 60e3, AGAIN = 6e3;
const num = (v, a, b) => typeof v === 'number' && isFinite(v) ? Math.max(a, Math.min(b, v)) : a, whole = (v, a, b) => Math.round(num(v, a, b));

export class Pvp {
  // say(id, message) to one student; name(id) of whoever is here, or undefined; everyone(): the ids of all who are here; key(id): the student, whatever line they are on
  constructor(say, name, everyone, key) { this.say = say; this.name = name; this.everyone = everyone; this.key = key || (() => undefined); this.of = new Map(); this.lost = new Map(); this.line = new Map(); this.asks = new Map(); this.n = 0; }
  tell(id, o) { this.say(id, { k: 'pv', ...o }); }
  // to one of the two in a match, and kept for a page whose line is broken
  put(p, o) { o = { ...o, nr: p.log.length + 1 }; p.log.push(o); if (p.at) this.tell(p.at, o); }
  all(F, o) { for (const p of F.P) if (!p.gone) this.put(p, o); }
  // someone new is here: who is looking for a match?
  meet(id) { this.tell(id, { s: 'q', q: [...this.line.keys()] }); }
  on(id, x) {
    if (x.s === 'back') return this.back(id, x);
    const F = this.of.get(id), p = F && F.P.find(q => q.at === id);
    if (!F) {
      const L = this.lost.get(this.key(id)); if (L && /^(out|find|ask|in)$/.test(x.s)) { this.forget(L); this.part(L.F, L.p); }   // they have given up the match their line broke in
      const me = { id, r: whole(x.r, 0, 9999) };
      if (x.s === 'find') { const o = [...this.line.values()].find(o => o.id !== id && this.name(o.id) !== undefined); if (o) this.pair(o, me); else if (!this.line.has(id)) { this.line.set(id, me); this.queue(); } }
      else if (x.s === 'stop') { if (this.line.delete(id)) this.queue(); }
      else if (x.s === 'ask') this.ask(me, x.to);
      else if (x.s === 'un') this.drop(id);
      else if (x.s === 'in') { const a = this.asks.get(x.by); if (!a || a.to !== id) return this.tell(id, { s: 'late' }); this.pair(a.me, me); }
      else if (x.s === 'no') { const a = this.asks.get(x.by); if (a && a.to === id) { this.drop(x.by); this.tell(x.by, { s: 'no', id }); } }
      return;
    }
    if (x.s === 'out') return this.leave(id);
    if (x.s === 'team' && !F.on) { const t = this.team(x.t); if (!t) return this.end(F, 'void'); p.t = t; if (F.P.every(q => q.t)) this.start(F); return; }
    if (!F.on) return;
    if (x.s === 'rdy' && x.n === F.n + 1 && !F.open) { p.rdy = [x.w === 1 ? 1 : 0, whole(x.h, 0, 2 ** 32)]; if (F.P.every(q => q.rdy)) this.turn(F); }
    else if (x.s === 'see' && x.n === F.n && F.open && F.P[F.w] === p) this.put(F.P[1 - F.w], { s: 'see', n: F.n, i: whole(x.i, 0, 2) });
    else if (x.s === 'act' && x.n === F.n && F.open && F.P[F.w] === p) this.move(F, whole(x.i, -1, 2), whole(x.t, 0, 99), x.ok === 1 ? 1 : x.ok === 0 ? 0 : x.ok === 2 ? 2 : null);
    // the battle is over: both must say so
    else if (x.s === 'end' && !F.open) { p.end = [whole(x.w, 0, 2)]; const [a, b] = F.P; if (a.end && b.end) this.end(F, a.end[0] === b.end[0] ? a.end[0] : 'void'); }
  }
  team(t) { try { return Array.isArray(t) && t.length && t.length <= 4 && JSON.stringify(t).length <= MAX_TEAM ? t : null; } catch (e) { return null; } }
  queue() { const q = [...this.line.keys()]; for (const id of this.everyone()) this.tell(id, { s: 'q', q }); }
  ask(me, to) {
    this.drop(me.id); if (typeof to !== 'string' || to === me.id || this.name(to) === undefined) return;
    if (this.of.has(to)) return this.tell(me.id, { s: 'busy', id: to });
    if (this.line.has(to)) return this.pair(this.line.get(to), me);   // they are looking for a match anyway
    this.asks.set(me.id, { me, to, timer: setTimeout(() => { this.drop(me.id); this.tell(me.id, { s: 'no', id: to }); }, ASK) }); this.tell(to, { s: 'ask', by: me.id });
  }
  // takes back the invitation this student has sent
  drop(id) { const a = this.asks.get(id); if (!a) return; clearTimeout(a.timer); this.asks.delete(id); this.tell(a.to, { s: 'un', by: id }); }
  pair(a, b) {
    let q = false; for (const m of [a, b]) { q = this.line.delete(m.id) || q; this.drop(m.id); for (const [by, o] of this.asks) if (o.to === m.id) { this.drop(by); this.tell(by, { s: 'busy', id: m.id }); } } if (q) this.queue();
    const F = { id: ++this.n, P: [a, b].map(m => ({ ...m, at: m.id, key: this.key(m.id), log: [], held: 0, since: 0, n: this.name(m.id), t: null, rdy: null, miss: 0, end: null, gone: false })), on: false, open: false, n: 0, w: 0, timer: 0 };
    for (const p of F.P) this.of.set(p.id, F);
    this.all(F, { s: 'go', P: F.P.map(p => ({ id: p.id, n: p.n, r: p.r })) }); this.wait(F, TEAMS, () => this.end(F, 'void'));
  }
  wait(F, ms, f) { clearTimeout(F.timer); F.timer = setTimeout(() => { try { f(); } catch (e) { this.end(F, 'void'); } }, ms); }
  start(F) { F.on = true; this.all(F, { s: 'start', T: F.P.map(p => p.t), seed: crypto.randomUUID() }); this.rest(F, FIRST); }
  // both watch the last move; the next turn starts when both have seen it
  rest(F, ms = REST) { F.open = false; for (const p of F.P) p.rdy = null; this.quiet(F, ms); }
  quiet(F, ms) { this.wait(F, ms, () => { if (F.P.some(p => !p.at)) return this.quiet(F, AGAIN); const e = F.P.find(p => p.end); if (e) return this.end(F, e.end[0]); const L = F.P.filter(p => !p.rdy); this.end(F, L.length === 1 ? 1 - F.P.indexOf(L[0]) : 'void', 'quiet'); }); }
  turn(F) {
    const [a, b] = F.P.map(p => p.rdy); if (a[0] !== b[0] || a[1] !== b[1]) return this.end(F, 'void');
    F.n++; F.w = a[0]; F.open = true; this.all(F, { s: 'turn', n: F.n }); this.late(F, MOVE);
  }
  // no move in time. Someone whose line is broken may have sent one: they can say it again when they are back
  late(F, ms) { this.wait(F, ms, () => F.P[F.w].at ? this.move(F, -1, 0, null) : this.late(F, AGAIN)); }
  move(F, i, t, ok) {
    const p = F.P[F.w]; p.miss = i < 0 || ok == null ? p.miss + 1 : 0; this.rest(F);
    if (p.miss >= MISS) return this.end(F, 1 - F.w, 'idle');
    this.all(F, { s: 'act', n: F.n, i, t, ok });
  }
  // w: the winner's place in P, 2: a draw, 'void': it never happened
  end(F, w, why) { if (F.over) return; F.over = true; clearTimeout(F.timer); this.all(F, { s: 'over', w, ...why ? { why } : {} }); for (const p of F.P) if (this.of.get(p.at) === F) this.of.delete(p.at);
    for (const L of [...this.lost.values()]) if (L.F === F) { clearTimeout(L.timer); L.timer = setTimeout(() => this.forget(L), LAST); } }
  leave(id) {
    this.unline(id); const F = this.of.get(id); if (!F) return; this.of.delete(id); const p = F.P.find(p => p.at === id); p.at = null; p.gone = true; this.end(F, F.on ? 1 - F.P.indexOf(p) : 'void', 'left');
  }
  unline(id) { if (this.line.delete(id)) this.queue(); this.drop(id); for (const [by, a] of this.asks) if (a.to === id) { this.drop(by); this.tell(by, { s: 'no', id }); } }
  // an update sent this page out of the Realm (realm-leave.js)
  sent(id) { const F = this.of.get(id); if (F) { const p = F.P.find(p => p.at === id); this.of.delete(id); p.at = null; p.gone = true; this.end(F, 'void', 'update'); } this.unline(id); }
  // a line broke. Once both teams are there the place is kept for a while
  away(id) {
    const F = this.of.get(id), p = F && F.P.find(p => p.at === id), ms = p ? Math.min(HOLD, HOLDS - p.held) : 0; if (!F || !F.on || p.key === undefined || ms < 1e3) return F && F.on ? (this.unline(id), this.of.delete(id), p.at = null, this.part(F, p)) : this.leave(id);
    this.unline(id); this.of.delete(id); p.at = null; p.since = Date.now(); const L = { F, p }; this.lost.set(p.key, L);
    L.timer = setTimeout(() => { this.forget(L); this.part(F, p); }, ms); this.put(F.P[1 - F.P.indexOf(p)], { s: 'gap', on: 1, ms });
  }
  forget(L) { clearTimeout(L.timer); if (this.lost.get(L.p.key) === L) this.lost.delete(L.p.key); }
  // they don't come back. Nobody wins if the other one is away too, or if the match had not come to its first move
  part(F, p) { if (F.over) return; p.gone = true; const o = F.P[1 - F.P.indexOf(p)]; this.end(F, o.at && F.n ? F.P.indexOf(o) : 'void', 'away'); }
  // the same student on a new line. x.id: who they are in the match, x.nr: how much of it their page has heard
  back(id, x) {
    const L = this.lost.get(this.key(id)); if (!L || L.p.id !== x.id || this.of.has(id)) return this.tell(id, { s: 'none' });
    const { F, p } = L; this.forget(L); p.at = id; p.held += Date.now() - p.since; this.tell(id, { s: 'back' }); if (!F.over) this.of.set(id, F);
    for (const o of p.log.slice(whole(x.nr, 0, p.log.length))) this.tell(id, o);
    if (!F.over) this.put(F.P[1 - F.P.indexOf(p)], { s: 'gap', on: 0 });
  }
}
