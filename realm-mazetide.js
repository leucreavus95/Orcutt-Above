/* ================================================================
   ABYSS GROTTO: the labyrinth under Tidecrest. Currents that carry
   the student off, nine pearls and a scale, and a sea with three
   heights that opens and shuts the ways between the rooms.
   realm-maze.js builds everything a labyrinth shares and calls in
   here; the rules and the saves are in realm-tide.js.
   ================================================================ */
const T=2,N=8;
const LAY={in:[16,0,'round',3.8,3.6],store:[-2,1,'cloud'],drift:[34,-3,'pool'],guard:[56,-1,'six',4.3],scale:[57,18,'soft',4.6,4.4,5],fire:[38,20,'round',4.1,3.7],flood:[17,17,'clover'],
  drain:[18,35,'round',4.6,4.3],rope:[39,37,'cloud'],chest:[58,35,'round',3.6,3.7],bell:[16,53,'soft',4.9,4.6,4.6],clap:[37,54,'six',4.5],gate:[-6,52,'six',4.5],warden:[-5,69,'flower'],nook:[36,65,'round',3.1,2.5],under:[-4,13,'round',3.1,2.6]};
const NICHES=[['fire',-Math.PI/2,2.9],['drain',0,3.8],['guard',0,3.7],['store',Math.PI,4],['flood',Math.PI,3.6],['clap',0,3.8]];
const OPEN=['########','#......#','#......#','#......#','#......#','#......#','#......#','########'],PILLARS=['########','#......#','#.#..#.#','#......#','#......#','#.#..#.#','#......#','########'];
const MAPS=Object.fromEntries(Object.keys(LAY).map(k=>[k,k==='guard'||k==='gate'?PILLARS:OPEN]));
/* The ways that need a mark: [room, room, mark]. The same list is RL_TIDEWAY in realm-tide.js. */
const WAYS=[['flood','drain',2],['drain','bell',1],['bell','clap',1],['fire','rope',0],['rope','drain',0]];
const HALF=3.5;   // how far a crossing reaches along its path, each way from the middle
const MARK=[-1.35,-.85,-.35],TOP=[-.55,-.3,-.06];   // how high the sea stands, and the tops of the three kinds of way
const POOL=[2.4,.7,4.6,2.6];   // the water in front of the lost boats' secret, in tiles; it runs dry at the lowest mark
const DW=9,DH=7,STEP={r:[1,0],l:[-1,0],u:[0,-1],d:[0,1]};   // the hall of currents, in tiles
const PEARLS=[[.6,5.7],[-.1,4.7],[.5,1.6],[1.7,.8],[5.3,.8],[6.5,1.6],[7,3.5],[6.7,4.9],[5.6,5.9]];

