/* ================================================================
   GLEAMING VAULT: the labyrinth of Lumen Spires. A lamp that hunts
   through the shade, a twin made of glass, and bridges that are only
   there while their own colour of light shines.
   realm-maze.js builds everything a labyrinth shares and calls in
   here; the rules and the saves are in realm-lumen.js.
   ================================================================ */
import {WICKS} from './realm-fire.js?v=0';
const T=2,N=8;
const TWINAT=[-2,-.3,14];   // where the camera looks then, from the middle of the student's half, and how many metres it shows from side to side
const LAY={in:[18,0,'round',3.8,3.6],store:[39,0,'cloud'],shade:[-3,-2,'hall'],guard:[-24,0,'six',4.3],twin:[-24,19,'glass'],fire:[-4,20,'round',4.1,3.7],red:[17,19,'soft',4.5,4.2,4.6],
  blue:[-4,38,'round',4.7,4.2],green:[18,38,'clover'],cut:[38,37,'soft',4.6,4.4,5],chest:[-24,37,'round',3.6,3.7],gate:[18,57,'six',4.5],warden:[39,58,'flower'],nook:[38,48,'round',3.1,2.5],under:[40,12,'round',3.1,2.6]};
const NICHES=[['in',-Math.PI/2+.7,3],['red',0,3.8],['blue',Math.PI,3.7],['guard',Math.PI,3.7],['store',0,4],['cut',0,3.8],['fire',Math.PI/2+2.3,3]];
const OPEN=['########','#......#','#......#','#......#','#......#','#......#','#......#','########'],PILLARS=['########','#......#','#.#..#.#','#......#','#......#','#.#..#.#','#......#','########'];
const MAPS=Object.fromEntries(Object.keys(LAY).map(k=>[k,k==='guard'||k==='gate'?PILLARS:OPEN]));
/* Light: 1 red, 2 green, 4 blue, added up. The ways that need a mixture: [room, room, mixture]. */
const WAYS=[['fire','blue',1],['red','green',1],['blue','green',5],['green','cut',3]],LAMPS={red:1,green:2,blue:4};
const TINT=['#4a4668','#ff5a48','#4fe070','#ffd93a','#4a86ff','#ff5ae6','#46e6f2','#ffffff'];
const HALF=3.6;   // how far a gap reaches along its path, each way from the middle
const POOL=[2.4,.7,4.6,2.6];   // the gap in front of the lost lenses' secret, in tiles; only white light bridges it
/* The hall of shade: metres from the middle of the room, the student comes in at x=9 and leaves at x=-9. The lamp runs to and fro behind
   the far wall. With these pillars there is a way through (about 18 seconds of short walks and waits), and nobody gets through without
   stopping: 4,900 straight runs, walking and sprinting, all ended in the light. */
const SHADE=[[6.5,1.3,.9],[2.6,.8,.88],[-.3,1.6,.84],[-2.6,2.4,.91],[-6.4,3.1,1.01]],LAMPZ=-6.6,LAMPX=7.7,PERIOD=16.7,CALM=7.8;
/* The glass twin: cells of 1.6 m, 5 across and 7 down. It copies every step the other way round, and its own blocks stop it. The first
   pair of plates takes 34 steps, the second 35. */
const CELL=1.6,MINE=[[0,2],[3,4],[3,5]],ITS=[[2,0],[4,1],[1,3],[4,5]],PLATES=[[[0,0],[3,5]],[[3,6],[0,5]]],BEGIN=[2,6],FAR=-9.8,EDGE=[3.55,5.15];
const RING=Array.from({length:8},(_,i)=>(i+.5)/8*6.28);   // the benches of the last hall stand in a ring
const spot=([c,r])=>[(c-2)*CELL,(r-3)*CELL];

