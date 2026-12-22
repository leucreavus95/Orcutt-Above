/* ================================================================
   FURNITURE in a student's own house on the housing island.
   Prices, sizes and the saved text are in realm-plots.js. This part draws the furniture of every house
   that is near, makes it solid, and lets students decorate the floor they stand on: seen from above,
   they buy a piece, move it over the floor, turn it and set it down. Done saves the whole house at once.
   ================================================================ */
const PI=Math.PI,clamp=(v,a,b)=>v<a?a:v>b?b:v,snap=v=>Math.round(v*20)/20;
/* A: {THREE, P, HOUSES, STOREY, model, scene, camera, canvas, addSolid, dropSolid, me, buy(k), save(text), purse(), say(text)} */
export function makeFurnish(A){
  const{THREE,P,HOUSES,STOREY,me}=A,box=new THREE.PlaneGeometry(1,1).rotateX(-PI/2);
  const size=o=>{const F=P.FURN[o.k];return o.r%2?[F.d,F.w]:[F.w,F.d]};   // the ground it takes, along the house's own axes
  /* ---------- drawing ---------- */
  // the light a lamp throws: a soft round patch, painted once
  let glowM=null;const glow=()=>{if(!glowM){const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d'),g=x.createRadialGradient(32,32,2,32,32,32);g.addColorStop(0,'rgba(255,214,140,.55)');g.addColorStop(.5,'rgba(255,200,120,.2)');g.addColorStop(1,'rgba(255,190,110,0)');x.fillStyle=g;x.fillRect(0,0,64,64);
    glowM=new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(c),transparent:true,depthWrite:false,blending:THREE.AdditiveBlending})}const m=new THREE.Mesh(box,glowM);m.scale.set(4.2,1,4.2);m.position.y=.02;return m};
  // a lamp that is on: its own colours shine
  const lits=new Map(),lit=m=>{if(!lits.has(m)){const c=m.clone();c.userData={key:m.userData.key};c.onBeforeCompile=m.onBeforeCompile;c.customProgramCacheKey=m.customProgramCacheKey;c.emissive.set('#ffcf8a');c.emissiveMap=c.map;c.emissiveIntensity=.75;lits.set(m,c)}return lits.get(m)};
  function piece(o){const g=new THREE.Group();g.userData.o=o;pose(g,o);if(P.FURN[o.k].glow)g.add(glow());A.model('fur-'+o.k).then(({geo,mat})=>{const m=new THREE.Mesh(geo,P.FURN[o.k].glow?lit(mat):mat);m.castShadow=m.receiveShadow=true;g.add(m)}).catch(e=>console.warn('Furniture',o.k,e));return g}
  function pose(g,o){g.position.set(o.x,.05,o.z);g.rotation.y=o.r*PI/2}
  const floorOf=(b,f)=>b.levels?b.levels[f]&&b.levels[f].g:b.room;
  const inWorld=(b,x,z)=>{const c=Math.cos(b.q.rot),s=Math.sin(b.q.rot);return[b.q.x+x*c+z*s,b.q.z-x*s+z*c]},inHouse=(b,x,z)=>{const c=Math.cos(b.q.rot),s=Math.sin(b.q.rot),dx=x-b.q.x,dz=z-b.q.z;return[dx*c-dz*s,dx*s+dz*c]};
  function solids(b,L){(b.fsol||[]).forEach(A.dropSolid);b.fsol=L.map(o=>{const F=P.FURN[o.k],[x,z]=inWorld(b,o.x,o.z),a=b.q.rot+o.r*PI/2;return A.addSolid({x,z,hw:F.w/2,hd:F.d/2,c:Math.cos(a),s:Math.sin(a),lo:o.f*STOREY-.7,hi:o.f*STOREY+1.5})})}
  // puts a house's furniture where its text says. Called when its rooms are made, and again whenever the text changes
  function dress(b,text){if(!b.room||b.furn===text)return;b.furn=text;(b.pieces||[]).forEach(g=>g.removeFromParent());const L=P.readRoom(text).filter(o=>floorOf(b,o.f));b.pieces=L.map(o=>{const g=piece(o);floorOf(b,o.f).add(g);return g});solids(b,L)}
  function clear(b){(b.fsol||[]).forEach(A.dropSolid);b.fsol=[];if(D.on&&D.b===b)close()}
  /* ---------- where a piece may stand ---------- */
  // ground that stays free: the way in, and every flight of stairs with a step before and after it. [x0,x1,z0,z1,why]
  function kept(b,f){const H=HOUSES[b.k],s=b.s,z=H.room[2]*s+H.room[1]*s,X=H.door[0]*s,W=H.door[1]*s,out=[];if(!f)out.push([X-W-.1,X+W+.1,z-1.5,z+1,'Keep the way to the door free.']);
    (H.stairs||[]).forEach(([a,c,w],k)=>{if(k!==f&&k!==f-1)return;const i=Math.abs(c[0]-a[0])>Math.abs(c[1]-a[1])?0:1,d=Math.sign(c[i]-a[i]),u=k===f?[a[i]-d*1.1,c[i]]:[a[i],c[i]+d*1.1],v=[a[1-i]-w/2-.15,a[1-i]+w/2+.15],m=[Math.min(...u),Math.max(...u)];out.push([...(i?[...v,...m]:[...m,...v]),'Keep the stairs free.'])});return out}
  // keeps a piece inside the walls, and lets it stick to a wall that is near
  function within(b,o){const H=HOUSES[b.k],[w,d]=size(o),rx=H.room[0]*b.s-w/2-.03,rz=H.room[1]*b.s-d/2-.03,cz=H.room[2]*b.s,stick=(v,r)=>{v=clamp(v,-r,r);return r-Math.abs(v)<.22?Math.sign(v)*r:v};
    const down=(v,r,c)=>{const q=Math.floor((r+1e-6)*20)/20;return clamp(snap(stick(v-c,r)+c),snap(c)-q,snap(c)+q)};o.x=down(o.x,rx,0);o.z=down(o.z,rz,cz)}
  // '' or why this piece can't stand here
  function why(b,L,o){const[w,d]=size(o),x0=o.x-w/2,x1=o.x+w/2,z0=o.z-d/2,z1=o.z+d/2,hit=(a,b,c,e)=>x0<b-.02&&x1>a+.02&&z0<e-.02&&z1>c+.02;
    for(const[a,c,e,g,t]of kept(b,o.f))if(hit(a,c,e,g))return t;
    for(const q of L){if(q===o||q.f!==o.f)continue;const[p,r]=size(q);if(hit(q.x-p/2,q.x+p/2,q.z-r/2,q.z+r/2))return'Something already stands there.'}
    const[mx,mz]=inHouse(b,me.x,me.z);return hit(mx-.45,mx+.45,mz-.45,mz+.45)?'You are standing there.':''}
  /* ---------- decorating ---------- */
  const D={on:false,b:null,f:0,L:[],held:null,g:null,bad:'',busy:false,was:'',drag:null,note:''};
  const ui=document.createElement('div');ui.id='deco';document.body.append(ui);
  const pad=new THREE.Mesh(box,new THREE.MeshBasicMaterial({color:'#4fe08a',transparent:true,opacity:.55,depthWrite:false}));
  const st=document.createElement('style');st.textContent=`
#deco{display:none;position:fixed;left:0;right:0;bottom:0;z-index:4;background:rgba(14,22,36,.92);padding:10px 12px calc(10px + env(safe-area-inset-bottom));font-size:14px}#deco.on{display:block}
.deco .foot,.deco .mini,.deco .stick,.deco #use,.deco .panel{display:none!important}.deco .msg{bottom:218px}
#deco .bar{display:flex;gap:10px;align-items:center;justify-content:space-between;margin-bottom:8px}#deco .bar p{margin:0;font-weight:600;min-width:0}#deco .bar .bad{color:#ffb09c}
#deco .list{display:flex;gap:8px;overflow-x:auto}#deco .it{flex:none;display:grid;grid-template-columns:64px auto;gap:2px 10px;align-items:center;background:rgba(255,255,255,.07);border-radius:12px;padding:6px 10px 6px 6px}#deco .it img{grid-row:1/3;width:64px;height:64px;object-fit:contain}
#deco .it b{white-space:nowrap}#deco .it div{display:flex;gap:6px}#deco button{white-space:nowrap}#deco .go{background:#ffd23f;color:#1c1604}#deco button:disabled{opacity:.45;cursor:default}#deco .acts{display:flex;gap:8px;flex-wrap:wrap}`;document.head.append(st);
  const n0=n=>n.toLocaleString('en-US'),touch=()=>document.body.classList.contains('touch');
  function draw(){ui.classList.toggle('on',D.on);document.body.classList.toggle('deco',D.on);if(!D.on)return;const dis=D.busy?'disabled':'';
    if(D.held){const n=P.FURN[D.held.k].n;ui.innerHTML=`<div class="bar"><p class="${D.bad?'bad':''}" role="status">${D.bad||`${n}: ${touch()?'drag it where you want it.':'move the mouse, then click to set it down.'}`}</p></div><div class="acts"><button data-f="turn">Turn${touch()?'':' (R)'}</button><button class="go" data-f="put" ${D.bad?'disabled':''}>Set down</button><button data-f="away">Put away</button></div>`;return}
    const left=P.ROOM-D.L.length;ui.innerHTML=`<div class="bar"><p role="status">${D.note||(D.L.length?'Tap a piece in the room to move it.':'Pick a piece to put in your house.')} <span style="opacity:.75">${n0(A.purse())} gold</span></p><button class="go" data-f="done" ${dis}>${D.busy?'Saving…':'Done'}</button></div>
    <div class="list">${Object.entries(P.FURN).map(([k,F])=>{const s=P.spare(A.home(),k,D.L);return`<div class="it"><img src="models/realm/fur-${k}.webp" alt=""><b>${F.n}</b><div>${s>0?`<button class="go" data-f="take" data-k="${k}" ${dis||left<1?'disabled':''}>Place (${s})</button>`:''}<button data-f="buy" data-k="${k}" ${dis||A.purse()<F.gold?'disabled':''}>Buy, ${n0(F.gold)}</button></div></div>`}).join('')}</div>`}
  function open(b,f){D.was=P.writeRoom(P.readRoom(b.furn));Object.assign(D,{on:true,b,f,L:P.readRoom(b.furn),held:null,g:null,bad:'',note:'',drag:null});draw()}
  function close(){hold(null);D.on=false;const b=D.b;D.b=null;draw();return b}
  function hold(o){if(D.g&&!o){pad.removeFromParent();D.g=null}D.held=o;D.bad='';if(o){D.g=D.b.pieces.find(g=>g.userData.o===o);D.g.add(pad);check()}}
  function check(){const o=D.held,F=P.FURN[o.k];pose(D.g,o);pad.scale.set(F.w+.12,1,F.d+.12);pad.position.y=.015;const bad=why(D.b,D.L,o);pad.material.color.set(bad?'#ff5a4a':'#4fe08a');if(bad!==D.bad||!ui.querySelector('[data-f=put]')){D.bad=bad;draw()}}
  function take(k){if(D.L.length>=P.ROOM){D.note=`A house holds up to ${P.ROOM} pieces.`;return draw()}
    const b=D.b,H=HOUSES[b.k],o={k,x:0,z:H.room[2]*b.s,r:0,f:D.f};within(b,o);
    // the free spot nearest to the middle, so it can often be set down at once
    let best=null;for(let x=-H.room[0]*b.s;x<=H.room[0]*b.s;x+=.4)for(let z=-H.room[1]*b.s;z<=H.room[1]*b.s;z+=.4){const q={...o,x,z:z+H.room[2]*b.s};within(b,q);const m=Math.hypot(q.x,q.z-o.z);if((!best||m<best[0])&&!why(b,D.L,q))best=[m,q]}if(best)Object.assign(o,best[1]);
    D.L.push(o);const g=piece(o);b.pieces.push(g);floorOf(b,o.f).add(g);hold(o);draw()}
  function put(){if(!D.held||D.bad)return;D.note='';hold(null);draw()}
  function away(){const o=D.held;if(!o)return;D.L.splice(D.L.indexOf(o),1);const i=D.b.pieces.findIndex(g=>g.userData.o===o);D.b.pieces.splice(i,1)[0].removeFromParent();D.note='';hold(null);draw()}
  function turnIt(){const o=D.held;if(!o)return;o.r=(o.r+1)%4;within(D.b,o);check()}
  async function buy(k){if(D.busy)return;D.busy=true;draw();const bad=await A.buy(k);D.busy=false;if(!D.on)return;D.note=bad;if(bad)draw();else take(k)}
  // everything is solid again and saved. If that fails the student stays here, with nothing lost
  async function done(){if(D.busy)return;if(D.held){if(D.bad)away();else put()}const t=P.writeRoom(D.L),b=D.b;if(t!==D.was){D.busy=true;draw();const bad=await A.save(t);D.busy=false;if(!D.on||D.b!==b)return;if(bad){D.note=bad;draw();return}}
    b.furn=t;solids(b,D.L);close()}
  ui.addEventListener('click',e=>{const q=e.target.closest('button[data-f]');if(!q||q.disabled)return;({turn:turnIt,put,away,done,take:()=>take(q.dataset.k),buy:()=>buy(q.dataset.k)})[q.dataset.f]()});
  /* ---------- the pointer: over the floor it moves the piece in hand; on a piece it picks it up; anywhere else it turns the view ---------- */
  const ray=new THREE.Raycaster(),v2=new THREE.Vector2(),flat=new THREE.Plane(new THREE.Vector3(0,1,0),0),hitP=new THREE.Vector3();
  const aim=e=>{const r=A.canvas.getBoundingClientRect();v2.set((e.clientX-r.left)/r.width*2-1,1-(e.clientY-r.top)/r.height*2);ray.setFromCamera(v2,A.camera)};
  function floorAt(e){aim(e);flat.constant=-(D.b.y+D.f*STOREY+.05);const p=ray.ray.intersectPlane(flat,hitP);return p?inHouse(D.b,p.x,p.z):null}
  function moveTo(e){const p=floorAt(e);if(!p)return;const o=D.held,g=D.drag&&D.drag.off||[0,0];o.x=p[0]+g[0];o.z=p[1]+g[1];within(D.b,o);check()}
  // true: the pointer is ours, and the page must not turn the view with it
  function down(e){if(!D.on)return false;if(D.busy)return true;
    if(D.held){if(e.pointerType==='mouse'){moveTo(e);put();return true}const p=floorAt(e);if(!p)return true;const near=Math.hypot(p[0]-D.held.x,p[1]-D.held.z)<1.4;D.drag={id:e.pointerId,off:near?[D.held.x-p[0],D.held.z-p[1]]:[0,0]};if(!near)moveTo(e);return true}
    aim(e);const h=ray.intersectObjects(D.b.pieces.filter(g=>g.userData.o.f===D.f),true)[0];if(!h)return false;let g=h.object;while(!g.userData.o)g=g.parent;hold(g.userData.o);draw();if(e.pointerType!=='mouse'){const p=floorAt(e);D.drag={id:e.pointerId,off:p?[D.held.x-p[0],D.held.z-p[1]]:[0,0]}}return true}
  function move(e){if(!D.on||!D.held)return;if(e.pointerType==='mouse'?e.target===A.canvas:D.drag&&D.drag.id===e.pointerId)moveTo(e)}
  addEventListener('pointermove',move);for(const t of['pointerup','pointercancel'])addEventListener(t,e=>{if(D.drag&&D.drag.id===e.pointerId)D.drag=null});
  function key(c){if(!D.on)return false;if(c==='KeyR')turnIt();else if(c==='Enter'||c==='KeyF'){if(D.held)put()}else if(c==='Delete'||c==='Backspace')away();else if(c==='Escape'){if(D.held)away();else done()}else return false;return true}
  // where the camera looks from while decorating: above the middle of the room, far enough back to see all of it, whatever the screen
  function view(yaw,out,at){const b=D.b,H=HOUSES[b.k],cam=A.camera,[x,z]=inWorld(b,0,H.room[2]*b.s),half=Math.max(H.room[0],H.room[1])*b.s+.6,t=Math.tan(cam.fov*PI/360),d=Math.max(half/(t*cam.aspect),(H.room[1]*b.s+2.1)/t),y=b.y+D.f*STOREY,s=Math.sin(yaw),c=Math.cos(yaw);
    out.set(x+s*d*.42,y+d*.92,z+c*d*.42);at.set(x+s*d*.1,y,z+c*d*.1)}   // looked at a little low, so the room sits above the bar
  return{dress,clear,open,close,down,key,view,why,kept,get on(){return D.on},D}}
