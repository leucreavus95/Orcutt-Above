/* ================================================================
   THE UNWRITTEN WING: the labyrinth of the Grand Archive, and the last
   one. A sentence that fades while the student crosses it, nine rooms on
   one floor that are wiped as soon as they are left, and a store full of
   shelves that only move along their rails.
   realm-maze.js builds everything a labyrinth shares and calls in here;
   the rules, the puzzles and the saves are in realm-archive.js.
   ================================================================ */
const LAY={in:[21,0,'soft',4.4,3.6,5],hush:[21,19,'hall'],guard:[21,39,'six',4.4],ink:[0,39,'square'],chest:[0,19,'round',3.7,3.5],red:[42,0,'soft',4.5,3.8,4],fire:[63,-1,'round',4.6,4.2],
  blue:[63,19,'clover'],green:[42,19,'store'],cut:[42,39,'cloud'],store:[84,20,'soft',4.5,4,3.6],gate:[63,39,'six',4.4],warden:[63,59,'flower'],nook:[42,50,'round',3.1,2.5],under:[84,33,'round',3,2.7]};
const NICHES=[['guard',-Math.PI/2-.3,3.6],['red',-Math.PI/2+.4,3.4],['store',.3,4.1],['in',Math.PI-.4,3.8],['fire',.3,4],['gate',0,3.9],['blue',.7,4.2]];
const OPEN=['########','#......#','#......#','#......#','#......#','#......#','#......#','########'],PILLARS=['########','#......#','#.#..#.#','#......#','#......#','#.#..#.#','#......#','########'];
const MAPS=Object.fromEntries(Object.keys(LAY).map(k=>[k,k==='guard'||k==='gate'?PILLARS:OPEN]));
/* The sentence: 7 tiles of 1.7 m across, 8 deep. In at z=+9 and out at z=-9, white paper between z=+6.8 and z=-6.8. */
const STEP=1.7,PAPER=6.8,LECTERN=[3.6,8],LOOK=2,tileAt=([c,r])=>[(c-3)*STEP,(r-3.5)*STEP];
/* The floor that forgets: 3 rooms of 3.6 m each way, their middle 0.9 m left of the room's middle, so there is a way along the right side. */
const ROOM=3.6,MIDX=-.9,roomMid=i=>[MIDX+(i%3-1)*ROOM,((i/3|0)-1)*ROOM];
const STOREAT=[.4,3,15];   // the same for the store of shelves, 15 m wide
const NINEAT=[.2,3.4];   // where the camera looks on an upright phone, from the room's middle, so that all nine and the way beside them are in sight
/* The store: 7 by 7 squares of 1.75 m. The puzzle's x runs away from the entrance, its y to the right. */
const SQ=1.75,sqAt=(x,y)=>[(y-3)*SQ,(3-x)*SQ],RIM=3.5*SQ+.35,THICK=1,GO=.38,LEAN=.32;

