/* ================================================================
   GLACIER VAULT: the labyrinth of Frostfall. A hall where a sleeping
   dragon breathes on whoever is not behind a pillar, a frozen lake that
   only knows straight lines, and four fires that thaw one wall of ice
   and flood another.
   realm-maze.js builds everything a labyrinth shares and calls in
   here; the rules and the saves are in realm-frost.js.
   ================================================================ */
import {fireBowl} from './realm-cold.js?v=202612230111';
const T=2,N=8;
const LAY={in:[42,0,'round',4,3.7],hush:[42,19,'hall'],guard:[42,39,'six',4.4],ink:[64,39,'lake'],chest:[64,19,'soft',3.8,3.4,4],red:[21,0,'soft',4.4,3.9,3.6],fire:[0,-1,'round',4.7,4.3],
  blue:[0,19,'flower'],green:[21,19,'round',4.4,4.4],cut:[21,39,'cloud'],store:[-22,20,'soft',4.6,4,3.4],gate:[0,39,'six',4.4],warden:[0,59,'flower'],nook:[21,50,'round',3.1,2.5],under:[-22,33,'round',3,2.7]};
const NICHES=[['guard',Math.PI/2+.3,3.6],['red',-Math.PI/2-.4,3.5],['green',.5,4.4],['store',Math.PI+.4,4.1],['in',.4,3.8],['fire',Math.PI-.3,4],['gate',Math.PI,3.9]];
const OPEN=['########','#......#','#......#','#......#','#......#','#......#','#......#','########'],PILLARS=['########','#......#','#..#...#','#.....##','##.....#','#...#..#','#......#','########'];
const MAPS=Object.fromEntries(Object.keys(LAY).map(k=>[k,k==='guard'||k==='gate'?PILLARS:OPEN]));
/* The hall of the breath, in metres from the middle of the room: in at z=+9, out at z=-9, where he breathes through a crack over the way out.
   Pillars: x, z and whether it is cracked already. A pillar holds one breath and then falls. Deep snow slows everybody down, so nobody gets
   through between two breaths. */
const PILLAR=[[-3.2,5],[3.9,4.2,1],[2.5,.8],[-4.4,.4,1],[-1.7,-3],[4.4,-3.8,1]],CALM=2.2,WARN=.9,BLOW=1.5,DEEP=.5,SAFE=-6.5;
/* The lake: 7 squares of 1.7 m across and 8 up. */
const CELL=1.7,W=7,H8=8,spot=([c,r])=>[(c-3)*CELL,(r-3.5)*CELL],START=[0,4];
const FIRES={red:1,blue:2,green:4,cut:8},TINT={red:'#ff5a48',blue:'#4f7dff',green:'#3fd66a',cut:'#ffffff'},NAMES=['red','blue','green','cut'];
export const slide=(map,p,d)=>{let[c,r]=p;for(;;){const a=c+d[0],b=r+d[1];if(a<0||b<0||a>=W||b>=H8||map[b][a]==='#')return{at:[c,r]};c=a;r=b;if(map[r][c]==='o')return{at:[c,r],hole:true}}};

