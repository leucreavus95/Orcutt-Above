/* ================================================================
   THE UNWRITTEN WING: the labyrinth of the Grand Archive, and the last
   one. A sentence that fades while the student crosses it, nine rooms on
   one floor that are wiped as soon as they are left, and a store full of
   shelves that only move along their rails.
   realm-maze.js builds everything a labyrinth shares and calls in here;
   the rules, the puzzles and the saves are in realm-archive.js.
   ================================================================ */
import {shelfModel} from './realm-shelves.js?v=202612221911';
const LAY={in:[21,0,'soft',4.4,3.6,5],hush:[21,19,'hall'],guard:[21,39,'six',4.4],ink:[0,39,'square'],chest:[0,19,'round',3.7,3.5],red:[42,0,'soft',4.5,3.8,4],fire:[63,-1,'round',4.6,4.2],
  blue:[63,19,'clover'],green:[42,19,'store'],cut:[42,39,'cloud'],store:[84,20,'soft',4.5,4,3.6],gate:[63,39,'six',4.4],warden:[63,59,'flower'],nook:[42,50,'round',3.1,2.5],under:[84,33,'round',3,2.7]};
const NICHES=[['guard',-Math.PI/2-.3,3.6],['red',-Math.PI/2+.4,3.4],['store',.3,4.1],['in',Math.PI-.4,3.8],['fire',.3,4],['gate',0,3.9],['blue',.7,4.2]];
const OPEN=['########','#......#','#......#','#......#','#......#','#......#','#......#','########'],PILLARS=['########','#......#','#.#..#.#','#......#','#......#','#.#..#.#','#......#','########'];
const MAPS=Object.fromEntries(Object.keys(LAY).map(k=>[k,k==='guard'||k==='gate'?PILLARS:OPEN]));
/* The sentence: 7 tiles of 1.7 m across, 8 deep. In at z=+9 and out at z=-9, white paper between z=+6.8 and z=-6.8. */
const STEP=1.7,PAPER=6.8,LECTERN=[3.6,8],LOOK=2,tileAt=([c,r])=>[(c-3)*STEP,(r-3.5)*STEP];
/* The floor that forgets: 3 rooms of 3.6 m each way, their middle 0.9 m left of the room's middle, so there is a way along the right side. */
const ROOM=3.6,MIDX=-.9,roomMid=i=>[MIDX+(i%3-1)*ROOM,((i/3|0)-1)*ROOM];
/* The store: 7 by 7 squares of 1.75 m. The puzzle's x runs away from the entrance, its y to the right. */
const SQ=1.75,sqAt=(x,y)=>[(y-3)*SQ,(3-x)*SQ],RIM=3.5*SQ+.35,THICK=1,GO=.38,LEAN=.32;

