/* crew-node.mjs: the live server's real room (rumble-server/src/crew.js) inside node, for tests with two students on one computer: no emulator, no wrangler.
   makeRoom({room:'K'}).join(id,name) -> a line {send(text), close(code), onmessage, onclose}. shift: ms by which the server's clock is ahead (globalThis.__crewShift) */
import {registerHooks} from 'node:module';
const D0=Date;globalThis.__crewShift=0;
registerHooks({resolve:(s,c,n)=>s==='cloudflare:workers'?{url:'data:text/javascript,export class DurableObject{constructor(c,e){this.ctx=c;this.env=e}}',shortCircuit:true}:n(s,c)});
Date.now=(now=>()=>now()+globalThis.__crewShift)(D0.now.bind(D0));
globalThis.WebSocketRequestResponsePair=class{};
const people={};const f0=globalThis.fetch;
globalThis.fetch=async(u,o)=>{const m=/documents\/(\w+)\/(\w+)/.exec(String(u));if(!m)return f0(u,o);const p=people[m[2]],v=m[1]==='sessions'?p&&{sid:p.id,cid:p.room}:m[1]==='classes'?{isle:m[2]}:m[1]==='students'?p&&{name:p.name}:null;
  return{ok:!!v,body:null,json:async()=>({fields:Object.fromEntries(Object.entries(v||{}).map(([k,x])=>[k,{stringValue:x}]))})}};
const{Crew}=await import('../../rumble-server/src/crew.js');
export function makeRoom({room='K'}={}){const L=new Set(),keep=new Map(),ctx={setWebSocketAutoResponse(){},getWebSockets:()=>[...L],acceptWebSocket(){},blockConcurrencyWhile:f=>f(),storage:{get:async k=>structuredClone(keep.get(k)),put:async(k,v)=>void keep.set(k,structuredClone(v)),delete:async k=>keep.delete(k)}};
  let crew=new Crew(ctx,{});
  return{keep,get crew(){return crew},sleep(){crew=new Crew(ctx,{})},   // the room forgets everything that isn't kept
    join(id,name){people[id]={id,name,room};let att={r:room};const line={onmessage(){},onclose(){},readyState:1,send(t){if(line.readyState!==1)return;if(t==='ping')return line.onmessage('pong');crew.webSocketMessage(w,t)},close(c=1006){if(line.readyState!==1)return;line.readyState=w.readyState=3;crew.webSocketClose(w,c);L.delete(w)}};
      const w={readyState:1,serializeAttachment:a=>{att=structuredClone(a)},deserializeAttachment:()=>structuredClone(att),send:t=>line.onmessage(t),close(c){if(w.readyState!==1)return;w.readyState=line.readyState=3;L.delete(w);line.onclose(c)}};L.add(w);return line},
    token:id=>'x.'+btoa(JSON.stringify({user_id:id}))+'.x'}}
