/* Plays Class Pet Heist without a screen, as well as a beginner, a middle player and an expert would, and says how far each gets: node tools/heist/bot.mjs [games] [beginner|middle|expert] */
import{newGame,way,wayLength,NESTS,PADS,PETS,HOME,LOCKPAD,roomAt,goalOf,pay,seen}from'../../heist-rules.js';
export const SKILL={beginner:{slow:.55,care:.15,dash:.1,guard:.25,far:.3},middle:{slow:.28,care:.55,dash:.5,guard:.65,far:.8},expert:{slow:.1,care:.95,dash:1,guard:.95,far:1.2}};
const D=(a,b,x,z)=>Math.hypot(a-x,b-z);
export function think(G,Q){const m=G.me,S=Q.K;if((Q.t=(Q.t||0)-1/60)<=0||!Q.go){Q.t=S.slow*(.6+Q.r()*.8);Q.go=choose(G,Q)}
  const[tx,tz]=Q.go,[x,z]=way(m.x,m.z,tx,tz),dx=x-m.x,dz=z-m.z,l=Math.hypot(dx,dz);if(l<.12)return{mx:0,mz:0};const near=G.rivals.some(k=>k.mode==='chase'&&k.prey===m&&D(k.x,k.z,m.x,m.z)<2.6);
  return{mx:dx/l,mz:dz/l,dash:(near||Q.hunt)&&Q.r()<S.dash*.1}}
function choose(G,Q){const m=G.me,S=Q.K;Q.hunt=false;
  const thief=G.rivals.find(k=>!k.fly&&k.down<=0&&(k.bag.some(i=>i.from===0)||k.mode==='raid'&&k.target===0&&roomAt(k.x,k.z)===0)&&wayLength(m.x,m.z,k.x,k.z)<18);
  if(thief&&!m.bag.length){if(Q.last!==thief){Q.last=thief;Q.will=Q.r()<S.guard}if(Q.will){Q.hunt=true;return[thief.x+thief.vx*.2,thief.z+thief.vz*.2]}}else Q.last=null;
  if(m.bag.length>=G.cap()||m.bag.length&&(Q.r()<.7||G.rivals.some(k=>k.mode==='chase'))){const n=NESTS[0].findIndex((_,j)=>j<G.slots()&&!G.rooms[0].nest[j]);return NESTS[0][n<0?0:n]}
  // buy when it is close by, and what helps most
  const want=['shoes','nest','lock','shoes','goose','bag'].map(k=>[k,G.price(k)]).filter(([,p])=>p!==null&&p<=G.coins).sort((a,b)=>a[1]-b[1]);if(want.length&&(roomAt(m.x,m.z)===0||G.teach===4)&&G.time>8){const p=PADS.find(p=>p.k===want[0][0]);return[p.x+(m.pad===p.k&&m.bought?1.3:0),p.z-(m.pad===p.k&&m.bought?1.2:0)]}
  if(G.lv.lock&&G.gate<=0&&G.gateWait<=0&&roomAt(m.x,m.z)===0&&S.care>.4)return LOCKPAD;
  if(G.gold&&wayLength(m.x,m.z,G.gold.x,G.gold.z)<26)return[G.gold.x,G.gold.z];
  let best=null,bv=-1e9;for(let r=1;r<4;r++){const o=G.rivals[r-1],home=roomAt(o.x,o.z)===r;NESTS[r].forEach(([x,z],j)=>{const i=G.rooms[r].nest[j];if(!i)return;const d=wayLength(m.x,m.z,x,z),v=(i.k==='pet'?pay(i):[1,2.5,5.5,12,27][i.r]);const a=Math.atan2(z-o.z,x-o.x)-o.face,off=Math.abs(Math.atan2(Math.sin(a),Math.cos(a)));let risk=home?1.2:0;if(home&&D(o.x,o.z,x,z)<G.sight()&&off<.8&&seen(o.x,o.z,x,z))risk=6;
    const s=v**S.far*8/(d+wayLength(x,z,...HOME)+6)-risk*S.care*.5+Q.r()*(1-S.care)*2;if(s>bv){bv=s;best=[x,z]}})}
  if(best&&S.care>.4&&!m.bag.length){const r=roomAt(best[0],best[1]),o=G.rivals[r-1];// waits at the door until the owner looks away
    if(roomAt(m.x,m.z)!==r&&D(m.x,m.z,best[0],best[1])<9&&roomAt(o.x,o.z)===r){const a=Math.atan2(best[1]-o.z,best[0]-o.x)-o.face;if(Math.abs(Math.atan2(Math.sin(a),Math.cos(a)))<.9&&D(o.x,o.z,...best)<G.sight()&&Q.r()<S.care)return[m.x,m.z]}}
  return best||HOME}
export function play(name,rnd,teach=false){const G=newGame(rnd),Q={K:SKILL[name],r:rnd};G.start(teach);let n=0;while(G.phase==='run'&&n++<60*60*30){G.step(1/60,think(G,Q));G.events.length=0;if(!Number.isFinite(G.me.x+G.rivals[0].x))throw Error('lost')}return G}
const count=+process.argv[2]||30;for(const k of process.argv[3]?[process.argv[3]]:Object.keys(SKILL)){const l=[];let s=5;const rnd=()=>(s=s*16807%2147483647)/2147483647;const t=Date.now();for(let i=0;i<count;i++)l.push(play(k,rnd));l.sort((a,b)=>a.earned-b.earned);const q=f=>l[Math.floor(f*(count-1))];console.log(k.padEnd(9),'half get',q(.5).earned,'points, day',q(.5).day,'| weakest',q(.1).earned,'best',q(.9).earned,'day',q(.9).day,'| minutes',(l.reduce((a,g)=>a+g.t,0)/count/60).toFixed(1),'| stolen',(l.reduce((a,g)=>a+g.stolen,0)/count).toFixed(1),'caught',(l.reduce((a,g)=>a+g.caught,0)/count).toFixed(1),'you were caught',(l.reduce((a,g)=>a+g.tagged,0)/count).toFixed(1),'pets lost',(l.reduce((a,g)=>a+g.lostPets,0)/count).toFixed(1),'| lost on day',[1,2,3,4,5,6,7,8,9,10].map(d=>l.filter(g=>g.day===d).length).join(' '),(Date.now()-t)+'ms');console.log('  levels',JSON.stringify(q(.5).lv),'today',q(.5).today,'of',goalOf(q(.5).day))}
