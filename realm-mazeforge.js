/* ================================================================
   MAGMA FORGE: the labyrinth under Emberpeak. Vents that burn and
   rest, old pipes to turn, a lake of lava whose height opens and
   shuts the ways across it, and iron to measure by pouring.
   realm-maze.js builds everything a labyrinth shares and calls in
   here; the rules and the saves are in realm-ember.js.
   ================================================================ */
const T=2,N=8;
const LAY={in:[16,0,'round',3.8,3.6],store:[-2,1,'cloud'],hall:[32,-3,'hall'],hall2:[42,-3,'none'],guard:[57,3,'six',4.3],pipes:[58,17,'soft',4.3,4.3,5],fire:[38,20,'round',4.1,3.7],lake:[16,17,'soft',9.5,6.5,4.4],
  cast:[-4,24,'round',4.6,4.4],chest:[40,34,'round',3.6,3.7],gate:[17,34,'six',4.5],warden:[15,50,'flower'],flue:[32,8,'round',3.1,2.5],under:[-4,13,'round',3.1,2.6]};
const NICHES=[['fire',-Math.PI/2,2.9],['chest',0,3.1],['gate',Math.PI,3.9],['guard',0,3.7],['store',Math.PI,4]];
const OPEN=['########','#......#','#......#','#......#','#......#','#......#','#......#','########'];
const MAPS={in:OPEN,store:OPEN,hall:['########','#......#','#......#','........','........','#......#','#......#','########'],hall2:OPEN,
  guard:['########','#......#','#.#..#.#','#......#','#......#','#.#..#.#','#......#','########'],pipes:OPEN,fire:OPEN,lake:OPEN,cast:OPEN,chest:OPEN,
  gate:['########','#......#','#.#..#.#','#......#','#......#','#.#..#.#','#......#','########'],warden:OPEN,flue:OPEN,under:OPEN};

/* The lake, 18 by 12 tiles around the middle of its room: # is ground. Every way across lists its tiles, and the mark the lava has
   to stand at (0 low, 1 middle, 2 high). Wheels raise or lower it by one mark. No order of turning them blindly crosses the lake:
   the shortest way with the mould takes twelve steps, and there is a way back from everywhere. */
const LW=18,LH=12,LAND={E:[16,3,17,8],S:[7,10,10,11],W:[0,3,1,8],N:[7,0,10,1],A:[7,5,9,7],B:[12,2,13,3],C:[3,9,4,10]};
const WAYS=[[2,[[15,3],[14,3]]],[2,[[11,2],[11,1]]],[2,[[12,4],[11,4],[10,4],[10,5]]],[0,[[15,6],[14,6],[13,6],[12,6],[11,6],[10,6]]],[0,[[8,8],[8,9]]],[0,[[6,7],[6,8],[5,8],[5,9]]],[0,[[5,10],[6,10]]],
  [1,[[6,5],[5,5],[4,5],[3,5],[2,5]]],[2,[[2,3],[3,3],[3,2],[4,2],[5,2],[5,1],[6,1]]]];
const WHEELS={E:[16.5,7,1],S:[9.9,10.7,-1],A:[8,6,-1],B:[13.1,1.9,1]};   // where each stands, and which way it turns the lava
const MARK=[-1.35,-.85,-.35],TOP=[-.55,-.3,-.06];   // how high the lava stands, and the tops of the three kinds of way
const POOL=[2.4,.7,4.6,2.6];   // the pool in the coal store, in tiles; it runs dry with the lake
const JUGS=[[1.7,2.1],[5.3,2.1],[3.5,1.1]];
// the hall: vents across the whole width, [tiles from the hall's left end]. Each burns 2.6 s and rests 1.4 s, a little after the one before.
const VENTS=[8.4,12.4,16.4],DEAD=4,BURN=2.6,REST=1.4,LATER=2.6;

