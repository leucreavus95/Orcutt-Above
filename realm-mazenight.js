/* ================================================================
   NIGHT ARCHIVE: the labyrinth of Hollowmere. A library without
   windows: a hall where nobody may make a noise, a page that has to be
   walked full, and two flames for four bowls, with moths and thick dark
   in between.
   realm-maze.js builds everything a labyrinth shares and calls in
   here; the rules and the saves are in realm-mere.js, the dark itself
   in realm-dark.js.
   ================================================================ */
import {darkOf,hushModel} from './realm-dark.js?v=202612261932';
const T=2,N=8;
const LOOKAT=[.3,2.6];   // on an upright phone the camera looks this far right of and below the middle of the big page, so that the buttons and the message lie beside it
const LAY={in:[0,0,'soft',4.3,3.5,5],hush:[0,19,'hall'],guard:[0,39,'six',4.4],ink:[-21,39,'page'],chest:[-21,19,'round',3.6,3.6],red:[21,0,'round',4.3,3.9],fire:[42,-1,'clover'],
  blue:[43,19,'soft',4.5,4.3,4.4],green:[21,19,'flower'],cut:[21,39,'cloud'],store:[64,20,'round',4.6,3.8],gate:[43,39,'six',4.4],warden:[43,59,'flower'],nook:[21,50,'round',3.1,2.5],under:[64,33,'round',3,2.7]};
const NICHES=[['guard',Math.PI/2-.2,3.6],['red',-Math.PI/2+.5,3.4],['green',Math.PI+.4,4.4],['store',.3,4.1],['in',Math.PI-.5,3.6],['blue',.6,4],['gate',0,3.9]];
const OPEN=['########','#......#','#......#','#......#','#......#','#......#','#......#','########'],PILLARS=['########','#......#','#.#..#.#','#......#','#......#','#.#..#.#','#......#','########'];
const MAPS=Object.fromEntries(Object.keys(LAY).map(k=>[k,k==='guard'||k==='gate'?PILLARS:OPEN]));
/* The silent hall, in metres from the middle of the room: the student comes in at z=+9 and leaves at z=-9. Rows of creaking boards lie right
   across it, each with one stone in it. Running, landing from a jump or stepping on a board calls the Hush. It also drifts to and fro
   by itself, along the third and the fourth free strip, so there is something to wait for. */
const ROWS=[[5.4,-3.6],[2.9,3.1],[.4,-1.1],[-2.1,4.3],[-4.6,-2.4]],DEEP=.62,STONE=.8,HALLX=6.2,TOUCH=1.5,LOOPS=13;
/* The page: 5 squares of 1.7 m across, 6 up. */
const CELL=1.7,spot=([c,r])=>[(c-2)*CELL,(r-2.5)*CELL];
// the next square of a line that fills the whole page from here (seen: the squares already written), or null when some white would be left over
export const pageNext=(B,at,seen)=>{const no=new Set(B.no.map(String)),S=new Set(seen),all=30-B.no.length,end=B.end+'',near=([c,r])=>[[c+1,r],[c-1,r],[c,r+1],[c,r-1]].filter(q=>q[0]>=0&&q[1]>=0&&q[0]<5&&q[1]<6&&!no.has(q+'')&&!S.has(q+''));
  const go=p=>{if(S.size===all)return p+''===end;if(p+''===end)return false;const F=new Set(),L=[p];while(L.length)for(const q of near(L.pop()))if(!F.has(q+'')){F.add(q+'');L.push(q)}if(F.size<all-S.size)return false;   // some white is cut off
    for(const q of near(p)){S.add(q+'');if(go(q))return q;S.delete(q+'')}return false};return go(at)||null};
const BOWL={red:1,blue:2,green:4,cut:8},TINT={red:'#ff5a48',blue:'#5a8cff',green:'#58e07a',cut:'#fff4dc'};
const LAMP=4.4,FLAME=6.4,FIRE=8;   // how far they shine

