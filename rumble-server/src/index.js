/* Orcutt Above: Recess Rumble match server (Cloudflare Worker + Durable Object).

   One Durable Object per match. Every player's browser opens a WebSocket to
   wss://rumble.orcuttabove.com/m/<matchId>?u=<their uid>, and whatever one
   player sends (the host's scene, a guest's keys) is passed straight on to the
   others in the same match. Firebase still handles invites, start and end of
   match; this only carries the fast, many-times-a-second traffic, so if it's
   ever unreachable the game falls back to Firebase on its own.

   A match can also be run here rather than on a player's computer (room.js):
   then the players send only their keys and this sends everyone the scene.

   The match id is a random Firebase key that only the players know.        */
import { DurableObject } from 'cloudflare:workers';
import { Room } from './room.js';
export { Crew } from './crew.js';   // students seeing each other in the Realm

const ORIGINS = [/^https:\/\/(www\.)?orcuttabove\.com$/, /^https:\/\/leucreavus95\.github\.io$/, /^http:\/\/localhost(:\d+)?$/];
const MAX_PLAYERS = 6;          // 4 players plus room for a reconnect
const MAX_MSG = 64 * 1024;      // a scene update is a few KB

export class Match extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
    // keep-alive pings are answered without waking the object up
    this.ctx.setWebSocketAutoResponse(new WebSocketRequestResponsePair('ping', 'pong'));
    this.room = new Room({
      send: (uid, text) => { for (const w of this.ctx.getWebSockets()) if (this.uidOf(w) === uid) try { w.send(text); } catch (e) {} },
      all: text => { for (const w of this.ctx.getWebSockets()) try { w.send(text); } catch (e) {} },
      timer: (fn, ms) => { const id = setInterval(fn, ms); return () => clearInterval(id); },
    });
  }
  uidOf(w) { return (w.deserializeAttachment() || {}).u; }
  async fetch(req) {
    if (req.headers.get('Upgrade') !== 'websocket') return new Response('Expected a WebSocket', { status: 426 });
    const u = (new URL(req.url).searchParams.get('u') || '').slice(0, 64);
    // a player who reconnects replaces their old connection
    for (const w of this.ctx.getWebSockets()) if ((w.deserializeAttachment() || {}).u === u) try { w.close(1000, 'replaced'); } catch (e) {}
    if (this.ctx.getWebSockets().length >= MAX_PLAYERS) return new Response('Match is full', { status: 429 });
    const [client, server] = Object.values(new WebSocketPair());
    this.ctx.acceptWebSocket(server);
    server.serializeAttachment({ u });
    this.peers();
    this.room.join(u);
    return new Response(null, { status: 101, webSocket: client });
  }
  webSocketMessage(ws, msg) {
    if (typeof msg !== 'string' || msg.length > MAX_MSG) return;
    // messages for a match run here go to the game, not to the other players
    if (msg.charCodeAt(0) === 123) { let x = null; try { x = JSON.parse(msg); } catch (e) {} if (x && this.room.message(this.uidOf(ws), x)) return; }
    for (const w of this.ctx.getWebSockets()) if (w !== ws) try { w.send(msg); } catch (e) {}
  }
  webSocketClose(ws, code) { try { ws.close(code === 1005 ? 1000 : code, 'bye'); } catch (e) {} this.gone(ws); }
  webSocketError(ws) { this.gone(ws); }
  gone(ws) {
    this.peers(ws);
    const u = this.uidOf(ws);
    if (!this.ctx.getWebSockets().some(w => w !== ws && w.readyState === 1 && this.uidOf(w) === u)) this.room.leave(u);
  }
  // tell everyone who is on the fast lane, so senders know when Firebase can be skipped
  peers(skip) {
    const open = this.ctx.getWebSockets().filter(w => w !== skip && w.readyState === 1);
    const m = JSON.stringify({ k: 'peers', u: open.map(w => (w.deserializeAttachment() || {}).u) });
    for (const w of open) try { w.send(m); } catch (e) {}
  }
}

export default {
  async fetch(req, env) {
    const url = new URL(req.url), origin = req.headers.get('Origin') || '';
    const m = url.pathname.match(/^\/m\/([A-Za-z0-9_-]{6,64})$/);
    const r = url.pathname.match(/^\/r\/([A-Za-z0-9_-]{1,80})$/);
    if (r) return ORIGINS.some(o => o.test(origin)) ? env.CREW.get(env.CREW.idFromName(r[1]), { locationHint: 'wnam' }).fetch(req) : new Response('Not allowed', { status: 403 });
    if (!m) return new Response('Orcutt Above · Recess Rumble server is running.', { headers: { 'content-type': 'text/plain' } });
    if (!ORIGINS.some(r => r.test(origin))) return new Response('Not allowed', { status: 403 });
    // keep the match on the US west coast, near the school (wnam = western North America)
    return env.MATCH.get(env.MATCH.idFromName(m[1]), { locationHint: 'wnam' }).fetch(req);
  },
};
