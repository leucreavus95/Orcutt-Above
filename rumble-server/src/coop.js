/* Orcutt Above: two or three students against one boss (the Realm, realm-coop.js in the browser).

   The room (crew.js) hands every message that starts with k:'co' to this. It is the referee: who is in the fight,
   when a round starts and ends, how much of each root and of the boss is left. The browsers ask the questions and
   play the moves; each says what its own student did in the round, and everybody hears it at the same moment.

   Nobody can be carried: every student has a root that only their own hits can break, and the boss can't be hurt
   while a root lives.
     - Everyone picks a skill and answers a question at the same time. The round ends when all have answered, or
       after ROUND.
     - All right in one round: a combined attack on top.
     - A root broken early: right answers store power for the last attack (3 at most).
     - One root left: its student has LATE more rounds, then it withers and the others move on.
       The Colossus has a clock instead. His shell has one plate for each student. When all are broken he kneels for OPEN
       rounds and can be hurt, then the shell is whole again. If it still stands after SHELL rounds, he brings the mountain
       down, his own shell bursts with it, and he can be hurt for one round. A student who is left alone against him gets
       the combined attack's share on every right answer, or the shell would hardly ever break in time.
       The Leviathan has no shell, he has the sea. For UP rounds he swims on top, where his scales turn most of a hit away (ARMOR).
       Then he dives, and each student has a bell in the water that only they can ring: two answers, or three when they are
       wrong. When every bell rings he has to come up, belly first, and lies open for OPEN rounds. If one is still silent after
       UNDER rounds, he comes up by himself, under everybody, and is not open.
       Frostfang has the cold. Each student has a fire that only they can light, with two answers, or three when they are wrong.
       When every fire burns he chokes for OPEN rounds and can be hurt; a round in which all are right keeps the fires high, and he
       chokes one round longer (MORE times at most). Then he blows them all out. If a fire is still cold after COLD rounds, the
       avalanche comes, and all have to be lit again.
       The Gilded Arbiter works like Frostfang, with a scale for each student instead of a fire, and he has his law: the first
       pick of a round sets the skill (first, second or third) for everyone. Whoever then picks another one is guilty (g), and his
       Verdict hits them harder. Those who pick at the same moment (GRACE), or whose champion can't use that skill now (o), are not.
       The Eraser Wraith works like Frostfang too, with a page for each student. He wipes out what their champions know, and only a
       classmate's right answer writes that back. Every page counts that for its own student; w tells the others how many skills are missing.
       The Blank has three story pages (tale) that belong to everybody, and each page stops one of his tricks. A student picks the page to write in (b)
       and writes one line on each, with one right answer or two wrong ones; a page is full when it has a line from everyone. All three full: he
       reads. If they are not after COLD rounds, the Last Page comes, but what is written stays. p.L: a student's lines, 0 to 1 for each page;
       p.hp: how much of their own part is missing.
     - MISS rounds in a row without an answer: out. That root goes quiet. The same for a student who leaves.
     - A line that breaks is not leaving. The student's place is kept for HOLD, and the others see that they are being waited for. Everything
       that is said in a fight is numbered (nr) and kept until it is over, so the page that comes back says how much it has heard ('back')
       and gets the rest, the end of the fight too, up to LAST after it. In a fight a student keeps the id they began with; p.at is their line now.
   Roots and the boss go from 1 to 0. Fights live in memory only: the timers keep the room awake, and a fight that is
   lost to a restart costs nobody anything. */
const GRACE = 1500, TEAM = 3, ROUND = 52e3, REST = 45e3, LOBBY = 15 * 60e3, NEAR = 30, MISS = 3, LATE = 3, LONGEST = 30, MAX_TEAM = 1200, HOLD = 30e3, LAST = 2 * 60e3;
const HIT = [.35, .5], ALL = .12, BOSS = .75, BOSS_ALL = .25, STORE = .3;   // the most one hit takes (wrong, right); a combined attack; what a hit does to the boss; stored power
const num = (v, a, b) => typeof v === 'number' && isFinite(v) ? Math.max(a, Math.min(b, v)) : a, r4 = v => v < .03 ? 0 : Math.round(v * 1e4) / 1e4;   // a last splinter counts as gone

