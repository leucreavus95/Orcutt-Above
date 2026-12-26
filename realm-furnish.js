/* ================================================================
   FURNITURE in a student's own house on the housing island.
   Prices, sizes and the saved text are in realm-plots.js. This part draws the furniture of every house
   that is near, makes it solid, and lets students decorate the floor they stand on: seen from above,
   they buy its blueprint once, build it from what they gathered, move it over the floor, turn it and set it down. Done saves the whole house at once.
   ================================================================ */
const PI=Math.PI,clamp=(v,a,b)=>v<a?a:v>b?b:v,snap=v=>Math.round(v*20)/20;
/* A: {THREE, P, HOUSES, STOREY, windowsOf, model(file, name), scene, camera, canvas, addSolid, dropSolid, push, me, mine, step(kind,k), save(text), wallet(), home(), res(k),
   push(x,z,up): the free spot nearest to there, here(): the house the student is in, mates(): the classmates in sight,
   houseAt(o): the house somebody is in} */
import {sample,rig} from './realm-moves.js?v=202612262233';
export function makeFurnish(A){
  const{THREE,P,HOUSES,STOREY,me}=A,load=k=>A.model(...P.modelOf(k)),box=new THREE.PlaneGeometry(1,1).rotateX(-PI/2);
  const size=o=>{const F=P.FURN[o.k];return o.r%2?[F.d,F.w]:[F.w,F.d]};   // the ground it takes, along the house's own axes
  /* ---------- drawing ---------- */
  // the light a lamp throws: a soft round patch, painted once
  let glowM=null;const glow=()=>{if(!glowM){const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d'),g=x.createRadialGradient(32,32,2,32,32,32);g.addColorStop(0,'rgba(255,214,140,.55)');g.addColorStop(.5,'rgba(255,200,120,.2)');g.addColorStop(1,'rgba(255,190,110,0)');x.fillStyle=g;x.fillRect(0,0,64,64);
    glowM=new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(c),transparent:true,depthWrite:false,blending:THREE.AdditiveBlending})}const m=new THREE.Mesh(box,glowM);m.scale.set(4.2,1,4.2);m.raycast=()=>{};return m};
  // a lamp that is on: its own colours shine
  const lits=new Map(),lit=m=>{if(!lits.has(m)){const c=m.clone();c.userData={key:m.userData.key};c.onBeforeCompile=m.onBeforeCompile;c.customProgramCacheKey=m.customProgramCacheKey;c.emissive.set('#ffcf8a');c.emissiveMap=c.map;c.emissiveIntensity=.75;lits.set(m,c)}return lits.get(m)};
  // the light lies on the floor, also under a lantern on a table
  function piece(b,L,o){const F=P.FURN[o.k],g=new THREE.Group();g.userData.o=o;if(F.glow){const l=g.userData.light=glow();if(F.glow>1)l.position.z=F.d/2+.5;g.add(l)}pose(b,L,g,o);load(o.k).then(({geo,mat})=>{const m=new THREE.Mesh(geo,F.glow===1?lit(mat):mat);m.castShadow=!F.wall;m.receiveShadow=true;g.add(m)}).catch(e=>console.warn('Furniture',o.k,e));return g}
  function pose(b,L,g,o){const F=P.FURN[o.k],y=base(L,o);g.position.set(o.x,.05+y+(F.lift||0),o.z);g.rotation.y=o.r*PI/2;if(g.userData.light)g.userData.light.position.y=.06-y-(F.lift||0);
    if(F.wall){const[x,z]=atWall(b,o,F.d/2+.005);g.position.x=x;g.position.z=z}}
  /* small pieces stand on the table under them, and a picture hangs on its wall */
  const HANG=1.45,under=(L,o)=>P.FURN[o.k].small?L.find(q=>{const T=P.FURN[q.k];if(!T.top||q===o||q.f!==o.f)return false;const[w,d]=size(q),x=Math.abs(o.x-q.x),z=Math.abs(o.z-q.z);return q.k==='round'?Math.hypot(x,z)<w/2-.15:x<w/2-.15&&z<d/2-.15}):undefined;
  const base=(L,o)=>{if(P.FURN[o.k].wall)return HANG;const q=under(L,o);return q?P.FURN[q.k].top:0};
  // against the wall behind it: r 0 the back wall, 1 the left, 2 the front, 3 the right one
  const atWall=(b,o,gap)=>{const[rw,rd,cz]=HOUSES[b.k].room.map(v=>v*b.s);return o.r%2?[o.r===1?gap-rw:rw-gap,o.z]:[o.x,o.r?cz+rd-gap:cz-rd+gap]};
  const floorOf=(b,f)=>b.levels?b.levels[f]&&b.levels[f].g:b.room;
  const inWorld=(b,x,z)=>{const c=Math.cos(b.q.rot),s=Math.sin(b.q.rot);return[b.q.x+x*c+z*s,b.q.z-x*s+z*c]},inHouse=(b,x,z)=>{const c=Math.cos(b.q.rot),s=Math.sin(b.q.rot),dx=x-b.q.x,dz=z-b.q.z;return[dx*c-dz*s,dx*s+dz*c]};
  function solids(b,L){(b.fsol||[]).forEach(A.dropSolid);b.fsol=L.filter(o=>!P.FURN[o.k].flat&&!base(L,o)).map(o=>{const F=P.FURN[o.k],[x,z]=inWorld(b,o.x,o.z),a=b.q.rot+o.r*PI/2;return A.addSolid({x,z,hw:F.w/2,hd:F.d/2,c:Math.cos(a),s:Math.sin(a),lo:o.f*STOREY-.7,hi:o.f*STOREY+1.5})})}
  // puts a house's furniture where its text says. Called when its rooms are made, and again whenever the text changes
  function dress(b,text){if(!b.room||b.furn===text)return;b.furn=text;(b.pieces||[]).forEach(g=>g.removeFromParent());const L=P.readRoom(text).filter(o=>floorOf(b,o.f));b.pieces=L.map(o=>{const g=piece(b,L,o);floorOf(b,o.f).add(g);return g});solids(b,L);stepOut(b)}
  // a visitor who stands where the owner just put something goes to the nearest free spot of the same room, never out through the wall
  function stepOut(b){if(A.here()!==b)return;const free=(x,z)=>{const q=A.push(x,z,me.fl);return!!q&&Math.hypot(q[0]-x,q[1]-z)<.02};if(free(me.x,me.z))return;
    const H=HOUSES[b.k],w=H.room[0]*b.s-.5,d=H.room[1]*b.s-.5,cz=H.room[2]*b.s,stairs=kept(b,Math.round(me.fl/STOREY)).filter(q=>/stairs/.test(q[4]));let best=null;
    for(let i=-w;i<=w;i+=.2)for(let j=cz-d;j<=cz+d;j+=.2){if(stairs.some(([a,c,e,g])=>i>a&&i<c&&j>e&&j<g))continue;const[x,z]=inWorld(b,i,j),m=Math.hypot(x-me.x,z-me.z);if((!best||m<best[0])&&free(x,z))best=[m,x,z]}
    if(best){me.x=best[1];me.z=best[2];me.vx=me.vz=0}}
  // the camera sees through a wall from behind, so a picture on that wall goes with it, unless it is being hung right now
  function hang(b){const q=b.q,c=Math.cos(q.rot),s=Math.sin(q.rot),X=A.camera.position.x-q.x,Z=A.camera.position.z-q.z,x=X*c-Z*s,z=X*s+Z*c;for(const g of b.pieces||[]){const o=g.userData.o;if(P.FURN[o.k].wall)g.visible=o===D.held||(x-g.position.x)*Math.sin(g.rotation.y)+(z-g.position.z)*Math.cos(g.rotation.y)>0}}
  function clear(b){(b.fsol||[]).forEach(A.dropSolid);b.fsol=[];if(D.on&&D.b===b)close()}
  /* ---------- where a piece may stand ---------- */
  // ground that stays free: the way in, and every flight of stairs with a step before and after it. [x0,x1,z0,z1,why]
  function kept(b,f){const H=HOUSES[b.k],s=b.s,z=H.room[2]*s+H.room[1]*s,X=H.door[0]*s,W=H.door[1]*s,out=[];if(!f)out.push([X-W-.1,X+W+.1,z-1.5,z+1,'Keep the way to the door free.']);
    if(!f&&H.back){const[u,w]=H.back,e=H.room[2]*s-H.room[1]*s;out.push([(-u-w)*s-.1,(w-u)*s+.1,e-1,e+1.5,'Keep the way to the door free.'])}
    (H.stairs||[]).forEach(([a,c,w],k)=>{if(k!==f&&k!==f-1)return;const i=Math.abs(c[0]-a[0])>Math.abs(c[1]-a[1])?0:1,d=Math.sign(c[i]-a[i]),u=k===f?[a[i]-d*1.1,c[i]]:[a[i],c[i]+d*1.1],v=[a[1-i]-w/2-.15,a[1-i]+w/2+.15],m=[Math.min(...u),Math.max(...u)];out.push([...(i?[...v,...m]:[...m,...v]),'Keep the stairs free.'])});return out}
  // keeps a piece inside the walls, and lets it stick to a wall that is near
  function within(b,o){const H=HOUSES[b.k];if(P.FURN[o.k].wall){const x=H.room[0]*b.s-Math.abs(o.x),z=H.room[1]*b.s-Math.abs(o.z-H.room[2]*b.s);o.r=x<z?o.x<0?1:3:o.z<H.room[2]*b.s?0:2}
    const[w,d]=size(o),rx=H.room[0]*b.s-w/2-.03,rz=H.room[1]*b.s-d/2-.03,cz=H.room[2]*b.s,stick=(v,r)=>{v=clamp(v,-r,r);return r-Math.abs(v)<.22?Math.sign(v)*r:v};
    const down=(v,r,c)=>{const q=Math.floor((r+1e-6)*20)/20;return clamp(snap(stick(v-c,r)+c),snap(c)-q,snap(c)+q)};o.x=down(o.x,rx,0);o.z=down(o.z,rz,cz);if(P.FURN[o.k].wall){const a=atWall(b,o,.1);o.x=snap(a[0]);o.z=snap(a[1])}}
  // '' or why this piece can't stand here
  function onWall(b,L,o){const H=HOUSES[b.k],s=b.s,side=[2,3,0,1][o.r],hw=H.room[side%2?1:0]*s,u=(side%2?-(o.z-H.room[2]*s):o.x)*(side>1?-1:1),w=P.FURN[o.k].w/2,over=(v,h)=>Math.abs(u-v)<w+h+.08;   // u: how far along that wall, as realm-village.js counts it
    if(Math.abs(u)>hw-w-.03)return'It needs more wall.';if(!o.f&&(!side&&over(H.door[0]*s,H.door[1]*s)||side===2&&H.back&&over(H.back[0]*s,H.back[1]*s)))return'A door is there.';
    if(A.windowsOf(b.k,side,o.f,hw,H.floors<2?Math.max(2.9,H.door[2]*s+.35):STOREY).some(([v,y,q,h])=>over(v,q/2)&&y+h/2>HANG-.08))return'A window is there.';
    if(kept(b,o.f).some(([a,c,e,g,t])=>/stairs/.test(t)&&Math.abs(o.x-(a+c)/2)<(size(o)[0]+c-a)/2&&Math.abs(o.z-(e+g)/2)<(size(o)[1]+g-e)/2))return'The stairs are there.';
    for(const q of L){if(q===o||q.f!==o.f)continue;const F=P.FURN[q.k];if(F.wall?q.r===o.r&&Math.abs(o.r%2?q.z-o.z:q.x-o.x)<w+F.w/2+.05:F.tall&&meet(o,q))return'Something already stands there.'}return''}
  const meet=(o,q)=>{const[w,d]=size(o),[p,r]=size(q);return Math.abs(o.x-q.x)<(w+p)/2-.02&&Math.abs(o.z-q.z)<(d+r)/2-.02};
  function why(b,L,o){const F=P.FURN[o.k];if(F.wall)return onWall(b,L,o);const on=under(L,o);if(on)return L.some(q=>q!==o&&under(L,q)===on&&meet(o,q))?'Something already stands there.':'';if(F.table)return'Put it on a table.';
    const[w,d]=size(o),x0=o.x-w/2,x1=o.x+w/2,z0=o.z-d/2,z1=o.z+d/2,hit=(a,b,c,e)=>x0<b-.02&&x1>a+.02&&z0<e-.02&&z1>c+.02;
    for(const[a,c,e,g,t]of kept(b,o.f))if(hit(a,c,e,g))return t;
    for(const q of L){const Q=P.FURN[q.k];if(q===o||q.f!==o.f||!Q.flat!==!F.flat||(Q.wall?!F.tall:base(L,q)&&(under(L,q)!==o||D.with.some(e=>e.q===q))))continue;const[p,r]=size(q);if(hit(q.x-p/2,q.x+p/2,q.z-r/2,q.z+r/2))return'Something already stands there.'}
    if(F.flat)return'';const[mx,mz]=inHouse(b,me.x,me.z);if(hit(mx-.45,mx+.45,mz-.45,mz+.45))return'You are standing there.';
    for(const m of A.mates()){if(Math.abs((m.up||0)-o.f*STOREY)>1.5)continue;const[x,z]=inHouse(b,m.x,m.z);if(hit(x-.45,x+.45,z-.45,z+.45))return m.name.split(' ')[0].replace(/[<&]/g,'')+' is standing there.'}return''}
  /* ---------- decorating ---------- */
  const D={on:false,bar:0,b:null,f:0,L:[],held:null,g:null,bad:'',with:[],cat:'Living',sel:'chair',busy:false,was:'',drag:null,note:'',look:0,made:[]};
  const ui=document.createElement('div');ui.id='deco';document.body.append(ui);
  const pad=new THREE.Mesh(box,new THREE.MeshBasicMaterial({color:'#4fe08a',transparent:true,opacity:.55,depthWrite:false}));
  const st=document.createElement('style');st.textContent=`
#deco{display:none;position:fixed;left:0;right:0;bottom:0;z-index:4;background:rgba(14,22,36,.92);padding:10px 12px calc(10px + env(safe-area-inset-bottom));font-size:14px}#deco.on{display:block}
.deco .foot,.deco .mini,.deco .stick,.deco .uses,.deco .panel{display:none!important}.deco .msg{bottom:250px}
#deco .bar{display:flex;gap:10px;align-items:center;justify-content:space-between;margin-bottom:8px}#deco .bar p{margin:0;font-weight:600;min-width:0}#deco .bar .bad{color:#ffb09c}
#deco .cats,#deco .list{display:flex;gap:6px;overflow-x:auto;scrollbar-width:none}#deco .cats{margin-bottom:8px}#deco .cats button{flex:none;min-height:34px;padding:0 12px;border-radius:17px;background:rgba(255,255,255,.08);color:inherit}#deco .cats button.on{background:#e9f0fb;color:#142033}
#deco .shop{display:flex;gap:12px;align-items:stretch}#deco .list{flex:1;min-width:0;align-items:flex-start}#deco .furpic{display:block;width:72px;height:72px;margin:0 auto}
#deco .tile{position:relative;flex:none;width:96px;min-height:104px;padding:4px 4px 6px;border-radius:12px;border:2px solid transparent;background:rgba(255,255,255,.07);color:inherit;font-size:13px;line-height:1.15;white-space:normal}#deco .tile.on{border-color:#ffd23f}#deco .tile.no .furpic{opacity:.7}#deco .tile em{position:absolute;right:5px;top:5px;min-width:20px;padding:2px 5px;border-radius:10px;background:#ffd23f;color:#1c1604;font-style:normal;font-weight:700;font-size:12px}
#deco .one{flex:none;width:300px;display:flex;flex-direction:column;gap:6px;background:rgba(255,255,255,.07);border-radius:12px;padding:8px 10px}#deco .one b{font-size:15px}#deco .one .do{display:flex;gap:6px;margin-top:auto}#deco .one .do button{flex:1;min-height:38px;padding:0 8px}
#deco .needs{display:grid;grid-template-columns:1fr 1fr;gap:2px 10px}#deco .needs button{display:flex;gap:6px;align-items:center;min-height:26px;padding:0;background:none;color:#ffc9a8;font-size:13px;font-weight:400}#deco .needs button.ok{color:#a9efc4}#deco .needs span{margin-left:auto}
@media(max-width:640px){#deco .shop{flex-direction:column-reverse;gap:8px}#deco .one{width:auto}#deco .tile{width:84px;min-height:92px;font-size:12px}#deco .tile .furpic{width:60px;height:60px}}
/* a phone held sideways: one row less, so the room is not a stamp at the top */
@media(max-height:500px) and (min-width:560px){#deco{padding:6px 10px}#deco:has(.shop){display:none;grid-template-columns:auto minmax(0,1fr) auto;gap:6px 10px;align-items:center}#deco.on:has(.shop){display:grid}#deco:has(.shop) .bar{display:contents}#deco:has(.shop) .bar p{max-width:32vw;line-height:1.2;font-size:13px}#deco:has(.shop) .bar button{grid-column:3;grid-row:1}#deco .cats{margin:0;grid-column:2;grid-row:1}#deco .shop{grid-column:1/-1}
  #deco .tile{width:76px;min-height:84px;padding:2px 2px 4px;font-size:12px;line-height:1.05}#deco .tile .furpic{width:50px;height:50px}#deco .one{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:4px 8px;width:310px;padding:6px 8px;align-content:center}#deco .one .needs{grid-column:1/-1;grid-row:2}#deco .one .do{margin:0}#deco .needs button{min-height:22px;font-size:12px}}
#deco button{white-space:nowrap}#deco .go{background:#ffd23f;color:#1c1604}#deco button:disabled{opacity:.45;cursor:default}#deco .acts{display:flex;gap:8px;flex-wrap:wrap}`;document.head.append(st);
  const ICON='<style>.rl-mi{width:20px;height:20px;flex:none}.rl-mi .g1{fill:color-mix(in srgb,var(--sc) 62%,#fff)}.rl-mi .g2{fill:var(--sc)}.rl-mi .g3{fill:color-mix(in srgb,var(--sc) 62%,#120d1c)}.rl-mi .g4{fill:#4c4957}.rl-mi .g5{fill:#6d6a7a}</style>';
  const n0=n=>n.toLocaleString('en-US'),touch=()=>document.body.classList.contains('touch');
  function draw(){ui.classList.toggle('on',D.on);document.body.classList.toggle('deco',D.on);if(!D.on)return;const dis=D.busy?'disabled':'';
    if(D.held){const n=P.FURN[D.held.k].n;ui.innerHTML=`<div class="bar"><p class="${D.bad?'bad':''}" role="status">${D.bad||`${n}: ${touch()?'drag to move, outside to look around':'click to place'}`}</p></div><div class="acts"><button data-f="turn">Turn${touch()?'':' (R)'}</button><button class="go" data-f="put" ${D.bad?'disabled':''}>Set down</button><button data-f="away">Put away</button></div>`;return}
    if(D.build){ui.innerHTML=`<div class="bar"><p role="status">Building your ${P.FURN[D.build.o.k].n.toLowerCase()}…</p></div>`;return}
    const left=P.ROOM-D.L.length,w=A.wallet(),h=A.home(),was=ui.querySelector('.list'),at=was&&D.drawn===D.cat?was.scrollLeft:0,cat=ui.querySelector('.cats'),cx=cat?cat.scrollLeft:0;
    const all=Object.keys(P.FURN),free=k=>P.spare(h,k,D.L),mine=all.filter(k=>free(k)>0),cats=[...mine.length?['Yours']:[],...new Set(all.map(k=>P.FURN[k].in))];if(!cats.includes(D.cat))D.cat=P.FURN[D.sel].in;
    const show=D.cat==='Yours'?mine:all.filter(k=>P.FURN[k].in===D.cat);if(!show.includes(D.sel))D.sel=show[0];
    const k=D.sel,F=P.FURN[k],own=P.plans(h).includes(k),lock=!own&&P.locked(w,k),can=P.canBuild(w,h,k),s=free(k),b=(f,t,go,off)=>`<button ${go?'class="go"':''} data-f="${f}" data-k="${k}" ${dis||off?'disabled':''}>${t}</button>`;
    ui.innerHTML=`${ICON}<div class="bar"><p role="status">${D.note||(D.L.length?'Tap a piece to move it':mine.length?'Place a piece you have':'Buy a blueprint to build')} <span style="opacity:.75">${n0(w.gold)} gold</span></p><button class="go" data-f="done" ${dis}>${D.busy?'Saving…':'Done'}</button></div>
    <div class="cats">${cats.map(c=>`<button data-f="cat" data-k="${c}" ${c===D.cat?'class="on"':''}>${c}</button>`).join('')}</div>
    <div class="shop"><div class="list">${show.map(q=>{const n=free(q);return`<button class="tile${q===k?' on':''}${P.plans(h).includes(q)||n>0?'':' no'}" data-f="pick" data-k="${q}">${P.picture(q)}${P.FURN[q].n}${n>0?`<em>${n}</em>`:''}</button>`}).join('')}</div>
    <div class="one"><b>${F.n}</b><div class="needs">${F.need.map(([m,n,why])=>{const r=A.res(m),g=P.got(w,m);return`<button data-f="from" data-k="${m}" class="${g>=n?'ok':''}" title="For ${why}">${r.icon}${r.n}<span>${Math.min(g,999)}/${n}</span></button>`}).join('')}</div>
      <div class="do">${s>0?b('take','Place',1,left<1):''}${lock?`<button disabled>Beat ${A.boss(F.boss)}</button>`:!own?b('plan',`Blueprint · ${n0(F.gold)} gold`,!s,w.gold<F.gold):can?b('make',s>0?'Build another':'Build',!s,left<1):A.real?b('want',h.want===k?'Stop tracking':'Track',!s):b('make','Build',0,1)}</div></div></div>`;
    D.drawn=D.cat;D.bar=ui.offsetHeight;const l=ui.querySelector('.list');if(at)l.scrollLeft=at;if(cx)ui.querySelector('.cats').scrollLeft=cx;
    // the list is new, such as after a piece was set down: what is chosen comes into sight
    if(!was)for(const q of ui.querySelectorAll('.tile.on,.cats .on')){const p=q.parentNode,a=q.getBoundingClientRect(),c=p.getBoundingClientRect();if(a.right>c.right||a.left<c.left)p.scrollLeft+=a.left-c.left-(c.width-a.width)/2}}
  function open(b,f){D.was=P.writeRoom(P.readRoom(b.furn));Object.assign(D,{on:true,b,f,L:P.readRoom(b.furn),held:null,g:null,bad:'',note:'',drag:null,made:[]});draw()}
  function close(){built();hold(null);D.on=false;const b=D.b;D.b=null;draw();return b}
  function hold(o){if(D.g&&!o){pad.removeFromParent();D.g=null}D.held=o;D.bad='';if(o){D.g=D.b.pieces.find(g=>g.userData.o===o);D.g.add(pad);D.with=ride(o);check()}}
  // what stands on a table goes where the table goes
  const ride=o=>D.L.filter(q=>under(D.L,q)===o).map(q=>{const c=[1,0,-1,0][o.r],s=[0,1,0,-1][o.r],x=q.x-o.x,z=q.z-o.z;return{q,x:x*c-z*s,z:x*s+z*c,r:(q.r-o.r+4)%4}});
  function carry(o){for(const e of D.with){const c=[1,0,-1,0][o.r],s=[0,1,0,-1][o.r];e.q.x=snap(o.x+e.x*c+e.z*s);e.q.z=snap(o.z-e.x*s+e.z*c);e.q.r=(e.r+o.r)%4;pose(D.b,D.L,D.b.pieces.find(g=>g.userData.o===e.q),e.q)}}
  function check(){const o=D.held,F=P.FURN[o.k];carry(o);pose(D.b,D.L,D.g,o);pad.scale.set(F.w+.12,1,F.d+.12);pad.position.y=(F.flat?.06:.015)-(F.lift||0);const bad=why(D.b,D.L,o);pad.material.color.set(bad?'#ff5a4a':'#4fe08a');if(bad!==D.bad||!ui.querySelector('[data-f=put]')){D.bad=bad;draw()}}
  // the free spot nearest to the middle, so a piece can often be set down at once. A picture starts on the back wall, where it is seen from the front
  function spot(k){const b=D.b,H=HOUSES[b.k],o={k,x:0,z:H.room[2]*b.s,r:0,f:D.f};within(b,o);let best=null;for(let x=-H.room[0]*b.s;x<=H.room[0]*b.s;x+=.4)for(let z=-H.room[1]*b.s;z<=H.room[1]*b.s;z+=.4){const q={...o,x,z:z+H.room[2]*b.s};within(b,q);const m=(P.FURN[k].wall&&q.r%2?Math.abs(q.z-o.z)/2:Math.hypot(q.x,q.z-o.z))+(P.FURN[k].wall?[0,9,19,9][q.r]:0);if((!best||m<best[0])&&!why(b,D.L,q))best=[m,q]}return best?best[1]:o}
  function bring(k){const b=D.b,o=spot(k),g=(D.L.push(o),piece(b,D.L,o));b.pieces.push(g);floorOf(b,o.f).add(g);if(P.FURN[k].wall)face(o.r);return[o,g]}
  // a new picture on a wall seen from the side or from behind: the view turns until the wall shows
  function face(r){const n=D.b.q.rot+r*PI/2,w=A.yaw()-n,a=Math.atan2(Math.sin(w),Math.cos(w));if(Math.abs(a)>1.05)A.look(n+(a<0?-.75:.75))}
  function take(k){if(D.L.length>=P.ROOM){D.note=`A house holds up to ${P.ROOM} pieces.`;return draw()}hold(bring(k)[0]);draw()}
  /* ---------- building: the student hammers three times, and a third of the piece stands after every blow ---------- */
  const WIND=.36,DROP=.17,LOOP=.72,HITS=3,chips=[],chipG=new THREE.BoxGeometry(.09,.03,.05),CHIP=['#c79d66','#9a6b3c','#7fae4a'].map(c=>new THREE.MeshLambertMaterial({color:c}));let ham=null,R=null,w=0,last=null,count=0;
  function hammer(){const ham=new THREE.Group();const m=(geo,c,x,y,z)=>{const q=new THREE.Mesh(geo,new THREE.MeshLambertMaterial({color:c}));q.position.set(x,y,z);ham.add(q)};m(new THREE.CylinderGeometry(.0115,.0125,.36,8).rotateX(PI/2),'#a87440',0,0,.13);m(new THREE.BoxGeometry(.05,.075,.056),'#8d979e',0,.012,.285);m(new THREE.BoxGeometry(.056,.026,.062),'#c9d2d8',0,-.037,.285);ham.visible=false;A.scene.add(ham);return ham}   // the workbench's hammer (realm-forge.js)
  function burst(b,o,y){const[w,d]=size(o),[x,z]=inWorld(b,o.x,o.z);for(let i=0;i<14;i++){const q=new THREE.Mesh(chipG,CHIP[i%3]),a=Math.random()*6.3;q.position.set(x+(Math.random()-.5)*w*.8,b.y+o.f*STOREY+y,z+(Math.random()-.5)*d*.8);q.rotation.set(a,a*2,0);A.scene.add(q);chips.push({q,v:new THREE.Vector3(Math.cos(a)*1.6,1.6+Math.random()*1.6,Math.sin(a)*1.6),t:.75})}}
  // only what is below a rising line is drawn. b: the house, L: all that stands in it
  function rising(b,L,o,g){const up=base(L,o),B={b,o,g,t:0,hit:0,y:up,up,top:up+.5,cut:new THREE.Plane(new THREE.Vector3(0,-1,0),0)};load(o.k).then(({geo})=>{geo.computeBoundingBox();B.top=up+geo.boundingBox.max.y});A.cuts();
    B.fit=()=>g.traverse(m=>{if(!m.isMesh||m.userData.cut||m.material===glowM)return;const c=m.material.clone();c.userData={key:m.material.userData.key};c.onBeforeCompile=m.material.onBeforeCompile;c.customProgramCacheKey=m.material.customProgramCacheKey;c.clippingPlanes=[B.cut];c.side=THREE.DoubleSide;m.userData.cut=m.material;m.material=c});B.fit();return B}
  const whole=B=>B.g.traverse(m=>{if(m.userData.cut){m.material.dispose();m.material=m.userData.cut;delete m.userData.cut}});
  // the next moment of it: the piece grows with every blow. Returns the arms' move
  function blow(B,dt){B.t+=dt;const n=Math.min(HITS,Math.max(0,Math.floor((B.t-WIND-DROP)/LOOP)+1));if(n>B.hit){B.hit=n;burst(B.b,B.o,B.up+(B.top-B.up)*n/HITS*.7)}B.y+=(B.up+B.hit/HITS*(B.top-B.up+.05)-B.y)*Math.min(1,dt*11);B.cut.constant=B.b.y+B.o.f*STOREY+.05+B.y;B.fit();
    const u=B.t%LOOP;B.over=B.t>WIND+DROP+(HITS-1)*LOOP+.6;return sample('hammer',B.hit>=HITS?Math.max(0,2-(B.t-WIND-DROP-(HITS-1)*LOOP)*4):u<WIND?u/WIND:u<WIND+DROP?1+(u-WIND)/DROP:Math.max(0,2-(u-WIND-DROP)/(LOOP-WIND-DROP)*2))}
  async function raise(k){ham??=hammer();const[o,g]=bring(k),B=D.build=rising(D.b,D.L,o,g);D.made.push({o,n:count=(count+1)%10});draw();
    // beside the piece, facing it: the first side with room to stand. With none the student stays where they are
    const[w0,d0]=size(o),b=D.b;for(const[x,z]of[[0,d0/2+.62],[w0/2+.62,0],[-w0/2-.62,0],[0,-d0/2-.62]]){const lx=o.x+x,lz=o.z+z,H=HOUSES[b.k];if(Math.abs(lx)>H.room[0]*b.s-.5||Math.abs(lz-H.room[2]*b.s)>H.room[1]*b.s-.5||kept(b,o.f).some(([a,c,e,f])=>lx>a-.4&&lx<c+.4&&lz>e-.4&&lz<f+.4)||D.L.some(q=>q!==o&&q.f===o.f&&!P.FURN[q.k].flat&&Math.abs(q.x-lx)<size(q)[0]/2+.45&&Math.abs(q.z-lz)<size(q)[1]/2+.45))continue;[me.x,me.z]=inWorld(b,lx,lz);me.vx=me.vz=0;B.by=true;break}
    {const[x,z]=inWorld(b,o.x,o.z);me.yaw=Math.atan2(x-me.x,z-me.z)}}
  function built(){const B=D.build;if(!B)return;whole(B);D.build=null;if(D.on&&D.L.includes(B.o)){hold(B.o);draw()}}
  // every frame, in place of the plain stand: mix() moves the body the usual way, then the hammer blows go on top
  function body(dt,mix){for(let i=chips.length;i--;){const c=chips[i];c.t-=dt;c.v.y-=8*dt;c.q.position.addScaledVector(c.v,dt);c.q.rotation.x+=dt*9;c.q.scale.setScalar(Math.max(.01,Math.min(1,c.t*3)));if(c.t<=0){A.scene.remove(c.q);chips.splice(i,1)}}
    if(D.held&&(D.look-=dt)<0){D.look=.3;check()}   // classmates walk about, so a spot can become free or taken
    const B=D.build;if(!B&&w<.02){if(ham)ham.visible=false;if(R){R.before();R=null}mix();return}
    R??=rig(A.mine.root,1);R.before();mix();R.after();
    if(B){last=blow(B,dt);w+=((B.by?1:0)-w)*Math.min(1,dt*11);if(B.over)built()}
    else w+=(0-w)*Math.min(1,dt*9);
    ham.visible=w>.3&&!!B;if(last&&w>.02)R.pose(last,w,ham,0)}
  // after every piece the page notes how the room stands, in case it is closed before Done (rlHmDraft in realm-home.js)
  const noted=()=>{if(A.draft)A.draft(D.was,P.writeRoom(D.L))};
  function put(){if(D.held)check();if(!D.held||D.bad)return;D.note='';hold(null);noted();draw()}
  function away(){const o=D.held;if(!o)return;for(const q of[o,...D.with.map(e=>e.q)]){D.L.splice(D.L.indexOf(q),1);const i=D.b.pieces.findIndex(g=>g.userData.o===q);D.b.pieces.splice(i,1)[0].removeFromParent()}D.note='';hold(null);noted();draw()}
  function turnIt(){const o=D.held;if(!o)return;if(P.FURN[o.k].wall){Object.assign(o,nextWall(o));face(o.r)}else o.r=(o.r+1)%4;
    within(D.b,o);check()}
  // a picture goes to the next wall that has room for it, as near to the wall's middle as it can. With no room anywhere it goes to the middle of the next one
  function nextWall(o){const b=D.b,H=HOUSES[b.k],cz=H.room[2]*b.s,at=(r,u)=>{const q={...o,r,x:r%2?0:u,z:r%2?cz+u:cz};[q.x,q.z]=atWall(b,q,.1);within(b,q);return q};
    for(let n=1;n<4;n++){const r=(o.r+n)%4,w=H.room[r%2?1:0]*b.s;for(let u=0;u<w;u+=.1)for(const g of[u,-u]){const q=at(r,g);if(q.r===r&&!why(b,D.L.filter(e=>e!==o),q))return q}}
    return at((o.r+1)%4,0)}
  async function buy(kind,k){if(D.busy||D.build)return;if(kind==='make'&&D.L.length>=P.ROOM)return;D.busy=true;draw();const bad=await A.step(kind,k);D.busy=false;if(!D.on)return;D.note=bad;const F=P.FURN[k];if(bad)return draw();
    if(kind==='make')return raise(k);D.note=kind==='plan'?`The ${F.n.toLowerCase()} blueprint is yours.`:A.home().want===k?`Tracking the ${F.n.toLowerCase()} in the Realm.`:'';draw()}
  /* ---------- what classmates in the house see of it: H and the piece, its place as in the saved text, which one it is (0 to 9), and 1 or 2 while it is hammered together (2: with no room to stand beside it).
     The last two pieces built are told until Done has saved the house. One in hand is told where it stood last, or every step of a finger would be a message. A classmate's page draws them and swings the hammer ---------- */
  const telling=()=>D.on?D.made.filter(e=>D.L.includes(e.o)).slice(-2).map(e=>{const{o,n}=e;if(!e.at||D.held!==o)e.at=[Math.round(o.x*20),Math.round(o.z*20),o.r];return'H'+[o.k,...e.at,o.f,n,D.build&&D.build.o===o?D.build.by?1:2:0].join('_')}):[];
  // plays that for classmate o, as crowd.work of realm-crowd.js
  function mate(o){const L=new Map();let R=null,ham=null,w=0,last=null,dirty=false;
    const off=(n,q)=>{if(q.B)whole(q.B);if(q.g)q.g.removeFromParent();L.delete(n)};
    // now: the piece they hammer at this moment
    function tend(dt){let now=null;for(const[n,q]of L){if(q.left!=null&&(q.left-=dt)<=0){off(n,q);continue}   // the saved house shows it by now
        const b=q.b??=A.houseAt(o),to=b&&b.room&&floorOf(b,q.o.f);if(!to)continue;const all=()=>[...P.readRoom(b.furn),q.o];
        if(!q.g){to.add(q.g=piece(b,all(),q.o));if(q.on)q.B=rising(b,all(),q.o,q.g)}else if(q.moved)pose(b,all(),q.g,q.o);q.moved=false;
        if(q.B){const s=blow(q.B,dt);if(q.on===1){last=s;now=q}if(q.B.over){whole(q.B);q.B=null}}}return now}
    return{loaded:false,round:0,goal:null,place(){},carry(){},get on(){return w>.02},
      told(k){const has=new Set();for(const e of k.split(',')){const m=/^H([a-z-]{1,14})_(-?\d{1,3})_(-?\d{1,3})_([0-3])_([0-2])_(\d)_([0-2])$/.exec(e);if(!m||!Object.hasOwn(P.FURN,m[1]))continue;const n=m[6],q=L.get(n)||{},v={k:m[1],x:m[2]/20,z:m[3]/20,r:+m[4],f:+m[5]};has.add(n);
          if(q.o&&(q.o.k!==v.k||q.o.f!==v.f)){off(n,q);q.o=q.g=q.B=q.b=null}if(!q.g)q.on=+m[7];q.o=Object.assign(q.o||{},v);q.moved=true;q.left=null;L.set(n,q)}
        for(const[n,q]of L)if(!has.has(n)&&q.left==null)q.left=1.5},
      before(){if(dirty){R.before();dirty=false}},
      step(dt){const now=tend(dt);if(now&&!R){R=rig(o.turn,1);ham=hammer()}w+=((now?1:0)-w)*Math.min(1,dt*(now?11:9));if(!R)return;ham.visible=w>.3&&!!now;if(last&&w>.02){R.after();dirty=true;R.pose(last,w,ham,0)}},
      hide(dt){tend(dt);if(ham)ham.visible=false},
      drop(){for(const[n,q]of L)off(n,q);if(ham)A.scene.remove(ham)}}}
  // everything is solid again and saved. If that fails the student stays here, with nothing lost
  async function done(){if(D.busy||D.build)return;if(D.held){if(D.bad)away();else put()}const t=P.writeRoom(D.L),b=D.b;if(t!==D.was){D.busy=true;draw();const bad=await A.save(t);D.busy=false;if(!D.on||D.b!==b)return;if(bad){D.note=bad;draw();return}}
    b.furn=t;solids(b,D.L);close()}
  ui.addEventListener('click',e=>{const q=e.target.closest('button[data-f]');if(!q||q.disabled)return;({turn:turnIt,put,away,done,cat(){D.cat=q.dataset.k;D.note='';draw()},pick(){D.sel=q.dataset.k;D.note='';draw()},from(){D.note=A.res(q.dataset.k).from+'.';draw()},take:()=>take(q.dataset.k),plan:()=>buy('plan',q.dataset.k),make:()=>buy('make',q.dataset.k),want:()=>buy('want',q.dataset.k)})[q.dataset.f]()});
  /* ---------- the pointer: over the floor it moves the piece in hand (a finger beside the room turns the view); on a piece it picks it up; anywhere else it turns the view ---------- */
  const ray=new THREE.Raycaster(),v2=new THREE.Vector2(),flat=new THREE.Plane(new THREE.Vector3(0,1,0),0),hitP=new THREE.Vector3();
  const aim=e=>{const r=A.canvas.getBoundingClientRect();v2.set((e.clientX-r.left)/r.width*2-1,1-(e.clientY-r.top)/r.height*2);ray.setFromCamera(v2,A.camera)};
  function floorAt(e){aim(e);flat.constant=-(D.b.y+D.f*STOREY+.05);const p=ray.ray.intersectPlane(flat,hitP);return p?inHouse(D.b,p.x,p.z):null}
  function moveTo(e){const p=floorAt(e);if(!p)return;const o=D.held,g=D.drag&&D.drag.off||[0,0];o.x=p[0]+g[0];o.z=p[1]+g[1];within(D.b,o);check()}
  // is this spot of the floor (house coordinates) inside the room? A finger on a wall aims at the floor behind it, which still counts for a picture
  function onFloor([x,z]){const H=HOUSES[D.b.k],s=D.b.s,m=P.FURN[D.held.k].wall?2.2:.3;return Math.abs(x)<H.room[0]*s+m&&Math.abs(z-H.room[2]*s)<H.room[1]*s+m}
  // true: the pointer is ours, and the page must not turn the view with it
  function down(e){if(!D.on)return false;if(D.busy||D.build)return true;
    if(D.held){if(e.pointerType==='mouse'){moveTo(e);put();return true}const p=floorAt(e);if(!p)return true;aim(e);const near=Math.hypot(p[0]-D.held.x,p[1]-D.held.z)<1.4||ray.intersectObject(D.g,true).length>0;if(!near&&!onFloor(p))return false;D.drag={id:e.pointerId,off:near?[D.held.x-p[0],D.held.z-p[1]]:[0,0]};if(!near)moveTo(e);return true}
    aim(e);const h=ray.intersectObjects(D.b.pieces.filter(g=>g.userData.o.f===D.f),true)[0];if(!h)return false;let g=h.object;while(!g.userData.o)g=g.parent;hold(g.userData.o);draw();if(e.pointerType!=='mouse'){const p=floorAt(e);D.drag={id:e.pointerId,off:p?[D.held.x-p[0],D.held.z-p[1]]:[0,0]}}return true}
  function move(e){if(!D.on||!D.held)return;if(e.pointerType==='mouse'?e.target===A.canvas:D.drag&&D.drag.id===e.pointerId)moveTo(e)}
  addEventListener('pointermove',move);for(const t of['pointerup','pointercancel'])addEventListener(t,e=>{if(D.drag&&D.drag.id===e.pointerId)D.drag=null});
  function key(c){if(!D.on)return false;if(D.build)return true;if(c==='KeyR')turnIt();else if(c==='Enter'||c==='KeyF'){if(D.held)put()}else if(c==='Delete'||c==='Backspace')away();else if(c==='Escape'){if(D.held)away();else done()}else return false;return true}
  // where the camera looks from while decorating: above the middle of the room, far enough back to see all of it, whatever the screen
  // the room sits in the middle of what the bar leaves free. A picture is hung with the view lower, so the walls show
  function view(yaw,out,at){const b=D.b,H=HOUSES[b.k],cam=A.camera,[x,z]=inWorld(b,0,H.room[2]*b.s),half=Math.max(H.room[0],H.room[1])*b.s+.6,t=Math.tan(cam.fov*PI/360),low=Math.min(.6,D.bar/innerHeight),wall=D.held&&P.FURN[D.held.k].wall;let d=Math.max(half/(t*cam.aspect),(H.room[1]*b.s+3.1)*.67/t/(1-low))*(wall?1.15:1);
    const tilt=wall?.85:.43,back=.6,y=b.y+D.f*STOREY,s=Math.sin(yaw),c=Math.cos(yaw);let down,far;const place=()=>{down=d*(Math.sin(tilt)-Math.cos(tilt)*Math.tan(tilt-Math.atan((wall?.1:low)*t)))-back;far=d*Math.sin(tilt)-back};place();
    // seen from an angle a corner can stick out, so the camera goes farther back until every corner is in the picture and above the bar
    const a=yaw-b.q.rot,ca=Math.cos(a),sa=Math.sin(a),rw=H.room[0]*b.s,rd=H.room[1]*b.s,out1=()=>{const h=d*Math.cos(tilt),fx=down-far,fy=(wall?.8:0)-h,l=Math.hypot(fx,fy),f=fx/l,g=fy/l;
      for(const i of[-rw,rw])for(const j of[-rd,rd])for(const up of wall?[0,HANG+.5]:[0]){const v=i*sa+j*ca-far,k=up-h,z=v*f+k*g;if(z<=0||Math.abs(i*ca-j*sa)>.97*z*t*cam.aspect||k*f*-1+v*g<(-1+(wall?0:2*low))*z*t)return true}return false};
    for(let n=0;n<40&&out1();n++){d*=1.03;place()}out.set(x+s*far,y+d*Math.cos(tilt),z+c*far);at.set(x+s*down,y+(wall?.8:0),z+c*down)}
  // the internet is back: what was said about the connection goes away
  const lineBack=()=>{if(/connection/.test(D.note||'')){D.note='';draw()}};
  return{get telling(){return telling()},mate,lineBack,body,draw,dress,hang,clear,open,close,down,key,view,why,kept,get on(){return D.on},D}}