export const FORGE={X0:2000,LAY,NICHES,MAPS,look:{stone:'#75635f',floor:'#77665f',slab:'#5c4a44',cut:[1.55,1.0,.85],top:'models/realm/scoria.webp',under:'#1c100d',sky:'#4a241c',base:-3},
  secret:{wall:'flue',wallFrom:'hall',roof:'under',from:'store',reach:4},
  size:{lake:[9.6,6.8],hall:[4,4],hall2:[6.6,4],warden:[5,5]},shapes:{hall:(x,z)=>{const u=x-10*T+N/2*T,w=5.9+.45*Math.sin(x*.42)*(z>0?1:-1),q=[Math.abs(u)-10*T+1.6,Math.abs(z)-w+1.6];return Math.hypot(Math.max(q[0],0),Math.max(q[1],0))+Math.min(Math.max(q[0],q[1]),0)-1.6}},
  span:{lake:[21,21,15,15],hall:[14,42,14,14]},bare:['fire','under','flue'],even:[],joined:'hall2',bars:'flow',above:['pipes'],box:{hall:[4,4,3],hall2:[6.5,6,3],lake:[9.5,9.5,6.5]},crackAt:3.95,crackSay:'Crawl into the broken pipe',
  map:[31,0],tall:76,tablets:[['in',1.6,1.6],['lake',11.5,1.7],['cast',6.2,5.6]],noteName:'Notes',
  gold:[['gold1','store',1.4,2.4],['gold2','hall2',6,1.4],['gold3','gate',6,1.3]],
  pack(k,o){if(k==='guard')o.yaw=-Math.PI/2;if(k==='cast'){o.yaw=Math.PI/2;o.x+=1}if(k==='store')o.z-=1},
  setup(K){const{A,Z,THREE,G,X0,tile,mid,smin,list,geo,grid,mat,say,me,floorAt,act,touch}=K;
    const lk=()=>mid(Z.M.rooms.lake),lt=(i,j)=>{const[x,z]=lk();return[x+(i-LW/2+.5)*T,z+(j-LH/2+.5)*T]};   // a tile of the lake
    const box=(x,z,[x0,z0,x1,z1],r)=>Math.hypot(Math.max(x0-x,x-x1,0),Math.max(z0-z,z-z1,0))+Math.min(Math.max(x0-x,x-x1,z0-z,z-z1),0)-r;
    let lands=null;const isles=()=>lands||(lands=Object.values(LAND).map(([a,b,c,d])=>{const[x0,z0]=lt(a,b),[x1,z1]=lt(c,d);return[x0-.35,z0-.35,x1+.35,z1+.35]}));
    // below 0 on solid ground, above 0 over lava. The islands' edges wander a little.
    const wob=(x,z)=>.16*Math.sin(x*1.7+z*.6)+.13*Math.sin(z*2.1-x*.8);
    const inLake=(x,z)=>{const[a,b]=lk();return Math.abs(x-a)<LW+1&&Math.abs(z-b)<LH+1};
    const pool=(x,z)=>{const[a,b]=tile(Z.M.rooms.store,0,0);return box(x,z,[a+POOL[0]*T,b+POOL[1]*T-4,a+POOL[2]*T,b+POOL[3]*T],.5)+wob(x,z)*.7};
    const carve=(x,z)=>{if(inLake(x,z)){let d=9;for(const q of isles())d=Math.min(d,box(x,z,q,.6));const[a,b]=lk();
        // past the doorways the ground goes on
        if(Math.abs(x-a)>LW-1.6||Math.abs(z-b)>LH-.6)return Math.min(d,-.5);return d+wob(x,z)}
      const p=pool(x,z);return p<3?-p:-9};
    const wayAt=(x,z)=>{const[a,b]=lk(),i=Math.floor((x-a)/T+LW/2),j=Math.floor((z-b)/T+LH/2);for(const w of WAYS)if(w[1].some(([p,q])=>p===i&&q===j))return w;return null};
    const mark=()=>Z.M.st.lava,still=()=>Math.abs((Z.lv==null?mark():Z.lv)-mark())<.12;
    const hole=(x,z)=>{if(inLake(x,z)){if(carve(x,z)<.1)return false;const w=wayAt(x,z);return!(w&&w[0]===mark()&&still())}return pool(x,z)<-.1&&!(mark()===0&&still())};
    const high=(x,z)=>{if(!Z.M)return 0;if(inLake(x,z)){if(carve(x,z)<-.15)return 0;const w=wayAt(x,z);return w&&w[0]===mark()?TOP[w[0]]:0}const p=pool(x,z);return p<0?Math.max(-1.1,p*1.3):0};
    const lava=(()=>{const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d');x.fillStyle='#ff7a1c';x.fillRect(0,0,256,256);let s=7;const r=()=>(s=s*16807%2147483647)/2147483647;
      for(let i=0;i<26;i++){const a=r()*256,b=r()*256,w=18+r()*34;for(const u of[-256,0,256])for(const v of[-256,0,256]){const g=x.createRadialGradient(a+u,b+v,1,a+u,b+v,w);g.addColorStop(0,i%3?'rgba(255,214,90,.75)':'rgba(150,34,10,.8)');g.addColorStop(1,'rgba(255,120,20,0)');x.fillStyle=g;x.fillRect(a+u-w,b+v-w,w*2,w*2)}}
      for(let i=0;i<30;i++){const a=r()*256,b=r()*256,n=5+(r()*3|0),w=8+r()*17,P=Array.from({length:n},(_,k)=>[Math.cos(k/n*6.28)*w*(.7+r()*.5),Math.sin(k/n*6.28)*w*(.7+r()*.5)]);x.fillStyle=r()<.5?'rgba(58,18,12,.82)':'rgba(92,28,14,.7)';for(const u of[-256,0,256])for(const v of[-256,0,256]){x.beginPath();P.forEach(([p,q],k)=>k?x.lineTo(a+u+p,b+v+q):x.moveTo(a+u+p,b+v+q));x.fill()}}
      const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.colorSpace=THREE.SRGBColorSpace;return t})();
    const lavaM=new THREE.MeshBasicMaterial({map:lava}),hot=new THREE.MeshBasicMaterial({color:'#ffb347'}),rock=A.tiled('#5d4a45','basalt',2.4,{flatShading:true,side:THREE.DoubleSide}),crust=A.tiled('#4c3d3a','basalt',1.8,{flatShading:true}),plate=mat('#5a5f6b',{flatShading:true}),brass=mat('#c9963f',{flatShading:true});
    const label=(w=1.7)=>{const c=document.createElement('canvas');c.width=192;c.height=96;const x=c.getContext('2d'),t=new THREE.CanvasTexture(c),q=new THREE.Sprite(new THREE.SpriteMaterial({map:t,transparent:true}));q.scale.set(w,w/2,1);let was='';
      q.userData.set=(a,on)=>{if(was===a+on)return;was=a+on;x.clearRect(0,0,192,96);x.fillStyle=on?'rgba(150,70,10,.92)':'rgba(20,12,12,.82)';x.beginPath();x.roundRect(4,10,184,76,20);x.fill();x.fillStyle='#ffe9b8';x.font='800 48px system-ui';x.textAlign='center';x.textBaseline='middle';x.fillText(a,96,50);t.needsUpdate=true};return q};
    // flames: painted tongues of fire that always face the student. Each picks one of four pictures and changes it many times a second.
    const fire=(()=>{const c=document.createElement('canvas');c.width=512;c.height=192;const x=c.getContext('2d');let s=11;const r=()=>(s=s*16807%2147483647)/2147483647;x.globalCompositeOperation='lighter';
      for(let f=0;f<4;f++){const lean=(f%2?1:-1)*(6+f*3);for(let i=0;i<150;i++){const u=r(),k=Math.pow(1-u,.8),y=180-u*165,w=(8+30*k*Math.sin(Math.min(1,u*4+.35)*1.57)),X=f*128+64+(r()-.5)*w*1.15+Math.sin(u*5+f*1.7)*lean*u,q=5+17*k,g=x.createRadialGradient(X,y,0,X,y,q);
        g.addColorStop(0,u<.35?'rgba(255,214,110,.26)':u<.7?'rgba(255,128,28,.24)':'rgba(230,56,12,.22)');g.addColorStop(1,'rgba(160,30,0,0)');x.fillStyle=g;x.save();x.beginPath();x.rect(f*128,0,128,192);x.clip();x.fillRect(X-q,y-q,q*2,q*2);x.restore()}}
      const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return[0,1,2,3].map(f=>{const q=t.clone();q.repeat.set(.25,1);q.offset.set(f/4,0);return new THREE.SpriteMaterial({map:q,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,fog:false})})})();
    const flames=(n,wide,h)=>{const f=new THREE.Group();for(let i=0;i<n;i++){const o=new THREE.Sprite(fire[i%4]);o.center.set(.5,.06);o.position.set((i*53%7-3)*.05,.05,n>1?(i/(n-1)-.5)*wide:0);o.userData.s=[h*(.62+(i*37%10)*.02),h*(.88+(i*37%10)*.05)];o.userData.i=i*7;f.add(o)}f.userData.up=(now,k)=>{f.visible=k>.02;for(const o of f.children){const[w,q]=o.userData.s,t=(now*.011+o.userData.i)|0;o.material=fire[(t*7+o.userData.i)%4];o.scale.set(w*(.7+.3*k),q*k*(.92+.16*Math.sin(now*.017+o.userData.i)),1)}};return f};
    const MASK={I:5,L:3,T:7},turn=(m,r)=>{for(let i=0;i<r%4;i++)m=(m<<1|m>>3)&15;return m};
    return{high,hole,carve,open:s=>({flow:s.lit}),
      lock(p){const q=G(new THREE.CylinderGeometry(.6,.6,.26,20).rotateX(Math.PI/2),brass,0,1.55,0);for(const s of[-1,1])q.add(G(new THREE.CylinderGeometry(.17,.17,.05,12).rotateX(Math.PI/2),mat('#1a0f0c'),0,.1,s*.14),G(new THREE.BoxGeometry(.15,.42,.05),mat('#1a0f0c'),0,-.14,s*.14));p.add(q)},
      build(M,g,{put,P,slab,iron,stone}){const R=A.seed('forge');
        // lava, and the rock it has eaten into
        {const[cx,cz]=lk();Z.lake=G(new THREE.PlaneGeometry(LW*T-2.4,LH*T-.4).rotateX(-Math.PI/2),lavaM.clone(),cx,MARK[2],cz);Z.lake.material.map=lava.clone();Z.lake.material.map.repeat.set(6,4);const[a,b]=tile(M.rooms.store,3.5,1);Z.pool=G(new THREE.PlaneGeometry(9,8).rotateX(-Math.PI/2),lavaM,a,-.35,b);for(const q of[Z.lake,Z.pool]){q.castShadow=q.receiveShadow=false;g.add(q)}
          const bed=G(new THREE.PlaneGeometry(10,9).rotateX(-Math.PI/2),crust,a,-1.2,b);g.add(bed);
          const L=list(),side=(x0,z0,x1,z1)=>{for(const ring of grid((x,z)=>Math.max(carve(x,z),floorAt(x,z)-.9),x0,z0,x1,z1,.4).rings(0)){const n=ring.length,k=L.p.length/3;let s=0;for(let i=0;i<=n;i++){const[x,z]=ring[i%n],[u,v]=ring[(i+1)%n],[p,q]=ring[(i+n-1)%n],nx=v-q,nz=-(u-p),l=Math.hypot(nx,nz)||1;
                for(const y of[0,-2.4]){L.p.push(x-(y?-.25:0)*nx/l,y,z-(y?-.25:0)*nz/l);L.n.push(nx/l,.2,nz/l);L.u.push(s/2.4,y/2.4)}s+=Math.hypot(u-x,v-z)}for(let i=0;i<n;i++){const a=k+i*2;L.i.push(a,a+1,a+2,a+2,a+1,a+3)}}};
          side(cx-LW-2,cz-LH-2,cx+LW+2,cz+LH+2);side(a-9,b-7,a+9,b+7);g.add(G(geo(L),rock,0,0,0))}
        // the ways across: low ones are blocks that lie dry at low lava, the others are iron rafts that only fit at their own mark
        Z.ways=WAYS.map(([m,L])=>{const q=new THREE.Group();L.forEach(([i,j],n)=>{const[x,z]=lt(i,j);if(m===0){const b=G(new THREE.CylinderGeometry(1.02,1.2,1.9,7),crust,x,TOP[0]-.95,z);b.rotation.y=(i*7+j*3)%6;q.add(b)}
            else{q.add(G(new THREE.BoxGeometry(1.94,.22,1.94),m===1?plate:iron,x,-.11,z));for(const s of[-.6,.6])q.add(G(new THREE.BoxGeometry(1.8,.06,.14),brass,x,.02,z+s));for(const s of[-1,1])q.add(G(new THREE.CylinderGeometry(.3,.3,1.8,8).rotateX(Math.PI/2),crust,x+s*.6,-.38,z))}});g.add(q);
          // a post at each end shows the mark this way needs: one, two or three rings
          for(const[i,j]of[L[0],L[L.length-1]]){const[x,z]=lt(i,j);let best=null,bd=9;for(let a=0;a<6.28;a+=.2)for(let d=1.2;d<2.6;d+=.2){const u=x+Math.sin(a)*d,v=z+Math.cos(a)*d,c=carve(u,v);if(c<-.12&&c>-.55&&d<bd&&!WAYS.some(w=>w[1].some(([p,o])=>{const[s,t]=lt(p,o);return Math.max(Math.abs(u-s),Math.abs(v-t))<1.25}))){bd=d;best=[u,v]}}
            if(best){const o=new THREE.Group();o.position.set(best[0],0,best[1]);o.add(G(new THREE.CylinderGeometry(.11,.15,1.7,6),slab,0,.85,0));for(let k=0;k<3;k++)o.add(G(new THREE.TorusGeometry(.17,.06,6,12).rotateX(Math.PI/2),k<=m?hot:slab,0,.7+k*.36,0));g.add(o);A.solidC(best[0],best[1],.16)}}
          return{g:q,m}});
        // wheels
        Z.wheels={};for(const n in WHEELS){const[i,j,d]=WHEELS[n],[x,z]=lt(i,j),q=new THREE.Group(),w=new THREE.Group();q.add(G(new THREE.CylinderGeometry(.16,.24,1.2,8),plate,0,.6,0));w.position.set(0,1.25,0);w.rotation.x=.5;w.add(G(new THREE.TorusGeometry(.5,.08,8,20).rotateX(Math.PI/2),brass,0,0,0));for(let k=0;k<3;k++){const b=G(new THREE.BoxGeometry(.95,.07,.09),brass,0,0,0);b.rotation.y=k*Math.PI/3;w.add(b)}
          const up=G(new THREE.ConeGeometry(.22,.42,4),hot,0,2.15,0);if(d<0)up.rotation.x=Math.PI;q.add(w,up);put('wheel'+n,q,x,z,.42);Z.wheels[n]=w}
        // the mould, on the far island
        {const[x,z]=lt(3.4,9.6),q=new THREE.Group(),m=new THREE.Group();q.add(G(new THREE.CylinderGeometry(.5,.65,.8,8),stone,0,.4,0));m.add(G(new THREE.BoxGeometry(1,.24,.6),brass,0,0,0),G(new THREE.CylinderGeometry(.15,.15,.05,10),mat('#2a1712'),-.28,.13,0),G(new THREE.BoxGeometry(.5,.05,.1),mat('#2a1712'),.12,.13,0));m.position.y=1.05;q.add(m);q.userData.m=m;put('mould',q,x,z,.55)}
        // the vents in the hall, and one that broke long ago: its smoke leans toward the wall
        {const[hx,hz]=mid(M.rooms.hall),x0=hx-4*T;Z.vents=VENTS.map((v,n)=>{const x=x0+v*T,q=new THREE.Group();for(let i=0;i<9;i++)q.add(G(new THREE.BoxGeometry(1.1,.1,.16),iron,0,.03,(i-4)*1.2));const f=flames(13,10.8,2.9);q.add(f);q.position.set(x,0,hz);g.add(q);return{x,f,n}});Z.hallZ=hz;
          const q=new THREE.Group(),x=x0+DEAD*T;for(let i=0;i<9;i++){const b=G(new THREE.BoxGeometry(1.1,.1,.16),iron,((i*5)%3-1)*.12,.03,(i-4)*1.2);b.rotation.y=((i*7)%5-2)*.13;q.add(b)}q.position.set(x,0,hz);g.add(q);Z.smoke=[];for(let i=0;i<10;i++){const m=new THREE.Mesh(new THREE.SphereGeometry(.17,7,5),new THREE.MeshBasicMaterial({color:'#cbbab0',transparent:true,opacity:.3,depthWrite:false}));m.userData.o=i/10;q.add(m);Z.smoke.push(m)}}
        // the old pipes: sixteen plates to stand on and turn, a spout in, a drain out
        {const r=M.rooms.pipes;Z.pipe=[];for(let j=0;j<4;j++)for(let i=0;i<4;i++){const[x,z]=tile(r,i+2,j+2),n=j*4+i,q=new THREE.Group(),m=new THREE.MeshLambertMaterial({color:'#7a5a50',emissive:'#000000'}),k=M.st.pipe.k[n];g.add(G(new THREE.BoxGeometry(1.86,.08,1.86),slab,x,.02,z));
            for(let b=0;b<4;b++)if(MASK[k]>>b&1){const o=G(new THREE.BoxGeometry(.5,.16,1),m,[0,.46,0,-.46][b],.1,[-.46,0,.46,0][b]);if(b%2)o.rotation.y=Math.PI/2;q.add(o)}q.add(G(new THREE.CylinderGeometry(.42,.42,.2,10),m,0,.11,0));q.position.set(x,0,z);q.rotation.y=-M.st.pipe.r[n]*Math.PI/2;g.add(q);Z.pipe.push({q,m,x,z})}
          for(const[i,j,s]of[[1,M.st.pipe.a,-1],[6,M.st.pipe.b,1]]){const[x,z]=tile(r,i,j+2),q=G(new THREE.BoxGeometry(2.1,.24,.6),s<0?hot:new THREE.MeshLambertMaterial({color:'#7a5a50',emissive:'#000000'}),x,.12,z);g.add(q,G(new THREE.CylinderGeometry(.55,.75,.7,8),stone,x+s*.75,.3,z));if(s>0)Z.drain=q}}
        // three vessels and the bench for the mould
        Z.jug=JUGS.map(([i,j],n)=>{const[x,z]=tile(M.rooms.cast,i,j),q=new THREE.Group(),w=[.95,.72,.55][n],h=[1.5,1.15,.9][n];q.add(G(new THREE.CylinderGeometry(w,w*.72,h,12,1,true),new THREE.MeshLambertMaterial({color:'#4d5059',side:THREE.DoubleSide}),0,h/2+.15,0),G(new THREE.TorusGeometry(w,.09,6,16).rotateX(Math.PI/2),brass,0,h+.15,0));for(let k=0;k<3;k++){const a=k*2.1;q.add(G(new THREE.CylinderGeometry(.08,.08,.4,5),iron,Math.sin(a)*w*.7,.15,Math.cos(a)*w*.7))}
          const f=G(new THREE.CylinderGeometry(w*.93,w*.7,.06,12),lavaM,0,0,0),L=label();L.position.y=h+1;q.add(f,L);put('jug'+n,q,x,z,w+.1);return{q,f,L,h}});
        {const[x,z]=tile(M.rooms.cast,3.5,5.4),q=new THREE.Group(),m=new THREE.Group();q.add(G(new THREE.BoxGeometry(2,.8,1.1),stone,0,.4,0));m.add(G(new THREE.BoxGeometry(1,.24,.6),brass,0,.92,0));const L=label(1.5);L.position.y=1.9;q.add(m,L);q.userData={m,L};put('bench',q,x,z);A.solidB(x,z,2,1.1,0)}
        // the Forgemaster's hall: an anvil as big as a house, and fire pans along the walls of the forge
        {const[x,z]=tile(M.rooms.warden,3.5,.35),q=new THREE.Group();q.position.set(x,0,z);const cy=(a,b,h,y)=>q.add(G(new THREE.CylinderGeometry(a,b,h,4).rotateY(Math.PI/4),plate,0,y,0));cy(2,2.5,.6,.3);cy(1.1,1.7,.9,1.05);q.add(G(new THREE.BoxGeometry(4.6,1.1,1.9),plate,0,2.05,0),G(new THREE.ConeGeometry(.78,2.4,8).rotateZ(-Math.PI/2),plate,3.45,2.15,0),G(new THREE.BoxGeometry(2.4,.1,.5),hot,-.5,2.64,0));g.add(q);A.solidB(x,z,4.8,2.6,0)}
        Z.pans=[];for(const[k,i,j]of[['in',1,5.6],['pipes',1,6],['pipes',6,6],['cast',.6,4.6],['gate',1.2,3.5],['gate',5.8,3.5],['warden',.3,3],['warden',6.7,3],['warden',1.2,6.2],['warden',5.8,6.2],['lake',-4.5,8.6],['lake',11.5,8.8]]){const[x,z]=tile(M.rooms[k],i,j);if(floorAt(x,z)>-.7)continue;const q=new THREE.Group(),f=flames(2,.35,1.35);q.position.set(x,0,z);f.position.y=1.12;q.add(G(new THREE.CylinderGeometry(.55,.3,.35,8),plate,0,1,0),G(new THREE.CylinderGeometry(.09,.09,1,6),plate,0,.5,0),G(new THREE.CylinderGeometry(.3,.38,.12,8),plate,0,.06,0),f);g.add(q);A.solidC(x,z,.45);Z.pans.push([q,f])}
        // coal in the store
        const coal=mat('#2a2326',{flatShading:true});for(const[i,j,w]of[[1,4.6,1.1],[1.8,5.6,.8],[6.1,5,1.2],[5.4,5.9,.7],[6.4,2.4,.9]]){const[x,z]=tile(M.rooms.store,i,j);for(let n=0;n<9;n++){const a=R()*6.28,d=R()*w,o=G(new THREE.DodecahedronGeometry(.22+R()*.24,0),coal,x+Math.sin(a)*d,.15+(w-d)*.45,z+Math.cos(a)*d);o.rotation.set(a,d,0);g.add(o)}A.solidC(x,z,w*.75)}
      },
      spots(k,s,add,P){const near=(x,z)=>({x,z});
        if(k==='lake')for(const n in WHEELS)add(P['wheel'+n].position,1.7,WHEELS[n][2]>0?'Raise the lava':'Lower the lava',()=>{Z.spin=n;Z.spinT=1;return act('wheel',n)});
        if(k==='lake'&&!s.mould)add(P.mould.position,1.9,'Take the mould',()=>act('mould'));
        if(k==='pipes'&&!s.lit)Z.pipe.forEach((q,i)=>add(near(q.x,q.z),1.05,'Turn this pipe',()=>act('pipe',i)));
        if(k==='cast'&&s.k.cast&&!s.cast){Z.jug.forEach((q,i)=>add(P['jug'+i].position,2,s.sel==null?'Pour from this one':s.sel===i?'Put it down':'Pour into this one',()=>act('jug',i)));add(P.bench.position,1.9,s.mould?'Fill the mould':'Look at the bench',()=>act('fill'))}},
      sync(s,P){P.mould.userData.m.visible=!s.mould;P.bench.userData.m.visible=!!s.mould&&!s.cast;P.bench.userData.L.visible=!s.cast;P.bench.userData.L.userData.set('needs '+s.jug.goal,false);
        Z.jug.forEach((q,i)=>{const v=s.jug.v[i],c=s.jug.size[i];q.L.userData.set(v+' / '+c,s.sel===i);q.f.visible=v>0;q.fy=.2+q.h*.9*v/c;if(!q.f.position.y)q.f.position.y=q.fy});
        const on=s.flow||{};Z.pipe.forEach((q,i)=>{q.m.color.set(on[i]?'#ff9a3a':'#7a5a50');q.m.emissive.set(on[i]?'#d04a08':'#000000')});Z.drain.material.color.set(s.lit?'#ff9a3a':'#7a5a50');Z.drain.material.emissive.set(s.lit?'#d04a08':'#000000')},
      hud(s,box){if(Z.room==='lake'&&s.lit){const q=document.createElement('p');q.textContent='Lava at mark '+['one','two','three'][s.lava];box.appendChild(q)}if(s.mould&&!s.cast||s.cast&&!s.open){const q=document.createElement('p');q.textContent=s.cast?'You carry the forge key':'You carry the mould';box.appendChild(q)}},
      into(k){K.hud()},
      step(dt,now,k,s,quiet,P){
        // the lava moves slowly to its new mark, and rafts ride on it
        if(Z.lv==null)Z.lv=s.lava;const d=s.lava-Z.lv;Z.lv+=Math.sign(d)*Math.min(Math.abs(d),dt*.8);const y=MARK[0]+(MARK[2]-MARK[0])*Z.lv/2;Z.lake.position.y=y+Math.sin(now*.0011)*.03;Z.pool.position.y=-.35-Z.lv*0+(Z.lv<1?-(1-Z.lv)*1.4:0);
        Z.lake.material.map.offset.set(now*.000006,now*.000011);lava.offset.set(now*.00002,0);
        for(const w of Z.ways)if(w.m){const off=Math.min(1,Math.abs(Z.lv-w.m)*1.15);w.g.position.y=(Z.lv>w.m?-off*1.1:TOP[w.m]-off*.62*(w.m===2?1.3:1.3))+(off<.05?0:Math.sin(now*.0013+w.m)*.03);w.g.visible=!(Z.lv>w.m+.8)}
        Z.spinT=Math.max(0,(Z.spinT||0)-dt*1.1);if(Z.spin&&Z.spinT>0)Z.wheels[Z.spin].rotation.y+=dt*5*WHEELS[Z.spin][2]*Z.spinT;
        for(const[q,f]of Z.pans)if(Math.hypot(q.position.x-me.x,q.position.z-me.z)<34)f.userData.up(now,1);P.mould.userData.m.rotation.y=now*.001;for(const q of Z.jug){q.f.position.y+=(q.fy-q.f.position.y)*Math.min(1,dt*5);const w=.76+.24*Math.min(1,Math.max(0,(q.f.position.y-.2)/q.h));q.f.scale.set(w,1,w)}
        Z.pipe.forEach((q,i)=>{const w=-s.pipe.r[i]*Math.PI/2,e=w-q.q.rotation.y;q.q.rotation.y+=Math.atan2(Math.sin(e),Math.cos(e))*Math.min(1,dt*10)});
        for(const q of Z.smoke){const u=q.userData;u.o=(u.o+dt*.16)%1;q.position.set(Math.sin(u.o*8)*.12,.2+Math.min(1.2,u.o*2.4),-1-4.6*u.o*u.o);q.scale.setScalar(.5+u.o*1.5);q.material.opacity=.34*(1-u.o)}
        const cyc=BURN+REST,t=now/1000;for(const v of Z.vents){const u=(((t-v.n*LATER)%cyc)+cyc)%cyc,on=u<BURN,h=on?Math.min(1,u*5,(BURN-u)*5+.25):Math.max(0,(u-cyc+.45)*.5);v.on=on;v.f.userData.up(now,h);
          // fire throws the student out of the hall, back to the end they came from, and it hurts. Nobody runs through this by luck.
          if(!quiet&&!Z.fly&&on&&Math.abs(me.x-v.x)<1&&Math.abs(me.z-Z.hallZ)<7){const w=(Z.lastX==null?me.x-1:Z.lastX)<v.x?-1:1,V=Z.vents;Z.fly={a:me.x,b:w<0?V[0].x-3.4:V[V.length-1].x+3.4,t:0};const m=act('burn');if(m&&m.msg)say(m.msg,4200)}}
        if(Z.fly){const f=Z.fly;f.t=Math.min(1,f.t+dt/.55);const x=f.a+(f.b-f.a)*(1-(1-f.t)**2),q=A.pushOut(x,me.z,A.BODY);me.x=q?q[0]:x;me.vx=me.vz=0;if(f.t>=1){Z.lastX=me.x;Z.fly=null}}
        if(!Z.vents.some(v=>Math.abs(me.x-v.x)<1.6))Z.lastX=me.x},
      touch(s,p){},
      doorSay(s,D){if(!s.lit)touch('dflow',D.flow.x,D.flow.z,2.6,()=>({msg:'Hot iron should run under this gate and lift it. The pipes in this room are turned the wrong way.'}))}}}};