export const WING={X0:7000,LAY,NICHES,MAPS,look:{stone:'#c9b391',floor:'#b98d5e',slab:'#8a6a48',cut:[2.25,1.65,1.55],top:'models/realm/slate.webp',tint:[3.5,2.3,1.05],under:'#5a4634',sky:'#cba882'},
  secret:{wall:'nook',wallFrom:'cut',roof:'under',from:'store',reach:4.6},
  size:{hush:[4.6,5.2],ink:[4.4,4.6],green:[4.4,4.8],warden:[5,5],fire:[5,5]},
  shapes:Object.fromEntries([['hall',7,9.2],['square',7.4,7.4],['store',7,8.6]].map(([k,w,h])=>[k,(x,z)=>{const a=Math.abs(x)-w+1.2,b=Math.abs(z)-h+1.2;return Math.hypot(Math.max(a,0),Math.max(b,0))+Math.min(Math.max(a,b),0)-1.2}])),
  real:{door:'maze-a-askdoor',wide:1.12,tablet:'maze-a-tablet',ink:[0,.98,.045,.66,1.06,0,0]},
  bare:['fire','under','nook','hush','ink','green'],even:[],bars:'page',above:['hush','ink','green'],box:{hush:[3.5,3.5,4.6],ink:[3.7,3.7,3.7],green:[3.5,3.5,4.3]},crackSay:'Pull the odd book',crackAt:3.9,
  map:[42,0],tall:92,tablets:[['in',1.6,1.9],['red',5.8,1.8],['cut',6.2,1.9]],noteName:'Notes',
  gold:[['gold1','store',1.6,2.2],['gold2','red',1.4,5.6],['gold3','gate',6,1.4]],
  pack(k,o){if(k==='guard')o.yaw=0;if(k==='store')o.z+=1;if(k==='blue')o.yaw=Math.PI/2;if(k==='cut')o.yaw=.4},
  setup(K){const{oddBook,A,Z,THREE,G,tile,mid,seg,mat,say,me,floorAt,act,touch}=K,O=new THREE.Object3D(),flat=(c,o)=>new THREE.MeshBasicMaterial(o?{color:c,transparent:true,opacity:o,depthWrite:false}:{color:c});
    const dark=mat('#4a3324',{flatShading:true}),brass=mat('#c9973a',{flatShading:true}),CASE=[[1.7,1.6,1.55],[1.45,1.5,1.75]],white=flat('#fffdf6');
    // a white patch as if something had been spilled: a soft edge with a few arms, and three drops beside it
    const spill=()=>{const p=[],ix=[],blob=(x,z,r,n,edge)=>{const c=p.length/3;p.push(x,0,z);for(let i=0;i<n;i++){const a=i/n*Math.PI*2,q=r*edge(a);p.push(x+Math.sin(a)*q,0,z+Math.cos(a)*q);ix.push(c,c+1+i,c+1+(i+1)%n)}};
      blob(0,0,.8,72,a=>1+.12*Math.sin(3*a+.6)+.09*Math.sin(5*a+2)+.06*Math.sin(8*a+4));blob(1,.42,.12,20,()=>1);blob(-.72,.88,.09,18,()=>1);blob(.3,-1.06,.07,16,()=>1);
      const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setIndex(ix);return g};
    const st=()=>Z.M.st,here=k=>{const[a,b]=mid(Z.M.rooms[k]);return[me.x-a,me.z-b]},put0=(k,x,z,yaw)=>{const[a,b]=mid(Z.M.rooms[k]);A.moveTo(a+x,b+z,yaw)},told=r=>{if(r&&r.msg)say(r.msg,4200)};
    // words written on the floor
    const word=(t,w,h,px)=>{const c=document.createElement('canvas');c.width=256;c.height=Math.round(256*h/w);const x=c.getContext('2d');x.fillStyle='#2c2838';x.textAlign='center';x.textBaseline='middle';const L=[];for(const q of t.split(' ')){const l=L[L.length-1];x.font='italic 700 '+px+'px Georgia,serif';if(l&&x.measureText(l+' '+q).width<236)L[L.length-1]=l+' '+q;else L.push(q)}
      L.forEach((l,i)=>x.fillText(l,128,c.height/2+(i-(L.length-1)/2)*px*1.15));const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(c),transparent:true,depthWrite:false}));m.material.map.colorSpace=THREE.SRGBColorSpace;return m};
    /* the sentence: P.i is how far the student has come; tiles they have stood on stay black */
    const P={i:-1,show:0,far:0},path=()=>st().path||[],onTile=(q,x,z,m)=>{const[a,b]=tileAt(q);return Math.abs(x-a)<STEP/2+m&&Math.abs(z-b)<STEP/2+m};
    /* nine rooms: where the student is (-1: on the way along the side), which rooms are white, how many pieces are found */
    const Q={at:-1,white:[],n:0,solid:[]},N9=()=>Z.M.nine,ways=(a,b)=>N9().ways.some(w=>+w[0]===a&&+w[1]===b||+w[0]===b&&+w[1]===a);
    const fresh=()=>{Q.at=-1;Q.white=[];Q.n=0;paint()};
    function paint(){if(!Z.nine)return;const done=!!st().page,[cx,cz]=mid(Z.M.rooms.ink);Q.solid.forEach(A.dropSolid);Q.solid=[];Z.nine.forEach((r,i)=>{const w=!done&&Q.white.includes(i);r.w.visible=w;if(w){const[a,b]=roomMid(i);Q.solid.push(A.solidB(cx+a,cz+b,ROOM-.5,ROOM-.5,0))}const k=N9().parts.indexOf(i);if(r.t){r.t.visible=!w;r.t.material.opacity=done||k<Q.n?1:.62;r.ok.visible=!w&&(done||k<Q.n)}});Z.exit.visible=!done&&Q.n===N9().parts.length;Z.low.visible=!done;
      if(done!==!!Z.lowOff){Z.lowOff=done;if(done)Z.lowSolid.splice(0).forEach(A.dropSolid)}}
    /* the store: s.o is the first square of each shelf */
    const S={o:[],mv:null,lean:0,k:-1,sink:0},P7=()=>Z.M.store.shelves,cells=(i,o)=>{const[h,a,l]=P7()[i];return Array.from({length:l},(_,k)=>h?[o+k,a]:[a,o+k])},taken=(x,y,no)=>P7().some((_,i)=>i!==no&&cells(i,S.o[i]).some(q=>q[0]===x&&q[1]===y));
    const place=(i,o)=>{const[h,a,l]=P7()[i],c=o+(l-1)/2,[x,z]=h?sqAt(c,a):sqAt(a,c),[cx,cz]=mid(Z.M.rooms.green),q=Z.shelves[i];q.position.set(cx+x,q.position.y,cz+z);if(q.solid)A.dropSolid(q.solid);q.solid=st().shelf?null:A.solidB(cx+x,cz+z,h?THICK:l*SQ-.14,h?l*SQ-.14:THICK,0)};
    const rack=()=>{S.o=P7().map(p=>p[3]);S.mv=null;S.lean=0;S.o.forEach((o,i)=>place(i,o))};
    // the shelf ends the student stands at, up to four at once: {i, d: which way a push would send it, free: can it go there, back: can it be pulled}
    const grips=()=>{const[x,z]=here('green'),y=Math.round(x/SQ+3),u=Math.round(3-z/SQ);if(u<0||y<0||u>6||y>6)return[];const L=[];P7().forEach(([h,a,l],i)=>{const o=S.o[i],[p,q]=h?[u,y]:[y,u];if(q!==a)return;const d=p===o-1?1:p===o+l?-1:0;if(!d)return;const far=d>0?o+l:o-1,bk=p-d,F=h?[far,a]:[a,far],R=h?[bk,a]:[a,bk];
        // how far the student is from the end of the shelf
        const e=h?sqAt(o+(d>0?-.5:l-.5),a):sqAt(a,o+(d>0?-.5:l-.5)),g=h?Math.abs(z-e[1]):Math.abs(x-e[0]);if(g>1)return;
        L.push({i,h,d,g,free:far>=0&&far<7&&!taken(...F,i),back:bk>=0&&bk<7&&!taken(...R,i),dir:h?[0,-d]:[d,0]})});return L},
      // the one they look at
      grip=()=>grips().map(q=>[Math.sin(me.yaw)*q.dir[0]+Math.cos(me.yaw)*q.dir[1],q]).filter(q=>q[0]>.6).sort((a,b)=>b[0]-a[0]).map(q=>q[1])[0];
    const move=(q,pull)=>{S.mv={i:q.i,o:S.o[q.i],d:pull?-q.d:q.d,t:0,pull,x:me.x,z:me.z,dir:q.dir};S.lean=0;return null};
    /* THE SHELF HELP: after 30 moves Dot shows the next shelf of the shortest way out, again after every move, until the student is through.
       A ring lies where to stand, and an arrow over the shelf shows which way it goes. To take the help out, delete this block and every line with HELP. */
    const HELP={after:30,n:0,up:0,ring:null,arrow:null,at:null,
      // every way the shelves can stand is looked at once, nearest first. A push or a pull needs the student at the shelf's end
      next(){const T=P7(),N=Z.M.store.n,SH=Z.M.store,go=[[1,0],[-1,0],[0,1],[0,-1]],fill=(o,a)=>{const g=new Uint8Array(N*N),L=[a];T.forEach((_,i)=>cells(i,o[i]).forEach(([x,y])=>g[y*N+x]=1));if(g[a[1]*N+a[0]])return null;g[a[1]*N+a[0]]=2;
          while(L.length){const[x,y]=L.pop();for(const[u,v]of go){const X=x+u,Y=y+v;if(X>=0&&Y>=0&&X<N&&Y<N&&!g[Y*N+X]){g[Y*N+X]=2;L.push([X,Y])}}}return g};
        const[hx,hz]=here('green'),me0=[Math.round(3-hz/SQ),Math.round(hx/SQ+3)],inside=me0.every(v=>v>=0&&v<N);let Q=[[S.o.slice(),inside?me0:[0,SH.start],null]];const seen=new Set();
        while(Q.length){const L=[];for(const[o,a,first]of Q){const g=fill(o,a);if(!g)continue;const k=o+'|'+g.indexOf(2);if(seen.has(k))continue;seen.add(k);if(g[SH.end*N+N-1]===2)return first;
            T.forEach(([h,c,l],i)=>{for(const d of[1,-1]){const e=d>0?o[i]-1:o[i]+l,cell=v=>h?[v,c]:[c,v],is=(v,w)=>v>=0&&v<N&&g[cell(v)[1]*N+cell(v)[0]]!==1===w;if(e<0||e>=N||g[cell(e)[1]*N+cell(e)[0]]!==2)continue;
              for(const[to,m,pull]of[[d>0?o[i]+l:o[i]-1,d,false],[e-d,-d,true]])if(is(to,true)){const n=o.slice();n[i]+=m;L.push([n,cell(e+m),first||{i,h,m,pull,at:cell(e)}])}}})}Q=L}
        return null},
      show(){if(st().shelf||HELP.n<HELP.after)return HELP.hide();const q=HELP.at=HELP.next();if(!q){say('Dot: “The way out is open!”',2600);return HELP.hide()}const[cx,cz]=mid(Z.M.rooms.green),[x,z]=sqAt(...q.at),s=Z.shelves[q.i].position;HELP.ring.position.set(cx+x,.07,cz+z);HELP.arrow.position.set(s.x,2.6,s.z);HELP.arrow.rotation.y=q.h?(q.m>0?0:Math.PI):(q.m>0?-Math.PI/2:Math.PI/2);HELP.ring.visible=HELP.arrow.visible=true;
        say((HELP.n===HELP.after?'Dot whispers: “I think I see the way. Stand in the ring. ':'Dot: “')+(q.pull?'Pull this one.”':'Push this one.”'),HELP.n===HELP.after?5200:2600)},
      hide(){HELP.at=null;if(HELP.ring)HELP.ring.visible=HELP.arrow.visible=false},
      make(g){const a=new THREE.Shape([[0,1.15],[.8,.1],[.3,.1],[.3,-1],[-.3,-1],[-.3,.1],[-.8,.1]].map(p=>new THREE.Vector2(...p))),over=m=>{m.material.depthTest=false;m.renderOrder=5;m.visible=false;g.add(m);return m};
        HELP.ring=over(new THREE.Mesh(new THREE.RingGeometry(.5,.72,28).rotateX(-Math.PI/2),flat('#ffd60a')));HELP.arrow=over(new THREE.Mesh(new THREE.ShapeGeometry(a).rotateX(-Math.PI/2),flat('#ffd60a')))},
      // the camera rises while the help is on, so that the ring is in sight from anywhere in the store. An upright phone sees the whole store anyway (aim)
      beat(now,dt){HELP.up+=((HELP.at&&Z.room==='green'&&innerWidth>=innerHeight?5:0)-HELP.up)*Math.min(1,dt*3);if(HELP.at)HELP.arrow.scale.setScalar(1+Math.sin(now*.005)*.08)}};
    const upright=()=>innerWidth<innerHeight,nineUp=()=>upright()&&Z.room==='ink'&&!st().page,storeUp=()=>upright()&&Z.room==='green'&&!st().shelf;
    // on an upright phone the team's bars lie over the left side, where the sentence, the nine rooms and the shelves are: until a room is done only Leave and the goal stay
    if(!document.getElementById('mzseecss')){const c=document.createElement('style');c.id='mzseecss';c.textContent='@media(orientation:portrait){.mz.see{flex-direction:row;align-items:center}.mz.see>*{display:none}.mz.see>button:first-of-type,.mz.see>p.v:first-of-type{display:block}.mz.see>p.v{max-width:none}}';document.head.appendChild(c)}
    return{open:s=>({page:!!s.page}),
      far:()=>P.far+HELP.up,aim(){const at=nineUp()?NINEAT:storeUp()?STOREAT:null;if(!at)return null;const[a,b]=mid(Z.M.rooms[Z.room]);return[a+at[0],b+at[1],at[2]]},   // from the lectern the whole sentence can be seen
      lock(p,{real,d}){for(const q of[-1,1]){const b=real('maze-a-askdoor',{col:CASE[0],shape:b=>b.scale(.49,.45,.4)});b.position.set(q*.69,.95,0);(d.tags=d.tags||[]).push(b);p.add(b)}},
      build(M,g,{put,real,many}){const R=A.seed('wing');
        // bookcases along the walls, white patches where the floor was never written, and pages lying about
        {const T=[],busy=(x,z,m)=>Object.values(Z.paths).some(L=>L.some((q,n)=>n&&seg(x,z,L[n-1],q)<m))||Object.values(Z.props).some(p=>Math.hypot(p.position.x-x,p.position.z-z)<2.4)||T.some(q=>Math.hypot(q[0]-x,q[1]-z)<3.1),
          spots=[];for(const k in M.rooms){if(['hush','ink','green','nook','under'].includes(k))continue;const[cx,cz]=mid(M.rooms[k]);for(let i=0;i<64;i++){const a=i/64*6.283;let r=0;for(let d=3;d<11;d+=.12)if(floorAt(cx+Math.sin(a)*d,cz+Math.cos(a)*d)>-.62){r=d;break}if(!r)continue;const x=cx+Math.sin(a)*r,z=cz+Math.cos(a)*r;if(busy(x,z,3.6)||Z.pillars.some(q=>Math.hypot(q[0]-x,q[1]-z)<3.2)||k==='cut'&&Math.abs(x-cx)<2.6&&z<cz)continue;const e=.4,yaw=Math.atan2(floorAt(x-e,z)-floorAt(x+e,z),floorAt(x,z-e)-floorAt(x,z+e));
              if(floorAt(x+Math.cos(yaw)*1.1,z-Math.sin(yaw)*1.1)>-.2||floorAt(x-Math.cos(yaw)*1.1,z+Math.sin(yaw)*1.1)>-.2)continue;T.push([x,z,yaw])}}
          T.forEach(([x,z,y])=>A.solidB(x,z,2.3,.7,y));
          // two cases almost side by side leave a pocket that a student walks into and never leaves: it is closed
          T.forEach(([x,z],i)=>T.slice(0,i).forEach(([u,v])=>{const d=Math.hypot(u-x,v-z);if(d<3.6)A.solidC((x+u)/2,(z+v)/2,(d-2.3)/2)}));
          CASE.forEach((col,n)=>g.add(many('camp-bookcase',T.filter((_,i)=>(i*2+(i>>2))%3?!n:n).map(([x,z,a])=>[x,0,z,a]),{col,shape:b=>b.scale(.98,.95,.84)})));
          O.scale.setScalar(1);const blot=new THREE.InstancedMesh(spill(),white,150),page=new THREE.InstancedMesh(new THREE.PlaneGeometry(.34,.46).rotateX(-Math.PI/2),new THREE.MeshLambertMaterial({color:'#fff8e6',side:THREE.DoubleSide}),150);let b=0,p=0;
          for(const k in M.rooms){const[cx,cz]=mid(M.rooms[k]);for(let i=0;i<30;i++){const a=R()*6.283,r=3+R()*6,x=cx+Math.sin(a)*r,z=cz+Math.cos(a)*r,f=floorAt(x,z);if(f>-.1)continue;if(f>-1&&b<150&&!['hush','ink','green'].includes(k)){O.position.set(x,.02+b*.0001,z);O.rotation.set(0,a*3,0);O.scale.set(.3+R()*.75,1,.25+R()*.6);O.updateMatrix();const w=O.scale.x+.9;if(!T.some(q=>Math.hypot(q[0]-x,q[1]-z)<w+.5))blot.setMatrixAt(b++,O.matrix)}else if(p<150&&!['hush','ink','green'].includes(k)){O.position.set(x,.03,z);O.rotation.set(0,a*5,0);O.scale.setScalar(1);O.updateMatrix();page.setMatrixAt(p++,O.matrix)}}}
          blot.count=b;page.count=p;blot.frustumCulled=page.frustumCulled=false;g.add(blot,page);O.rotation.set(0,0,0);O.scale.setScalar(1)}
        // the sentence
        {const[cx,cz]=mid(M.rooms.hush),h=new THREE.Group();h.position.set(cx,0,cz);g.add(h);Z.sheet=new THREE.Mesh(new THREE.PlaneGeometry(13.6,PAPER*2).rotateX(-Math.PI/2),white);Z.sheet.position.y=.03;h.add(Z.sheet);
          Z.steps=M.st.path.map((q,i)=>{const[a,b]=tileAt(q),t=new THREE.Group(),m=new THREE.Mesh(new THREE.PlaneGeometry(STEP-.1,STEP-.1).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({color:'#c9a878',transparent:true}));m.position.y=.045;t.add(m);const w=new THREE.Mesh(new THREE.PlaneGeometry(STEP*.72,.16).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({color:'#2c2838',transparent:true}));w.position.set(0,.06,i%2?.24:-.2);const w2=w.clone();w2.scale.x=.6;w2.position.z+=i%2?-.42:.42;t.add(w,w2);t.position.set(a,0,b);h.add(t);t.userData=[m.material,w.material];return t});
          const l=real('camp-lectern',{col:CASE[0]});l.rotation.y=.4;put('lectern',l,cx+LECTERN[0],cz+LECTERN[1],.55);
          Z.stand=new THREE.Mesh(new THREE.RingGeometry(LOOK-.14,LOOK,36).rotateX(-Math.PI/2),flat('#7a3fe0',.8));Z.stand.position.set(LECTERN[0],.05,LECTERN[1]);h.add(Z.stand)}
        // nine rooms with low walls of books between them, and a gap where there is a way
        {const[cx,cz]=mid(M.rooms.ink),h=new THREE.Group(),low=Z.low=new THREE.Group(),D=M.nine,cases={},bar=(x,z,w,d)=>{const a=w>d,L=a?w:d,k=L.toFixed(2);(cases[k]=cases[k]||[]).push([x,0,z,a?0:Math.PI/2]);Z.lowSolid.push(A.solidB(cx+x,cz+z,w,d,0))};h.position.set(cx,0,cz);g.add(h);h.add(low);Z.lowSolid=[];Z.lowOff=false;
          const H=ROOM/2,GAP=1.5,edge=(x,z,a,open)=>{if(!open){a?bar(x,z,ROOM+.3,.36):bar(x,z,.36,ROOM+.3);return}const s=(ROOM+.3-GAP)/2,o=GAP/2+s/2;for(const q of[-1,1])a?bar(x+q*o,z,s,.36):bar(x,z+q*o,.36,s)};
          for(let i=0;i<9;i++){const[x,z]=roomMid(i),c=i%3,r=i/3|0,w=(a,b)=>ways(a,b);edge(x+H,z,0,c<2?w(i,i+1):i===D.start);if(!c)edge(x-H,z,0,false);edge(x,z+H,1,r<2&&w(i,i+3));if(!r)edge(x,z-H,1,false)}
          // one bookcase, or two in a row where the wall is long
          for(const k in cases){const L=+k,n=L>2.4?2:1;low.add(many('camp-bookcase',cases[k].flatMap(([x,,z,a])=>Array.from({length:n},(_,i)=>{const o=(i-(n-1)/2)*L/n;return[x+Math.cos(a)*o,a?-.015:0,z-Math.sin(a)*o,a]})),{col:CASE[0],shape:b=>b.scale(L/n/(n>1?2.14:2.3),.46,.46)}))}
          Z.nine=Array.from({length:9},(_,i)=>{const[x,z]=roomMid(i),k=D.parts.indexOf(i),r={},f=new THREE.Mesh(new THREE.PlaneGeometry(ROOM-.36,ROOM-.36).rotateX(-Math.PI/2),flat(['#d8b98a','#cfae7e'][(i%3+(i/3|0))%2]));f.position.set(x,.03,z);h.add(f);r.w=new THREE.Mesh(new THREE.BoxGeometry(ROOM-.38,.5,ROOM-.38),white);r.w.position.set(x,.28,z);h.add(r.w);
            if(k>=0){r.t=word(M.nineSay[k],2.9,2.3,44);r.t.position.set(x,.05,z);h.add(r.t);r.ok=new THREE.Mesh(new THREE.RingGeometry(1.42,1.58,40).rotateX(-Math.PI/2),flat('#c9973a'));r.ok.position.set(x,.045,z);h.add(r.ok)}return r});
          const[ex,ez]=roomMid(D.end);Z.exit=new THREE.Mesh(new THREE.RingGeometry(.9,1.25,32).rotateX(-Math.PI/2),flat('#7a3fe0'));Z.exit.position.set(ex,.06,ez);h.add(Z.exit)}
        // the store: two rails under every row, a fence with one way in and one way out, a cord by the entrance
        {const[cx,cz]=mid(M.rooms.green),h=new THREE.Group();h.position.set(cx,0,cz);g.add(h);const fl=G(new THREE.BoxGeometry(SQ*7,.04,SQ*7),mat('#a57a4c'),0,.02,0);fl.castShadow=false;h.add(fl);
          for(let i=0;i<=7;i++){h.add(G(new THREE.BoxGeometry(.05,.02,SQ*7),dark,(i-3.5)*SQ,.045,0),G(new THREE.BoxGeometry(SQ*7,.02,.05),dark,0,.045,(i-3.5)*SQ))}
          const fence=(x,z,w,d)=>{const a=w>d,L=a?w:d,n=Math.max(1,Math.round(L/2.3));h.add(many('maze-a-fence',Array.from({length:n},(_,i)=>{const o=(i-(n-1)/2)*L/n;return a?[x+o,0,z]:[x,0,z+o,Math.PI/2]}),{col:[2,1.8,1.7],shape:b=>b.scale(L/n/2.13,1.45,1)}));A.solidB(cx+x,cz+z,w,d,0)},wayIn=sqAt(0,M.store.start)[0],wayOut=sqAt(6,M.store.end)[0];
          for(const[z,at]of[[RIM,wayIn],[-RIM,wayOut]]){const a=at-SQ/2,b=at+SQ/2;fence((-7.2+a)/2,z,a+7.2,.4);fence((7.2+b)/2,z,7.2-b,.4)}for(const s of[-1,1])fence(s*(RIM+.15),0,.4,RIM*2);
          const ring=new THREE.Mesh(new THREE.RingGeometry(.5,.72,28).rotateX(-Math.PI/2),flat('#7a3fe0'));ring.position.set(wayOut,.07,-RIM-.9);h.add(ring);
          Z.shelves=M.store.shelves.map(([hh,,l],i)=>{const q=new THREE.Group(),L=l*SQ-.14,m=many('camp-bookcase',[-1,1].map(s=>[s*L/4,.04,0]),{col:CASE[i%2],shape:b=>b.scale(L/4.3,.66,THICK/.8)});if(hh)m.rotation.y=Math.PI/2;q.add(m);g.add(q);
            // a brass handle at each end shows which way it goes
            for(const s of[-1,1]){const b=G(new THREE.TorusGeometry(.2,.05,6,14),brass,hh?0:s*(l*SQ/2-.04),.95,hh?s*(l*SQ/2-.04):0);if(!hh)b.rotation.y=Math.PI/2;q.add(b)}return q});
          const c=real('maze-l-cord',{col:CASE[0]});put('cord',c,cx-4.6,cz+7.4,.35)}
        // the corner with the fire: heaps of books to sit on. The last room: the first page on its stand, in a golden frame
        {const[x,z]=mid(M.rooms.fire);for(const a of[.9,2.6,4.2]){const s=1.05-(a%1)*.25,q=real('camp-bookheap',{col:CASE[0],shape:b=>b.scale(s,s,s)});q.position.set(x+Math.sin(a)*3.4,0,z+Math.cos(a)*3.4);q.rotation.y=a;g.add(q);A.solidC(q.position.x,q.position.z,.75)}}
        {const[x,z]=mid(M.rooms.warden),q=real('maze-a-firstpage',{see:1,col:CASE[0]});q.position.set(x,0,z-5);g.add(q);A.solidC(x,z-5,1.45)}
        // one book in front of the secret room sticks out of the wall
        {const d=Z.doors.crack,q=new THREE.Group(),b=oddBook();q.add(b,real('camp-bookcase',{col:CASE[0],shape:b=>b.scale(1.13,.95,.55)}));q.position.set(d.x,0,d.z+.82);g.add(q);Z.odd=q}
        HELP.make(g);
        P.i=-1;fresh();rack()},
      spots(k,s,add,p){if(k==='green'&&!s.shelf&&!S.mv){add(p.cord.position,1.9,'Pull the cord: every shelf rolls back',()=>{rack();HELP.show();return null});const q=grip();if(q&&q.back)add({x:me.x,z:me.z},1,'Pull the shelf',()=>move(q,true))}},
      sync(s){Z.sheet.visible=Z.stand.visible=!s.cross;paint();if(s.shelf)Z.shelves.forEach(q=>{if(q.solid){A.dropSolid(q.solid);q.solid=null}});if(Z.odd)Z.odd.visible=!s.crack},
      hud(s,box,panel){panel.classList.toggle('see',Z.room==='hush'&&!s.cross||Z.room==='ink'&&!s.page||Z.room==='green'&&!s.shelf);if(s.page&&!s.open){const q=document.createElement('p');q.textContent=s.shelf?'The gate past the critics wants a sentence':'The store behind the copy desks leads on';box.appendChild(q)}},
      enter(){P.i=-1;P.show=0;fresh();if(!st().shelf)rack()},
      into(k,s){K.hud();if(k!=='ink'&&Q.at>=0)fresh();if(k!=='hush')P.i=-1;if(k==='hush'&&!s.cross)say('White paper, right across the hall. Somebody left a sentence on the lectern. Stand in the ring and look.',4600);if(k==='ink'&&!s.page)say('Four pieces of a sentence. Read them in the right order. A room turns white when you leave it, and three stay white.',5200);if(k==='green'&&!s.shelf)say('Walk against the end of a shelf to push it. Stand at the end and '+(document.body.classList.contains('touch')?'tap the button':'press F')+' to pull it.',4600)},
      step(dt,now,k,s,quiet,p){
        // the sentence: whole while the student stands at the lectern, then gone in a second and a half
        const[hx,hz]=here('hush');if(!s.cross){const look=k==='hush'&&Math.hypot(hx-LECTERN[0],hz-LECTERN[1])<LOOK;P.show=look?1:Math.max(0,P.show-dt/1.5);P.far+=((look?innerWidth<innerHeight?20:17:0)-P.far)*Math.min(1,dt*3);if(look)P.i=-1;
          Z.steps.forEach((t,i)=>{const o=i<=P.i?1:P.show;t.visible=o>.01;t.userData.forEach(m=>m.opacity=o)});
          if(k==='hush'&&!quiet&&hz<PAPER&&hz>-PAPER&&Math.abs(hx)<7.3&&me.jy<.15){const L=path(),near=L.findIndex((q,i)=>i<=P.i+1&&onTile(q,hx,hz,0)),ok=near>=0?near:L.findIndex((q,i)=>i<=P.i+1&&onTile(q,hx,hz,.34));
            if(ok<0){P.i=-1;put0('hush',LECTERN[0]-1.7,LECTERN[1]-.2,Math.PI);told(act('slip'))}else{if(near>P.i)P.i=near;if(P.i===L.length-1)told(act('crossed'))}}}
        else{P.far+=-P.far*Math.min(1,dt*3);Z.steps.forEach(t=>{t.visible=true;t.userData.forEach(m=>m.opacity=1)})}
        // nine rooms
        if(!s.page&&k==='ink'&&!quiet){const[x,z]=here('ink');let at=-1;for(let i=0;i<9;i++){const[a,b]=roomMid(i);if(Math.abs(x-a)<ROOM/2-(i===Q.at?-.25:.35)&&Math.abs(z-b)<ROOM/2-(i===Q.at?-.25:.35)){at=i;break}}
          const D=N9();if(Q.at>=0&&x>MIDX+ROOM*1.5+.35)fresh();
          else if(at>=0&&at!==Q.at){if(Q.at>=0)Q.white=[...Q.white,Q.at].slice(-D.keep);Q.at=at;if(D.parts[Q.n]===at)Q.n++;paint();
            if(Q.n===D.parts.length&&at===D.end)told(act('nine'));
            else if(![...Array(9).keys()].some(i=>i!==at&&ways(at,i)&&!Q.white.includes(i))){fresh();put0('ink',5.8,-3.6,-Math.PI/2);told(act('lost'))}}}
        HELP.beat(now,dt);
        // the store
        if(!s.shelf&&k==='green'&&!quiet){const[x,z]=here('green');
          if(S.mv){const m=S.mv;m.t=Math.min(1,m.t+dt/GO);place(m.i,m.o+m.d*m.t);if(m.pull){me.x=m.x-m.dir[0]*SQ*m.t;me.z=m.z-m.dir[1]*SQ*m.t;me.vx=me.vz=0}if(m.t>=1){S.o[m.i]=m.o+m.d;place(m.i,S.o[m.i]);S.mv=null;HELP.n++;HELP.show()}}
          else{const w=A.want,q=grips().find(q=>q.free&&q.g<.62&&w.x*q.dir[0]+w.z*q.dir[1]>Math.hypot(w.x,w.z)*.8+.01);if(q){S.lean+=dt;if(S.lean>LEAN)move(q,false)}else S.lean=0}
          if(z<-RIM-.55){HELP.hide();told(act('store'))}}
        if(s.shelf&&S.sink<1){S.sink=Math.min(1,S.sink+dt/1.6);Z.shelves.forEach(q=>{q.position.y=-1.8*S.sink;q.visible=S.sink<1})}
        Z.exit.rotation.y=now*.001},
      doorSay(s,D){if(!s.page)touch('dpage',D.page.x,D.page.z,2.6,()=>({msg:'Bars across an empty frame. Behind them you can see desks, and nobody at them. Something further in opens them.'}))}}}};
