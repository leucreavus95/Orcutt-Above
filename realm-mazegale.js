/* ================================================================
   GALE HOLLOW: the labyrinth under Greenhollow. Wind nobody can
   outrun, a song to ring, stone owls to turn, stones to push, and a
   drop that is not everywhere as deep as it looks. realm-maze.js
   builds everything a labyrinth shares and calls in here.
   ================================================================ */
const T=2,N=8;
/* Where each room's plan sits (its lower left corner, in tiles) and the room's real outline: [shape, sizes from the middle].
   The plan below only places things; walls follow the outline, and paths wind from one room to the next. */
const LAY={in:[0,0,'round',3.7,3.7],wind:[15,-3,'hall'],wind2:[27,-3,'none'],guard:[42,1,'six',4.3],nest:[-4,15,'round',3.9,4.5],mill:[12,14,'round',4.5,4.5],fire:[27,11,'cloud'],statues:[43,17,'clover'],
  blocks:[-5,31,'soft',3.3,3.3,8],bridge:[11,30,'soft',3.9,3.9,3.2],chest:[23,28,'round',3.9,3.5],gate:[45,33,'six',4.5],loft:[8,46,'round',2.9,2.6],hidden:[27,44,'round',3.2,2.6],warden:[42,49,'flower']};
const NICHES=[['fire',-Math.PI/2,3],['gate',0,3.9],['chest',Math.PI/2,3],['nest',Math.PI,3.5]];   // small alcoves; only one of them hides something
// each room, 8 by 8 tiles: . floor, # wall, o drop, f looks like a drop but holds (a feather rests on it),
// S floor with a stand on it, B a stone to push, P a plate. Doorways are the middle two tiles of a side.
const MAPS={
 in:    ['###..###','#......#','#.#..#.#','#.......','#.......','#.#..#.#','#......#','###..###'],
 wind:  ['########','#......#','#..#...#','...#..#.','........','#..#...#','#......#','########'],
 wind2: ['########','#......#','#.....##','..#..#..','........','#..#...#','#......#','########'],
 guard: ['###..###','#......#','#.#..#.#','.......#','.......#','#.#..#.#','#......#','########'],
 nest:  ['########','#......#','#.#..#.#','#......#','#......#','#.#..#.#','#......#','###..###'],
 mill:  ['###..###','#......#','#......#','#.......','#.......','#......#','#......#','########'],
 fire:  ['###..###','##....##','#......#','........','........','#......#','##....##','########'],
 statues:['###..###','#......#','#......#','.......#','.......#','#......#','#......#','###..###'],
 blocks:['########','#P....P#','#..S...#','##..#...','#.......','#.#.BB.#','#.....##','########'],
 bridge:['###fo###','#ooffoo#','#ooofoo#','.oooffo#','.....f.#','#......#','#oo..oo#','###..###'],
 chest: ['###..###','##....##','#......#','#.#..#.#','#......#','#.#..#.#','##....##','###..###'],
 gate:  ['###..###','#......#','#.#..#.#','#......#','#......#','#.#..#.#','#......#','###..###'],
 loft:  ['########','########','##....##','##....##','##....##','##....##','###..###','###..###'],
 hidden:['########','########','##....##','##....##','##....##','##....##','###..###','###..###'],
 warden:['########','#......#','#......#','#......#','#......#','#......#','#......#','###..###']};
const STATUES=[[2,2],[5,2],[5,5],[2,5]],CHIMES={sun:[1,1],leaf:[6,1],moon:[6,6],star:[1,6]};   // tiles, counted from the top left