export const GLACIER={X0:6000,LAY,NICHES,MAPS,look:{stone:'#a9c6da',floor:'#d2e6f4',slab:'#7f9db3',cut:[1.5,2.1,2.9],snow:'#e9f2f8',under:'#46698a',sky:'#a8cbe0'},
  secret:{wall:'nook',wallFrom:'cut',roof:'under',from:'store',reach:4.6},
  size:{hush:[4.6,5.2],ink:[4.4,4.8],warden:[5,5],fire:[5,5]},
  shapes:{hall:(x,z)=>{const a=Math.abs(x)-7+1.8,b=Math.abs(z)-9+1.8;return Math.hypot(Math.max(a,0),Math.max(b,0))+Math.min(Math.max(a,b),0)-1.8},lake:(x,z)=>{const a=Math.abs(x)-7.6+1.6,b=Math.abs(z)-7.8+1.6;return Math.hypot(Math.max(a,0),Math.max(b,0))+Math.min(Math.max(a,b),0)-1.6}},
  bare:['fire','under','nook','hush','ink','green'],even:[],bars:'page',above:['ink'],box:{hush:[3.5,3.5,4.5],ink:[3.8,3.8,3.9]},crackSay:'Knock on the thin ice',crackAt:3.9,
  map:[21,0],tall:92,tablets:[['in',1.5,1.9],['red',5.6,1.8],['cut',6.2,1.9]],noteName:'Notes',
  gold:[['gold1','store',1.6,2.2],['gold2','red',2,6],['gold3','gate',1,1.6]],
  pack(k,o){if(k==='guard')o.yaw=0;if(k==='store')o.z+=1;if(k==='blue')o.yaw=Math.PI/2;if(k==='cut')o.yaw=.4},
  setup(K){const{A,Z,THREE,G,X0,tile,mid,seg,mat,say,me,floorAt,act,touch}=K,O=new THREE.Object3D(),glowM=(c,o)=>new THREE.MeshBasicMaterial(o?{color:c,transparent:true,opacity:o,depthWrite:false,side:THREE.DoubleSide}:{color:c});
    const ice=new THREE.MeshLambertMaterial({color:'#b5e2f6',emissive:'#1f4f6b',transparent:true,opacity:.72,flatShading:true}),snow=new THREE.MeshLambertMaterial({color:'#eef5fa',emissive:'#4c5f6e'}),rock=mat('#64788a',{flatShading:true}),wood=mat('#7a5a44',{flatShading:true}),iron=mat('#3c4654',{flatShading:true});
    const st=()=>Z.M.st,here=k=>{const[a,b]=mid(Z.M.rooms[k]);return[me.x-a,me.z-b]},lit=k=>!!(st().open||st().lit&FIRES[k]);
    const flame=()=>{const f=new THREE.Group();f.add(new THREE.Mesh(new THREE.ConeGeometry(.42,1.1,7),glowM('#ff8a2a')),new THREE.Mesh(new THREE.ConeGeometry(.24,.75,6),glowM('#ffe07a')));f.children[0].position.y=.55;f.children[1].position.y=.42;return f};
    // the walls of ice between the fires, each in the middle of its way
    const openWay=q=>{if(st().open)return true;let n=0;for(let v=q.need&st().lit;v;v&=v-1)n++;return n===1};
    // the breath
    const B={t:0,left:[],drop:[],pv:null};
    const hallReset=()=>{B.t=0;B.pv=null;B.left=PILLAR.map(()=>1);Z.pil&&Z.pil.forEach((q,i)=>{q.visible=true;q.scale.y=1;if(!B.drop[i]){const[x,z]=q.userData.at;B.drop[i]=A.solidC(x,z,.75)}})};
    const fall=i=>{if(!B.left[i])return;B.left[i]=0;if(B.drop[i]){A.dropSolid(B.drop[i]);B.drop[i]=null}};
    // the lake
    const L={on:false,at:START,to:null,hole:false,wait:0},board=()=>Z.M.lakes[Math.min(1,st().page)],rim=[],put0=()=>{const[a,b]=mid(Z.M.rooms.ink),[x,z]=spot(L.at);me.x=a+x;me.z=b+z;me.vx=me.vz=0};
    function freezeLake(){rim.splice(0).forEach(A.dropSolid);const s=st(),done=s.page>1;if(!Z.cells)return;const[cx,cz]=mid(Z.M.rooms.ink),m=board();
      if(!done){for(const x of[-1,1])for(const[z,d]of x<0?[[-3.55,6.9],[4.5,5]]:[[0,14.4]])rim.push(A.solidB(cx+x*6.6,cz+z,1,d,0));for(const z of[-1,1])rim.push(A.solidB(cx,cz+z*7.4,14,1,0))}
      Z.bank.visible=!done;Z.sheet.material=done?snow:ice2;Z.cells.forEach((q,i)=>{const c=i%W,r=i/W|0,k=done?'.':m.map[r][c];q.rock.visible=k==='#';q.hole.visible=k==='o'});const[a,b]=spot(m.end);Z.star.position.set(a,.09,b);Z.star.visible=!done;Z.ring.visible=!done;L.on=false;L.to=null}
    const ice2=new THREE.MeshLambertMaterial({color:'#9fd6f0',emissive:'#1c5878'});
    return{open:s=>({page:s.page>1}),
      lock(p){Z.eyes=[-1,1].map(q=>{const m=new THREE.Mesh(new THREE.OctahedronGeometry(.3),glowM('#33475a'));m.position.set(q*.69,1.6,0);m.scale.set(1,1.25,.6);p.add(m,G(new THREE.TorusGeometry(.42,.08,6,18),iron,q*.69,1.6,0));return m})},
      build(M,g,{put,slab}){const R=A.seed('glacier');
        // crystals at the foot of the walls, and icicles from their tops
        {const S=[],busy=(x,z)=>Object.values(Z.paths).some(P=>P.some((q,n)=>n&&seg(x,z,P[n-1],q)<3))||Object.values(Z.props).some(p=>Math.hypot(p.position.x-x,p.position.z-z)<2)||S.some(q=>Math.hypot(q[0]-x,q[1]-z)<1.7),edge=[];
          for(const k in M.rooms){const[cx,cz]=mid(M.rooms[k]);for(let i=0;i<110;i++){const a=i/110*6.283;let r=0;for(let d=3;d<11;d+=.12)if(floorAt(cx+Math.sin(a)*d,cz+Math.cos(a)*d)>-.12){r=d;break}if(!r)continue;const x=cx+Math.sin(a)*r,z=cz+Math.cos(a)*r;if(k!=='nook'&&k!=='under')edge.push([x,z]);
              if(['hush','ink','fire','nook','under'].includes(k)||R()<.45)continue;const u=cx+Math.sin(a)*(r-.5),v=cz+Math.cos(a)*(r-.5);if(!busy(u,v)&&!(k==='cut'&&Math.abs(u-cx)<2.2&&v<cz))S.push([u,v,.7+R()*.7])}}
          const spike=new THREE.InstancedMesh(new THREE.ConeGeometry(.34,1.5,5),ice,S.length*4),drop=new THREE.InstancedMesh(new THREE.ConeGeometry(.11,.9,5).rotateX(Math.PI),ice,edge.length);let n=0;
          // sheets of clear ice hang on many walls; only the one in front of the secret room has a word behind it
          Z.sheets=new THREE.InstancedMesh(new THREE.BoxGeometry(1.5,1.7,.14),ice,24);{let c=0;edge.forEach(([x,z],i)=>{if(i%31!==7||c>=24||Object.values(Z.paths).some(P=>P.some((q,n)=>n&&seg(x,z,P[n-1],q)<3.4)))return;const a=Math.atan2(floorAt(x-.4,z)-floorAt(x+.4,z),floorAt(x,z-.4)-floorAt(x,z+.4));O.position.set(x,1.2,z);O.rotation.set(0,a,0);O.scale.set(.8+R()*.5,.8+R()*.4,1);O.updateMatrix();Z.sheets.setMatrixAt(c++,O.matrix)});Z.sheets.count=c;Z.sheets.frustumCulled=false;g.add(Z.sheets);O.scale.setScalar(1)}
          for(const[x,z,h]of S){A.solidC(x,z,.5);for(let i=0;i<4;i++){const s=h*(i?.45+R()*.4:1);O.position.set(x+(i?(R()-.5)*.9:0),.7*s,z+(i?(R()-.5)*.9:0));O.rotation.set((R()-.5)*.6*(i?1:.3),R()*6,(R()-.5)*.6*(i?1:.3));O.scale.setScalar(s);O.updateMatrix();spike.setMatrixAt(n++,O.matrix)}}
          edge.forEach(([x,z],i)=>{const s=R()<.25?0:.5+R()*.9;O.position.set(x,2.72-.45*s,z);O.rotation.set(0,R()*6,0);O.scale.set(.8+R()*.5,s,.8+R()*.5);O.updateMatrix();drop.setMatrixAt(i,O.matrix)});for(const q of[spike,drop]){q.frustumCulled=false;q.castShadow=q===spike;g.add(q)}O.rotation.set(0,0,0);O.scale.setScalar(1)}
        // the hall: snow on the floor, pillars, the crack he breathes through with a beam to wedge into it
        {const[cx,cz]=mid(M.rooms.hush);const f=new THREE.Mesh(new THREE.PlaneGeometry(13,16.4).rotateX(-Math.PI/2),snow);f.position.set(cx,.035,cz);f.receiveShadow=true;g.add(f);
          for(let i=0;i<26;i++){const q=G(new THREE.IcosahedronGeometry(.5+R()*.5,1),snow,cx+(R()-.5)*12.4,-.12,cz+(R()-.5)*15.6);q.scale.y=.35;q.castShadow=false;g.add(q)}
          B.drop=[];Z.pil=PILLAR.map(([x,z,bad])=>{const q=new THREE.Group();q.position.set(cx+x,0,cz+z);q.userData.at=[cx+x,cz+z];q.add(G(new THREE.CylinderGeometry(.62,.8,2.5,7),ice,0,1.25,0),G(new THREE.CylinderGeometry(.85,.68,.3,7),snow,0,2.6,0),G(new THREE.CylinderGeometry(.95,1.05,.25,7),snow,0,.12,0));
            if(bad)for(let i=0;i<7;i++){const c=G(new THREE.BoxGeometry(.05,.75,.05),glowM('#1d3a50'),Math.sin(i*.9)*.72,.6+(i%4)*.45,Math.cos(i*.9)*.72);c.rotation.set((i%3-1)*.5,0,(i%2?.7:-.7));q.add(c)}g.add(q);return q});
          const maw=new THREE.Group();maw.position.set(cx,2.9,cz-9.2);maw.add(G(new THREE.SphereGeometry(1.5,12,8),glowM('#12283a'),0,0,-.6));for(let i=0;i<9;i++){const a=i/8*Math.PI,t=G(new THREE.ConeGeometry(.2,.9,5),snow,Math.cos(a)*1.5,Math.sin(a)*1.1,.35);t.rotation.z=a-Math.PI/2+Math.PI;maw.add(t)}for(let i=0;i<6;i++)maw.add(G(new THREE.ConeGeometry(.16,.7,5),snow,-1.1+i*.44,-.55,.45));g.add(maw);Z.maw=maw;
          Z.puff=new THREE.InstancedMesh(new THREE.BoxGeometry(.05,.05,1),new THREE.MeshBasicMaterial({color:'#ffffff',transparent:true,opacity:.7,depthWrite:false}),120);Z.puff.frustumCulled=false;Z.puff.visible=false;g.add(Z.puff);Z.puffs=Array.from({length:120},()=>[R(),R(),R(),.7+R()*.6]);
          const b=new THREE.Group(),l=G(new THREE.CylinderGeometry(.2,.24,3.4,7),wood,0,1.2,0);l.rotation.z=.5;b.add(l);b.userData.l=l;put('beam',b,cx+4.9,cz-7.4,.5)}
        // the lake
        {const[cx,cz]=mid(M.rooms.ink),h=new THREE.Group();h.position.set(cx,0,cz);g.add(h);Z.sheet=G(new THREE.BoxGeometry(CELL*W,.05,CELL*H8),ice2,0,.03,0);Z.sheet.castShadow=false;h.add(Z.sheet);
          for(let i=0;i<=W;i++)h.add(G(new THREE.BoxGeometry(.03,.01,CELL*H8),snow,(i-W/2)*CELL,.06,0));for(let i=0;i<=H8;i++)h.add(G(new THREE.BoxGeometry(CELL*W,.01,.03),snow,0,.06,(i-H8/2)*CELL));
          Z.bank=new THREE.Group();const lump=(x,z)=>{const q=G(new THREE.IcosahedronGeometry(.75+R()*.2,1),snow,x,.1,z);q.scale.y=.75;Z.bank.add(q)};for(let i=-7;i<=7;i++){lump(i*.95,7.35);lump(i*.95,-7.35);lump(6.55,i*.95);const z=i*.95;if(z<-.55||z>2.3)lump(-6.55,z)}h.add(Z.bank);
          Z.cells=[];for(let i=0;i<W*H8;i++){const[a,b]=spot([i%W,i/W|0]),q=new THREE.Group(),o=new THREE.Group();q.position.set(a,0,b);o.position.set(a,0,b);const s=G(new THREE.DodecahedronGeometry(.68,0),rock,0,.5,0);s.rotation.set(i,i*2,0);const t=G(new THREE.IcosahedronGeometry(.5,1),snow,0,.98,0);t.scale.y=.4;q.add(s,t);
            const w=new THREE.Mesh(new THREE.CircleGeometry(.7,9).rotateX(-Math.PI/2),glowM('#0d3350'));w.position.y=.075;const e=new THREE.Mesh(new THREE.RingGeometry(.66,.82,9).rotateX(-Math.PI/2),glowM('#eaf7ff'));e.position.y=.08;o.add(w,e);h.add(q,o);Z.cells.push({rock:q,hole:o})}
          Z.star=new THREE.Mesh(new THREE.CircleGeometry(.6,5).rotateX(-Math.PI/2),glowM('#ff9a1c'));const[a,b]=spot(START);Z.ring=new THREE.Mesh(new THREE.RingGeometry(.45,.68,24).rotateX(-Math.PI/2),glowM('#7a3fe0'));Z.ring.position.set(a,.085,b);h.add(Z.star,Z.ring)}
        // the fires
        Z.fires={};for(const k in FIRES){const[x,z]=k==='green'?mid(M.rooms.green):tile(M.rooms[k],k==='blue'?1.4:5.6,k==='cut'?4.2:4.7),q=fireBowl(A,flame),c=glowM(TINT[k]);q.scale.setScalar(1.25);for(let i=0;i<6;i++){const a=i/6*6.283;q.add(G(new THREE.OctahedronGeometry(.13),c,Math.sin(a)*.6,1.05,Math.cos(a)*.6))}const u=new THREE.Mesh(new THREE.RingGeometry(1,1.2,30).rotateX(-Math.PI/2),glowM(TINT[k],.9));u.position.y=.045;q.add(u);Z.fires[k]=q;put('bowl'+k,q,x,z,.8)}
        // the walls of ice, with their two stones on posts on either side of the way
        Z.ices=M.ways.map(([a,b,need])=>{const P=Z.paths[a+b]||[...Z.paths[b+a]].reverse(),[x,z]=P[8],yaw=Math.atan2(P[9][0]-P[7][0],P[9][1]-P[7][1]),q=new THREE.Group(),w=new THREE.Group(),two=NAMES.filter(n=>need&FIRES[n]);q.position.set(x,0,z);q.rotation.y=yaw;
          for(let i=0;i<7;i++){const h=2.1+((i*5)%4)*.28,s=G(new THREE.CylinderGeometry(.3,.46,h,6),ice,(i-3)*.62,h/2,((i*3)%3-1)*.16);w.add(s,G(new THREE.ConeGeometry(.3,.5,6),ice,(i-3)*.62,h+.25,((i*3)%3-1)*.16))}w.add(G(new THREE.BoxGeometry(4.3,1.7,.5),ice,0,.85,0));q.add(w);
          const gems=[];two.forEach((n,i)=>{const s=i?1:-1;q.add(G(new THREE.CylinderGeometry(.2,.3,2.3,6),iron,s*1.75,1.15,0));const e=new THREE.Mesh(new THREE.OctahedronGeometry(.34),glowM(TINT[n]));e.position.set(s*1.75,2.55,0);q.add(e);gems.push([e,n])});g.add(q);for(const s of[-1,1])A.solidC(x+Math.cos(yaw)*s*1.75,z-Math.sin(yaw)*s*1.75,.3);return{q,w,gems,x,z,yaw,need,y:0,solid:null,a,b}});
        // the corner with the campfire: sledges as benches; the last room: a heart of ice as high as the walls
        {const[x,z]=mid(M.rooms.fire);for(const a of[.9,2.6,4.2]){const q=new THREE.Group();for(const s of[-.4,.4])q.add(G(new THREE.BoxGeometry(2.2,.1,.1),wood,0,.12,s));q.add(G(new THREE.BoxGeometry(1.9,.1,1),wood,0,.42,0),G(new THREE.BoxGeometry(1.2,.12,.8),mat('#b8483a'),-.2,.52,0));q.position.set(x+Math.sin(a)*3.6,0,z+Math.cos(a)*3.6);q.rotation.y=a;g.add(q);A.solidC(q.position.x,q.position.z,.9)}}
        for(const[i,j,r]of[[1.4,5.4,.5],[5.6,5.6,-.7],[5.8,1.6,.2]]){const[x,z]=tile(M.rooms.store,i,j);if(floorAt(x,z)>-.9)continue;const q=new THREE.Group();for(const s of[-.45,.45])q.add(G(new THREE.BoxGeometry(2.4,.1,.1),wood,0,.12,s));q.add(G(new THREE.BoxGeometry(2.1,.1,1.1),wood,0,.4,0),G(new THREE.BoxGeometry(.8,.7,.8),mat('#5f7f94'),-.5,.8,0),G(new THREE.IcosahedronGeometry(.45,1),snow,.5,.6,0));q.position.set(x,0,z);q.rotation.y=r;g.add(q);A.solidC(x,z,1)}
        {const[x,z]=mid(M.rooms.warden),q=new THREE.Group();for(const[a,h,r,t]of[[0,3.4,1,0],[-1,2.4,.7,.35],[1,2.6,.7,-.35],[-.5,1.6,.6,.1],[.7,1.5,.55,-.2]]){const c=G(new THREE.CylinderGeometry(.1,r,h,6),ice,a,h/2,0);c.rotation.z=t;q.add(c)}Z.heart=G(new THREE.OctahedronGeometry(.55),glowM('#ffb45a'),0,1.3,.55);q.add(Z.heart);q.position.set(x,0,z-5);g.add(q);A.solidB(x,z-5,3,1.6,0)}
        // the thin ice in front of the secret room is a little clearer than the wall, with a word behind it
        {const d=Z.doors.crack,q=new THREE.Group();q.position.set(d.x,0,d.z+.86);const p=G(new THREE.BoxGeometry(1.6,1.8,.14),ice,0,1.2,0);q.add(p);for(let i=0;i<4;i++)q.add(G(new THREE.BoxGeometry(.16+i%2*.1,.07,.02),mat('#2a4258'),-.4+i*.27,1.3,0));g.add(q);Z.thin=q}
        hallReset()},
      spots(k,s,add,p){const closed=n=>Z.M.packs[n]&&!s.k[n];
        if(k==='hush'&&!s.calm)add(p.beam.position,2.1,'Wedge the beam into the crack',()=>act('calm'));
        for(const n in FIRES)if(k===n&&!s.open&&!closed(n))add(p['bowl'+n].position,2.5,s.lit&FIRES[n]?'Put the fire out':'Light the fire',()=>act('flame',n))},
      sync(s){for(const k in FIRES){const on=lit(k),{f,glow}=Z.fires[k].userData;f.visible=glow.visible=on;glow.material.color.set(TINT[k])}if(Z.eyes){Z.eyes[0].material.color.set(s.open||s.lit&4?TINT.green:'#33475a');Z.eyes[1].material.color.set(s.open||s.lit&8?TINT.cut:'#33475a')}
        for(const q of Z.ices){const o=openWay(q);if(o&&q.solid){A.dropSolid(q.solid);q.solid=null}else if(!o&&!q.solid)q.solid=A.solidB(q.x,q.z,4.4,1,q.yaw);for(const[e,n]of q.gems)e.scale.setScalar(lit(n)?1.35:.8)}
        if(Z.pageWas!==s.page){Z.pageWas=s.page;freezeLake()}if(Z.thin)Z.thin.visible=!s.crack;Z.props.beam.userData.l.position.y=s.calm?2.6:1.2;if(s.calm)Z.pil.forEach((q,i)=>q.visible=!!B.left[i])},
      hud(s,box){if(s.page>1&&!s.open){const q=document.createElement('p');q.textContent='Burning: '+(['red','blue','green','white'].filter((n,i)=>s.lit&1<<i).join(', ')||'nothing');box.appendChild(q)}},
      enter(){hallReset();L.on=false;L.to=null;L.wait=0},
      into(k,s){K.hud();if(k==='hush'&&!s.calm)say('Something huge is asleep behind that wall. Every few seconds it breathes out. Get behind a pillar!',4200);if(k==='ink'&&s.page<2)say('Ice as smooth as glass. The purple ring is the way on, and you have to come to a stop on the star.',4400)},
      step(dt,now,k,s,quiet,p){
        // the breath
        const[hx,hz]=here('hush'),[cx,cz]=mid(Z.M.rooms.hush),inHall=k==='hush'&&Math.abs(hx)<7.2&&Math.abs(hz)<9.2,snowy=Math.abs(hx)<6.6&&Math.abs(hz)<8.2;
        if(snowy&&k==='hush'&&!quiet&&B.pv&&Math.hypot(me.x-B.pv[0],me.z-B.pv[1])<1){me.x=B.pv[0]+(me.x-B.pv[0])*DEEP;me.z=B.pv[1]+(me.z-B.pv[1])*DEEP}B.pv=k==='hush'?[me.x,me.z]:null;
        const C=CALM+WARN+BLOW;if(inHall&&!quiet&&!s.calm){const was=B.t;B.t=(B.t+dt)%C;const u=B.t,blow=u>=CALM+WARN;
            if(was<CALM&&u>=CALM)say('It breathes in …',800);
            const behind=PILLAR.findIndex(([x,z],i)=>B.left[i]&&Math.abs(hx-x)<.85&&hz-z>0&&hz-z<2.3);
            if(blow&&was<CALM+WARN){if(behind>=0&&PILLAR[behind][2]){say('The cracked pillar bursts!',1400);fall(behind)}B.hold=behind}
            if(blow&&u>CALM+WARN+.25&&hz<8.4&&hz>SAFE&&!(behind>=0&&!PILLAR[behind][2])){A.moveTo(cx,cz+10.4,Math.PI);hallReset();const r=act('iced');if(r&&r.msg)say(r.msg,3800)}
            else if(was>u&&B.hold>=0){fall(B.hold);B.hold=-1}}
          else if(!inHall&&k!=='hush'&&B.left.some(v=>!v)&&!s.calm)hallReset();
        const blow=!s.calm&&k==='hush'&&B.t>=CALM+WARN,near=!s.calm&&k==='hush'&&B.t>=CALM;Z.maw.scale.setScalar(near?1.12:1+Math.sin(now*.002)*.03);
        Z.pil.forEach((q,i)=>{if(!B.left[i]&&q.visible){q.scale.y=Math.max(.05,q.scale.y-dt*4);if(q.scale.y<.08)q.visible=false}});
        Z.puff.visible=near;if(near){const u=B.t-CALM;Z.puffs.forEach(([a,b,c,v],i)=>{const f=blow?((u-WARN)*1.5*v+a)%1:a*.12,x=(b-.5)*12.4,hid=blow&&PILLAR.some(([px,pz],n)=>B.left[n]&&Math.abs(x-px)<.8&&-9+f*18>pz);O.position.set(cx+(blow?x:x*.12),.3+c*2.2+(blow?0:1.4),cz-9+f*18);O.rotation.set(0,0,0);O.scale.set(1,1,hid?.001:blow?1.6:.25);O.updateMatrix();Z.puff.setMatrixAt(i,O.matrix)});Z.puff.instanceMatrix.needsUpdate=true}
        // the lake
        L.wait=Math.max(0,L.wait-dt);if(k==='ink'&&s.page<2&&!quiet){const[ix,iz]=here('ink'),[ox,oz]=mid(Z.M.rooms.ink);
          if(!L.on){const[a,b]=spot(START);if(!L.wait&&(Math.hypot(ix-a,iz-b)<.8||Math.abs(ix)<CELL*W/2-.1&&Math.abs(iz)<CELL*H8/2-.1)){L.on=true;L.at=START;L.to=null;L.wait=.25;put0()}}
          else if(L.to){const[a,b]=spot(L.to),dx=a-L.x,dz=b-L.z,d=Math.hypot(dx,dz),m=Math.min(d,10.5*dt);L.x+=d?dx/d*m:0;L.z+=d?dz/d*m:0;me.x=ox+L.x;me.z=oz+L.z;me.vx=me.vz=0;me.yaw=L.yaw;
              if(d-m<.01){L.at=L.to;L.to=null;L.wait=.12;if(L.hole){L.hole=false;L.at=START;L.wait=.5;put0();const r=act('hole');if(r&&r.msg)say(r.msg,3000)}
                else if(L.at[0]===board().end[0]&&L.at[1]===board().end[1]){const last=s.page>0,r=act('page');L.at=START;if(!last){L.on=true;L.wait=.8;put0()}else L.on=false;if(r&&r.msg)say(r.msg,5200)}}}
          else{put0();const w=A.want,ax=Math.abs(w.x),az=Math.abs(w.z);if(!L.wait&&Math.max(ax,az)>1.5){const d=ax>az?[Math.sign(w.x),0]:[0,Math.sign(w.z)];
              if(L.at[0]===0&&L.at[1]===START[1]&&d[0]<0){L.on=false;L.wait=.6;me.x=ox-7.7}
              else{const q=slide(board().map,L.at,d);if(q.at[0]!==L.at[0]||q.at[1]!==L.at[1]){L.to=q.at;L.hole=!!q.hole;[L.x,L.z]=spot(L.at);L.yaw=Math.atan2(d[0],d[1])}}}}}
        // walls of ice melt into the ground and grow back; the stones on them turn
        for(const q of Z.ices){const o=openWay(q);q.y+=((o?-3.2:0)-q.y)*Math.min(1,dt*2.6);q.w.position.y=q.y;q.w.visible=q.y>-3;for(const[e]of q.gems)e.rotation.y=now*.0012}
        for(const n in Z.fires)Z.fires[n].userData.f.scale.y=1+Math.sin(now*.017+n.length)*.13;Z.heart.scale.setScalar(1+Math.sin(now*.004)*.12);Z.star.rotation.y=now*.001},
      doorSay(s,D){if(s.page<2)touch('dpage',D.page.x,D.page.z,2.6,()=>({msg:'Bars, frozen to the floor. A warm draught comes from behind them. Somewhere in here is something that opens them.'}));
        for(const q of Z.ices)if(q.solid)touch('ice'+q.a+q.b,q.x,q.z,2.7,()=>({msg:'A wall of ice, with '+NAMES.filter(n=>q.need&FIRES[n]).map(n=>n==='cut'?'a white':'a '+n).join(' and ')+' stone on it.'}))}};}};