export const VAULT={X0:4000,real:{door:'maze-l-askdoor',tablet:'maze-l-tablet'},LAY,NICHES,MAPS,look:{stone:'#efe3c6',floor:'#d9cba8',slab:'#8a7a9a',cut:[2.5,2.05,1.9],top:'models/realm/gilt.webp',tint:[1.25,1.2,1.1],under:'#120f2e',sky:'#262052',base:-3},
  secret:{wall:'nook',wallFrom:'cut',roof:'under',from:'store',reach:4},
  size:{shade:[5.1,3.8],twin:[3,3.1],warden:[5,5]},span:{twin:[17,14,14,14]},
  shapes:{hall:(x,z)=>{const a=Math.abs(x)-10+1.4,b=Math.abs(z-.6)-6.3+1.4;return Math.hypot(Math.max(a,0),Math.max(b,0))+Math.min(Math.max(a,b),0)-1.4},glass:(x,z)=>{const a=Math.abs(x+4.9)-9.1+.8,b=Math.abs(z)-5.75+.8;return Math.hypot(Math.max(a,0),Math.max(b,0))+Math.min(Math.max(a,b),0)-.8}},
  bare:['fire','under','nook','shade','twin','green'],even:[],bars:'sun',above:['shade','twin'],box:{shade:[5,5,3.2],twin:[7,2.1,2.9]},crackSay:'Reach into the light',
  map:[8,-1],tall:92,tablets:[['in',1.6,1.6],['guard',6.1,1.5],['red',5.7,1.6]],noteName:'Notes',
  gold:[['gold1','store',5.25,2.8],['gold2','blue',1.2,2],['gold3','gate',6,1.3]],
  pack(k,o){if(k==='guard')o.yaw=Math.PI/2;if(k==='store')o.z+=1;if(k==='blue')o.yaw=0;if(k==='cut')o.yaw=-Math.PI/2},
  setup(K){const{soft,wicks,A,Z,THREE,G,X0,tile,mid,seg,list,geo,bank,mat,say,me,floorAt,act,touch}=K,O=new THREE.Object3D();
    const mix=()=>Z.M.st.open?7:Z.M.st.lamp,shines=c=>Z.M.st.open||Z.M.st.lamp===c;
    const rect=(x,z,x0,z0,x1,z1,r)=>Math.hypot(Math.max(x0-x,x-x1,0),Math.max(z0-z,z-z1,0))+Math.min(Math.max(x0-x,x-x1,z0-z,z-z1),0)-r,wob=(x,z)=>.12*Math.sin(x*1.9+z*.7)+.1*Math.sin(z*2.3-x*.9);
    // the gaps: the middle of a path, and the way it runs there
    let ways=null;const cross=()=>ways||(ways=WAYS.map(([a,b,c])=>{const L=Z.paths[a+b],[x,z]=L[8],u=L[9][0]-L[7][0],v=L[9][1]-L[7][1],l=Math.hypot(u,v);return{x,z,u:u/l,v:v/l,c}}));
    const on=(w,x,z)=>[(x-w.x)*w.u+(z-w.z)*w.v,-(x-w.x)*w.v+(z-w.z)*w.u];   // along, across
    const wayAt=(x,z)=>{for(const w of cross()){const[a,b]=on(w,x,z);if(Math.abs(a)<HALF+1.5&&Math.abs(b)<4.5)return[w,HALF-Math.abs(a)+wob(x,z)]}return null};
    const pool=(x,z)=>{const[a,b]=tile(Z.M.rooms.store,0,0);return rect(x,z,a+POOL[0]*T,b+POOL[1]*T-4,a+POOL[2]*T,b+POOL[3]*T,.5)+wob(x,z)};
    const carve=(x,z)=>{const w=wayAt(x,z);if(w)return w[1];const p=pool(x,z);return p<3?-p:-9};
    const hole=(x,z)=>{const w=wayAt(x,z);if(w)return w[1]>.1&&!(shines(w[0].c)&&Math.abs(on(w[0],x,z)[1])<1.95);if(pool(x,z)>-.1)return false;const[a]=tile(Z.M.rooms.store,3.5,0);return!(shines(7)&&Math.abs(x-a)<1.75)};
    const clear=(c,o,e)=>new THREE.MeshLambertMaterial({color:c,emissive:e||c,emissiveIntensity:.35,transparent:true,opacity:o,depthWrite:false,side:THREE.DoubleSide}),glowM=c=>new THREE.MeshBasicMaterial({color:c}),au=mat('#d9a83c',{flatShading:true}),dark=mat('#4a4066',{flatShading:true});
    const sign=(t,w)=>{const c=document.createElement('canvas');c.width=192;c.height=80;const x=c.getContext('2d');x.fillStyle='rgba(18,14,44,.88)';x.beginPath();x.roundRect(4,8,184,64,30);x.fill();x.font='800 40px system-ui,sans-serif';x.textAlign='center';x.textBaseline='middle';const L=t.split(' '),W=184/(L.length+.6);L.forEach((q,i)=>{x.fillStyle={R:'#ff8274',G:'#74f090',B:'#8ab4ff'}[q]||'#fff';x.fillText(q,96+(i-(L.length-1)/2)*W,42)});const s=new THREE.Sprite(new THREE.SpriteMaterial({map:new THREE.CanvasTexture(c),transparent:true}));s.scale.set(w,w*80/192,1);return s};
    // every crystal shows the mixture of the lamps
    const dye=()=>{for(const q of[...Z.gem||[],Z.eye])if(q)for(const k of['color','emissive'])q.material[k].set(TINT[mix()])};
    const hall=()=>mid(Z.M.rooms.shade),lampX=()=>LAMPX*Math.sin(Z.lt/PERIOD*Math.PI*2);
    const lit=(x,z)=>{if(Math.abs(x)>CALM)return false;const lx=lampX(),dx=x-lx,dz=z-LAMPZ,l=dx*dx+dz*dz;return!SHADE.some(([a,b,r])=>{const u=((a-lx)*dx+(b-LAMPZ)*dz)/l;return u>0&&u<1&&Math.hypot(lx+dx*u-a,LAMPZ+dz*u-b)<r-.05})};
    // the shadows on the floor, cut off at the sides of the hall
    const clipX=(P,s)=>{const o=[];P.forEach((a,i)=>{const b=P[(i+1)%P.length],p=9.95-a[0]*s,q=9.95-b[0]*s;if(p>=0)o.push(a);if(p>=0!==q>=0){const t=p/(p-q);o.push([a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t])}});return o};
    function shadows(){const p=Z.dark.geometry.attributes.position,lx=lampX();let n=0;const tri=(a,b,c)=>{for(const q of[a,b,c])p.setXYZ(n++,q[0],0,q[1])},poly=P=>{for(let i=2;i<P.length;i++)tri(P[0],P[i-1],P[i])};
      for(const[a,b,r]of SHADE){const dx=a-lx,dz=b-LAMPZ,d=Math.hypot(dx,dz),m=Math.atan2(dx,dz),w=Math.asin(Math.min(.95,r/d)),l=Math.sqrt(d*d-r*r),E=[-w,w].map(q=>{const s=Math.sin(m+q),c=Math.cos(m+q),f=(7-LAMPZ)/c;return[[lx+s*l,LAMPZ+c*l],[lx+s*f,7]]});poly(clipX(clipX([E[0][0],E[1][0],E[1][1],E[0][1]],1),-1))}
      for(const s of[-1,1])poly([[s*CALM,-5.9],[s*CALM,7],[s*9.95,7],[s*9.95,-5.9]]);while(n<p.count)p.setXYZ(n++,0,0,0);p.needsUpdate=true}
    // the twin: where it stands, counted like the student from the middle of its own half
    const twin={on:false,x:0,z:0,bob:0,t:0,tip:0},HELP=75,upright=()=>innerWidth<innerHeight;   // HELP: seconds beside the twin until Dot gives a hint
    const mine=()=>{const[a,b]=mid(Z.M.rooms.twin);return[me.x-a,me.z-b]};
    function follow(dx,dz){const free=(x,z)=>Math.abs(x)<=EDGE[0]&&Math.abs(z)<=EDGE[1]&&!ITS.some(q=>{const[a,b]=spot(q);return Math.hypot(Math.max(Math.abs(x-a)-CELL/2,0),Math.max(Math.abs(z-b)-CELL/2,0))<.42});
      const n=Math.max(1,Math.ceil(Math.hypot(dx,dz)/.1));for(let i=0;i<n;i++){if(free(twin.x+dx/n,twin.z))twin.x+=dx/n;if(free(twin.x,twin.z+dz/n))twin.z+=dz/n}}
    const near=(x,z,c)=>{const[a,b]=spot(c);return Math.hypot(x-a,z-b)<.78};
    return{hole,carve,open:s=>({sun:s.sun}),
      lock(p,{real,d}){const q=new THREE.Group();q.position.set(0,1.6,0);q.add(real('maze-disc',{col:[2.1,1.7,.9],shape:b=>b.translate(0,-.745,0).scale(.84,.84,.8)}),real('maze-l-prism',{shape:b=>b.translate(0,-.395,0).scale(1.25,1.25,1.25),then:e=>{Z.eye=e;e.material.emissiveIntensity=.5;dye()}}));(d.tags=d.tags||[]).push(q);p.add(q)},
      build(M,g,{put,slab,iron,stone,real,many}){const R=A.seed('vault'),crystal=(h,c,o)=>real('maze-l-prism',{col:c,glow:c&&'#'+new THREE.Color(c).multiplyScalar(.45).getHexString(),shape:b=>b.translate(0,-.395,0).scale(h/.79,h/.79,h/.79),...o});ways=null;Z.lt=0;
        // deep under everything, small lights; the cut edges of the floor
        {const n=260,q=new THREE.InstancedMesh(new THREE.OctahedronGeometry(.09),glowM('#a99cff'),n);for(let i=0;i<n;i++){O.position.set(X0+8*T+(R()-.5)*170,-2.8,-31*T+(R()-.5)*160);O.scale.setScalar(.5+R()*1.4);O.rotation.set(0,0,0);O.updateMatrix();q.setMatrixAt(i,O.matrix)}q.frustumCulled=false;g.add(q);O.scale.setScalar(1);
          const L=list();for(const w of cross())bank(L,carve,w.x-7,w.z-7,w.x+7,w.z+7);const[a,b]=tile(M.rooms.store,3.5,1);bank(L,carve,a-9,b-13,a+9,b+7);g.add(G(geo(L),A.tiled('#b8a67e','paving',2.6,{side:THREE.DoubleSide}),0,0,0))}
        // the bridges: panes of light, and posts that say which light
        Z.ways=[...cross(),(([x,z])=>({x,z,u:0,v:1,c:7,hid:1}))(tile(M.rooms.store,3.5,.55))].map(w=>{const q=new THREE.Group(),long=w.hid?6.2:HALF*2;q.position.set(w.x,0,w.z);q.rotation.y=Math.atan2(w.u,w.v);const m=clear(TINT[w.c],.62),n=8;
          for(let i=0;i<n;i++){const p=new THREE.Mesh(new THREE.BoxGeometry(3.7,.12,long/n*.9),m);p.position.set(0,-.07,(i-(n-1)/2)*long/n);p.userData.i=i;q.add(p)}g.add(q);
          const ghost=G(new THREE.BoxGeometry(3.7,.03,long),clear(TINT[w.c],.1),0,-.1,0);ghost.castShadow=false;ghost.position.copy(q.position).setY(-.12);ghost.rotation.copy(q.rotation);if(!w.hid)g.add(ghost);
          if(w.hid){const o=new THREE.Group(),y=crystal(.6,'#cfc8ff');y.position.y=1.15;o.add(real('maze-l-lightpost',{shape:b=>b.scale(.9,.6,.9)}),y);o.position.set(w.x+2.5,0,w.z+4.4);g.add(o);A.solidC(w.x+2.5,w.z+4.4,.25)}
          else for(const e of[-1,1])for(const s of[-1,1]){const px=w.x+w.u*e*4.2-w.v*s*1.62,pz=w.z+w.v*e*4.2+w.u*s*1.62;if(floorAt(px,pz)>-.12)continue;const o=new THREE.Group();o.position.set(px,0,pz);const y=crystal(.62,TINT[w.c]);y.position.y=1.72;o.add(real('maze-l-lightpost',{col:[2.2,2,1.7]}),y);if(s>0){const l=sign(['R','G','B'].filter((_,i)=>w.c>>i&1).join(' '),1.5);l.position.y=2.55;o.add(l)}g.add(o);A.solidC(px,pz,.18)}
          return{g:q,c:w.c,k:0}});
        // the hall of shade: pale floor, pillars, a lamp on a rail behind the wall
        {const[cx,cz]=mid(M.rooms.shade),h=new THREE.Group();h.position.set(cx,0,cz);g.add(h);
          const f=new THREE.Mesh(new THREE.PlaneGeometry(19.6,12.7).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({color:'#ffe9a0',transparent:true,opacity:.34,depthWrite:false}));f.position.set(0,.03,.6);Z.day=f;h.add(f);
          const y=new THREE.BufferGeometry();y.setAttribute('position',new THREE.BufferAttribute(new Float32Array(3*3*32),3));Z.dark=new THREE.Mesh(y,new THREE.MeshBasicMaterial({color:'#1c1746',transparent:true,opacity:.62,depthFunc:THREE.LessDepth,side:THREE.DoubleSide}));Z.dark.position.y=.06;Z.dark.frustumCulled=false;Z.dark.renderOrder=1;h.add(Z.dark);
          for(const[a,b,r]of SHADE){const q=real('maze-l-pillar',{see:1,shape:o=>o.scale(r*.95,1,r*.95)});q.position.set(a,0,b);h.add(q);A.solidC(cx+a,cz+b,r)}
          h.add(G(new THREE.BoxGeometry(18,.14,.2),au,0,3.5,LAMPZ));const l=new THREE.Group();l.position.set(0,3.75,LAMPZ);l.add(real('camp-watchlamptop',{col:[2,1.8,1.5],shape:b=>b.scale(1.3,1.3,1.3).translate(0,-.8,-.25)}));const e=new THREE.Mesh(new THREE.SphereGeometry(.4,14,10),glowM('#fff6c8'));e.position.z=.25;l.add(e);const halo=new THREE.Sprite(new THREE.SpriteMaterial({map:soft(),color:'#ffe7a0',transparent:true,opacity:.8,depthWrite:false,blending:THREE.AdditiveBlending}));halo.position.z=.6;halo.scale.setScalar(4.2);l.add(halo);h.add(l);Z.sun=l;Z.sunEye=[e,halo];
          const c=real('maze-l-cord',{col:[1.9,1.7,1.5]});put('cord',c,cx-8.9,cz-2.6,.35)}
        // the glass twin's room: two floors laid in squares, blocks, plates and the pane between them
        {const[cx,cz]=mid(M.rooms.twin),h=new THREE.Group();h.position.set(cx,0,cz);g.add(h);const line=clear('#fff0c8',.35),W=5*CELL,D=7*CELL;
          for(const s of[0,1]){const o=s?FAR:0;for(let i=0;i<=5;i++)h.add(Object.assign(new THREE.Mesh(new THREE.BoxGeometry(.05,.02,D),line)).translateX(o+(i-2.5)*CELL).translateY(.03));for(let j=0;j<=7;j++)h.add(new THREE.Mesh(new THREE.BoxGeometry(W,.02,.05),line).translateX(o).translateY(.03).translateZ((j-3.5)*CELL))}
          const block=(x,z)=>{const q=real('maze-pushstone',{col:[2.1,1.95,1.6],shape:b=>b.scale(CELL*.96/1.68,.79,CELL*.96/1.68)});q.position.set(x,0,z);h.add(q)};for(const q of MINE){const[a,b]=spot(q);block(a,b);A.solidB(cx+a,cz+b,CELL,CELL,0)}for(const q of ITS){const[a,b]=spot(q);block(FAR-a,b)}
          h.add(G(new THREE.BoxGeometry(.5,.35,11.4),stone,-4.9,.17,0),new THREE.Mesh(new THREE.BoxGeometry(.12,2.5,11.4),clear('#bfe6ff',.24)).translateX(-4.9).translateY(1.5));for(const z of[-5.6,-1.9,1.9,5.6]){const q=real('maze-l-lightpost',{col:[2.2,2,1.7],shape:b=>b.scale(1.25,1.95,1.25)});q.position.set(-4.9,0,z);h.add(q)}A.solidB(cx-4.9,cz,1.45,11.6,0);
          Z.plate=PLATES.map(P=>P.map((q,i)=>{const[a,b]=spot(q),m=glowM('#ffd23a'),p=new THREE.Mesh(new THREE.CylinderGeometry(.36,.4,.08,18),m),r=real('maze-disc',{col:[2.1,1.7,.9],shape:b=>b.translate(0,-.745,0).rotateX(-Math.PI/2).scale(.98,.5,.98)});p.position.set(i?FAR-a:a,.07,b);r.position.y=-.09;p.add(r);h.add(p);return p}));
          {const[a,b]=spot(BEGIN),p=new THREE.Mesh(new THREE.RingGeometry(.45,.7,24).rotateX(-Math.PI/2),glowM('#9fe0ff'));p.position.set(a,.06,b);h.add(p);Z.begin=p}
          const t=new THREE.Group(),gl=clear('#aee2ff',.6,'#5fb4ff');gl.depthWrite=true;const bit=(q,x,y,z)=>{const m=new THREE.Mesh(q,gl);m.position.set(x,y,z);t.add(m);return m};bit(new THREE.CapsuleGeometry(.24,.42,4,10),0,.92,0);bit(new THREE.SphereGeometry(.24,14,10),0,1.5,0);Z.limbs=[[-.13,.42],[.13,.42],[-.34,1.02],[.34,1.02]].map(([x,y],i)=>{const p=new THREE.Group();p.position.set(x,y+.2,0);const m=new THREE.Mesh(new THREE.CapsuleGeometry(i<2?.1:.07,.42,3,8),gl);m.position.y=-.26;p.add(m);t.add(p);return p});h.add(t);Z.twinG=t}
        // the three lamps, each under its own crystal, which shows the mixture
        Z.gem=[];Z.flame={};for(const[k,i,j,rm]of[['red',2,3.4,1],['green',1.6,1.7,1],['blue',2.2,3.4,1]]){const[x,z]=tile(M.rooms[k],i,j),q=new THREE.Group(),c=TINT[LAMPS[k]];q.add(real('maze-l-lamp',{col:[2,1.85,1.6],shape:b=>b.scale(1.15,1.15,1.15)}));const f=new THREE.Mesh(new THREE.CylinderGeometry(.55,.52,1.02,6).rotateY(Math.PI/6),new THREE.MeshLambertMaterial({color:c,emissive:c,transparent:true,opacity:.85}));f.position.y=2.64;q.add(f);const l=sign(k[0].toUpperCase(),1.6);l.position.y=4.25;q.add(l);put('lamp'+k,q,x,z,.8);Z.flame[k]=f}
        for(const k of['red','green','blue','fire','cut']){const[x,z]=mid(M.rooms[k]),q=crystal(k==='green'?2.3:1.5,null,{then:e=>{e.material.emissiveIntensity=.45;Z.gem.push(e);dye()}});q.position.set(x,k==='green'?2.6:4.1,z);g.add(q);if(k==='green'){const o=real('maze-l-pillar',{shape:b=>b.scale(.98,.42,.98)});put('prism',o,x,z,1.2)}}
        // the blue glass on the cutters' bench
        {const[x,z]=tile(M.rooms.cut,5.8,2),q=new THREE.Group(),m=real('camp-lens',{col:[.7,1.1,3],glow:'#0c2a80',shape:b=>b.scale(.4,.4,.4)});q.add(real('camp-table'));m.position.set(0,.87,0);q.add(m);q.userData.m=m;put('glass',q,x,z,.95)}
        // clusters of crystal and candles along the walls; all of one kind are drawn together
        {const spots=[],inn=(x,z)=>floorAt(x,z)<-.35&&floorAt(x,z)>-1.05&&carve(x,z)<-.6;for(const k in M.rooms){if(k==='shade'||k==='twin')continue;const[cx,cz]=mid(M.rooms[k]);for(let i=0;i<26;i++){const a=R()*6.28,d=5+R()*5.5,x=cx+Math.sin(a)*d,z=cz+Math.cos(a)*d;if(!inn(x,z)||Object.values(Z.paths).some(L=>L.some((q,n)=>n&&seg(x,z,L[n-1],q)<2.3))||spots.some(q=>Math.hypot(q[0]-x,q[1]-z)<2.2)||Object.values(Z.props).some(p=>Math.hypot(p.position.x-x,p.position.z-z)<1.7))continue;spots.push([x,z,R()])}}
          const col=['#ff9a88','#8ff0a8','#a4c4ff','#ffe08a','#e6a8ff'],lamp=spots.filter((_,i)=>i%3===0),seats=RING.map(a=>{const[x,z]=mid(M.rooms.warden);return[x+Math.sin(a)*7,z+Math.cos(a)*7]}),rest=spots.map((q,i)=>[...q,i]).filter(([x,z,,i])=>i%3).filter(q=>!seats.some(s=>Math.hypot(s[0]-q[0],s[1]-q[1])<2)),wax=[];
          col.forEach((c,n)=>g.add(many('camp-icespike',rest.filter((_,i)=>i%5===n).map(([x,z,v])=>[x,-.03,z,v*6.28,.85+v*.5]),{col:new THREE.Color(c).multiplyScalar(1.5).toArray(),glow:'#2a2444'})));
          g.add(many('maze-l-candles',lamp.map(([x,z,v])=>[x,0,z,v*6.28,1.15]),{col:[2,1.8,1.5]}));
          for(const[x,z,v]of lamp)for(const[a,b,h]of WICKS){const c=Math.cos(v*6.28),n=Math.sin(v*6.28);wax.push([x+(a*c+b*n)*1.15,h*1.15,z+(b*c-a*n)*1.15])}
          if(wax.length)g.add(wicks(wax.map(([x,y,z])=>[x,y-.06,z]),.3))}
        // lenses that nobody came back for
        for(const[i,j,r,s]of[[.8,3.2,.6,1],[1.4,5.4,-.5,.8],[6.4,4.6,1.2,1.15],[5.4,6,.2,.7]]){const[x,z]=tile(M.rooms.store,i,j),q=real('camp-lens',{see:1,shape:b=>b.scale(.78*s,.78*s,.78*s)});q.position.set(x,0,z);q.rotation.y=r;g.add(q);A.solidC(x,z,.75*s)}
        // light leaks out of the cutters' wall
        {const d=Z.doors.crack;Z.leak=[];for(let i=0;i<4;i++){const m=new THREE.Mesh(new THREE.PlaneGeometry(.07,.9+i%2*.5),new THREE.MeshBasicMaterial({color:'#fff3c0',transparent:true,opacity:.6,depthWrite:false,side:THREE.DoubleSide}));m.position.set(d.x+(i-1.5)*.34,.9+(i%3)*.35,d.z+.62+(i%2)*.05);m.rotation.z=(i-1.5)*.16;g.add(m);Z.leak.push(m)}}
        // the empty court: benches in rings and two scales that hang even
        {const[cx,cz]=mid(M.rooms.warden);for(const a of RING){const x=cx+Math.sin(a)*7,z=cz+Math.cos(a)*7;if(floorAt(x,z)>-1)continue;const b=real('camp-choirbench',{col:[2,1.8,1.7],shape:o=>o.scale(.85,.85,.7)});b.position.set(x,0,z);b.rotation.y=a+Math.PI;g.add(b);A.solidB(x,z,2.2,.6,a)}}},
      spots(k,s,add,P){
        if(k==='shade'&&!s.dim)add(P.cord.position,2,'Pull the cord',()=>act('dim'));
        if(k==='twin'&&!s.sun&&twin.on){const[x,z]=mine(),R=PLATES[s.twin];if(R&&near(x,z,R[0])&&near(twin.x,twin.z,R[1]))add({x:me.x,z:me.z},9,'Press down together',()=>act('twin'))}
        for(const n in LAMPS)if(k===n&&!s.open&&!(Z.M.packs[n]&&!s.k[n]))add(P['lamp'+n].position,2.2,n==='blue'&&s.glass&&!(s.lamp&4)&&!s.fit?'Fit the glass, and light the blue lamp':(s.lamp&LAMPS[n]?'Put out the ':'Light the ')+n+' lamp',()=>act('lamp',n));
        if(k==='cut'&&s.k.cut&&!s.glass)add(P.glass.position,2.2,'Take the blue glass',()=>act('glass'));
        if(k==='green'&&!s.open)add(P.prism.position,2.6,s.lamp===7?'Send the light through the crystal':'Look at the crystal',()=>act('ring'))},
      sync(s,P){P.glass.userData.m.visible=!s.glass;for(const n in LAMPS){const on=s.open||s.lamp&LAMPS[n],f=Z.flame[n];f.visible=n!=='blue'||!!s.glass&&(!!on||!!s.k.cut);f.material.emissiveIntensity=on?1:.06;f.material.opacity=on?.95:.4}dye();
        Z.plate.forEach((P2,i)=>P2.forEach(p=>{const now=!s.sun&&s.twin===i;p.visible=!s.sun&&i<=s.twin;p.material.color.set(now?'#ffd23a':'#6a5a3a');p.position.y=now?.07:.02}))},
      hud(s,box){const line=t=>{const q=document.createElement('p');q.textContent=t;box.appendChild(q)};if(s.sun&&!s.open)line('Light: '+(['none','red','green','yellow (red and green)','blue','magenta (red and blue)','cyan (green and blue)','white (all three)'][s.lamp]));if(s.glass&&!s.open&&!(s.lamp&4))line('You carry the blue glass')},
      board:(k,s)=>k==='twin'&&!s.sun||k==='shade'&&!s.dim,far:()=>!upright()?0:Z.room==='twin'&&!Z.M.st.sun?(twin.on?0:9):Z.room==='shade'&&!Z.M.st.dim?5:0,
      // beside the twin an upright phone shows both halves whole, whichever way the student has turned the camera
      aim(){if(!upright()||Z.room!=='twin'||!twin.on||Z.M.st.sun)return null;const[a,b]=mid(Z.M.rooms.twin);return[a+TWINAT[0],b+TWINAT[1],TWINAT[2]]},
      enter(){twin.on=false;Z.glare=0;Z.last=null;twin.t=twin.tip=0},into(k,s){K.hud();if(k==='shade'&&!s.dim)say('The lamp sees everything that is not in the shade.',3000)},
      step(dt,now,k,s,quiet,P){
        for(const w of Z.ways){const on=shines(w.c);w.k+=((on?1:0)-w.k)*Math.min(1,dt*4);w.g.visible=w.k>.03;for(const p of w.g.children){const q=Math.max(0,Math.min(1,w.k*1.6-p.userData.i*.07));p.scale.set(q||.001,1,1);p.position.y=-.07+Math.sin(now*.002+p.userData.i)*.012}}
        for(const q of Z.gem)q.rotation.y=now*.0007;for(const m of Z.leak){m.visible=!s.crack;m.material.opacity=.35+.3*Math.sin(now*.003+m.position.x*3)}
        if(k==='shade'||k==='in'||k==='guard'){Z.day.visible=Z.dark.visible=!s.dim;for(const e of Z.sunEye)e.visible=!s.dim;
          if(!s.dim){if(!quiet)Z.lt+=dt;Z.sun.position.x=lampX();shadows();const[cx,cz]=hall(),bad=!quiet&&k==='shade'&&lit(me.x-cx,me.z-cz);Z.glare=bad?Z.glare+dt:Math.max(0,Z.glare-dt*2);Z.day.material.color.set(Z.glare>.1?'#ffb070':'#ffe9a0');
            if(Z.glare>.5){Z.glare=0;A.moveTo(cx+9,cz,-Math.PI/2);const m=act('lit');if(m&&m.msg)say(m.msg,4600)}}}
        if(k!=='twin'){if(twin.on)twin.on=false;Z.twinG.visible=false;Z.last=null;return}
        const[x,z]=mine(),out=Math.abs(x)>CELL*2.5+.15||Math.abs(z)>CELL*3.5+.1;Z.begin.visible=!twin.on&&!s.sun;Z.begin.material.color.set(Math.sin(now*.005)>0?'#9fe0ff':'#e8f8ff');
        if(out&&twin.on){twin.on=false;Z.last=null;if(!s.sun)say('Your twin fades. Step on the ring of light to call it back.',3000)}
        else if(!twin.on&&!out&&(near(x,z,BEGIN)&&z<=EDGE[1]||s.sun)){twin.on=true;twin.x=x;twin.z=z;Z.last=[x,z];if(!s.sun&&upright())A.turnCam(Math.PI/2);   // an upright phone is too narrow for both halves side by side, so they lie one behind the other
          if(!s.sun&&!s.met){s.met=1;say('Somebody made of glass steps up to the pane, and moves when you move.',4000)}}
        if(twin.on&&!s.sun&&!quiet&&(twin.t+=dt)>HELP*(twin.tip+1)){twin.tip++;say(twin.tip%2?'Dot whispers: “When a block stops your twin, you can walk on alone. Use that to line up!”':'Dot whispers: “Get your twin onto its plate first. Then hold it there with a block while you walk to yours.”',6500)}
        if(twin.on&&Z.last){const dx=x-Z.last[0],dz=z-Z.last[1];if(s.sun){twin.x=x;twin.z=z}else if(!quiet)follow(dx,dz);twin.bob+=Math.hypot(dx,dz)*4;const mv=Math.hypot(dx,dz)>.002;Z.limbs.forEach((l,i)=>l.rotation.x=mv?Math.sin(twin.bob)*(i%2?.6:-.6)*(i<2?1:-1):0)}Z.last=[x,z];
        Z.twinG.visible=twin.on;Z.twinG.position.set(FAR-twin.x,Math.abs(Math.sin(twin.bob))*.05,twin.z);Z.twinG.rotation.y=-me.yaw},
      doorSay(s,D){if(!s.sun)touch('dsun',D.sun.x,D.sun.z,2.6,()=>({msg:Z.room==='fire'?'The bars only open from the other side.':'Sunlight waits behind the bars. Two plates glow on the floor, one on each side of the glass.'}))}}}};
export{SHADE,ITS,MINE,PLATES,BEGIN,WAYS};
