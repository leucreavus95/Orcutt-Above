/* One Recess Rumble match running on the server (or one of Class Pet Heist,
   which plays by heist-rules.js and answers to the same calls).

   The players' screens connect to the match's Durable Object. When the player
   who sent the challenge says "start", the game (the same code as the game
   page, built into game.gen.js) runs here 60 times a second. Each player's
   screen sends only its keys; this sends everyone the whole scene 30 times a
   second. Nobody's own computer has to run the match, so nobody is a round
   trip behind anybody else. */
import { createGame, GAME_VERSION } from './game.gen.js';
import { runMatch } from '../../heist-rules.js';   // Class Pet Heist: the same rules as on the page

const STEP_MS = 1000 / 60;
const GONE_MS = 6000;        // a player away this long has left: the computer plays for them
const IDLE_MS = 20000;       // nobody connected this long: stop the match

export class Room {
  // out.send(uid, text), out.all(text), out.timer(fn, ms) -> stop()
  constructor(out) {
    this.out = out;
    this.game = null;
    this.away = {};          // uid -> when their connection dropped
    this.connected = new Set();
  }
  get running() { return !!this.game; }
  join(uid) {
    this.connected.add(uid); delete this.away[uid];
    if (this.game) { this.out.send(uid, this.startedMsg()); if (this.slotOf[uid]) this.game.back(this.slotOf[uid]); }
  }
  leave(uid) { this.connected.delete(uid); if (this.game) this.away[uid] = Date.now(); }
  startedMsg() { return JSON.stringify({ k: 'started', v: GAME_VERSION, mode: this.mode, game: this.kind }); }
  // a message from a player: true if it was for the game (so it is not passed on)
  message(uid, x) {
    if (x.k === 'start') { this.start(x); return true; }
    if (x.k === 'stop') { if (this.game && this.slotOf[uid] === 'a') this.stop(); return true; }   // the challenger's computer is running it after all
    if (!this.game) return false;
    if (x.k === 'i' && typeof x.v === 'string' && x.slot && this.slotOf[uid] === x.slot) {
      const ch = this.ch;
      if (x.v !== ch.ins[x.slot]) { ch.insAt[x.slot] = this.clock(); ch.ins = Object.assign({}, ch.ins, { [x.slot]: x.v }); }
      return true;
    }
    if (x.k === 'i' || x.k === 's') return true;   // nothing else drives a server-run match
    return false;
  }
  start(x) {
    if (this.game) { this.out.all(this.startedMsg()); return; }
    const roster = Array.isArray(x.roster) ? x.roster.slice(0, 4) : null;
    if (!roster || !roster.length) return;
    const two = x.mode === '2v2', heist = x.game === 'heist3d';
    const clean = roster.map(r => ({ slot: String(r.slot || '').slice(0, 2), team: r.team === 'blue' ? 'blue' : 'red', uid: r.ai ? null : String(r.uid || '').slice(0, 64), ai: !!r.ai }));
    this.slotOf = {};
    clean.forEach(r => { if (r.uid) this.slotOf[r.uid] = r.slot; });
    const t0 = Date.now();
    this.clock = () => Date.now() - t0;
    this.ch = { goneUids: {}, ins: {}, insAt: {}, state: v => this.out.all(JSON.stringify({ k: 's', v })) };
    const red = clean.find(r => r.slot === 'a') || {}, blue = clean.find(r => r.slot === 'b') || {};
    const bridge = two ? { server: true, slot: 'srv', mode: '2v2', players: clean, ch: this.ch }
      : { server: true, slot: 'srv', role: 'a', red: { uid: red.uid }, blue: { uid: blue.uid }, ch: this.ch };
    try { this.game = heist ? runMatch(this.ch, clean) : createGame(bridge, this.clock); } catch (e) { this.game = null; this.out.all(JSON.stringify({ k: 'nostart', why: String(e && e.message || e).slice(0, 200) })); return; }
    this.kind = heist ? 'heist3d' : 'soccer3d';
    this.mode = heist ? 'heist' : two ? '2v2' : '1v1';
    this.overAt = 0; this.idleAt = 0;
    this.stopTimer = this.out.timer(() => this.tick(), STEP_MS);
    this.out.all(this.startedMsg());
  }
  tick() {
    const now = Date.now();
    try { this.game.tick(this.clock()); } catch (e) { this.stop(); return; }
    for (const u in this.away) if (now - this.away[u] > GONE_MS) { delete this.away[u]; if (this.slotOf[u]) this.game.left(this.slotOf[u]); }
    if (this.game.over) { this.overAt = this.overAt || now; if (now - this.overAt > 8000) this.stop(); }
    if (!this.connected.size) { this.idleAt = this.idleAt || now; if (now - this.idleAt > IDLE_MS) this.stop(); } else this.idleAt = 0;
  }
  stop() { if (this.stopTimer) this.stopTimer(); this.stopTimer = null; this.game = null; }
}