const KINDS = { g8: { boss: BOSS, all: BOSS_ALL }, e8: { boss: .31, all: .1, shell: 4, open: 2 }, t8: { boss: .17, all: .04, up: 2, under: 3, open: 2, armor: .4 },
  s8: { boss: .13, all: .035, cold: 3, open: 2, more: 2 }, l8: { boss: .13, all: .035, cold: 3, open: 2, more: 2, law: 1 },
  d8: { boss: .13, all: .035, cold: 3, open: 2, more: 2, names: 1 },
  a8: { boss: .17, all: .045, cold: 4, open: 2, more: 2, tale: 3 } };   // by the boss's place on the map

export class Coop {
  // say(id, message) to one student; name(id) of whoever is here, or undefined; where(id): {p: place, x, z, f: in another battle}; key(id): the student, whatever line they are on
  constructor(say, name, where, key) { this.say = say; this.name = name; this.where = where; this.key = key || (() => undefined); this.of = new Map(); this.lost = new Map(); this.n = 0; }
  all(F, o) { o = { k: 'co', ...o }; if (F.on) o.nr = F.log.push(o); for (const p of F.P) if (!p.gone && p.at) this.say(p.at, o); }
  on(id, x) {
    if (x.s === 'back') return this.back(id, x);
    const F = this.of.get(id), p = F && F.P.find(q => q.at === id);
    if (x.s === 'ask') return this.ask(id, x, F);
    if (x.s === 'in') return this.join(id, x, F);
    if (x.s === 'no') { for (const G of new Set(this.of.values())) if (G.id === x.id && G.asked.delete(id)) { this.all(G, { s: 'no', id, w: x.w ? 1 : 0 }); this.lobby(G); } return; }
    if (!F) return;
    if (x.s === 'out') return this.leave(id);
    if (x.s === 'go') { if (!F.on && F.P[0].id === id && F.P.length > 1) { if (this.met(F)) this.start(F); else this.say(id, { k: 'co', s: 'far' }); } return; }
    if (!F.on || p.out) return;
    if (x.s === 'rdy' && x.r === F.r && !F.open) { p.rdy = true; this.go(F); }
    else if (x.s === 'who' && x.r === F.r) { p.u = Math.floor(num(x.u, 0, 3)); this.all(F, { s: 'who', id: p.id, u: p.u, ...F.K.names ? { w: Math.floor(num(x.w, 0, 4)) } : {} }); }
    else if (x.s === 'q' && x.r === F.r && F.open && !p.a) {   // has a skill, reads the question now: the others see the clock
      const o = { s: 'q', id: p.id };
      if (F.K.law && !p.q && [0, 1, 2].includes(x.i)) { const t = F.call, now = Date.now(); o.i = x.i; if (!t) F.call = { i: x.i, now }; else if (t.i !== x.i && now - t.now > GRACE && x.o !== 1) o.g = p.g = 1; }
      if (F.K.tale && !F.last && p.hp > 0) o.b = this.page(F, p, x.b);
      p.q = true; this.all(F, o);
    }
    else if (x.s === 'a' && x.r === F.r && F.open && !p.a) {
      const ok = x.ok === 1 ? 1 : x.ok === 0 ? 0 : null;
      p.a = { ok, u: Math.floor(num(x.u, 0, 3)), i: Math.floor(num(x.i, -1, 2)), b: x.b, f: ok == null ? 0 : num(x.f, 0, HIT[ok]) };
      this.all(F, ok != null ? { s: 'did', id: p.id } : { s: 'did', id: p.id, no: 1 });
      if (F.P.every(q => q.out || q.a)) this.close(F);
    } else if (x.s === 'down') { this.drop(F, p, 'down'); }
  }
  // they meet in the world first. The page knows where the den is; here it only counts that they stand together
  met(F) { if (!this.where) return true; const [a, ...L] = F.P.map(p => this.where(p.id)); return [a, ...L].every(q => q && q.p === 'w' && !q.f && Math.hypot(q.x - a.x, q.z - a.z) <= NEAR); }
  // the page a student writes in: the one they picked, if their line is still missing there, or else the first one where it is
  page(F, p, b) { return Number.isInteger(b) && p.L[b] < 1 ? b : Math.max(0, p.L.findIndex(v => v < 1)); }
  team(t) { try { return Array.isArray(t) && t.length && t.length <= 4 && JSON.stringify(t).length <= MAX_TEAM ? t : null; } catch (e) { return null; } }
  member(id, t) { return { id, at: id, key: this.key(id), n: this.name(id), t, hp: 1, st: 0, miss: 0, ok: 0, tot: 0, a: null, out: false, quiet: false, gone: false, rdy: false }; }
  // the first invitation opens the group; anyone in it can invite more until it is full
  ask(id, x, F) {
    if (F && F.on) return;
    if (!F) { const t = this.team(x.t); if (!t) return; F = { b: Object.hasOwn(KINDS, x.b) ? x.b : 'g8', id: ++this.n + '-' + id, P: [this.member(id, t)], asked: new Set(), log: [], on: false, r: 0, boss: 1, late: null, last: false, timer: 0 }; this.of.set(id, F); this.wait(F, LOBBY, () => this.shut(F)); }
    if (x.to != null && this.name(x.to) !== undefined && x.to !== id) {
      if (this.of.has(x.to)) this.say(id, { k: 'co', s: 'busy', id: x.to });
      else if (F.P.length < TEAM) { F.asked.add(x.to); this.say(x.to, { k: 'co', s: 'ask', id: F.id, by: id, b: F.b }); }
    }
    this.lobby(F);
  }
  join(id, x, F) {
    if (F) { if (F.on) return; this.leave(id); }
    const G = [...new Set(this.of.values())].find(g => g.id === x.id), t = this.team(x.t);
    if (!G || G.on || !t || !G.asked.has(id) || G.P.length >= TEAM) return this.say(id, { k: 'co', s: 'late' });
    G.asked.delete(id); G.P.push(this.member(id, t)); this.of.set(id, G); this.lobby(G);
  }
  lobby(F) { if (!F.on) this.all(F, { s: 'lobby', b: F.b, P: F.P.map(p => p.id), asked: [...F.asked] }); }
  // invitations that nobody has answered yet, to a group that is gone or has begun
  unask(F, go) { for (const id of F.asked) this.say(id, { k: 'co', s: 'un', id: F.id, ...go ? { go: 1 } : {} }); F.asked.clear(); }
  shut(F) { this.unask(F); this.all(F, { s: 'shut' }); clearTimeout(F.timer); this.free(F); F.P = []; }
  wait(F, ms, f) { clearTimeout(F.timer); F.timer = setTimeout(() => { try { f(); } catch (e) { this.shut(F); } }, ms); }
  start(F) { F.on = true; F.K = KINDS[F.b]; F.sh = F.K.shell || 0; F.two = !!(F.K.up || F.K.cold); if (F.two) this.tide(F, {}, F.K.up ? 'up' : 'cold'); this.unask(F, true); this.all(F, { s: 'go', b: F.b, P: F.P.map(p => ({ id: p.id, n: p.n, t: p.t })) }); this.rest(F); }
  // everybody watches the round; the next one starts when all have seen it
  rest(F) { F.open = false; for (const p of F.P) p.rdy = false; this.wait(F, REST, () => this.go(F, true)); }
  go(F, late) {
    if (F.open || F.end || !late && !F.P.every(p => p.out || p.rdy)) return;
    F.r++; F.open = true; F.call = null; for (const p of F.P) { p.a = null; p.q = false; p.g = 0; }
    this.all(F, { s: 'r', r: F.r }); this.wait(F, ROUND, () => this.close(F));
  }
  close(F) {
    if (!F.open || F.end) return;
    F.open = false; const act = F.P.filter(p => !p.out), living = () => F.P.filter(p => p.hp > 0 && !p.quiet), n = act.length, was = new Set(living()), final = F.last;
    const every = n > 1 && act.every(p => p.a && p.a.ok === 1) && (final || !F.two && was.size > 0), hard = F.ph === 'up' ? F.K.armor : 1, H = [];
    for (const p of act) {
      const { ok = null, u = 0, i = -1, f = 0 } = p.a || {}, h = { id: p.id, ok, u, i, d: 0, x: 0, ...p.g ? { g: 1 } : {} }, more = n === 1 && (F.K.shell || final && F.two) && ok === 1;
      p.tot++; if (ok) p.ok++; if (ok == null) p.miss++; else p.miss = 0;
      if (final) { h.to = 'boss'; h.d = Math.min(F.boss, f * F.K.boss * (1 + STORE * p.st) * TEAM / n * hard + (more ? F.K.all * hard : 0)); F.boss = r4(F.boss - h.d); }
      else if (was.has(p) && F.K.tale) { const b = h.b = this.page(F, p, p.a && p.a.b); h.to = 'root'; h.l = p.L[b] = Math.min(1, p.L[b] + (ok == null ? 0 : ok ? 1 : .5)); p.hp = r4(1 - p.L.reduce((a, v) => a + v, 0) / p.L.length); }
      else if (was.has(p)) { h.to = 'root'; h.d = Math.min(p.hp, F.two ? ok == null ? 0 : HIT[ok] : f + (more ? ALL : 0)); p.hp = r4(p.hp - h.d); if (every) { h.x = Math.min(p.hp, ALL); p.hp = r4(p.hp - h.x); } }
      else if (ok) p.st = Math.min(3, p.st + 1);
      h.hp = p.hp; h.st = p.st; H.push(h);
    }
    let x = 0; if (every && final) { x = Math.min(F.boss, F.K.all * hard); F.boss = r4(F.boss - x); }
    const o = { s: 'hit', r: F.r, H, all: every ? 1 : 0, x, boss: F.boss };
    o.out = act.filter(p => p.miss >= MISS).map(p => { p.out = p.quiet = true; return p.id; });
    const left = living(), on = F.P.filter(p => !p.out);
    if (F.K.shell) { if (F.boss > 0 && on.length) this.shell(F, o, final, on, left); }
    else if (F.K.up) { if (F.boss > 0 && on.length) this.sea(F, o, left); }
    else if (F.K.cold) { if (F.boss > 0 && on.length) this.fires(F, o, left, act.every(p => p.a && p.a.ok === 1 && !p.g)); }
    else if (!final && left.length === 1 && on.length > 1) {
      if (F.late == null) o.late = F.late = LATE; else if (--F.late <= 0) { left[0].quiet = true; o.wither = left[0].id; } else o.late = F.late;
    }
    if (F.boss <= 0) F.end = 'win'; else if (!on.length || F.r >= LONGEST) F.end = 'lose';
    else if (!F.K.shell && !F.two && !living().length && !final) F.last = o.last = true;
    this.finish(F, o); this.all(F, o); if (F.end) this.over(F); else this.rest(F);
  }
  // the Colossus: whole shell, broken shell, whole again. o.fall: the mountain comes down now; o.raise: the shell is back; o.sh: rounds until the next blow
  shell(F, o, final, on, left) {
    if (final) { if (--F.open_ <= 0) { F.last = false; F.sh = F.K.shell; o.raise = 1; for (const p of on) { p.hp = 1; p.st = 0; } } }
    else if (!left.length) { F.last = o.last = true; F.open_ = F.K.open; }
    else if (--F.sh <= 0) { for (const p of left) p.hp = 0; o.fall = 1; F.last = o.last = true; F.open_ = 1; }
    o.sh = F.last ? 0 : F.sh; o.op = F.last ? F.open_ : 0;
  }
  // the Leviathan: on top ('up'), below ('under'), belly up ('open'). o.ph: what comes now; o.n: for how many rounds; o.fall: he came up uncalled
  sea(F, o, left) {
    if (F.ph === 'under' && !left.length) this.tide(F, o, 'open');
    else if (--F.n > 0) { o.ph = F.ph; o.n = F.n; }
    else { if (F.ph === 'under') o.fall = 1; this.tide(F, o, F.ph === 'up' ? 'under' : 'up'); }
  }
  // Frostfang: the fires are cold ('cold') or he chokes on them ('open'). o.keep: all were right, so he chokes on; o.fall: the avalanche
  fires(F, o, left, right) {
    if (F.ph === 'cold' && !left.length) { F.more = F.K.more; this.tide(F, o, 'open'); }
    else if (F.ph === 'open' && right && F.more > 0) { F.more--; o.keep = 1; o.ph = F.ph; o.n = F.n; }
    else if (--F.n > 0) { o.ph = F.ph; o.n = F.n; }
    else { const fall = F.ph === 'cold'; if (fall) o.fall = 1; this.tide(F, o, 'cold', fall && F.K.tale); }
  }
  // keep: what the students have done so far stays
  tide(F, o, ph, keep) {
    o.was = F.ph; o.ph = F.ph = ph; o.n = F.n = F.K[ph]; F.last = ph !== 'under' && ph !== 'cold';
    if (ph !== 'open' && !keep) for (const p of F.P) if (!p.out) { p.hp = 1; p.st = 0; if (F.K.tale) p.L = Array(F.K.tale).fill(0); }
  }
  finish(F, o) { if (F.end) { o.end = F.end; o.P = F.P.map(p => [p.id, p.ok, p.tot, p.out ? 1 : 0, p.n]); } }
  free(F) { for (const p of F.P) if (this.of.get(p.at) === F) this.of.delete(p.at); }
  // whoever has no line at the end can still come back for it
  over(F) { clearTimeout(F.timer); this.free(F); for (const [k, L] of this.lost) if (L.F === F) { clearTimeout(L.timer); L.timer = setTimeout(() => this.forget(k, L), LAST); } }
  forget(k, L) { if (this.lost.get(k) === L) this.lost.delete(k); }
  // someone can't go on: their whole team has fallen, or they left
  drop(F, p, why) {
    if (p.out && !p.gone) return;
    p.out = p.quiet = true; const o = { s: 'left', id: p.id, why };
    if (!F.P.some(q => !q.out)) { F.end = 'lose'; this.finish(F, o); this.all(F, o); return this.over(F); }
    // in the middle of a round the others are still answering: what this changes comes with the end of the round (close)
    if (!F.open && !F.last && !F.P.some(q => q.hp > 0 && !q.quiet)) { F.last = o.last = true; if (F.K.shell) o.op = F.open_ = F.K.open; if (F.two) { F.more = F.K.more; this.tide(F, o, 'open'); } }
    this.all(F, o);
    if (F.open) { if (F.P.every(q => q.out || q.a)) this.close(F); } else this.go(F);
  }
  leave(id) {
    const F = this.of.get(id); for (const G of new Set(this.of.values())) if (G.asked.delete(id)) this.lobby(G);
    if (!F) return; this.of.delete(id); const p = F.P.find(q => q.at === id);
    if (!F.on) { F.P = F.P.filter(q => q !== p); if (F.P.length) this.lobby(F); else { this.unask(F); clearTimeout(F.timer); } return; }
    this.part(F, p);
  }
  part(F, p, why = 'gone') { const was = p.out; p.gone = true; if (!was) this.drop(F, p, why); }
  // a line broke. In a fight the place is kept for a while; a group that hasn't begun goes on without them
  away(id) {
    const F = this.of.get(id), p = F && F.P.find(q => q.at === id); if (!F || !F.on || p.key === undefined) return this.leave(id);
    this.of.delete(id); p.at = null; const old = this.lost.get(p.key), L = { F, p }; if (old) clearTimeout(old.timer); this.lost.set(p.key, L);
    L.timer = setTimeout(() => { this.forget(p.key, L); if (!F.end) this.part(F, p, 'lost'); }, HOLD); if (!p.out) this.all(F, { s: 'gap', id: p.id, on: 1 });
  }
  // the same student on a new line. x.id: who they are in the fight, x.nr: how much of it their page has heard
  back(id, x) {
    const k = this.key(id), L = k === undefined ? null : this.lost.get(k); if (!L || L.p.id !== x.id || this.of.has(id)) return this.say(id, { k: 'co', s: 'none' });
    const { F, p } = L; clearTimeout(L.timer); this.lost.delete(k); p.at = id; if (!F.end) this.of.set(id, F);
    for (const o of F.log.slice(Math.floor(num(x.nr, 0, F.log.length)))) this.say(id, o);
    if (F.end) return; if (!p.out) this.all(F, { s: 'gap', id: p.id, on: 0 });
    if (F.open && !p.out && !p.a && p.ext !== F.r) { p.ext = F.r; this.wait(F, ROUND, () => this.close(F)); }   // they get the time for the question, once a round
  }
}