export const GALE={X0:1000,LAY,NICHES,MAPS,look:{stone:'#7d8d84',floor:'#9a927c',slab:'#8d8672',top:'models/realm/hedge.webp',under:'#2c3a33',sky:'#9cc4bd'},
  secret:{wall:'hidden',wallFrom:'chest',roof:'loft',from:'bridge',reach:4.4},   // a room behind a false wall, and one behind a grown-over way
  size:{wind:[4,4],wind2:[4,4]},notIn:(k,x,z)=>k==='loft'&&z>3*T,
  shapes:{hall:(x,z)=>{const u=x-10*T+N/2*T,w=5.9+.55*Math.sin(x*.42)*(z>0?1:-1),q=[Math.abs(u)-10*T+1.6,Math.abs(z)-w+1.6];return Math.hypot(Math.max(q[0],0),Math.max(q[1],0))+Math.min(Math.max(q[0],q[1]),0)-1.6}},
  span:{wind:[14,42,14,14]},bare:['fire','loft','hidden'],even:['blocks','wind','wind2'],joined:'wind2',bars:'mill',above:['blocks'],box:{wind:[4,4,3],wind2:[4,4,3]},
  chestAt:{loft:[5,2]},tablets:[['nest',3.5,1],['wind2',4,1],['guard',6,1]],noteName:'Verses',
  gold:[['gold1','nest',1,6],['gold2','wind',1,1],['gold3','gate',6,1]],
  pack(k,o){if(k==='bridge'){const{x,z}=o;o.z+=2;o.path=[[x-3.5,z+2],[x+3.5,z+2]]}if(k==='guard')o.yaw=-Math.PI/2},
  setup(K){const{A,Z,THREE,G,X0,tile,mid,smin,list,geo,grid,mat,say,me,floorAt,walk,act,touch,hud}=K;Object.assign(Z,{home:[],plates:[],stones:[],birds:[],chimes:{}});
  // the drop in the bridge room: everything but the plan's floor, out to the walls
  const pitAt=(x,z)=>{const r=Z.M.rooms.bridge,i=Math.floor((x-X0)/T-r.x),j=N-1-Math.floor(-z/T-r.y);if(i<-1||i>N||j<0||j>6)return null;const row=MAPS.bridge[j],c=row[Math.max(0,Math.min(7,i))],d=c==='#'?j?row[i<4?1:6]:'o':c;return d==='.'?null:d};
  /* ---------- stones ---------- */
  const stoneAt=(x,y)=>Z.stones.some(b=>b.x===x&&b.y===y);
  function place(b,x,y,snap){if(b.solid)A.dropSolid(b.solid);b.x=x;b.y=y;const[a,c]=tile(Z.M.rooms.blocks,x,y);b.solid=A.solidB(a,c,1.8,1.8,0);b.tx=a;b.tz=c;if(snap)b.g.position.set(a,0,c)}
  function resetStones(){Z.stones.forEach((b,i)=>place(b,...Z.home[i],1))}
  // lean on a stone for a moment and it slides one tile, if the next tile is free
  function push(dt){const s=Z.M.st;for(const b of Z.stones){b.g.position.x+=(b.tx-b.g.position.x)*Math.min(1,dt*9);b.g.position.z+=(b.tz-b.g.position.z)*Math.min(1,dt*9)}
    if(s.free_white)return;const ax=A.want.x,az=A.want.z,L=Math.hypot(ax,az);if(L<2){Z.lean=0;return}
    const h=Math.abs(ax)>Math.abs(az),dx=h?Math.sign(ax):0,dy=h?0:Math.sign(az);
    const b=Z.stones.find(b=>{const u=b.tx-me.x,v=b.tz-me.z,along=h?u*dx:v*dy,side=Math.abs(h?v:u);return along>.7&&along<1.75&&side<.95});
    if(!b||Z.leanOn!==b||Z.leanD!==dx+','+dy){Z.leanOn=b;Z.leanD=dx+','+dy;Z.lean=0;return}
    Z.lean+=dt;if(Z.lean<.28)return;Z.lean=-.15;const x=b.x+dx,y=b.y+dy;
    if(x<1||x>6||y<1||y>6||'#S'.includes(MAPS.blocks[y][x])||stoneAt(x,y)){if(!Z.stuck){Z.stuck=1;say('It will not move that way.',1400)}return}
    Z.stuck=0;place(b,x,y);if(Z.plates.every(q=>stoneAt(...q))){const m=act('free','white');if(m.msg)say(m.msg,3600)}}

  return{hole:(x,z)=>pitAt(x,z)==='o',plan(k,c,x,y){if(c==='B')Z.home.push([x,y]);if(c==='P')Z.plates.push([x,y])},open:s=>({mill:s.mill}),
   build(M,g,{put,stand,bright,P,stone}){
    // the drop: rounded, and drawn just over the floor
    const airy=[];{const r=M.rooms.bridge,[cx,cz]=mid(r),B=[];for(let y=0;y<7;y++)for(let x=-1;x<=N;x++){const[a,b]=tile(r,x,y),c=pitAt(a,b);if(c)B.push([a,b]);if(MAPS.bridge[y][x]==='f')airy.push([a,b])}
      const hole=(x,z)=>{let d=9;for(const[a,b]of B)if(Math.abs(x-a)<4&&Math.abs(z-b)<4)d=smin(d,Math.hypot(Math.max(Math.abs(x-a)-.6,0),Math.max(Math.abs(z-b)-.6,0))-.42,.5);return Math.max(d,floorAt(x,z)-.3)},L=list();
      grid(hole,cx-11,cz-11,cx+11,cz+11,.4).fill(L,.02,-1e3,0,0,1);const q=new THREE.Mesh(geo(L),new THREE.MeshBasicMaterial({color:'#070a0e'}));g.add(q)}
    // feathers that rest on nothing: the drop holds there
    Z.feathers=airy.map(([x,z],n)=>{const f=G(new THREE.ConeGeometry(.13,.62,5),new THREE.MeshLambertMaterial({color:'#dfeef0',emissive:'#31474c'}),x+(n%2?.3:-.25),.08,z+(n%3-1)*.25);f.rotation.set(1.5,0,n*1.7);f.scale.z=.3;g.add(f);return f});
    {const[bx,bz]=tile(M.rooms.bridge,3.5,6);for(const s of[-1,1])for(const y of[.6,1])g.add(G(new THREE.BoxGeometry(.06,.06,2.2),mat('#a8895a'),bx+s*1.9,y,bz))}
    stand('white','blocks',3,2,'#fff2c0');stand('black','statues',3.5,3.5,'#5a4fa8');
    // stones to push and the plates they belong on
    const B0=M.rooms.blocks,plateM=()=>new THREE.MeshLambertMaterial({color:'#c9a24a',emissive:'#000000'});
    Z.plateG=Z.plates.map(([x,y])=>{const[a,b]=tile(B0,x,y),q=G(new THREE.BoxGeometry(1.5,.12,1.5),plateM(),a,.06,b);g.add(q);return q});
    Z.stones=Z.home.map(([x,y])=>{const[a,b]=tile(B0,x,y),q=new THREE.Group();q.add(G(new THREE.BoxGeometry(1.8,1.5,1.8),mat('#a99f86',{flatShading:true}),0,.75,0),G(new THREE.TorusGeometry(.45,.07,6,18),mat('#6f654e'),0,.8,.91));q.position.set(a,0,b);g.add(q);return{x,y,g:q,solid:null}});
    {const[a,b]=tile(B0,6,3.5),q=G(new THREE.CylinderGeometry(.55,.55,.08,20),new THREE.MeshLambertMaterial({color:'#5a86b8'}),a,.04,b);g.add(q);P.reset=q}
    let owlGeo;const statue=m=>owlGeo||(owlGeo=A.partOf(m).clone().rotateY(-Math.PI/2).scale(2.6,2.6,2.6)); // beak to +z
    // four stone owls, joined by a line cut in the floor: turning one also turns the next along the line
    const SR=M.rooms.statues;Z.birds=STATUES.map(([x,y],i)=>{const[a,b]=tile(SR,x,y),q=new THREE.Group(),h=new THREE.Group();
      A.prop('maze-owl',m=>{const o=m?G(statue(m),bright('maze-owl',m),0,0,0):G(new THREE.ConeGeometry(.9,2.6,8),stone,0,1.3,0);o.castShadow=o.receiveShadow=true;h.add(o)});
      q.add(h);put('bird'+i,q,a,b,.95);const[cx,cz]=mid(SR);return{h,a0:Math.atan2(cx-a,cz-b)}});
    for(let i=0;i<3;i++){const[a,b]=tile(SR,...STATUES[i]),[c,d]=tile(SR,...STATUES[i+1]),L=Math.hypot(c-a,d-b)-1.9,q=new THREE.Group(),m=new THREE.MeshBasicMaterial({color:'#3b4a58'});q.add(G(new THREE.BoxGeometry(.16,.03,L),m,0,.02,0));const t=G(new THREE.ConeGeometry(.32,.6,3).rotateX(Math.PI/2),m,0,.02,L/2-.1);t.scale.y=.1;q.add(t);q.position.set((a+c)/2,0,(b+d)/2);q.rotation.y=Math.atan2(c-a,d-b);g.add(q)}
    // four wind chimes in the windmill's room, each with its sign
    const sign=k=>{const c=document.createElement('canvas');c.width=c.height=96;const x=c.getContext('2d');x.fillStyle='rgba(14,20,32,.85)';x.beginPath();x.arc(48,48,44,0,7);x.fill();x.fillStyle=x.strokeStyle={sun:'#ffc83a',leaf:'#7fd06a',moon:'#cfd8ff',star:'#fff4b0'}[k];x.lineWidth=6;x.beginPath();
      if(k==='sun'){x.arc(48,48,14,0,7);x.fill();x.beginPath();for(let i=0;i<8;i++){const a=i*.785;x.moveTo(48+Math.cos(a)*21,48+Math.sin(a)*21);x.lineTo(48+Math.cos(a)*32,48+Math.sin(a)*32)}x.stroke()}
      else if(k==='moon'){x.arc(48,48,26,.9,5.4);x.arc(60,42,20,4.9,1.4,true);x.fill()}
      else if(k==='star'){for(let i=0;i<10;i++){const a=i*.628-1.57,q=i%2?12:30;x.lineTo(48+Math.cos(a)*q,48+Math.sin(a)*q)}x.fill()}
      else{x.moveTo(26,70);x.quadraticCurveTo(24,26,72,24);x.quadraticCurveTo(72,70,26,70);x.fill();x.strokeStyle='#2c5a24';x.lineWidth=4;x.beginPath();x.moveTo(24,74);x.lineTo(60,38);x.stroke()}
      const q=new THREE.Sprite(new THREE.SpriteMaterial({map:new THREE.CanvasTexture(c),transparent:true}));q.scale.set(1.3,1.3,1);q.position.y=3.3;return q};
    for(const k in CHIMES){const[a,b]=tile(M.rooms.mill,...CHIMES[k]),q=new THREE.Group(),w=mat('#6a4a2c');q.add(G(new THREE.CylinderGeometry(.09,.12,2.6,6),w,0,1.3,0),G(new THREE.BoxGeometry(1.3,.1,.1),w,0,2.5,0));const h=new THREE.Group();h.position.y=2.45;for(let i=0;i<4;i++)h.add(G(new THREE.CylinderGeometry(.06,.06,.7+i*.16,6),new THREE.MeshLambertMaterial({color:'#d8c89a',emissive:'#000000'}),-.48+i*.32,-.45-i*.08,.12));q.add(h,sign(k));put('chime_'+k,q,a,b,.4);Z.chimes[k]=h}
    // a torch in the treasure room: its smoke leans toward the draft
    {const[a,b]=tile(M.rooms.chest,2,2),q=new THREE.Group();q.add(G(new THREE.CylinderGeometry(.08,.1,1.6,6),mat('#5a3a22'),0,.8,0));const f=new THREE.Mesh(new THREE.ConeGeometry(.2,.55,6),new THREE.MeshBasicMaterial({color:'#ffb04a'}));f.position.y=1.85;q.add(f);Z.smoke=[];for(let i=0;i<9;i++){const m=new THREE.Mesh(new THREE.SphereGeometry(.16,7,5),new THREE.MeshBasicMaterial({color:'#e8efee',transparent:true,opacity:.4,depthWrite:false}));m.userData.o=i/9;q.add(m);Z.smoke.push(m)}put('torch',q,a,b,.3)}
    // the windmill: the sails turn on an axle .634 of the way up
    {const[x,z]=tile(M.rooms.mill,2,3.5),f=new THREE.Group(),s=new THREE.Group(),H=5;s.position.y=H*.634;f.rotation.y=-.9;f.add(s);f.userData.s=s;
      A.prop('maze-windmill',m=>{if(!m){f.add(G(new THREE.CylinderGeometry(.9,1.4,H,8),stone,0,H/2,0));return}
        const w=bright('maze-windmill',m),t=G(m.tower,w,0,0,0),v=G(m.sails,w,0,-H*.634,0);t.scale.setScalar(H);v.scale.setScalar(H);for(const o of[t,v])o.castShadow=o.receiveShadow=true;f.add(t);s.add(v)});
      put('mill',f,x,z,1.5)}
    // streaks of wind
    Z.dust=[];for(let i=0;i<26;i++){const q=new THREE.Mesh(new THREE.BoxGeometry(1.6,.03,.03),new THREE.MeshBasicMaterial({color:'#eafcff',transparent:true,opacity:0,depthWrite:false}));q.userData={o:Math.random(),y:.4+Math.random()*2,w:Math.random()};g.add(q);Z.dust.push(q)}
   },
   spots(k,s,add,P){
    if(k==='statues'&&!s.free_black)for(let i=0;i<4;i++)add(P['bird'+i].position,1.9,'Turn the owl',()=>act('turn',i));
    if(k==='mill'&&!s.mill)for(const c in CHIMES)add(P['chime_'+c].position,2,'Ring the '+c+' chime',()=>{Z.ring=c;Z.ringT=1;return act('chime',c)});
    if(k==='blocks'&&!s.free_white)add(P.reset.position,1.2,'Put the stones back',()=>{resetStones();return act('stones')});
   },
   sync(s){
    for(const k of['white','black']){const u=Z.props[k].userData;u.k.visible=!s[k];u.c.visible=!s['free_'+k]}
    if(s.free_white&&!Z.fixed){Z.fixed=1;Z.stones.forEach((b,i)=>place(b,...Z.plates[i],1))}else if(!s.free_white&&(Z.fixed||!Z.stones[0].solid)){Z.fixed=0;resetStones()}
   },
   enter(){if(!Z.M.st.free_white)resetStones()},
   into(k,s){if(k==='mill'&&!s.mill&&Z.M.verses.some((v,i)=>s['v'+i])){Z.notes=true;hud()}},
   step(dt,now,k,s,quiet,P){const M=Z.M;
    if(k&&k!=='mill'&&Z.inMill&&Z.notes){Z.notes=false;hud()}if(k)Z.inMill=k==='mill';
    if(k&&k!=='blocks'&&Z.inBlocks&&!s.free_white)resetStones();if(k)Z.inBlocks=k==='blocks';
    for(const n of['white','black']){const q=P[n].userData.k;q.rotation.y=now*.002;q.position.y=1.3+Math.sin(now*.003)*.12}
    Z.birds.forEach((b,i)=>{const w=b.a0+s.owl[i]*Math.PI/2,d=w-b.h.rotation.y;b.h.rotation.y+=Math.atan2(Math.sin(d),Math.cos(d))*Math.min(1,dt*7)});
    Z.ringT=Math.max(0,(Z.ringT||0)-dt*.7);for(const n in Z.chimes){const h=Z.chimes[n],lit=s.mill||s.seq.includes(n);h.rotation.z=(Z.ring===n?Math.sin(now*.02)*.35*Z.ringT:0)+Math.sin(now*.0016+h.parent.position.x)*.03;h.children.forEach(q=>q.material.emissive.set(lit?'#a8780a':'#000000'))}
    Z.plateG.forEach((q,i)=>q.material.emissive.set(stoneAt(...Z.plates[i])?'#6a4a00':'#000000'));
    for(const q of Z.smoke){const u=q.userData;u.o=(u.o+dt*.22)%1;q.position.set(1.1*u.o*u.o+Math.sin(u.o*9)*.08,2.1+Math.min(.9,u.o*1.6),-2.6*u.o*u.o);q.scale.setScalar(.5+u.o*1.3);q.material.opacity=.42*(1-u.o)}
    if(s.mill)P.mill.userData.s.rotation.x+=dt*1.6;
    // a long hall: every 5.2 s it blows for 2.8 s, harder than anyone can sprint, back toward the entrance.
    // A pillar within two tiles upwind gives shelter. It stops for good when the windmill turns.
    const w=M.rooms.wind,cyc=(now/1000)%5.2,gust=!s.mill&&cyc<2.8?Math.min(1,cyc*2.5,(2.8-cyc)*4):0,x0=X0+w.x*T,LEN=21*T,z0=-(w.y+N)*T,soon=!s.mill&&cyc>4.6;
    for(const q of Z.dust){const u=q.userData;u.o=(u.o+dt*.75)%1;q.position.set(x0+LEN*(1-u.o),u.y,z0+N*T*u.w);q.material.opacity=Math.max(gust*.7,soon?.22:0)}
    if(me.x>x0&&me.x<x0+LEN&&me.z<z0+N*T&&me.z>z0&&gust&&!quiet){let hide=false;for(let a=.6;a<5.6;a+=.4)if(floorAt(me.x+a,me.z)>0)hide=true;
      if(!hide){const nx=me.x-gust*19*dt,q=A.pushOut(nx,me.z,A.BODY);if(q&&walk(q[0],q[1])){me.x=q[0];me.z=q[1]}}if(!Z.told){Z.told=1;say('Nobody can run against this wind. Hide behind a pillar, then move when it drops.',4600)}}
    if(k==='blocks'&&!quiet)push(dt)},
   touch(s,p){for(const n of['white','black'])if(s['free_'+n]&&!s[n])touch(n,...p(n),2.1,()=>act('take',n));
      if(!s.mill)touch('mill',...p('mill'),2.4,()=>({msg:'The windmill is stuck. Four chimes hang around it. They want to be rung in the right order.'}));},
   doorSay(s,D){if(!s.mill)touch('dmill',D.mill.x,D.mill.z,2.6,()=>({msg:'Ropes run from these bars to the windmill.'}));}}}};