export const WING={X0:7000,LAY,NICHES,MAPS,look:{stone:'#c9b391',floor:'#b98d5e',slab:'#8a6a48',cut:[2.25,1.65,1.55],snow:'#efe4c6',under:'#5a4634',sky:'#cba882'},
  secret:{wall:'nook',wallFrom:'cut',roof:'under',from:'store',reach:4.6},
  size:{hush:[4.6,5.2],ink:[4.4,4.6],green:[4.4,4.8],warden:[5,5],fire:[5,5]},
  shapes:Object.fromEntries([['hall',7,9.2],['square',7.4,7.4],['store',7,8.6]].map(([k,w,h])=>[k,(x,z)=>{const a=Math.abs(x)-w+1.2,b=Math.abs(z)-h+1.2;return Math.hypot(Math.max(a,0),Math.max(b,0))+Math.min(Math.max(a,b),0)-1.2}])),
  bare:['fire','under','nook','hush','ink','green'],even:[],bars:'page',above:['hush','ink','green'],box:{hush:[3.5,3.5,4.6],ink:[3.7,3.7,3.7],green:[3.5,3.5,4.3]},crackSay:'Pull the odd book',crackAt:3.9,
  map:[42,0],tall:92,tablets:[['in',1.6,1.9],['red',5.8,1.8],['cut',6.2,1.9]],noteName:'Notes',
  gold:[['gold1','store',1.6,2.2],['gold2','red',1.4,5.6],['gold3','gate',6,1.4]],
  pack(k,o){if(k==='guard')o.yaw=0;if(k==='store')o.z+=1;if(k==='blue')o.yaw=Math.PI/2;if(k==='cut')o.yaw=.4},
  setup(K){const{A,Z,THREE,G,tile,mid,seg,mat,say,me,floorAt,act,touch}=K,O=new THREE.Object3D(),flat=(c,o)=>new THREE.MeshBasicMaterial(o?{color:c,transparent:true,opacity:o,depthWrite:false}:{color:c});
    const wood=mat('#6f4c30',{flatShading:true}),dark=mat('#4a3324',{flatShading:true}),brass=mat('#c9973a',{flatShading:true}),leafs=mat('#efe4c4'),ink=mat('#2c2838'),white=flat('#fffdf6');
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
    return{open:s=>({page:!!s.page}),
      far:()=>P.far,   // from the lectern the whole sentence can be seen
      lock(p){for(const q of[-1,1]){const b=G(new THREE.BoxGeometry(1.05,1.3,.12),leafs,q*.69,1.65,0);p.add(b);for(const f of[-1,1])for(let i=0;i<4;i++)p.add(G(new THREE.BoxGeometry(i===2?.3:.75,.07,.03),ink,q*.69+(i===2?-.22:0),2.05-i*.26,f*.08))}},
      build(M,g,{put}){const R=A.seed('wing');
        // bookcases along the walls, white patches where the floor was never written, and pages lying about
        {const T=[],busy=(x,z,m)=>Object.values(Z.paths).some(L=>L.some((q,n)=>n&&seg(x,z,L[n-1],q)<m))||Object.values(Z.props).some(p=>Math.hypot(p.position.x-x,p.position.z-z)<2.4)||T.some(q=>Math.hypot(q[0]-x,q[1]-z)<3.1),
          spots=[];for(const k in M.rooms){if(['hush','ink','green','nook','under'].includes(k))continue;const[cx,cz]=mid(M.rooms[k]);for(let i=0;i<64;i++){const a=i/64*6.283;let r=0;for(let d=3;d<11;d+=.12)if(floorAt(cx+Math.sin(a)*d,cz+Math.cos(a)*d)>-.62){r=d;break}if(!r)continue;const x=cx+Math.sin(a)*r,z=cz+Math.cos(a)*r;if(busy(x,z,3.6)||Z.pillars.some(q=>Math.hypot(q[0]-x,q[1]-z)<3.2)||k==='cut'&&Math.abs(x-cx)<2.6&&z<cz)continue;const e=.4,yaw=Math.atan2(floorAt(x-e,z)-floorAt(x+e,z),floorAt(x,z-e)-floorAt(x,z+e));
              if(floorAt(x+Math.cos(yaw)*1.1,z-Math.sin(yaw)*1.1)>-.2||floorAt(x-Math.cos(yaw)*1.1,z+Math.sin(yaw)*1.1)>-.2)continue;T.push([x,z,yaw])}}
          const kind=[0,1,2].map(i=>shelfModel(A,2.3,i*17+3,['#7b5436','#6a4a52','#5f5a44'][i])),n=kind.map((m,i)=>T.filter((_,k)=>k%3===i).length),I=kind.map((m,i)=>new THREE.InstancedMesh(m.geometry,m.material,Math.max(1,n[i]))),c=[0,0,0];
          T.forEach(([x,z,y],i)=>{O.position.set(x,0,z);O.rotation.set(0,y,0);O.scale.set(1,.96,.8);O.updateMatrix();I[i%3].setMatrixAt(c[i%3]++,O.matrix);A.solidB(x,z,2.3,.7,y)});I.forEach((q,i)=>{q.count=n[i];q.frustumCulled=false;q.castShadow=q.receiveShadow=true;g.add(q)});
          O.scale.setScalar(1);const blot=new THREE.InstancedMesh(new THREE.CircleGeometry(1,11).rotateX(-Math.PI/2),white,150),page=new THREE.InstancedMesh(new THREE.PlaneGeometry(.34,.46).rotateX(-Math.PI/2),new THREE.MeshLambertMaterial({color:'#fff8e6',side:THREE.DoubleSide}),150);let b=0,p=0;
          for(const k in M.rooms){const[cx,cz]=mid(M.rooms[k]);for(let i=0;i<30;i++){const a=R()*6.283,r=3+R()*6,x=cx+Math.sin(a)*r,z=cz+Math.cos(a)*r,f=floorAt(x,z);if(f>-.1)continue;if(f>-1&&b<150&&!['hush','ink','green'].includes(k)){O.position.set(x,.02+b*.0001,z);O.rotation.set(0,a*3,0);O.scale.set(.3+R()*.75,1,.25+R()*.6);O.updateMatrix();blot.setMatrixAt(b++,O.matrix)}else if(p<150&&!['hush','ink','green'].includes(k)){O.position.set(x,.03,z);O.rotation.set(0,a*5,0);O.scale.setScalar(1);O.updateMatrix();page.setMatrixAt(p++,O.matrix)}}}
          blot.count=b;page.count=p;blot.frustumCulled=page.frustumCulled=false;g.add(blot,page);O.rotation.set(0,0,0);O.scale.setScalar(1)}
        // the sentence
        {const[cx,cz]=mid(M.rooms.hush),h=new THREE.Group();h.position.set(cx,0,cz);g.add(h);Z.sheet=new THREE.Mesh(new THREE.PlaneGeometry(13.6,PAPER*2).rotateX(-Math.PI/2),white);Z.sheet.position.y=.03;h.add(Z.sheet);
          Z.steps=M.st.path.map((q,i)=>{const[a,b]=tileAt(q),t=new THREE.Group(),m=new THREE.Mesh(new THREE.PlaneGeometry(STEP-.1,STEP-.1).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({color:'#c9a878',transparent:true}));m.position.y=.045;t.add(m);const w=new THREE.Mesh(new THREE.PlaneGeometry(STEP*.72,.16).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({color:'#2c2838',transparent:true}));w.position.set(0,.06,i%2?.24:-.2);const w2=w.clone();w2.scale.x=.6;w2.position.z+=i%2?-.42:.42;t.add(w,w2);t.position.set(a,0,b);h.add(t);t.userData=[m.material,w.material];return t});
          const l=new THREE.Group();l.add(G(new THREE.BoxGeometry(.9,.16,.9),dark,0,.08,0),G(new THREE.CylinderGeometry(.11,.14,1.1,8),wood,0,.65,0));const top=G(new THREE.BoxGeometry(1.1,.08,.8),wood,0,1.25,0),bk=G(new THREE.BoxGeometry(.96,.08,.66),leafs,0,1.33,0);top.rotation.x=bk.rotation.x=.45;l.add(top,bk);l.rotation.y=.4;put('lectern',l,cx+LECTERN[0],cz+LECTERN[1],.55);
          Z.stand=new THREE.Mesh(new THREE.RingGeometry(LOOK-.14,LOOK,36).rotateX(-Math.PI/2),flat('#7a3fe0',.8));Z.stand.position.set(LECTERN[0],.05,LECTERN[1]);h.add(Z.stand)}
        // nine rooms with low walls of books between them, and a gap where there is a way
        {const[cx,cz]=mid(M.rooms.ink),h=new THREE.Group(),low=Z.low=new THREE.Group(),D=M.nine,bar=(x,z,w,d)=>{const a=w>d,L=a?w:d,m=shelfModel(A,L,(x*31+z*17+99)|0,'#6a4a32');m.scale.set(1,.42,.42);if(!a)m.rotation.y=Math.PI/2;m.position.set(x,0,z);low.add(m);Z.lowSolid.push(A.solidB(cx+x,cz+z,w,d,0))};h.position.set(cx,0,cz);g.add(h);h.add(low);Z.lowSolid=[];Z.lowOff=false;
          const H=ROOM/2,GAP=1.5,edge=(x,z,a,open)=>{if(!open){a?bar(x,z,ROOM+.3,.36):bar(x,z,.36,ROOM+.3);return}const s=(ROOM+.3-GAP)/2,o=GAP/2+s/2;for(const q of[-1,1])a?bar(x+q*o,z,s,.36):bar(x,z+q*o,.36,s)};
          for(let i=0;i<9;i++){const[x,z]=roomMid(i),c=i%3,r=i/3|0,w=(a,b)=>ways(a,b);edge(x+H,z,0,c<2?w(i,i+1):i===D.start);if(!c)edge(x-H,z,0,false);edge(x,z+H,1,r<2&&w(i,i+3));if(!r)edge(x,z-H,1,false)}
          Z.nine=Array.from({length:9},(_,i)=>{const[x,z]=roomMid(i),k=D.parts.indexOf(i),r={},f=new THREE.Mesh(new THREE.PlaneGeometry(ROOM-.36,ROOM-.36).rotateX(-Math.PI/2),flat(['#d8b98a','#cfae7e'][(i%3+(i/3|0))%2]));f.position.set(x,.03,z);h.add(f);r.w=new THREE.Mesh(new THREE.BoxGeometry(ROOM-.38,.5,ROOM-.38),white);r.w.position.set(x,.28,z);h.add(r.w);
            if(k>=0){r.t=word(M.nineSay[k],2.9,2.3,44);r.t.position.set(x,.05,z);h.add(r.t);r.ok=new THREE.Mesh(new THREE.RingGeometry(1.42,1.58,40).rotateX(-Math.PI/2),flat('#c9973a'));r.ok.position.set(x,.045,z);h.add(r.ok)}return r});
          const[ex,ez]=roomMid(D.end);Z.exit=new THREE.Mesh(new THREE.RingGeometry(.9,1.25,32).rotateX(-Math.PI/2),flat('#7a3fe0'));Z.exit.position.set(ex,.06,ez);h.add(Z.exit)}
        // the store: two rails under every row, a fence with one way in and one way out, a cord by the entrance
        {const[cx,cz]=mid(M.rooms.green),h=new THREE.Group();h.position.set(cx,0,cz);g.add(h);const fl=G(new THREE.BoxGeometry(SQ*7,.04,SQ*7),mat('#a57a4c'),0,.02,0);fl.castShadow=false;h.add(fl);
          for(let i=0;i<=7;i++){h.add(G(new THREE.BoxGeometry(.05,.02,SQ*7),dark,(i-3.5)*SQ,.045,0),G(new THREE.BoxGeometry(SQ*7,.02,.05),dark,0,.045,(i-3.5)*SQ))}
          const fence=(x,z,w,d)=>{h.add(G(new THREE.BoxGeometry(w,1.1,d),dark,x,.55,z),G(new THREE.BoxGeometry(w+.1,.12,d+.1),brass,x,1.12,z));A.solidB(cx+x,cz+z,w,d,0)},wayIn=sqAt(0,M.store.start)[0],wayOut=sqAt(6,M.store.end)[0];
          for(const[z,at]of[[RIM,wayIn],[-RIM,wayOut]]){const a=at-SQ/2,b=at+SQ/2;fence((-7.2+a)/2,z,a+7.2,.4);fence((7.2+b)/2,z,7.2-b,.4)}for(const s of[-1,1])fence(s*(RIM+.15),0,.4,RIM*2);
          const ring=new THREE.Mesh(new THREE.RingGeometry(.5,.72,28).rotateX(-Math.PI/2),flat('#7a3fe0'));ring.position.set(wayOut,.07,-RIM-.9);h.add(ring);
          Z.shelves=M.store.shelves.map(([hh,,l],i)=>{const q=new THREE.Group(),m=shelfModel(A,l*SQ-.14,i*13+7,['#8a5a36','#6a4a52','#5f5a44','#7b4a3a'][i%4]);m.scale.set(1,.62,THICK/.8);if(hh)m.rotation.y=Math.PI/2;q.add(m);g.add(q);
            // a brass handle at each end shows which way it goes
            for(const s of[-1,1]){const b=G(new THREE.TorusGeometry(.2,.05,6,14),brass,hh?0:s*(l*SQ/2-.04),.95,hh?s*(l*SQ/2-.04):0);if(!hh)b.rotation.y=Math.PI/2;q.add(b)}return q});
          const c=new THREE.Group();c.add(G(new THREE.CylinderGeometry(.09,.12,3,7),dark,0,1.5,0),G(new THREE.BoxGeometry(.8,.1,.1),dark,.35,2.95,0),G(new THREE.CylinderGeometry(.03,.03,1.6,5),leafs,.7,2.15,0),G(new THREE.SphereGeometry(.13,8,6),brass,.7,1.3,0));put('cord',c,cx-4.6,cz+7.4,.35)}
        // the corner with the fire: heaps of books to sit on. The last room: the first page on its stand, under a lamp
        {const[x,z]=mid(M.rooms.fire);for(const a of[.9,2.6,4.2]){const q=new THREE.Group();[[1.3,.3,.9,'#8a3a3a'],[1.2,.24,.85,'#2f5a7a'],[1.1,.22,.8,'#a87a2c']].reduce((y,[w,h,d,c],i)=>{const b=G(new THREE.BoxGeometry(w,h,d),mat(c),0,y+h/2,0);b.rotation.y=(i-1)*.25;q.add(b);return y+h},0);q.position.set(x+Math.sin(a)*3.4,0,z+Math.cos(a)*3.4);q.rotation.y=a;g.add(q);A.solidC(q.position.x,q.position.z,.75)}}
        {const[x,z]=mid(M.rooms.warden),q=new THREE.Group();q.add(G(new THREE.CylinderGeometry(1.1,1.4,.4,8),wood,0,.2,0),G(new THREE.CylinderGeometry(.18,.26,1.2,8),brass,0,1,0));Z.first=G(new THREE.BoxGeometry(1.1,1.5,.05),leafs,0,2.5,0);for(const f of[-1,1])Z.first.add(G(new THREE.BoxGeometry(.7,.07,.02),ink,-.08,.45,f*.035));Z.first.rotation.x=-.15;q.add(Z.first);const r=new THREE.Mesh(new THREE.RingGeometry(1.6,1.85,36).rotateX(-Math.PI/2),flat('#ffe9a0',.8));r.position.y=.04;q.add(r);q.position.set(x,0,z-5);g.add(q);A.solidC(x,z-5,1.3)}
        // one book in front of the secret room sticks out of the wall
        {const d=Z.doors.crack,q=new THREE.Group();q.position.set(d.x,0,d.z+.9);for(let i=0;i<7;i++){const h=.95+((i*5)%3)*.12,b=G(new THREE.BoxGeometry(.24,h,.3),mat(['#8a3a3a','#2f5a7a','#4c7246','#a87a2c','#64406e'][i%5]),(i-3)*.27,.95+h/2,i===4?.16:0);q.add(b)}q.add(G(new THREE.BoxGeometry(2.1,.1,.4),wood,0,.9,0),G(new THREE.BoxGeometry(2.1,.1,.4),wood,0,2.25,0));g.add(q);Z.odd=q}
        P.i=-1;fresh();rack()},
      spots(k,s,add,p){if(k==='green'&&!s.shelf&&!S.mv){add(p.cord.position,1.9,'Pull the cord: every shelf rolls back',()=>{rack();return null});const q=grip();if(q&&q.back)add({x:me.x,z:me.z},1,'Pull the shelf',()=>move(q,true))}},
      sync(s){Z.sheet.visible=Z.stand.visible=!s.cross;paint();if(s.shelf)Z.shelves.forEach(q=>{if(q.solid){A.dropSolid(q.solid);q.solid=null}});if(Z.odd)Z.odd.visible=!s.crack},
      hud(s,box){if(s.page&&!s.open){const q=document.createElement('p');q.textContent=s.shelf?'The gate past the critics wants a sentence':'The store behind the copy desks leads on';box.appendChild(q)}},
      enter(){P.i=-1;P.show=0;fresh();if(!st().shelf)rack()},
      into(k,s){K.hud();if(k!=='ink'&&Q.at>=0)fresh();if(k!=='hush')P.i=-1;if(k==='hush'&&!s.cross)say('White paper, right across the hall. Somebody left a sentence on the lectern. Stand in the ring and look.',4600);if(k==='ink'&&!s.page)say('Four pieces of a sentence. Read them in the right order. A room turns white when you leave it, and three stay white.',5200);if(k==='green'&&!s.shelf)say('Walk against the end of a shelf to push it. Stand at the end and press F to pull it.',4600)},
      step(dt,now,k,s,quiet,p){
        // the sentence: whole while the student stands at the lectern, then gone in a second and a half
        const[hx,hz]=here('hush');if(!s.cross){const look=k==='hush'&&Math.hypot(hx-LECTERN[0],hz-LECTERN[1])<LOOK;P.show=look?1:Math.max(0,P.show-dt/1.5);P.far+=((look?17:0)-P.far)*Math.min(1,dt*3);if(look)P.i=-1;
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
        // the store
        if(!s.shelf&&k==='green'&&!quiet){const[x,z]=here('green');
          if(S.mv){const m=S.mv;m.t=Math.min(1,m.t+dt/GO);place(m.i,m.o+m.d*m.t);if(m.pull){me.x=m.x-m.dir[0]*SQ*m.t;me.z=m.z-m.dir[1]*SQ*m.t;me.vx=me.vz=0}if(m.t>=1){S.o[m.i]=m.o+m.d;place(m.i,S.o[m.i]);S.mv=null}}
          else{const w=A.want,q=grips().find(q=>q.free&&q.g<.62&&w.x*q.dir[0]+w.z*q.dir[1]>Math.hypot(w.x,w.z)*.8+.01);if(q){S.lean+=dt;if(S.lean>LEAN)move(q,false)}else S.lean=0}
          if(z<-RIM-.55)told(act('store'))}
        if(s.shelf&&S.sink<1){S.sink=Math.min(1,S.sink+dt/1.6);Z.shelves.forEach(q=>{q.position.y=-1.8*S.sink;q.visible=S.sink<1})}
        Z.first.position.y=2.5+Math.sin(now*.002)*.08;Z.exit.rotation.y=now*.001},
      doorSay(s,D){if(!s.page)touch('dpage',D.page.x,D.page.z,2.6,()=>({msg:'Bars across an empty frame. Behind them you can see desks, and nobody at them. Something further in opens them.'}))}}}};