export const NIGHT={X0:5000,real:{door:'maze-d-askdoor',wide:1.1,tablet:'maze-d-tablet',ink:[-.01,.9,.12,.6,.86,-.197,.05]},LAY,NICHES,MAPS,look:{stone:'#8f88a8',floor:'#6d6580',slab:'#4f4862',cut:[1.5,1.4,1.75],top:'models/realm/slate.webp',tint:[1.1,1.05,1.35],under:'#0c0a18',sky:'#141026'},
  secret:{wall:'nook',wallFrom:'cut',roof:'under',from:'store',reach:4.6},
  size:{hush:[4.6,5.2],ink:[4.2,4.8],warden:[5,5],fire:[5,5]},
  shapes:{hall:(x,z)=>{const a=Math.abs(x)-7+1.2,b=Math.abs(z)-9+1.2;return Math.hypot(Math.max(a,0),Math.max(b,0))+Math.min(Math.max(a,b),0)-1.2},page:(x,z)=>{const a=Math.abs(x)-6.6+1.8,b=Math.abs(z)-7.4+1.8;return Math.hypot(Math.max(a,0),Math.max(b,0))+Math.min(Math.max(a,b),0)-1.8}},
  bare:['fire','under','nook','hush','ink','green'],even:[],bars:'page',above:['ink'],box:{hush:[3.5,3.5,4.5],ink:[3.3,3.3,3.7]},crackSay:'Pull the odd book',crackAt:3.9,
  map:[21,0],tall:92,tablets:[['in',1.7,1.8],['red',1.7,1.8],['cut',6.2,1.9]],noteName:'Notes',
  gold:[['gold1','store',6.4,2.2],['gold2','red',6,6],['gold3','gate',6,1.3]],
  pack(k,o){if(k==='guard')o.yaw=0;if(k==='store')o.z+=1;if(k==='blue')o.yaw=Math.PI/2;if(k==='cut')o.yaw=.4},
  setup(K){const{star,oddBook,A,Z,THREE,G,X0,tile,mid,seg,mat,say,me,floorAt,act,touch}=K,O=new THREE.Object3D(),dark=darkOf(A),glowM=(c,o)=>new THREE.MeshBasicMaterial(o?{color:c,transparent:true,opacity:o,depthWrite:false,side:THREE.DoubleSide}:{color:c});
    const wood=mat('#5c4656',{flatShading:true}),deep=mat('#40324a',{flatShading:true}),paper=mat('#e9dfc8'),iron=mat('#3a3744',{flatShading:true}),bone=mat('#b9b2c8',{flatShading:true});
    const st=()=>Z.M.st,here=k=>{const[a,b]=mid(Z.M.rooms[k]);return[me.x-a,me.z-b]};
    // the ways with something in them: moths ('m') or thick dark ('d'). Counted along the path from its first room.
    let ways=null;const cross=()=>ways||(ways=[['fire','blue','d'],['red','green','m'],['blue','green','m'],['green','cut','m'],['blue','store','m'],['store','under','d']].map(([a,b,kind])=>{const L=Z.paths[a+b]||[...Z.paths[b+a]].reverse(),i=b==='under'?10:8,[x,z]=L[i],u=L[i+1][0]-L[i-1][0],v=L[i+1][1]-L[i-1][1],l=Math.hypot(u,v);return{a,b,kind,x,z,u:u/l,v:v/l}}));
    const along=(w,x,z)=>[(x-w.x)*w.u+(z-w.z)*w.v,-(x-w.x)*w.v+(z-w.z)*w.u];
    const lit=k=>!!BOWL[k]&&(st().open||!!(st().lit&BOWL[k])),safe=w=>st().open||lit(w.a)||lit(w.b);
    // the page
    const HELP=5,P={on:false,at:null,seen:new Set(),t:0,n:0,next:null},board=()=>K.act&&Z.M.pages[Math.min(1,st().page)];
    const cellAt=(x,z)=>{const c=Math.round(x/CELL+2),r=Math.round(z/CELL+2.5);if(c<0||r<0||c>4||r>5)return null;const[a,b]=spot([c,r]);return Math.hypot(x-a,z-b)<.68?[c,r]:null};
    function wipe(msg){P.on=false;P.at=null;P.seen.clear();P.edge=null;P.t=.6;P.next=null;P.n++;if(P.n===HELP)say('Dot whispers: “I think I see it. Begin at the ring, and follow the golden squares!”',5200);else if(msg)say(msg,3000);paint()}
    // Dot's help after five spoiled pages: the next square of the line is gold
    function hint(){P.next=P.n>=HELP&&P.on&&P.seen.size<30-board().no.length?pageNext(board(),P.at,P.seen):null;if(P.n>=HELP&&P.on&&!P.next&&P.seen.size<30-board().no.length)say('Dot: “This line leaves white behind. Step off the page, and begin again.”',3600);paint()}
    function paint(){if(!Z.squares)return;const s=st(),B=board(),done=s.page>1;Z.squares.forEach((q,i)=>{const c=i%5,r=i/5|0,no=!done&&B.no.some(n=>n[0]===c&&n[1]===r),in_=done||P.seen.has(c+','+r);q.material.color.set(no?'#0a0812':in_?'#241d3a':P.next&&P.next[0]===c&&P.next[1]===r?'#ffc928':'#efe6d0');q.position.y=no?.03:.045;Z.blots[i].visible=no});
      const[a,b]=spot(B.end);Z.star.position.set(a,.075,b);Z.star.visible=!done;const[c,d]=spot([2,5]);Z.ring.position.set(c,.075,d);Z.ring.visible=!done&&!P.on}
    const solids=[];function blocks(){solids.splice(0).forEach(A.dropSolid);if(st().page>1)return;const[cx,cz]=mid(Z.M.rooms.ink);for(const q of board().no){const[a,b]=spot(q);solids.push(A.solidC(cx+a,cz+b,.62))}}
    // the Hush of the silent hall
    const H={x:0,z:0,mad:0,g:null};
    const hallAt=(x,z)=>ROWS.some(([r,s])=>Math.abs(z-r)<DEEP&&Math.abs(x-s)>STONE)&&Math.abs(x)<7&&Math.abs(z)<9;
    // the two stones in the gate shine once their bowls burn
    const look=()=>{const s=st();(Z.eyes||[]).forEach((m,i)=>{if(m)for(const k of['color','emissive'])m[k].set(s.open||s.lit&(i?8:1)?i?TINT.cut:TINT.red:'#2a2436')})};
    let air=false;
    return{open:s=>({page:s.page>1}),
      lock(p,{real,d}){Z.eyes=[null,null];[-1,1].forEach((q,i)=>{const t=new THREE.Group();t.position.set(q*.69,1.6,0);t.add(real('maze-disc',{shape:b=>b.translate(0,-.745,0).scale(.6,.6,.7)}),real('maze-l-prism',{shape:b=>b.translate(0,-.395,0).scale(.85,.85,.85),then:e=>{Z.eyes[i]=e.material;e.material.emissiveIntensity=.6;look()}}));(d.tags=d.tags||[]).push(t);p.add(t)})},
      build(M,g,{put,slab,stone,real,many,flame}){const R=A.seed('night');ways=null;
        // bookcases along the walls, all drawn together, some of them darker
        {const S=[],taken=(x,z)=>Object.values(Z.paths).some(L=>L.some((q,n)=>n&&seg(x,z,L[n-1],q)<3.3))||Object.values(Z.props).some(p=>Math.hypot(p.position.x-x,p.position.z-z)<2)||S.some(q=>Math.hypot(q[0]-x,q[1]-z)<2.35),slope=(x,z)=>{const e=.2,a=floorAt(x+e,z)-floorAt(x-e,z),b=floorAt(x,z+e)-floorAt(x,z-e),l=Math.hypot(a,b)||1;return[a/l,b/l]};
          for(const k in M.rooms){if(['hush','ink','fire','nook','under'].includes(k))continue;const[cx,cz]=mid(M.rooms[k]);for(let i=0;i<90;i++){const a=i/90*6.283,d=()=>{for(let r=3;r<11;r+=.12)if(floorAt(cx+Math.sin(a)*r,cz+Math.cos(a)*r)>-.42)return r;return 0},r=d();if(!r)continue;const x=cx+Math.sin(a)*r,z=cz+Math.cos(a)*r;if(taken(x,z)||k==='cut'&&Math.abs(x-cx)<2.2&&z<cz)continue;const[u,v]=slope(x,z);S.push([x,z,Math.atan2(-u,-v),R()])}}
          for(const q of S)A.solidB(q[0],q[1],2,.7,q[2]);
          [[1.9,1.75,1.95],[1.45,1.5,1.85]].forEach((col,n)=>g.add(many('camp-bookcase',S.filter((_,i)=>(i*2+(i>>2))%3?!n:n).map(([x,z,a])=>[x,0,z,a]),{col,shape:b=>b.scale(.87,.95,.82)})))}
        // the silent hall: rows of boards, the stone in each, the closing bell, and the Hush
        {const[cx,cz]=mid(M.rooms.hush),h=new THREE.Group();h.position.set(cx,0,cz);g.add(h);const slats=[],pads=[];
          for(const[z,s]of ROWS){for(const[a,b]of[[-6.95,s-STONE-.02],[s+STONE+.02,6.95]]){const n=Math.round((b-a)/1.3),w=(b-a)/n;for(let i=0;i<n;i++)slats.push([a+(i+.5)*w,.075,z,0,w])}pads.push([s,.06,z])}
          h.add(many('maze-e-step',pads,{col:[1.9,1.85,2.1],shape:b=>b.translate(0,-1,0).scale(STONE*1.75,.2,DEEP*1.9)}));for(const w of new Set(slats.map(q=>q[4])))h.add(many('maze-d-boards',slats.filter(q=>q[4]===w).map(q=>q.slice(0,4)),{col:[1.75,1.6,1.7],shape:b=>b.translate(0,-1,0).scale(w*.99,.16,DEEP*2)}));
          const l=new THREE.Group();const bell=new THREE.Group();bell.position.y=1.3;bell.add(real('maze-d-bell',{part:'bell',col:[2.1,1.9,1.6],shape:b=>b.translate(0,-1.3,0)}));l.add(real('maze-d-bell',{part:'stand'}),bell);l.userData.b=bell;put('bell',l,cx+4.9,cz-7.4,.5);
          H.g=hushModel(A);g.add(H.g)}
        // the empty page
        {const[cx,cz]=mid(M.rooms.ink),h=new THREE.Group();h.position.set(cx,0,cz);g.add(h);h.add(G(new THREE.BoxGeometry(CELL*5+.7,.04,CELL*6+.7),deep,0,.02,0));Z.squares=[];Z.blots=[];
          for(let i=0;i<30;i++){const[a,b]=spot([i%5,i/5|0]),q=new THREE.Mesh(new THREE.BoxGeometry(CELL*.93,.03,CELL*.93),new THREE.MeshLambertMaterial({color:'#efe6d0'}));q.position.set(a,.045,b);q.receiveShadow=true;h.add(q);Z.squares.push(q);const o=new THREE.Group();o.position.set(a,0,b);o.add(real('maze-d-inkpot',{col:[1.5,1.4,1.9],shape:b=>b.scale(.93,.95,.93)}),real('maze-feather',{col:[1.6,1.5,1.7],shape:b=>b.scale(.75,1,.75).rotateZ(-.28).translate(.04,.62,0)}));h.add(o);Z.blots.push(o)}
          Z.star=star(.5);Z.ring=new THREE.Mesh(new THREE.RingGeometry(.42,.66,24).rotateX(-Math.PI/2),glowM('#8a5aff'));h.add(Z.star,Z.ring)}
        // the hearth: a chimney of books round the campfire
        {const[x,z]=mid(M.rooms.fire);for(const[a,s]of[[.8,1],[2.3,.8],[3.9,1.1],[5.4,.9]]){const q=real('camp-bookheap',{shape:b=>b.scale(s,s,s)});q.position.set(x+Math.sin(a)*4.2,0,z+Math.cos(a)*4.2);q.rotation.y=a;g.add(q);A.solidC(q.position.x,q.position.z,.75*s)}
          const f=flame(.62,1.9);f.position.set(x,.15,z);g.add(f);Z.hearth=f}
        // the four bowls
        Z.fires={};for(const k in BOWL){const[x,z]=k==='green'?mid(M.rooms.green):tile(M.rooms[k],k==='blue'?5.6:2.3,k==='cut'?4.2:4.6),q=new THREE.Group();q.add(real('maze-d-bowl',{col:[1.9,1.75,1.9],shape:b=>b.scale(1.95,1.38,1.95)}));
          for(let i=0;i<4;i++){const a=i/4*6.283+.785,e=real('camp-icespike',{col:TINT[k],glow:'#'+new THREE.Color(TINT[k]).multiplyScalar(.5).getHexString(),shape:b=>b.scale(.34,.33,.34)});e.position.set(Math.sin(a)*.5,-.02,Math.cos(a)*.5);e.rotation.y=a*2.3;q.add(e)}const f=flame(.42,1.05);f.position.y=1.42;q.add(f);Z.fires[k]=f;put('bowl'+k,q,x,z,.62)}
        // moths: one swarm for each way; they fly to the bowl that burns
        Z.moths=cross().filter(w=>w.kind==='m').map((w,i)=>{const n=46,m=new THREE.InstancedMesh(new THREE.CircleGeometry(.11,3),glowM('#e8dcf0',.9),n);m.frustumCulled=false;g.add(m);return{w,m,n,x:w.x,z:w.z,s:Array.from({length:n},()=>[R()*6.28,R(),R(),.6+R()])}});
        // the thick dark
        Z.gloom=cross().filter(w=>w.kind==='d').map(w=>{const q=new THREE.Group();for(let i=0;i<7;i++){const m=new THREE.Mesh(new THREE.PlaneGeometry(5.4,3.4),glowM('#050308',.62));m.position.set(w.x+w.u*(i-3)*.8,1.5,w.z+w.v*(i-3)*.8);m.rotation.y=Math.atan2(w.u,w.v);q.add(m)}g.add(q);return{w,g:q,k:1}});
        // the flame in the student's hand
        Z.hand=flame(.17,.5);g.add(Z.hand);
        // one book on the shelf in front of the secret room stands out, a little
        {const d=Z.doors.crack,q=oddBook();q.position.x+=d.x;q.position.z+=d.z+.82;g.add(q);Z.odd=q;const c=Z.sh0=real('camp-bookcase',{col:[1.9,1.75,1.95],shape:b=>b.scale(1.13,.95,.55)});c.position.set(d.x,0,d.z+.82);g.add(c)}
        // reading desks, and in the last room the chair of whoever read here last
        for(const[k,i,j,r]of[['guard',3.4,.9,0],['gate',1.2,5.6,.6],['store',1.4,5.2,-.5],['store',5.7,5.6,.9]]){const[x,z]=tile(M.rooms[k],i,j);if(floorAt(x,z)>-.9)continue;const q=k==='gate'?real('camp-lectern',{col:[1.8,1.65,1.8]}):real('camp-sorttable',{col:[1.8,1.65,1.8],shape:b=>b.scale(.68,.68,.68)});q.position.set(x,0,z);q.rotation.y=r;g.add(q);k==='gate'?A.solidB(x,z,1.1,.9,r):A.solidB(x,z,1.9,1,r)}
        {const[x,z]=mid(M.rooms.warden),q=real('maze-d-throne',{see:1,col:[1.9,1.75,1.9],shape:b=>b.scale(.95,.95,.95)});q.position.set(x,0,z-5);g.add(q);A.solidB(x,z-5,2.5,1.8,0)}},
      spots(k,s,add,p){const closed=n=>Z.M.packs[n]&&!s.k[n];
        if(k==='hush'&&!s.calm)add(p.bell.position,2,'Ring the closing bell',()=>act('calm'));
        if(k==='fire'&&s.page>1&&!s.open)add(p.fire.position,2.6,s.c?'Put the flame back':'Take a flame',()=>act(s.c?'back':'flame'));
        for(const n in BOWL)if(k===n&&!s.open&&!closed(n)){const on=s.lit&BOWL[n];if(on&&!s.c)add(p['bowl'+n].position,2.2,'Take the flame',()=>act('take',n));else if(!on&&s.c)add(p['bowl'+n].position,2.2,'Light the bowl',()=>act('put',n))}},
      sync(s){for(const k in BOWL)Z.fires[k].visible=lit(k);Z.hearth.visible=s.page>1;look();if(Z.pageWas!==s.page){Z.pageWas=s.page;blocks();P.on=false;P.at=null;P.seen.clear();P.next=null;P.n=0}paint();for(const n in Z)if(/^sh\d|^odd$/.test(n)&&Z[n])Z[n].visible=!s.crack},
      hud(s,box){const line=t=>{const q=document.createElement('p');q.textContent=t;box.appendChild(q)};if(s.page>1&&!s.open)line('Flames out there: '+((s.c?1:0)+[1,2,4,8].filter(b=>s.lit&b).length)+' of 2');if(s.c)line('You carry a flame')},
      enter(){H.mad=0;H.t=0;air=false;P.on=false;P.at=null;P.seen.clear();const s=st();if(s.c)act('back');paint()},
      board:(k,s)=>k==='ink'&&s.page<2,aim(){if(innerWidth>=innerHeight||Z.room!=='ink'||st().page>1)return null;const[a,b]=mid(Z.M.rooms.ink);return[a+LOOKAT[0],b+LOOKAT[1],12.5]},
      into(k,s){K.hud();if(k==='hush'&&!s.calm)say('A sign: QUIET. Walk slowly, and mind the floor.',3200);if(k==='ink'&&s.page<2)say('A page as big as a room. The ring is where the pen goes down, the star is where it lifts.',4200)},
      step(dt,now,k,s,quiet,p){
        // the silent hall
        const[hx,hz]=here('hush'),[cx,cz]=mid(Z.M.rooms.hush),inHall=Math.abs(hx)<7.2&&Math.abs(hz)<8.6;
        H.g.visible=!s.calm;if(!s.calm&&(k==='hush'||k==='in'||k==='guard')){if(!quiet)H.t=(H.t||0)+dt;const u=H.t/LOOPS*Math.PI*2,tx=Math.sin(u)*5.2,tz=Math.cos(u)>0?1.65:-3.35;
            if(!H.mad){const v=2.6*dt,dx=tx-H.x,dz=tz-H.z,d=Math.hypot(dx,dz);if(d>.01){const m=Math.min(d,Math.max(v,d*dt*1.5));H.x+=dx/d*m;H.z+=dz/d*m}
              const v0=Math.hypot(me.vx||0,me.vz||0),land=air&&!(me.jy>0);if(!quiet&&inHall&&hz>-6.4&&(hallAt(hx,hz)&&!(me.jy>.05)||land||v0>(A.PACE.walk+A.PACE.run)/2||Math.hypot(H.x-hx,H.z-hz)<TOUCH)){H.mad=1;say(land?'Your landing echoes through the whole hall.':hallAt(hx,hz)?'CREEEAK.':v0>5.5?'Your steps echo through the whole hall.':'It bumps into you.',1200)}}
            else if(!quiet){const dx=hx-H.x,dz=hz-H.z,d=Math.hypot(dx,dz),m=Math.min(d,10*dt);if(d>.01){H.x+=dx/d*m;H.z+=dz/d*m}if(d<1){H.mad=0;H.x=0;H.z=tz;A.moveTo(cx,cz+10.4,Math.PI);const r=act('shh');if(r&&r.msg)say(r.msg,3800)}}
            if(H.mad&&!inHall&&hz>8.6)H.mad=0;H.g.position.x=cx+H.x;H.g.position.z=cz+H.z;H.g.userData.float(now,0);H.g.scale.setScalar(H.mad?1.35:1)}
        air=me.jy>.05;
        p.bell.userData.b.rotation.z=s.calm?0:Math.sin(now*.003)*.06;
        // the page
        P.t=Math.max(0,P.t-dt);const was=P.pv,to=P.pv=k==='ink'?here('ink'):null,len=was&&to?Math.hypot(to[0]-was[0],to[1]-was[1]):0,parts=len<2?Math.max(1,Math.ceil(len/.15)):1;
        // every square on the way since the last picture counts, or a slow computer would miss one that was only touched
        for(let i=1;i<=parts&&k==='ink'&&s.page<2&&!quiet&&!P.t;i++){const x=was?was[0]+(to[0]-was[0])*i/parts:to[0],z=was?was[1]+(to[1]-was[1])*i/parts:to[1],c=cellAt(x,z),B=board(),out=Math.abs(x)>CELL*2.5+.1||Math.abs(z)>CELL*3+.1;
          const e=[Math.round(x/CELL+2),Math.round(z/CELL+2.5)],by=(a,b)=>Math.abs(a[0]-b[0])+Math.abs(a[1]-b[1])===1;
          if(!P.on||c&&c+''===P.at+'')P.edge=null;else if(!c&&by(e,P.at)&&e[0]>=0&&e[1]>=0&&e[0]<5&&e[1]<6&&!B.no.some(n=>n+''===e+''))P.edge=e;   // the square next door whose rim was touched last
          if(P.on&&out)wipe('You step off the page, and the ink runs dry. Begin at the ring again.');
          else if(c&&!P.on){if(c[0]===2&&c[1]===5){P.on=true;P.at=c;P.seen.add(c+'');paint();hint()}}
          else if(c&&(c[0]!==P.at[0]||c[1]!==P.at[1])){const q=P.edge;
            // whoever cut the corner of the square in between was on it all the same
            if(!by(c,P.at)&&q&&by(q,P.at)&&by(q,c)&&!P.seen.has(q+'')&&!P.seen.has(c+'')&&q+''!==B.end+''){P.at=q;P.seen.add(q+'')}
            const next=by(c,P.at);
            if(P.seen.has(c+''))wipe('You step in wet ink, and the whole page runs. Begin at the ring again.');
            else if(!next)wipe('The line breaks. A pen only moves to the square next door. Begin at the ring again.');
            else{P.at=c;P.seen.add(c+'');paint();if(P.seen.size===30-B.no.length){const r=act('page');if(r&&r.msg)say(r.msg,5200)}
              else if(c[0]===B.end[0]&&c[1]===B.end[1])say('The star, but there is still white on the page.',2600);if(s.page<2)hint()}}}
        // moths and the thick dark
        const y=me.jy||0;Z.hand.visible=!!s.c;Z.hand.position.set(me.x+Math.sin(me.yaw)*.5,y+1.15,me.z+Math.cos(me.yaw)*.5);
        for(const f of[Z.hand,Z.hearth,...Object.values(Z.fires)])if(f.visible)f.userData.go(now);
        for(const w of cross()){const[a,b]=along(w,me.x,me.z),near=Math.abs(a)<1.4&&Math.abs(b)<4;if(quiet)continue;
          if(w.kind==='m'){if(near&&s.c&&!safe(w)){const r=act('moth');if(r&&r.msg)say(r.msg,4200)}}
          else if(near&&!s.c&&!s.open){if(w.b==='under')A.moveTo(...(([u,v])=>[u,v+1.5])(mid(Z.M.rooms.store)),0);else{const[u,v]=mid(Z.M.rooms.fire);A.moveTo(u,v+3,Math.PI)}
            if(w.b==='under')say('You walk in a circle and come out where you went in. Your lantern is too small for this.',4000);else{const r=act('dark');if(r&&r.msg)say(r.msg,4600)}}}
        for(const q of Z.moths){const w=q.w,at=lit(w.a)?w.a:lit(w.b)?w.b:null,hunt=!at&&s.c&&Math.hypot(me.x-w.x,me.z-w.z)<5,g=at?Z.props['bowl'+at].position:hunt?me:w,sp=Math.min(1,dt*(at?1.4:3));q.x+=((g.x)-q.x)*sp;q.z+=((g.z)-q.z)*sp;
          const far=Math.hypot(q.x-me.x,q.z-me.z)>34;q.m.visible=!far;if(far)continue;q.s.forEach(([o,r,h,v],i)=>{const a=o+now*.0011*v*(i%2?1:-1),R0=(at?.7:.5)+r*(at?1.1:1.7);O.position.set(q.x+Math.sin(a)*R0,.7+h*1.8+Math.sin(now*.004*v+o)*.25,q.z+Math.cos(a)*R0);O.rotation.set(now*.02*v,a,o);O.scale.setScalar(1);O.updateMatrix();q.m.setMatrixAt(i,O.matrix)});q.m.instanceMatrix.needsUpdate=true}
        for(const q of Z.gloom){const d=Math.hypot(me.x-q.w.x,me.z-q.w.z),open=s.open&&q.w.b!=='under'||s.c&&d<9;q.k+=((open?0:1)-q.k)*Math.min(1,dt*3);q.g.visible=q.k>.02;for(const m of q.g.children)m.material.opacity=.62*q.k}
        // what shines
        const L=[[me.x,y,me.z,s.c?FLAME+Math.sin(now*.013)*.12:LAMP,.98]],E=[];if(s.page>1||s.fire){const[a,b]=mid(Z.M.rooms.fire);L.push([a,0,b,s.page>1?FIRE:3.4,1])}
        for(const n in BOWL){const b=p['bowl'+n].position;L.push(lit(n)?[b.x,.6,b.z,FLAME+.6+Math.sin(now*.01+b.x)*.15,1]:[b.x,.2,b.z,1.5,.35])}
        if(!s.calm&&H.g.visible)L.push([cx+H.x,1,cz+H.z,1.7,.7]);if(k==='ink'&&s.page<2){const[a,b]=mid(Z.M.rooms.ink);L.push([a,0,b,9,.8])}{const o=p.out.position;L.push([o.x,1,o.z,2.6,.7])}
        for(const q of Z.moths)L.push([q.x,1.2,q.z,2,.4]);if(s.open)for(const n of['gate','warden']){const[a,b]=mid(Z.M.rooms[n]);L.push([a,0,b,9,.85])}
        for(const n in Z.packs){const q=Z.packs[n];if(q.gone||q.sleep)continue;const d=Math.hypot(q.x-me.x,q.z-me.z);if(d>24||L.some(l=>Math.hypot(l[0]-q.x,l[2]-q.z)<l[3]*.75&&l[4]>.8))continue;const a=Math.atan2(me.x-q.x,me.z-q.z)-q.yaw;if(Math.abs(Math.atan2(Math.sin(a),Math.cos(a)))<1.3)for(const m of q.ms)E.push([m.x+Math.sin(q.yaw)*.4,m.big*.62,m.z+Math.cos(q.yaw)*.4,q.st==='idle'?'#ffd86a':'#ff6a4a'])}
        dark.draw('maze',1,L,E)},
      away(){dark.off('maze')},
      doorSay(s,D){if(s.page<2)touch('dpage',D.page.x,D.page.z,2.6,()=>({msg:'Bars, and behind them a cold fireplace. Somewhere in here is something that opens them.'}))}}}};
export{ROWS,CELL,BOWL,DEEP,STONE};