export const GROTTO={X0:3000,LAY,NICHES,MAPS,look:{stone:'#74888c',floor:'#a3a48c',slab:'#4a5c62',cut:[1.2,1.55,1.6],top:'models/realm/hedge.webp',tint:[2.4,.95,1.1],under:'#0d2a33',sky:'#1c4a58',ground:'sand',base:-3},
  secret:{wall:'nook',wallFrom:'clap',roof:'under',from:'store',reach:4},
  size:{drift:[4.7,4],warden:[5,5]},shapes:{pool:(x,z)=>{const q=[Math.abs(x)-DW-.1+1.2,Math.abs(z)-DH-.1+1.2];return Math.hypot(Math.max(q[0],0),Math.max(q[1],0))+Math.min(Math.max(q[0],q[1]),0)-1.2}},
  bare:['fire','under','nook'],even:[],bars:'calm',above:['drift','scale'],box:{drift:[4.5,4.5,3.5]},crackAt:4.05,crackSay:'Squeeze in behind the bubbles',
  map:[29,1],tall:88,tablets:[['in',1.6,1.6],['guard',6.1,1.5],['flood',5.6,1.5]],noteName:'Notes',
  gold:[['gold1','store',1.4,2.4],['gold2','rope',1.2,1.6],['gold3','gate',6,1.3]],
  pack(k,o){if(k==='guard')o.yaw=-Math.PI/2;if(k==='store')o.z-=1;if(k==='rope')o.yaw=-Math.PI/2;if(k==='clap')o.yaw=-Math.PI/2},
  setup(K){const{A,Z,THREE,G,X0,tile,mid,seg,list,geo,bank,mat,say,me,floorAt,act,touch}=K,DRIFT=()=>A.data().story.mazes.t6.drift;
    const tide=()=>Z.M.st.tide,still=()=>Math.abs((Z.lv==null?tide():Z.lv)-tide())<.12;
    const rect=(x,z,x0,z0,x1,z1,r)=>Math.hypot(Math.max(x0-x,x-x1,0),Math.max(z0-z,z-z1,0))+Math.min(Math.max(x0-x,x-x1,z0-z,z-z1),0)-r,wob=(x,z)=>.12*Math.sin(x*1.9+z*.7)+.1*Math.sin(z*2.3-x*.9);
    // the crossings: the middle of a path, and the way it runs there
    let ways=null;const cross=()=>ways||(ways=WAYS.map(([a,b,m])=>{const L=Z.paths[a+b],[x,z]=L[8],u=L[9][0]-L[7][0],v=L[9][1]-L[7][1],l=Math.hypot(u,v);return{x,z,u:u/l,v:v/l,m}}));
    const on=(w,x,z)=>[(x-w.x)*w.u+(z-w.z)*w.v,-(x-w.x)*w.v+(z-w.z)*w.u];   // along, across
    const wayAt=(x,z)=>{for(const w of cross()){const[a,b]=on(w,x,z);if(Math.abs(a)<HALF+1.5&&Math.abs(b)<4.5)return[w,HALF-Math.abs(a)+wob(x,z)]}return null};
    const drift=()=>mid(Z.M.rooms.drift),dt0=(i,j)=>{const[x,z]=drift();return[x+(i-(DW-1)/2)*T,z+(j-(DH-1)/2)*T]},cell=(x,z)=>{const[a,b]=drift();return[Math.floor((x-a)/T+DW/2),Math.floor((z-b)/T+DH/2)]};
    const run=(i,j)=>i<0||j<0||i>=DW||j>=DH?'.':DRIFT()[j][i];
    // above 0 in the hall's water: everything right of the first row of stones, but not the step at the far door
    const stream=(x,z)=>{const[a,b]=drift();if(Math.abs(x-a)>DW+1.5||Math.abs(z-b)>DH+1.5)return-9;return Math.min(x-(a-DW+T)+wob(z,x),(a+DW-T)-x+(run(DW-1,cell(x,z)[1])==='.'?0:3))};
    const pool=(x,z)=>{const[a,b]=tile(Z.M.rooms.store,0,0);return rect(x,z,a+POOL[0]*T,b+POOL[1]*T-4,a+POOL[2]*T,b+POOL[3]*T,.5)+wob(x,z)};
    const carve=(x,z)=>{const w=wayAt(x,z);if(w)return w[1];const s=stream(x,z);if(s>-8)return s;const p=pool(x,z);return p<3?-p:-9};
    const hole=(x,z)=>{const w=wayAt(x,z);if(w)return w[1]>.1&&!(w[0].m===tide()&&still()&&Math.abs(on(w[0],x,z)[1])<1.95);return pool(x,z)<-.1&&!(tide()===0&&still())};
    const high=(x,z)=>{if(!Z.M||!Z.paths)return 0;const w=wayAt(x,z);if(w)return w[1]>.15&&w[0].m===tide()?TOP[w[0].m]:0;if(stream(x,z)>.1){const[i,j]=cell(x,z);return run(i,j)==='.'?0:-.42}const p=pool(x,z);return p<0?Math.max(-1.1,p*1.3):0};
    const sea=(()=>{const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d');x.fillStyle='#2f86a0';x.fillRect(0,0,256,256);let s=5;const r=()=>(s=s*16807%2147483647)/2147483647;
      for(let i=0;i<40;i++){const a=r()*256,b=r()*256,w=16+r()*36;for(const u of[-256,0,256])for(const v of[-256,0,256]){const g=x.createRadialGradient(a+u,b+v,1,a+u,b+v,w);g.addColorStop(0,i%2?'rgba(96,190,204,.5)':'rgba(20,72,104,.5)');g.addColorStop(1,'rgba(40,130,150,0)');x.fillStyle=g;x.fillRect(a+u-w,b+v-w,w*2,w*2)}}
      x.strokeStyle='rgba(214,246,246,.4)';x.lineWidth=2.4;for(let i=0;i<34;i++){const a=r()*256,b=r()*256,w=8+r()*16,q=r()*6;for(const u of[-256,0,256])for(const v of[-256,0,256]){x.beginPath();x.ellipse(a+u,b+v,w,w*.55,q,0,2.6+r());x.stroke()}}
      const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.colorSpace=THREE.SRGBColorSpace;return t})();
    const water=(rep)=>{const m=new THREE.MeshLambertMaterial({map:sea.clone(),emissive:'#0d3a48'});m.map.repeat.set(...rep);return m};
    const rock=A.tiled('#5d7176','basalt',2.2,{flatShading:true}),brass=mat('#c9a24f',{flatShading:true}),plank=mat('#8a6a48',{flatShading:true}),dark=mat('#3c4a50',{flatShading:true}),lit=new THREE.MeshBasicMaterial({color:'#8ff0ea'}),foam=new THREE.MeshBasicMaterial({color:'#e2fbfa',transparent:true,opacity:.8,depthWrite:false}),shell=mat('#d8a79a',{flatShading:true});
    const label=(w=1)=>{const c=document.createElement('canvas');c.width=c.height=96;const x=c.getContext('2d'),t=new THREE.CanvasTexture(c),q=new THREE.Sprite(new THREE.SpriteMaterial({map:t,transparent:true}));q.scale.set(w,w,1);q.userData.set=(a,hot)=>{x.clearRect(0,0,96,96);x.fillStyle=hot?'rgba(20,110,120,.95)':'rgba(10,26,34,.85)';x.beginPath();x.arc(48,48,38,0,7);x.fill();x.fillStyle='#e6fffb';x.font='800 48px system-ui';x.textAlign='center';x.textBaseline='middle';x.fillText(a,48,51);t.needsUpdate=true};return q};
    return{high,hole,carve,open:s=>({calm:s.calm}),
      lock(p){for(const s of[-.7,.7])for(const f of[-1,1]){const e=G(new THREE.TorusGeometry(.26,.09,6,14,4.4),brass,s,1.6,f*.16);e.rotation.z=s<0?2.4:-.9;p.add(e)}},
      build(M,g,{put,slab,iron,stone}){const R=A.seed('grotto');ways=null;
        // one sea under everything, seen wherever the floor is cut
        Z.sea=G(new THREE.PlaneGeometry(260,260).rotateX(-Math.PI/2),water([52,52]),X0+48,MARK[1],-60);Z.sea.castShadow=Z.sea.receiveShadow=false;g.add(Z.sea);
        const[sx,sz]=drift();Z.stream=G(new THREE.PlaneGeometry(DW*T-T+.4,DH*T+.6).rotateX(-Math.PI/2),water([4,3.5]),sx+T/2,-.3,sz);Z.stream.castShadow=false;g.add(Z.stream);
        {const L=list();for(const w of cross())bank(L,carve,w.x-7,w.z-7,w.x+7,w.z+7);bank(L,carve,sx-DW-2,sz-DH-2,sx+DW+2,sz+DH+2);const[a,b]=tile(M.rooms.store,3.5,1);bank(L,carve,a-9,b-7,a+9,b+7);
          const q=G(geo(L),A.tiled('#5d7176','basalt',2.2,{flatShading:true,side:THREE.DoubleSide}),0,0,0);g.add(q)}
        // the crossings: blocks that lie dry at the lowest mark, rafts that float level with the floor only at their own
        Z.ways=cross().map(w=>{const q=new THREE.Group();q.position.set(w.x,0,w.z);q.rotation.y=Math.atan2(w.u,w.v);   // +z runs along the path
          if(w.m===0)for(let i=0;i<4;i++)for(const s of[-1,1]){const b=G(new THREE.CylinderGeometry(.98,1.2,1.9,7),rock,s*.98,TOP[0]-.95,(i-1.5)*1.78);b.rotation.y=i*2+s;q.add(b)}
          else{for(let i=0;i<9;i++)q.add(G(new THREE.BoxGeometry(3.8,.18,.72),w.m===1?plank:iron,0,-.1,(i-4)*.77));for(const s of[-1.3,1.3]){q.add(G(new THREE.BoxGeometry(.2,.1,6.8),brass,s,.02,0),G(new THREE.CylinderGeometry(.32,.32,6.6,8).rotateX(Math.PI/2),w.m===1?plank:dark,s,-.42,0))}}
          g.add(q);const P=new THREE.Group();P.position.copy(q.position);P.rotation.copy(q.rotation);
          for(const e of[-1,1])for(const s of[-1,1]){const px=w.x+w.u*e*4.1-w.v*s*1.62,pz=w.z+w.v*e*4.1+w.u*s*1.62;if(floorAt(px,pz)>-.12)continue;const o=new THREE.Group();o.position.set(px,0,pz);o.add(G(new THREE.CylinderGeometry(.11,.15,1.7,6),slab,0,.85,0));for(let k=0;k<3;k++)o.add(G(new THREE.TorusGeometry(.18,.065,6,12).rotateX(Math.PI/2),k<=w.m?lit:slab,0,.7+k*.36,0));g.add(o);A.solidC(px,pz,.16)}
          return{g:q,m:w.m}});
        // stones and streaks of foam in the hall of currents
        {const flow=[],D=DRIFT();for(let j=0;j<DH;j++)for(let i=1;i<DW;i++){const[x,z]=dt0(i,j);if(D[j][i]==='.'){const b=G(new THREE.CylinderGeometry(.96,1.12,1.3,8),rock,x,-.65,z);b.rotation.y=i*3+j;g.add(b);g.add(G(new THREE.CylinderGeometry(.8,.92,.05,8),slab,x,.01,z))}else for(let k=0;k<3;k++)flow.push([x,z,...STEP[D[j][i]],k/3,(k-1)*.5])}
          const s=new THREE.Shape();s.moveTo(0,.34);s.lineTo(.24,-.1);s.lineTo(.13,-.1);s.lineTo(0,.14);s.lineTo(-.13,-.1);s.lineTo(-.24,-.1);Z.foam=new THREE.InstancedMesh(new THREE.ShapeGeometry(s).rotateX(-Math.PI/2),foam,flow.length);Z.foam.frustumCulled=false;Z.flow=flow;g.add(Z.foam)}
        // the scale and the nine pearls
        {const[x,z]=tile(M.rooms.scale,3.5,3.5),q=new THREE.Group(),b=new THREE.Group();q.position.set(x,0,z);q.add(G(new THREE.CylinderGeometry(.7,.95,.35,10),stone,0,.18,0),G(new THREE.CylinderGeometry(.12,.18,2.5,8),brass,0,1.5,0),G(new THREE.SphereGeometry(.22,10,8),brass,0,2.8,0));b.position.y=2.6;b.add(G(new THREE.BoxGeometry(4.2,.14,.2),brass,0,0,0));q.add(b);g.add(q);A.solidC(x,z,.8);
          Z.pans=[-1,1].map(s=>{const p=new THREE.Group();p.add(G(new THREE.CylinderGeometry(.95,.6,.24,14),brass,0,0,0));for(let i=0;i<3;i++){const a=i*2.09,c=G(new THREE.CylinderGeometry(.025,.025,1.75,4),iron,Math.sin(a)*.42,.86,Math.cos(a)*.42);c.rotation.set(-Math.cos(a)*.5,0,Math.sin(a)*.5);p.add(c)}q.add(p);return p});Z.beam=b;Z.scaleAt=[x,z];Z.tip=0;
          Z.pearl=PEARLS.map(([i,j],n)=>{const[u,v]=tile(M.rooms.scale,i,j),o=new THREE.Group();o.add(G(new THREE.CylinderGeometry(.34,.5,.85,8),slab,0,.42,0),G(new THREE.CylinderGeometry(.42,.34,.12,8),shell,0,.9,0));const L=label(.7);L.userData.set(n+1);L.position.y=1.95;o.add(L);put('pearl'+n,o,u,v,.5);
            const m=G(new THREE.SphereGeometry(.27,14,10),new THREE.MeshLambertMaterial({color:'#f3eee6',emissive:'#3c5a5c'}),u,1.2,v);g.add(m);return{m,u,v}})}
        // the two wheels, and the post that shows how high the sea stands
        Z.wheels={};for(const[k,x0,y0,d]of[['flood',1.5,5.3,1],['drain',5.6,3.5,-1]]){const[x,z]=tile(M.rooms[k],x0,y0),q=new THREE.Group(),w=new THREE.Group();q.add(G(new THREE.CylinderGeometry(.2,.3,1.2,8),dark,0,.6,0));w.position.y=1.3;w.rotation.x=.5;w.add(G(new THREE.TorusGeometry(.72,.1,8,22).rotateX(Math.PI/2),brass,0,0,0));for(let i=0;i<4;i++){const b=G(new THREE.BoxGeometry(1.4,.08,.11),brass,0,0,0);b.rotation.y=i*Math.PI/4;w.add(b)}
          const a=G(new THREE.ConeGeometry(.26,.5,4),lit,0,2.3,0);if(d<0)a.rotation.x=Math.PI;q.add(w,a);put('wheel'+k,q,x,z,.5);Z.wheels[k]=w}
        Z.gauge=[];for(const[k,i,j]of[['flood',5.4,5.4],['drain',1.6,5.2],['bell',6.2,5.8]]){const[x,z]=tile(M.rooms[k],i,j),q=new THREE.Group();q.add(G(new THREE.CylinderGeometry(.34,.42,2.4,10),stone,0,1.2,0));const r=[0,1,2].map(n=>{const m=G(new THREE.TorusGeometry(.38,.08,6,16).rotateX(Math.PI/2),slab,0,.6+n*.62,0);q.add(m);return m});q.position.set(x,0,z);g.add(q);A.solidC(x,z,.45);Z.gauge.push(r)}
        // rope and clapper on stands, each guarded by a pack
        for(const[k,i,j]of[['rope',5.4,1.6],['clap',1.6,1.7]]){const[x,z]=tile(M.rooms[k],i,j),q=new THREE.Group(),m=new THREE.Group();q.add(G(new THREE.CylinderGeometry(.6,.75,.7,8),stone,0,.35,0));if(k==='rope')for(let n=0;n<4;n++)m.add(G(new THREE.TorusGeometry(.5-n*.04,.11,6,18).rotateX(Math.PI/2),mat('#c9ab72'),0,n*.17,0));else m.add(G(new THREE.CylinderGeometry(.1,.14,1.3,8),iron,0,.8,0),G(new THREE.SphereGeometry(.34,12,9),iron,0,.25,0));m.position.y=.85;q.add(m);q.userData.m=m;put(k,q,x,z,.7)}
        // the deep bell in its frame
        {const[x,z]=tile(M.rooms.bell,3.5,3.3),q=new THREE.Group(),b=new THREE.Group();for(const s of[-1,1]){const l=G(new THREE.CylinderGeometry(.2,.3,4.6,8),plank,s*2.1,2.2,0);l.rotation.z=s*.1;q.add(l);A.solidC(x+s*2.2,z,.4)}q.add(G(new THREE.BoxGeometry(4.6,.36,.5),plank,0,4.45,0));
          const P=[[0,0],[.45,0],[.62,-.2],[.72,-.9],[.9,-1.6],[1.3,-2.1],[1.38,-2.3],[1.2,-2.3]].map(([a,c])=>new THREE.Vector2(a,c));b.add(G(new THREE.LatheGeometry(P,22),new THREE.MeshLambertMaterial({color:'#b98f45',side:THREE.DoubleSide,emissive:'#241a08'}),0,0,0));for(const y of[-.5,-1.75])b.add(G(new THREE.TorusGeometry(y<-1?1.03:.68,.06,6,22).rotateX(Math.PI/2),brass,0,y,0));
          const c=G(new THREE.SphereGeometry(.3,10,8),iron,0,-2.35,0),r=G(new THREE.CylinderGeometry(.07,.07,1.2,6),mat('#c9ab72'),0,-2.9,0);b.add(c,r);b.position.y=4.2;q.add(b);b.userData={c,r};Z.bell=b;put('bell',q,x,z,1.1)}
        // corals, shells and lamps that some sea creature left on; all of one kind are drawn together
        {const spots=[],inn=(x,z)=>floorAt(x,z)<-.35&&floorAt(x,z)>-1.05&&carve(x,z)<-.4;for(const k in M.rooms){if(k==='drift')continue;const[cx,cz]=mid(M.rooms[k]);for(let i=0;i<26;i++){const a=R()*6.28,d=5+R()*5.5,x=cx+Math.sin(a)*d,z=cz+Math.cos(a)*d;if(!inn(x,z)||Object.values(Z.paths).some(L=>L.some((q,n)=>n&&seg(x,z,L[n-1],q)<2.3))||spots.some(q=>Math.hypot(q[0]-x,q[1]-z)<2.1)||(k==='scale'&&PEARLS.some(([i,j])=>{const[u,v]=tile(M.rooms.scale,i,j);return Math.hypot(u-x,v-z)<1.2})))continue;spots.push([x,z,R()])}}
          const o=new THREE.Object3D(),col=['#e2745f','#d9a24f','#b46fb0','#5fb3a0'].map(c=>new THREE.Color(c)),n=5,arm=new THREE.InstancedMesh(new THREE.CylinderGeometry(.05,.12,1,5).translate(0,.5,0),new THREE.MeshLambertMaterial({flatShading:true}),spots.length*n),orb=new THREE.InstancedMesh(new THREE.SphereGeometry(.16,8,6),new THREE.MeshBasicMaterial({color:'#a8fff2'}),spots.length);
          spots.forEach(([x,z,v],i)=>{const lamp=i%3===0;for(let k=0;k<n;k++){const a=k/n*6.28+v*6,l=lamp?1.5-k*.28:.5+((k*7+i)%5)*.16;o.position.set(x+(lamp?0:Math.sin(a)*.1),0,z+(lamp?0:Math.cos(a)*.1));o.rotation.set(lamp?0:Math.cos(a)*.5,0,lamp?0:-Math.sin(a)*.5);o.scale.set(1,lamp&&k?.001:l,1);o.updateMatrix();arm.setMatrixAt(i*n+k,o.matrix);arm.setColorAt(i*n+k,lamp?col[3]:col[(i+(v*3|0))%4])}
            o.position.set(x,lamp?1.6:-2,z);o.rotation.set(0,0,0);o.scale.setScalar(lamp?1.3:.001);o.updateMatrix();orb.setMatrixAt(i,o.matrix)});for(const q of[arm,orb]){q.frustumCulled=false;g.add(q)}}
        // the lost boats
        for(const[i,j,r,tip]of[[.9,4.7,.5,.5],[6.2,5.2,-.7,-.35],[5.9,2.6,.2,3.1]]){const[x,z]=tile(M.rooms.store,i,j),q=new THREE.Group(),h=G(new THREE.SphereGeometry(1,12,6,0,6.28,Math.PI/2,Math.PI/2).scale(.8,.75,1.9),new THREE.MeshLambertMaterial({color:'#7d5c40',side:THREE.DoubleSide,flatShading:true}),0,.75,0);q.add(h,G(new THREE.BoxGeometry(1.4,.08,.3),plank,0,.62,0),G(new THREE.BoxGeometry(1.3,.08,.3),plank,0,.62,-.8));q.position.set(x,tip>3?.05:0,z);q.rotation.set(0,r*2,tip>3?0:tip);if(tip>3){h.rotation.x=Math.PI;h.position.y=0}g.add(q);A.solidC(x,z,.95)}
        // bubbles come out of the foundry wall where nothing should breathe
        {const d=Z.doors.crack;Z.bub=[];for(let i=0;i<9;i++){const m=new THREE.Mesh(new THREE.SphereGeometry(.09,7,5),new THREE.MeshBasicMaterial({color:'#d8fffa',transparent:true,opacity:.6,depthWrite:false}));m.userData.o=i/9;m.position.set(d.x+((i*5)%7-3)*.13,0,d.z+1.1);g.add(m);Z.bub.push(m)}}
        // the Choirmaster's hall: a ring of drowned bells
        for(let i=0;i<6;i++){const[cx,cz]=mid(M.rooms.warden),a=(i+.5)/6*6.28,x=cx+Math.sin(a)*7.1,z=cz+Math.cos(a)*7.1;if(floorAt(x,z)>-1)continue;const b=G(new THREE.CylinderGeometry(.35,.9,1.2,12),brass,x,.45,z);b.rotation.set(.35*Math.cos(i*2),i,.4*Math.sin(i*3));g.add(b);A.solidC(x,z,.85)}},
      spots(k,s,add,P){
        if(k==='scale'&&!s.calm){Z.pearl.forEach((q,i)=>add({x:q.u,z:q.v},1.75,s.log.length>1?'Take pearl '+(i+1):s.pan.some(p=>p.includes(i))?'Take pearl '+(i+1)+' off the scale':'Put pearl '+(i+1)+' on the '+(s.pan[0].length<=s.pan[1].length?'left':'right'),()=>act('pearl',i)));if(s.log.length<2)add({x:Z.scaleAt[0],z:Z.scaleAt[1]},2.1,'Weigh them',()=>act('weigh'))}
        if(k==='flood')add(P.wheelflood.position,2,'Let the sea in',()=>{Z.spin='flood';Z.spinT=1;return act('wheel',1)});
        if(k==='drain')add(P.wheeldrain.position,2,'Let the sea out',()=>{Z.spin='drain';Z.spinT=1;return act('wheel',-1)});
        for(const n of['rope','clap'])if(k===n&&s.k[n]&&!s[n])add(P[n].position,2.1,n==='rope'?'Take the rope':'Take the clapper',()=>act(n));
        if(k==='bell'&&!s.open)add(P.bell.position,2.6,s.rope&&s.clap?'Hang them, and ring the bell':'Look at the bell',()=>{const m=act('ring');if(m&&m.ok)Z.ringT=4;return m})},
      sync(s,P){for(const k of['rope','clap'])P[k].userData.m.visible=!s[k];Z.bell.userData.c.visible=Z.bell.userData.r.visible=!!s.open;for(const r of Z.gauge)r.forEach((m,i)=>m.material=i<=s.tide?lit:dark);
        Z.pearl.forEach((q,i)=>{q.side=s.pan[0].includes(i)?0:s.pan[1].includes(i)?1:-1;q.n=q.side<0?0:s.pan[q.side].indexOf(i);P['pearl'+i].visible=true;q.m.visible=!(s.calm&&i===s.heavy)})},
      hud(s,box){const line=t=>{const q=document.createElement('p');q.textContent=t;box.appendChild(q)},no=l=>l.map(i=>i+1).join(' ')||'none';
        if(Z.room==='scale'&&!s.calm){for(const[l,r,t]of s.log)line(no(l)+(t<0?'  is heavier than  ':t>0?'  is lighter than  ':'  weighs the same as  ')+no(r));if(s.log.length<2)line('Left: '+no(s.pan[0])+'. Right: '+no(s.pan[1])+'.')}
        if(s.calm)line('Sea at mark '+['one','two','three'][s.tide]);if((s.rope||s.clap)&&!s.open)line('You carry the '+[s.rope&&'rope',s.clap&&'clapper'].filter(Boolean).join(' and the '))},
      enter(){Z.ride=null},into(){K.hud()},
      step(dt,now,k,s,quiet,P){
        if(Z.lv==null)Z.lv=s.tide;const d=s.tide-Z.lv;Z.lv+=Math.sign(d)*Math.min(Math.abs(d),dt*.8);Z.sea.position.y=MARK[0]+(MARK[2]-MARK[0])*Z.lv/2+Math.sin(now*.0011)*.03;Z.sea.material.map.offset.set(now*.000012,now*.00002);Z.stream.material.map.offset.set(now*.00003,0);
        for(const w of Z.ways)if(w.m){const off=Math.min(1,Math.abs(Z.lv-w.m)*1.15);w.g.position.y=Z.lv>w.m?-off*1.1:-off*.75;w.g.visible=!(Z.lv>w.m+.8);if(off>.05)w.g.position.y+=Math.sin(now*.0013+w.m)*.03}
        Z.spinT=Math.max(0,(Z.spinT||0)-dt*1.1);if(Z.spin&&Z.spinT>0)Z.wheels[Z.spin].rotation.y+=dt*(s.calm?5:.6)*Z.spinT;
        Z.ringT=Math.max(0,(Z.ringT||0)-dt);Z.bell.rotation.z=Math.sin(now*.004)*(.02+.42*Math.min(1,Z.ringT/3));
        for(const m of Z.bub){const u=m.userData;u.o=(u.o+dt*.22)%1;m.position.y=.2+u.o*2.3;m.material.opacity=.6*(1-u.o);m.visible=!s.crack}
        if(k==='scale'||k==='guard'||k==='chest'){Z.tip+=(s.tilt*.24-Z.tip)*Math.min(1,dt*3);Z.beam.rotation.z=-Z.tip;Z.pans.forEach((p,i)=>{const e=i?1:-1;p.position.set(e*2.05*Math.cos(Z.tip),2.6-1.75-e*2.05*Math.sin(Z.tip),0)});
          for(const q of Z.pearl){const p=q.side>=0&&Z.pans[q.side].position,a=q.n*1.57+.6,x=p?Z.scaleAt[0]+p.x+Math.sin(a)*.38:q.u,z=p?Z.scaleAt[1]+Math.cos(a)*.38:q.v,y=p?p.y+.36:1.2,f=Math.min(1,dt*7);q.m.position.x+=(x-q.m.position.x)*f;q.m.position.y+=(y-q.m.position.y)*f;q.m.position.z+=(z-q.m.position.z)*f}}
        if(k!=='drift'&&k!=='in'&&k!=='guard'){Z.ride=null;return}
        // foam runs the way the water runs
        {const o=Z.obj||(Z.obj=new THREE.Object3D());Z.flow.forEach(([x,z,a,b,p,w],i)=>{const u=((now*(s.still?.00004:.0007)+p)%1)*1.8-.9;o.position.set(x+a*u-b*w,-.25,z+b*u+a*w);o.rotation.y=Math.atan2(-a,-b);o.scale.setScalar(s.still?.5:1-Math.abs(u)*.45);o.updateMatrix();Z.foam.setMatrixAt(i,o.matrix)});Z.foam.instanceMatrix.needsUpdate=true}
        if(quiet||s.still)return Z.ride=null;const[i,j]=cell(me.x,me.z);
        // a stone's edge forgives a step of .3 metres, so jumping from corner to corner works
        const safe=(x,z)=>{const[a,b]=cell(x,z);for(let q=-1;q<2;q++)for(let r=-1;r<2;r++)if(run(a+q,b+r)==='.'){const[u,v]=dt0(a+q,b+r);if(Math.max(Math.abs(x-u),Math.abs(z-v))<1.3)return true}return false};
        if(!Z.ride&&k==='drift'&&i>0&&i<DW&&j>=0&&j<DH&&run(i,j)!=='.'&&!safe(me.x,me.z)){const[a,b]=STEP[run(i,j)];Z.ride=[i+a,j+b];const m=act('swept');if(m&&m.msg)say(m.msg,5200)}
        if(Z.ride){const[x,z]=dt0(...Z.ride),u=x-me.x,v=z-me.z,l=Math.hypot(u,v),m=Math.min(l,6.5*dt);if(l>.01){me.x+=u/l*m;me.z+=v/l*m}me.vx=me.vz=0;if(l-m<.06){const c=run(...Z.ride);if(c==='.')Z.ride=null;else{const[a,b]=STEP[c];Z.ride=[Z.ride[0]+a,Z.ride[1]+b]}}}
        else if(i===DW-1&&run(i,j)==='.'){const m=act('still');if(m&&m.msg)say(m.msg,3600)}},
      doorSay(s,D){if(!s.calm)touch('dcalm',D.calm.x,D.calm.z,2.6,()=>({msg:Z.room==='fire'?'The bars only open from the other side.':'The bars hum very softly, as if they were waiting for a note. Nine pearls lie around the room.'}))}}}};
