/* ================================================================
   TRAVELERS WITH PACKS, AND THE BANDIT (Albert, Dec 25, 2026: "Have them carrying packs to and from each
   town. They can be attacked [...] and a player can choose to help them, or let them die. [...] If they die,
   the user can steal the pack from the ground"; "we could make a bandit/thief monster"; "a stealth option,
   to justify the appearance").
   Two or three walk each way of realm-routes.js, from town to town and back. On every third way a bandit who was
   invisible until then steps in front of one: they hit each other, the health bar over the traveler goes down,
   and after LIFE seconds the traveler falls and the pack lies on the road for LIES seconds.
   Every student sees the same: who walks where, and where and when the bandit comes, follows from the shared clock
   and dice (realm-same.js). Only what students do is told around, through the live server (realm-travelers.js):
   who fights the bandit (the health stands still meanwhile), who won, and who took the pack.
     A   scene, me, camera, people (makeWorkers().people), kit, figure, enemyModel, modelAnim, modelTurn, swords, shy, ground, room, students(),
         others(), now(), looks, locked(x,z), level(x,z), land(x,z), door (B.trav), quiet(): the student is busy, say, hear, mates()
   A person's key is 'way lane - how manyth': '02-3489' */
import * as THREE from './three.module.min.js';
import {dice,around,pass,turnTo} from './realm-same.js?v=0';
import {ROUTES} from './realm-routes.js?v=0';
const STEP=1.35,REST=6,LONG=200,BODY=84,LIVE=62,TRIPS=3;   // metres a second, seconds in a town; on ways longer than LONG metres there are three lanes, else two; where they get a body, and where it moves; on every so many trips a bandit waits
const LOOM=1,GAP=1.24,DART=.28,BACK=.17,STICK=.35,FIRST=1.1,BLOW=1.5,BLOWS=30,LIFE=FIRST+(BLOWS-1)*BLOW;   // seconds for the bandit to come out of hiding; how far apart they fight; how far the bandit darts in for a blow, and how far the stick knocks him back; when in each beat the stick lands; when the first blow lands and how often, and how many the traveler can take
const THANKS=4,LIES=180,FALL=.9,DROP=.3,LEFT=7,FIGHT=15*60;   // seconds: they get their breath back; how long the pack lies there; the fall, and when in it the pack slips off the back; when the body is gone; how long somebody's fight holds everything
const LANE=.5,SIGHT=5.5,WIDE=1.3,APART=8,AFTER=240,TRIES=6,ENDS=3,BY=.95,TIGHT=.82,NEXT=1.8,CORNER=.8,SHY=1.3,EASY=.8;   // metres: how far right of the middle they walk, from how far off they go round a monster or an attack, and how wide; two attacks closer together than APART are at least AFTER seconds apart; how many places are tried for that; over how many metres they turn off to their place in a town; how far round a student; how much closer to all of them where it is narrow; metres a second to the side at most, out and back; how far before and after a corner the lane turns; how near something has to be to be right beside them
const ease=x=>x*x*(3-2*x),clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),lerp=(a,b,k)=>a+(b-a)*k;
export function makeCaravan(A){
  const{me,people:P,kit}=A,near=new Map(),mod=(n,m)=>((n%m)+m)%m;let scan=0;
  // the ways, and who walks them: each town gives half of the people of every way that begins or ends there
  const given={},ways=ROUTES.map((R,r)=>{const p=[];let len=0;for(let i=0;i<R.way.length;i+=2)p.push([R.way[i],R.way[i+1]]);for(let i=1;i<p.length;i++)len+=Math.hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]);
    const lanes=len>LONG?3:2,looks=[];for(const t of[R.from,R.to]){const L=(A.looks[t]||[]).slice(8),n=given[t]||0;for(let i=0;i<lanes;i++)looks.push(L.length?L[(n+i)%L.length].look:null);given[t]=n+lanes}
    return{r,p,back:p.slice().reverse(),len,lanes,looks,slot:len/STEP+REST,spots:R.spots,wait:R.wait}});
  // the g-th person of lane l on the way W: the trips they make, and where on the last one the bandit waits (d metres from where that trip starts)
  const lap=(W,l)=>l*2*W.slot/W.lanes+dice('lane',W.r,l)*20,known=new Map();
  // Everyone would find the same place again and again, and the packs would lie on top of each other. So whoever comes later in this order looks for another place, or walks on in peace
  const person=(W,l,g)=>{const key=W.r+''+l+'-'+g;let q=known.get(key);if(q)return q;const first=g*TRIPS,last=first+TRIPS-1;known.set(key,q={key,W,l,first,last,look:W.looks[l*2+mod(g,2)]||W.looks[0],d:-1,t:0,x:0,z:0});
    for(let i=0;i<TRIES&&W.spots.length;i++){const s=W.spots[dice(...(i?['bandit',W.r,l,g,i]:['bandit',W.r,l,g]))*W.spots.length|0],d=mod(last,2)?W.len-s:s,p=P.along(W.p,s),t=last*W.slot+lap(W,l)+d/STEP;if(crowded(W,l,p,t))continue;q.d=d;q.t=t;q.x=p.x;q.z=p.z;break}
    return q};
  const crowded=(W,l,p,t)=>{for(const V of ways){if(V.r>W.r)break;for(let m=0;m<(V.r<W.r?V.lanes:l);m++){const g=Math.floor((t-lap(V,m))/V.slot/TRIPS);for(let k=g-1;k<=g+1;k++){const o=person(V,m,k);if(o.d>=0&&Math.abs(o.t-t)<AFTER&&(o.x-p.x)**2+(o.z-p.z)**2<APART*APART)return true}}}return false};
  const trip=(W,l,t)=>Math.floor((t-lap(W,l))/W.slot),begins=(q,n)=>n*q.W.slot+lap(q.W,q.l);
  // how the shared book (realm-travelers.js) changes it. In seconds
  const rec=(q,t)=>{const R=A.door&&A.door.of(q.key);if(!R)return null;const on=R.by&&t-R.f/1000<FIGHT;return{by:on?R.by:'',mine:on&&R.mine,held:(R.held||0)/1000+(R.by?Math.min(FIGHT,Math.max(0,t-R.f/1000)):0),won:R.won?R.won/1000:0,got:R.got?R.got/1000:0}};

  /* where q is at the time t and what happens there. st: walk, rest, wait (in a town, until the first trip begins), fight, held (a student fights the bandit), thanks, dead, or
     null: not there any more. foe: how much of the bandit can be seen. e: how long they have been fighting, q: since they fell */
  function state(q,t,S){const W=q.W,n=clamp(trip(W,q.l,t),q.first,q.last),b=begins(q,n),s=t-b;S.n=n;S.foe=0;S.hp=1;S.by='';S.mine=false;S.e=S.q=0;S.way=mod(n,2)?W.back:W.p;
    if(s<0){S.st='wait';S.d=0;return S}
    let d=s*STEP;if(n===q.last&&q.d>=0){const u=s-q.d/STEP,R=u>-LOOM?rec(q,t):null;S.foe=clamp((u+LOOM)/LOOM,0,1);
      if(u>=0){d=q.d;let e=u-(R?R.held:0);S.by=R?R.by:'';S.mine=!!(R&&R.mine);
        if(R&&R.won){const a=t-R.won;S.hp=hpAt(e-a);S.foe=clamp(1-a/.7,0,1);if(a<THANKS){S.st='thanks';S.d=d;S.a=a;return S}d+=(a-THANKS)*STEP}
        else{S.d=d;S.e=e;if(e<LIFE){S.hp=hpAt(e);S.st=S.by?'held':'fight';return S}
          S.q=e-LIFE;S.hp=0;S.foe=clamp(1-(S.q-1.7)/.9,0,1);S.st=S.q>LEFT&&(S.q>LIES||R&&R.got)?null:'dead';S.pack=S.q>DROP&&S.q<LIES&&!(R&&R.got);return S}}}
    S.d=Math.min(d,W.len);S.st=d<W.len?'walk':'rest';if(d>W.len+(n===q.last&&q.d>=0?600:REST+1)*STEP)S.st=null;return S}
  const hpAt=e=>1-clamp(Math.floor((e-FIRST)/BLOW)+1,0,BLOWS)/BLOWS;
  const far2=(x,z)=>{const a=x-me.x,b=z-me.z;return a*a+b*b},unseen=(x,z)=>{const a=x-A.camera.position.x,b=z-A.camera.position.z;return a*Math.sin(A.camYaw())+b*Math.cos(A.camYaw())>0};   // behind the camera

  /* ---------- who is near ---------- */
  const T0={};
  function look(t){if(known.size>3000)known.clear();const seen=new Set();for(const W of ways)for(let l=0;l<W.lanes;l++){const g=Math.floor(trip(W,l,t)/TRIPS);
      // the next one waits in the town from the time the last one was attacked; and whoever was helped comes late
      for(let k=g+1;k>g-6;k--){const q=person(W,l,k);if(k>g){const p=person(W,l,g);if(t<begins(p,p.last)+p.d/STEP)continue}else if(k<g-1&&!(A.door&&A.door.of(q.key)))continue;
        const S=state(q,t,T0);if(!S.st)continue;const p=P.along(S.way,S.d),d=far2(p.x,p.z);if(d>BODY*BODY)continue;seen.add(q.key);if(near.has(q.key))continue;
        if((S.st==='wait'||S.st==='rest'&&k<g)&&d<45*45&&!unseen(p.x,p.z)&&!S.foe)continue;   // nobody comes out of nowhere in front of a student
        near.set(q.key,{q,key:q.key,job:'road',look:q.look,x:p.x,z:p.z,rot:p.rot,i:W.r*3+l,speed:0,sx:0,sz:0,off:0,past:0,tight:false,ax:0,az:0,side:0,way:0,turns:0,shut:false,placed:false,at:t,S:{},hp:1,up:1})}}
    for(const w of near.values())if(!seen.has(w.key)&&(!w.S.st||far2(w.x,w.z)>(BODY+8)**2))drop(w)}
  function drop(w){P.bare(w);if(w.foe){A.scene.remove(w.foe.g);if(w.foe.mats)for(const m of w.foe.mats){m.material.dispose();m.userData.front.material.dispose()}}if(w.bar)A.scene.remove(w.bar.s);if(w.bag){P.unload(w.bag.g);A.scene.remove(w.bag.ring)}near.delete(w.key)}

  /* ---------- the bandit ---------- */
  const KIND={id:'cap_bandit',clip:'slash',hit:.3,tall:1.55};   // hit: how far through the clip the blow lands
  function foe(w){const f=w.foe={g:A.figure(KIND.tall),x:0,z:0,k:0,mats:null,placed:false};f.g.visible=false;A.enemyModel(f.g,KIND,KIND.tall,A.land(w.x,w.z)||'g');A.scene.add(f.g);return f}
  // out of hiding: first only a shimmer in the air, then all of it. Each bandit has a material of its own, or another one far away would make this one fade.
  // front: the same body, drawn first and only into the depth, so nothing behind his outside shows through while he fades
  function show(f,k,now){if(!f.mats){const M=f.g.userData.model;if(!M)return;f.mats=[];M.piv.traverse(m=>{if(m.isMesh)f.mats.push(m)});for(const m of f.mats){m.material=m.material.clone();m.material.transparent=true;const o=m.userData.front=m.clone();o.material=m.material.clone();o.material.colorWrite=false;o.castShadow=o.receiveShadow=false;o.renderOrder=m.renderOrder-1;m.parent.add(o)}}
    const a=k>=1?1:k<.45?k/.45*.22+.06*Math.sin(now*.03):.22+.78*ease((k-.45)/.55);if(a===f.a)return;f.a=a;for(const m of f.mats){m.material.opacity=Math.max(0,a);m.castShadow=a>.6;m.userData.front.visible=a<1}}
  const knock=e=>{if(e<-.07)return 0;const v=mod(e+.07,BLOW);return v<.1?ease(v/.1):1-ease(clamp((v-.32)/.3,0,1))};   // back as the stick comes down, and forward again
  function stepFoe(w,dt,now){const S=w.S,near0=S.foe>0||(S.st==='walk'&&w.q.d>=0&&S.n===w.q.last&&w.q.d-S.d>0&&w.q.d-S.d<30);if(!near0){if(w.foe){A.swords(w.foe,false);w.foe.g.visible=false;w.foe.placed=false}return}
    const f=w.foe||foe(w),p=P.along(S.way,w.q.d+GAP),M=f.g.userData.model,u=mod(S.e-FIRST+BLOW/2,BLOW)-BLOW/2,dart=S.st==='fight'&&S.e>.2?DART*(u<0?ease(clamp(1+u/.3,0,1)):1-ease(clamp((u-.12)/.5,0,1)))-BACK*knock(S.e-STICK):0;f.x=p.x;f.z=p.z;
    {const x=p.x-Math.sin(p.rot)*dart,z=p.z-Math.cos(p.rot)*dart;f.g.position.set(x,A.ground(x,z),z)}f.g.visible=S.foe>0;f.placed=S.foe>.4&&!!M;show(f,S.foe,now);
    if(!M||!f.g.visible){if(M)M.yaw=p.rot+Math.PI;return}
    if(S.foe>.05&&!f.dust&&S.st!=='thanks'&&S.st!=='dead'){f.dust=true;if(S.e<1)puff(f.x,f.z,7)}
    let to=p.rot+Math.PI;if(S.st==='held'){const o=S.mine?me:A.mate(S.by);if(o)to=Math.atan2(o.x-f.x,o.z-f.z)}else if(w.g)to=Math.atan2(w.x-f.x,w.z-f.z);M.yaw+=Math.atan2(Math.sin(to-M.yaw),Math.cos(to-M.yaw))*Math.min(1,dt*6);
    // each blow of the clip lands exactly when the traveler loses health
    const act=M.A[KIND.clip],c=act&&act.getClip().duration,s=S.e-FIRST+KIND.hit*(c||1),b=s%BLOW;
    if(S.st==='fight'&&c&&s>=0){A.modelAnim(M,KIND.clip,0);act.time=Math.min(c*.999,b*Math.max(1,c/BLOW))}else A.modelAnim(M,'pose',1);
    A.modelTurn(M,dt);M.mx.update(dt);A.swords(f,S.st==='held',Math.sqrt(far2(f.x,f.z)),now,S.by)}
  const at3=new THREE.Vector3();function puff(x,z,n,c='#cbbf9f'){if(far2(x,z)<50*50)for(let i=0;i<n;i++){const a=i*2.4;kit.chips(at3.set(x+Math.sin(a)*.35,A.ground(x,z)+.15+.12*i,z+Math.cos(a)*.35),c,2,1.5,.045)}}

  /* ---------- the health bar ---------- */
  function bar(w,dm){const S=w.S,on=(S.st==='fight'||S.st==='held'||S.st==='thanks'&&S.a<2.5||S.st==='dead'&&S.q<1.2)&&dm<70&&w.g&&w.g.visible;if(!on){if(w.bar)w.bar.s.visible=false;return}
    if(!w.bar){const c=document.createElement('canvas');c.width=256;c.height=76;const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;const s=A.shy(new THREE.Sprite(new THREE.SpriteMaterial({map:t,transparent:true,depthTest:false})),false);s.renderOrder=6;s.center.set(.5,0);w.bar={c,t,s,hp:-1};A.scene.add(s)}
    const B=w.bar;if(B.hp!==S.hp){B.hp=S.hp;const x=B.c.getContext('2d');x.clearRect(0,0,256,76);x.font='800 27px system-ui,sans-serif';x.textAlign='center';x.lineJoin='round';x.lineWidth=7;x.strokeStyle='rgba(10,14,24,.9)';x.strokeText('Traveler',128,29);x.fillStyle='#fff';x.fillText('Traveler',128,29);
      x.fillStyle='rgba(10,14,24,.9)';x.beginPath();x.roundRect(18,42,220,28,14);x.fill();if(S.hp>0){x.fillStyle=S.hp>.5?'#5fce6c':S.hp>.25?'#f0b429':'#e4523c';x.beginPath();x.roundRect(23,47,Math.max(18,210*S.hp),18,9);x.fill();x.fillStyle='rgba(255,255,255,.28)';x.beginPath();x.roundRect(28,49,Math.max(8,200*S.hp),5,3);x.fill()}B.t.needsUpdate=true}
    // 104 points wide from close by, on every screen, so the name can be read on a small phone too. It shrinks from 14 m on
    const c=A.camera,far=Math.hypot(c.position.x-w.x,c.position.z-w.z),wide=104*Math.min(1,14/Math.max(1,dm)),k=Math.max(1.15,dm*.075,wide/innerHeight*2*far*Math.tan(c.fov*Math.PI/360));B.s.visible=true;B.s.scale.set(k,k*76/256,1);B.s.position.set(w.x,A.ground(w.x,w.z)+1.86,w.z)}

  /* ---------- the pack on the ground ---------- */
  function bag(w,now){const S=w.S,on=S.st==='dead'&&S.pack;if(!on){if(w.bag){w.bag.g.visible=w.bag.ring.visible=false}return}
    if(!w.bag){const a=w.rot+([1.9,-1.9,1.2,-1.2].find(a=>A.room(w.x+Math.sin(w.rot+a)*.8,w.z+Math.cos(w.rot+a)*.8,.9))||1.9),x=w.x+Math.sin(a)*.8,z=w.z+Math.cos(a)*.8,g=P.goods('road'),ring=new THREE.Mesh(new THREE.RingGeometry(.5,.62,30).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({color:'#ffd96a',transparent:true,opacity:.7,depthWrite:false}));A.scene.add(g,ring);w.bag={g,ring,x,z,a}}
    const b=w.bag,k=clamp((S.q-DROP)/.42,0,1),o=w.from;b.g.visible=true;b.ring.visible=S.q>1.4;b.g.position.set(b.x,P.flat(b.g,b.x,b.z),b.z);if(o&&k<1){b.g.position.lerpVectors(o,b.g.position,k).y=lerp(o.y,P.flat(b.g,b.x,b.z),k*k);const e=.2*Math.sin(k*Math.PI)*Math.sign(Math.sin(b.a-w.rot));b.g.position.x+=Math.cos(w.rot)*e;b.g.position.z-=Math.sin(w.rot)*e;b.g.rotation.y=w.rot+(b.a-w.rot)*k}else b.g.rotation.y=b.a;b.ring.position.set(b.x,A.ground(b.x,b.z)+.08,b.z);b.ring.scale.setScalar(1+.06*Math.sin(now*.004))}

  /* ---------- each frame ---------- */
  // where they walk beside the middle of the way: on its right side, so whoever comes the other way gets past, and around monsters, attacks and packs. In metres to the right
  let N=0;const OX=[],OZ=[],OR=[],mark=(x,z,r,p)=>{const a=x-p.x,b=z-p.z;if(a*a+b*b<(SIGHT+1)**2){OX[N]=x;OZ[N]=z;OR[N++]=r}};
  function aside(w,p,S0){const S=w.S,rx=-Math.cos(p.rot),rz=Math.sin(p.rot),fits=(x,z,e,r)=>A.room(x+rx*e,z+rz*e,r);let c=0;for(const e of[LANE,LANE/2])if(fits(p.x,p.z,e,.33)){c=e;break}
    c*=clamp(Math.min(S.d,w.q.W.len-S.d)/ENDS,0,1);if(w.q.d>=0&&S.n===w.q.last)c*=clamp(Math.abs(w.q.d-S.d)/4,0,1);
    N=0;for(const m of A.beasts())if(m.g.visible)mark(m.x,m.z,WIDE,p);
    for(const o of near.values()){if(o===w)continue;if(o.S.foe>.3||o.S.st==='thanks'){mark(o.x,o.z,1,p);if(o.foe&&o.S.foe>.3)mark(o.foe.x,o.foe.z,1.1,p)}else if(o.S.st==='dead'&&!o.gone)mark(o.x,o.z,1,p);if(o.bag&&o.S.st==='dead'&&o.S.pack)mark(o.bag.x,o.bag.z,.8,p)}
    // students too, so that one side is chosen for everything. Where it is narrow they squeeze past; with no way round at all, around() below does what it can
    let by=false;const n0=N;for(const q of S0)mark(q[0],q[1],BY,p);
    // round everything on one side, the side it was begun on. Past the first one the next may be in the way: so again, until nothing is
    const round=s=>{let to=c,most=0;for(let n=0;n<3;n++){let more=false;for(let i=0;i<N;i++){const dx=OX[i]-p.x,dz=OZ[i]-p.z,a=dx*Math.sin(p.rot)+dz*Math.cos(p.rot),l=dx*rx+dz*rz;let r=OR[i];if(a<-1.6||a>SIGHT||Math.abs(to-l)>=r-.01)continue;
        const free=(r,b)=>fits(p.x+dx-rx*l,p.z+dz-rz*l,l+s*r,b);if(!free(r,.3)){r*=TIGHT;if(!free(r,.22))return null;by=true}const k=ease(clamp((SIGHT-Math.abs(a))/(SIGHT-2),0,1)),e=to+(l+s*r-to)*k;most=1;if((e-to)*s>.01){to=e;more=true}}if(!more)break}return most?to:c};
    // something right beside them (a monster crosses the way): they stay on the side of it where they are, and never go back to the lane through it
    const keep=to=>{for(let i=0;i<N;i++){const dx=OX[i]-p.x,dz=OZ[i]-p.z,a=dx*Math.sin(p.rot)+dz*Math.cos(p.rot),l=dx*rx+dz*rz,s=w.off<l?-1:1,e=l+s*OR[i];if(Math.abs(a)<NEXT&&Math.abs(w.off-l)<NEXT+1&&(to-e)*s<0&&fits(p.x,p.z,e,.3))to=e}return to};
    by=false;w.tight=false;const right=round(1);if(right===c){w.past=0;return keep(c)}const left=round(-1);
    // the nearer side from where they are now, but no changing their mind for little; with no way round they keep to where they are
    const far=(to,s)=>to===null?99:Math.abs(to-w.off)-(w.past===s?.5:0),s=far(right,1)<=far(left,-1)?1:-1,to=s>0?right:left;if(to===null||!fits(p.x,p.z,to,by?.22:.3)){w.tight=true;return keep(fits(p.x,p.z,w.off,.22)?w.off:c)}w.past=s;return keep(to)}
  function bend(w,p){const W=w.S.way,L=w.q.W.len,d=w.S.d,a=P.along(W,Math.max(0,d-CORNER)),x=a.x,z=a.z,b=P.along(W,Math.min(L,d+CORNER));return{x:p.x,z:p.z,rot:Math.atan2(b.x-x,b.z-z)}}
  function walk(w,p0,dt,go){const S=A.students(),ox0=w.sx,oz0=w.sz;let ox=0,oz=0;
    // beside a sharp corner the lane turns with them over a metre and a half, or it would swing them round it
    const p=go?bend(w,p0):p0;
    // they step aside and come back at a calm pace, never with a jump to the side (w.off: how far to the right they are)
    if(go){const e=aside(w,p,S),d=e-w.off,most=dt*(Math.abs(e)>Math.abs(w.off)?SHY:EASY);w.off=w.placed?w.off+clamp(d,-most,most):e;ox-=Math.cos(p.rot)*w.off;oz+=Math.sin(p.rot)*w.off}else{w.off=0;w.tight=false}const bx=ox,bz=oz;
    if(w.g&&go)for(const q of A.others(w)){if(q===w)continue;const ex=w.x-q.x,ez=w.z-q.z,e=ex*ex+ez*ez;if(e>1.44)continue;const l=Math.sqrt(e),h=1.2-l,a=l<.02?w.i*2+1:Math.atan2(ex,ez);ox+=Math.sin(a)*h;oz+=Math.cos(a)*h}
    if((ox!==bx||oz!==bz)&&!A.room(p.x+ox,p.z+oz,.33)){ox=bx;oz=bz}
    if(w.tight){const[a,b]=around(w,p.x+bx,p.z+bz,p.rot,S,A.room);w.ax=a;w.az=b}else if(go){w.ax=w.az=0;w.side=-w.past}ox+=w.ax;oz+=w.az;let e=w.placed?Math.min(1,dt*3):1;if(w.placed&&go)e=Math.min(e,SHY*dt/Math.max(.001,Math.hypot(ox-ox0,oz-oz0)));w.sx=ox0+(ox-ox0)*e;w.sz=oz0+(oz-oz0)*e;
    const x0=w.x,z0=w.z,free=!w.placed||!w.g,[nx,nz,met]=free?[p.x+w.sx,p.z+w.sz,false]:pass(w,p.x+w.sx,p.z+w.sz,S,A.room,dt),dx=nx-x0,dz=nz-z0,l=Math.hypot(dx,dz);w.x=nx;w.z=nz;if(free)w.shut=false;
    const v=l/Math.max(dt,.001);w.speed+=((v>3?0:v)-w.speed)*Math.min(1,dt*10);if(w.speed<.04)w.speed=0;
    if(!w.placed){w.rot=p.rot;w.spin=0;w.placed=true;w.speed=0}else turnTo(w,v>.4?Math.atan2(dx,dz):p.rot,5,dt)}
  // in a town each of them has a place of their own to wait (R.wait), and turns off to it over the last steps
  function town(w,p){const W=w.q.W,S=w.S,d=S.d,far=d>W.len/2,k=1-clamp((far?W.len-d:d)/ENDS,0,1);if(!k||!W.wait)return;const e=W.wait[far===(S.way===W.p)?1:0][w.q.l*2+mod(w.q.first/TRIPS,2)],s=ease(k),end=far?S.way[S.way.length-1]:S.way[0];p.x+=(e[0]-end[0])*s;p.z+=(e[1]-end[1])*s}
  // a slow computer draws the second lane only close by: further off they walk on by the clock, without a body. Whoever has one keeps it to 45 m while they are in sight. True: nothing more to do for them now
  function rests(w,t){const S=state(w.q,t,T0);if(S.st!=='walk'||S.foe)return false;const p=P.along(S.way,S.d),r=w.g&&!unseen(p.x,p.z)?45:30;if(far2(p.x,p.z)<r*r)return false;
    if(w.g)P.bare(w);if(w.foe){A.swords(w.foe,false);w.foe.g.visible=false;w.foe.placed=false}if(w.bar)w.bar.s.visible=false;Object.assign(w.S,S);w.was=S.st;w.at=t;w.x=p.x;w.z=p.z;w.placed=false;w.speed=0;return true}
  function step(w,dt,now,t){const late=t-w.at;w.at=late>30||late<-5?t:Math.min(t,w.at+(w.shut?0:dt*(late>dt*1.5?1.35:1)));if(w.at===t&&late>30)w.placed=false;
    // in a fight nobody walks, so there is nothing to catch up with: the health is the same on every screen at once
    if(late>.3&&w.S.foe&&w.at<t){const d=w.S.d;if(state(w.q,t,w.S).d===d)w.at=t}
    const S=state(w.q,w.at,w.S),was=w.was;w.was=S.st;if(!S.st){if(w.bag)w.bag.g.visible=w.bag.ring.visible=false;drop(w);return}
    const p=P.along(S.way,S.d);if(S.st==='walk'||S.st==='rest'||S.st==='wait')town(w,p);const fight=S.st==='fight'||S.st==='held',down=S.st==='dead';if(!(down&&w.placed&&was==='dead'))walk(w,p,dt,S.st==='walk');
    const dm=Math.sqrt(far2(w.x,w.z)),hid=!!A.locked(w.x,w.z);P.body(w);const o=w.o;
    w.g.visible=!hid&&!w.gone;w.g.position.set(w.x,A.ground(w.x,w.z),w.z);o.speed=down||fight||S.st==='thanks'?0:w.speed;o.fixed=true;if(!w.pack&&!down)w.pack=P.goods('road');
    // their stick against the bandit, half a beat after each of the bandit's blows. Short of breath after it
    if(S.st==='fight'&&S.e>.25){const[s,give]=kit.swing('mine',S.e+kit.WIND+kit.DROP-STICK,1.66);w.move={s:kit.pose({job:'mine'},s),tool:true,give};const n=Math.floor((S.e-FIRST)/BLOW);if(n!==w.n){if(w.n!=null&&n>w.n&&dm<34)A.hear('chop',clamp(1-dm/34,0,1)*.7);w.n=n}}
    else if(S.st==='thanks'){const k=Math.sin(Math.min(1,S.a/THANKS)*Math.PI);w.move={s:P.stoop(.3*ease(clamp(k*1.6,0,1)))}}else if(!down)w.move=null;
    // the fall: the knees give way, then backward, away from the bandit
    const sh=w.g.children[1];if(down){const k=clamp(S.q/FALL,0,1),tip=k<.25?0:((k-.25)/.75)**1.7;w.move=tip<.12?{s:P.stoop(.42*ease(Math.min(1,k*2.2)))}:null;   // lying they stretch out: a planted stance would push one foot into the ground
      w.g.rotation.set(-tip*(Math.PI/2-slope(w)),w.rot,0,'YXZ');w.g.position.y+=.13*tip;sh.visible=tip<.2;
      const g=clamp((S.q-LEFT+.6)/.6,0,1);w.g.scale.setScalar(Math.max(.001,1-g));if(g>0&&!w.gone&&!w.dust){w.dust=true;puff(w.x-Math.sin(w.rot)*.8,w.z-Math.cos(w.rot)*.8,6,'#f2ead3')}w.gone=g>=1;if(w.pack&&S.q>DROP){if(w.pack.userData.K&&was)w.pack.children[0].getWorldPosition(w.from=new THREE.Vector3());P.unload(w.pack);w.pack=null}
      if(was==='fight'&&dm<30)A.hear('lay')}
    else{w.g.rotation.set(0,w.rot,0,'YXZ');sh.visible=true}
    if(w.pack)w.pack.visible=w.g.visible&&!!o.ready&&dm<BODY;if(dm>LIVE&&w.tool)w.tool.visible=false;
    if(hid){if(w.foe)w.foe.g.visible=false;return}
    stepFoe(w,dt,now);bar(w,dm);bag(w,now);
    if(S.st==='fight'&&S.e>0&&S.hp>.2&&dm<62&&!w.told&&!A.quiet()&&!A.camp()){w.told=true;A.say('A bandit is attacking a traveler!',3600)}
    // a classmate was faster: the button is gone, so whoever stands close by reads why, once for each fight
    if(S.st!=='held')w.helper='';else if(!S.mine&&w.helper!==S.by&&dm<12&&!A.quiet()){const o=A.mate(S.by);w.helper=S.by;A.say(`${o&&o.name?o.name.split(' ')[0]:'A classmate'} is already helping the traveler.`,3200)}
    if(S.st==='walk'&&was==='thanks')w.foe&&(w.foe.dust=false)}
  // how steep the ground is behind them, so they lie on it
  const slope=w=>Math.atan((A.ground(w.x-Math.sin(w.rot)*1.3,w.z-Math.cos(w.rot)*1.3)-A.ground(w.x,w.z))/1.3);

  /* ---------- the pack on a student's back ---------- */
  const v=new THREE.Vector3(),packs=new Map();
  function carried(){const want=new Map();if(A.door&&A.door.pack()&&!A.heavy())want.set('me',{b:mine(),yaw:me.yaw||0,on:!!me.g&&me.g.visible});for(const o of A.mates())if(o.pack&&o.bones&&o.g.visible)want.set(o.id,{b:o.bones.Spine02,yaw:o.turn.rotation.y,on:true});
    for(const[id,g]of packs)if(!want.has(id)){P.unload(g);packs.delete(id)}
    for(const[id,{b,yaw,on}]of want){let g=packs.get(id);if(!g){packs.set(id,g=P.goods('road'));A.scene.add(g)}g.visible=on&&!!b;if(!b)continue;b.updateWorldMatrix(true,false);b.getWorldPosition(v);const d=.13+(g.userData.deep||.4)*.42;g.position.set(v.x-Math.sin(yaw)*d,v.y-.03,v.z-Math.cos(yaw)*d);g.rotation.set(0,yaw,0)}}
  let box=null;function hud(on){if(!box){if(!on)return;box=document.createElement('div');box.className='flm trv hudbar';box.innerHTML='<b>Traveler’s pack</b><span></span><button type="button"></button>';box.children[1].textContent='Open it in a village';box.children[1].style.display='block';
      const b=box.querySelector('button');b.onclick=()=>{if(!b.sure){b.sure=setTimeout(()=>{b.sure=0;b.textContent='Leave it behind'},3000);b.textContent='Really leave it?';return}clearTimeout(b.sure);b.sure=0;A.door.leave()};b.textContent='Leave it behind';document.querySelector('.hud').appendChild(box)}
    const d=on?'':'none';if(box.style.display!==d)box.style.display=d}
  let bone=null,boneOf=null;const mine=()=>{const M=me.g&&me.g.userData.model;if(M!==boneOf||!bone){boneOf=M;bone=null;if(M)M.piv.traverse(o=>{if(o.isBone&&o.name==='Spine02')bone=o})}return bone};

  return{near,ways,person,state,get all(){return near.values()},
    // what a student walks round: the travelers, and the bandit once it stands there
    solid(out){for(const w of near.values()){if(w.g&&w.g.visible&&w.placed&&w.S.st!=='dead')out.push(w);if(w.foe&&w.foe.placed&&w.foe.g.visible)out.push(w.foe)}},
    // F, near the student: help, or take the pack
    use(){if(!A.door)return null;for(const w of near.values()){const S=w.S;if(!w.g)continue;
        if(S.st==='fight'&&w.g.visible&&S.foe>=1&&Math.min(far2(w.x,w.z),far2(w.foe.x,w.foe.z))<5.5*5.5)return['Help the traveler',()=>{const r=A.door.help(w.key,{reg:A.land(w.x,w.z),lv:A.level(w.x,w.z),x:w.foe.x,z:w.foe.z});if(r&&r.ok)A.freeze();return r&&!r.ok?r:null}];
        if(S.st==='dead'&&S.pack&&w.bag&&S.q>1.2&&far2(w.bag.x,w.bag.z)<2.5*2.5)return['Take the pack',()=>A.door.take(w.key,{r:A.land(w.x,w.z),lv:A.level(w.x,w.z)})]}return null},
    // the student is beside an attack or a pack: the monsters around leave them alone
    get safe(){for(const w of near.values()){const s=w.S.st;if((s==='fight'||s==='held'||s==='thanks')&&far2(w.x,w.z)<81||s==='dead'&&w.S.pack&&w.bag&&far2(w.bag.x,w.bag.z)<25)return true}return false},
    // does anybody stand or walk so close to (x,z) that a monster at (u,v), going there, would walk into them
    // somebody who walks comes past right here: a monster waits for them, unless they are past it already. q: the one it waits for now; it goes on only when they are 1.6 m away, or it would stop and start behind them
    passes(x,z,q){for(const w of near.values()){if(!w.g||!w.g.visible||!w.placed||w.S.st!=='walk')continue;const a=x-w.x,b=z-w.z,n=a*a+b*b;if(n<2&&a*Math.sin(w.rot)+b*Math.cos(w.rot)>-.4||w===q&&n<2.56)return w}return null},
    inWay(x,z,u,v){const hit=(q,r=1.44)=>{const n=(q.x-x)**2+(q.z-z)**2;return n<r&&n<(q.x-u)**2+(q.z-v)**2};for(const w of near.values()){if(!w.g||!w.placed)continue;if(w.g.visible&&!w.gone&&hit(w)||w.foe&&w.foe.g.visible&&hit(w.foe)||w.bag&&w.bag.g.visible&&hit(w.bag,.64))return true}return false},
    // attacks not far away, for the small map
    alarms(){const L=[];for(const w of near.values())if((w.S.st==='fight'||w.S.st==='held')&&w.g&&w.g.visible)L.push(w);return L},
    step(dt,{away,hide,weak}){const t=A.now(),now=performance.now();if((scan-=dt)<0||away!==this.away){scan=.5;this.away=away;if(away)for(const w of[...near.values()])drop(w);else look(t)}
      dt=Math.max(dt,Math.min(.25,t-(this.t||t)));this.t=t;for(const w of[...near.values()]){if(weak&&w.q.l===1&&rests(w,t))continue;step(w,dt,now,t);if(hide&&w.g)w.g.visible=false}
      if(!away)carried();else for(const g of packs.values())g.visible=false;hud(!away&&!!A.door&&!!A.door.pack()&&!A.heavy())}}}
