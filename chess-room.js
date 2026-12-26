/* The chess club of Chess: a corner of the school library with a table, and the two students who play at it. chess3d.js runs the game and calls this.
   One square of the board is 1 long and the top of the board is at y 0. White sits at +z, Black at -z. Everything except the students is made in code. */
import * as THREE from './three.module.min.js';
import {mergeGeometries} from './three-bgu.js';
import {makeStudent} from './student3d.js?v=202612260623';
import * as K from './rumble-pose.js?v=202612260623';

const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),PI=Math.PI,TAU=PI*2,clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),mix=(a,b,t)=>a+(b-a)*t,ease=t=>{t=clamp(t);return t*t*(3-2*t)};
export const TOP=-.5,FLOOR=-8.6;                            // the table and the floor
const TALL=19,SEAT=-1.55,BACK=6.9;                          // a student's height, how high and how far from the middle the hips are
let sd=7;const rnd=()=>((sd=(sd*16807)%2147483647)/2147483647),rr=(a,b)=>a+(b-a)*rnd();

/* ---------- shapes: colored parts joined into one mesh ---------- */
const col=new THREE.Color();
function part(g,color,at=[0,0,0],turn=[0,0,0],size=[1,1,1]){g=g.index?g.toNonIndexed():g.clone();const n=g.attributes.position.count,c=new Float32Array(n*3);col.set(color);for(let i=0;i<n;i++)col.toArray(c,i*3);g.setAttribute('color',new THREE.BufferAttribute(c,3));
  g.applyMatrix4(new THREE.Matrix4().compose(V(...at),new THREE.Quaternion().setFromEuler(new THREE.Euler(...turn)),V(...size)));for(const k in g.attributes)if(!['position','normal','color'].includes(k))g.deleteAttribute(k);return g}
const cube=new THREE.BoxGeometry(1,1,1),ball=new THREE.SphereGeometry(1,20,14),rod=(a,b,h,n=18)=>new THREE.CylinderGeometry(a,b,h,n),box=(c,x,y,z,w,h,d,ry=0)=>part(cube,c,[x,y,z],[0,ry,0],[w,h,d]);
// a flat board with rounded corners and edges, lying down: w wide, h high, d deep
function slab(w,h,d,r=.5,b=.1){const s=new THREE.Shape(),x=w/2-b,y=d/2-b;s.moveTo(-x+r,-y);s.lineTo(x-r,-y);s.quadraticCurveTo(x,-y,x,-y+r);s.lineTo(x,y-r);s.quadraticCurveTo(x,y,x-r,y);s.lineTo(-x+r,y);s.quadraticCurveTo(-x,y,-x,y-r);s.lineTo(-x,-y+r);s.quadraticCurveTo(-x,-y,-x+r,-y);
  const g=new THREE.ExtrudeGeometry(s,{depth:h-b*2,bevelThickness:b,bevelSize:b,bevelSegments:3,curveSegments:8});g.translate(0,0,-h/2+b);return g.rotateX(-PI/2)}
const canvas=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);return c};
const texture=(c,rep)=>{const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;if(rep)t.wrapS=t.wrapT=THREE.RepeatWrapping;return t};
const FONT='Anton,Impact,"Arial Narrow",system-ui,sans-serif';

/* ---------- the library ---------- */
export function makeRoom(scene){
  const solid=new THREE.MeshLambertMaterial({vertexColors:true}),wood=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.55,envMapIntensity:.5});
  const add=(ps,m=solid,cast=false,take=true)=>{const o=new THREE.Mesh(mergeGeometries(ps.flat(4)),m);o.castShadow=cast;o.receiveShadow=take;scene.add(o);return o};
  // floor boards and a rug
  const boards=texture(canvas(512,512,(x,w,h)=>{x.fillStyle='#a9784c';x.fillRect(0,0,w,h);for(let i=0;i<8;i++)for(let j=0;j<2;j++){const X=i*64,Y=j*256+(i%2)*128;x.fillStyle=['#b08052','#a27046','#aa7a4e','#b68658'][(i*3+j)%4];for(const y of[Y,Y-512])x.fillRect(X+1,y+1,62,254);x.globalAlpha=.12;x.strokeStyle='#5a371c';for(let k=0;k<5;k++){x.beginPath();x.moveTo(X+rr(6,58),Y);x.lineTo(X+rr(6,58),Y+254);x.stroke()}x.globalAlpha=1}}),true);boards.repeat.set(7,7);
  const floor=new THREE.Mesh(new THREE.PlaneGeometry(90,90),new THREE.MeshLambertMaterial({map:boards}));floor.rotation.x=-PI/2;floor.position.y=FLOOR;floor.receiveShadow=true;scene.add(floor);
  const rug=new THREE.Mesh(new THREE.CircleGeometry(17,56),new THREE.MeshLambertMaterial({map:texture(canvas(512,512,(x,w)=>{const r=(R,c)=>{x.fillStyle=c;x.beginPath();x.arc(256,256,R,0,TAU);x.fill()};r(256,'#23456e');r(240,'#e8d9b5');r(232,'#23456e');r(180,'#e8d9b5');r(174,'#2f5a8c');for(let i=0;i<24;i++){x.save();x.translate(256,256);x.rotate(i*TAU/24);x.fillStyle=i%2?'#e8d9b5':'#d9694a';x.beginPath();x.moveTo(0,-222);x.lineTo(13,-206);x.lineTo(0,-190);x.lineTo(-13,-206);x.fill();x.restore()}}))}));rug.rotation.x=-PI/2;rug.position.y=FLOOR+.03;rug.receiveShadow=true;scene.add(rug);
  // walls all around, with wood below
  const W=34,H=26,walls=[];for(const[x,z,ry]of[[0,-W,0],[0,W,PI],[-W,0,PI/2],[W,0,-PI/2]]){const at=(c,y,h,d,q)=>{const v=V(0,0,q).applyAxisAngle(V(0,1,0),ry);walls.push(part(cube,c,[x+v.x,y,z+v.z],[0,ry,0],[W*2,h,d]))};at('#e9dcc0',FLOOR+H/2,H,.4,-.2);at('#7b5232',FLOOR+2.4,4.8,.3,.15);at('#8d6140',FLOOR+4.9,.4,.6,.2);at('#8d6140',FLOOR+H-.6,1.2,.8,.2)}add(walls);
  // book cases: every book is a copy of one box
  const books=[],frames=[];const shelf=(x,z,ry,w)=>{const c=Math.cos(ry),s=Math.sin(ry),at=(X,Y,Z,W2,H2,D2,col_)=>frames.push(part(cube,col_,[x+X*c+Z*s,FLOOR+Y,z+Z*c-X*s],[0,ry,0],[W2,H2,D2]));
    at(0,8.4,-1.1,w,16.8,.2,'#5d3b22');for(const q of[-1,1])at(q*(w/2),8.4,0,.35,16.8,2.4,'#8a5a35');at(0,16.9,0,w+1,.5,2.9,'#9a673e');at(0,.4,0,w,.8,2.4,'#8a5a35');
    for(let r=0;r<5;r++){const y=.8+r*3.2;if(r)at(0,y-.12,0,w,.24,2.3,'#9a673e');let X=-w/2+.4;while(X<w/2-.7){if(rnd()<.07){X+=rr(.6,1.6);continue}const t=rr(.26,.62),h=rr(1.7,2.7),d=rr(1.3,1.75),lean=rnd()<.06?.16:0;books.push({x:X+t/2+lean,y:y+h/2,z:.75-d/2+.1,t,h,d,lean,X:x,Z:z,ry,c:['#b3392f','#2f5a8c','#2f7a55','#d79a2b','#6a4a8c','#e8dcc2','#1f3a5c','#c96a3a','#7a2f45','#4a8a94'][Math.floor(rnd()*10)]});X+=t+.03+lean*1.6}}};
  for(const x of[-23,-11.5,11.5,23]){shelf(x,-W+1.6,0,11);shelf(x,W-1.6,PI,11)}shelf(W-1.6,-19,-PI/2,11);shelf(W-1.6,19,-PI/2,11);add(frames);
  const bk=new THREE.InstancedMesh(mergeGeometries([part(cube,'#ffffff'),box('#e6e0cc',0,.505,-.01,.72,.01,.9),box('#efe0b0',0,.28,.503,.98,.035,.01),box('#efe0b0',0,-.3,.503,.98,.035,.01)]),solid,books.length),m4=new THREE.Matrix4(),q=new THREE.Quaternion();
  books.forEach((b,i)=>{const c=Math.cos(b.ry),s=Math.sin(b.ry);q.setFromEuler(new THREE.Euler(0,b.ry,b.lean,'YXZ'));m4.compose(V(b.X+b.x*c+b.z*s,FLOOR+b.y,b.Z+b.z*c-b.x*s),q,V(b.t,b.h,b.d));bk.setMatrixAt(i,m4);bk.setColorAt(i,col.set(b.c))});bk.receiveShadow=true;bk.frustumCulled=false;scene.add(bk);
  // tall windows on one side, with the school yard behind them
  const sky=texture(canvas(256,512,(x,w,h)=>{const g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,'#8ccaf5');g.addColorStop(.7,'#e4f4ff');x.fillStyle=g;x.fillRect(0,0,w,h);x.fillStyle='#fff';for(const[a,b,r]of[[60,150,24],[90,140,32],[125,152,24],[180,70,18],[205,66,24]]){x.beginPath();x.arc(a,b,r,0,TAU);x.fill()}x.fillStyle='#5fa35a';for(let i=0;i<9;i++){x.beginPath();x.arc(i*34-8,h-70+(i%3)*14,46,0,TAU);x.fill()}x.fillStyle='#4a8c4a';x.fillRect(0,h-60,w,60)})),glass=new THREE.MeshBasicMaterial({map:sky}),win=[];
  for(const z of[-20,0,20]){const g=new THREE.Mesh(new THREE.PlaneGeometry(10,15),glass);g.position.set(-W+.35,FLOOR+13,z);g.rotation.y=PI/2;scene.add(g);for(const[Y,Z,h,w]of[[0,-5.2,16,.7],[0,5.2,16,.7],[0,0,15,.35],[7.8,0,.7,11],[-7.8,0,.9,12],[2.4,0,.3,10],[-2.6,0,.3,10]])win.push(box('#f6efe0',-W+.6,FLOOR+13+Y,z+Z,.6,h,w))}add(win);
  // the club's sign on both long walls, a board with the first moves everybody should know, a globe, plants, a cup
  const sign=texture(canvas(1024,320,(x,w,h)=>{x.fillStyle='#1f3a5c';x.fillRect(0,0,w,h);x.strokeStyle='#e8c25a';x.lineWidth=12;x.strokeRect(22,22,w-44,h-44);x.fillStyle='#fff6de';x.textAlign='center';x.textBaseline='middle';x.font='170px '+FONT;x.fillText('CHESS CLUB',w/2,h/2+8)})),sm=new THREE.MeshLambertMaterial({map:sign});
  for(const s of[-1,1]){const m=new THREE.Mesh(new THREE.PlaneGeometry(14,4.4),sm);m.position.set(0,FLOOR+20.6,s*(W-.3));m.rotation.y=s>0?PI:0;scene.add(m)}
  const demo=texture(canvas(512,512,(x,w)=>{x.fillStyle='#2d5b45';x.fillRect(0,0,w,w);x.fillStyle='#fdfbf0';x.font='44px '+FONT;x.textAlign='center';x.fillText('OPENING OF THE WEEK',w/2,60);const o=96,s=40;for(let i=0;i<64;i++){x.fillStyle=(i+(i>>3))%2?'#7ea58c':'#e9efe2';x.fillRect(o+(i%8)*s,90+(i>>3)*s,s,s)}x.font='34px serif';x.fillStyle='#16241c';['♜ ♝♛♚♝♞♜','♟♟♟♟ ♟♟♟','  ♞     ','    ♟   ','  ♗ ♙   ','     ♘  ','♙♙♙♙ ♙♙♙','♖♘♗♕♔  ♖'].join('').split('').forEach((c,i)=>x.fillText(c,o+(i%8)*s+s/2,90+(i>>3)*s+32));x.fillStyle='#fdfbf0';x.font='36px '+FONT;x.fillText('CENTER FIRST, KING SAFE',w/2,470)})),dm=new THREE.Mesh(new THREE.PlaneGeometry(12,12),new THREE.MeshLambertMaterial({map:demo}));dm.position.set(W-.5,FLOOR+13,0);dm.rotation.y=-PI/2;scene.add(dm);
  add([[6.2,0],[-6.2,0]].map(([y])=>box('#8a5a35',W-.6,FLOOR+13+y,0,.5,.6,13)).concat([6.2,-6.2].map(z=>box('#8a5a35',W-.6,FLOOR+13,z,.5,13,.6))));
  const deco=[];for(const[x,z]of[[-28,-28],[28,-28],[-28,28],[28,28]]){deco.push(part(rod(1.7,1.25,2.8),'#d9694a',[x,FLOOR+1.4,z]),part(rod(1.5,1.5,.2),'#4a3222',[x,FLOOR+2.8,z]));for(let i=0;i<13;i++){const a=i*2.4,l=3+rnd()*2.4,t=.25+rnd()*.55;deco.push(part(ball,i%2?'#3f8a4a':'#56a558',[x+Math.sin(a)*Math.sin(t)*l*.75,FLOOR+3+Math.cos(t)*l*.75,z+Math.cos(a)*Math.sin(t)*l*.75],[t*Math.cos(a),0,-t*Math.sin(a)],[.5,l*.62,.16]))}}
  for(const s of[-1,1]){deco.push(box('#8a5a35',0,FLOOR+2.7,s*(W-2.4),9,.5,3.4),...[-4,4].map(x=>box('#7b4f2e',x,FLOOR+1.2,s*(W-2.4),.5,2.5,2.8)));
    deco.push(part(rod(.9,1.2,.4),'#5d3b22',[-2.2,FLOOR+3.1,s*(W-2.4)]),part(rod(.12,.12,1.2),'#c9973a',[-2.2,FLOOR+3.8,s*(W-2.4)]),part(ball,'#3f86c0',[-2.2,FLOOR+5.6,s*(W-2.4)],[0,0,.4],[1.6,1.6,1.6]),...[[0,.3,.9],[1.9,-.2,.7],[3.6,.4,.8],[5,-.5,.55]].map(([a,y,r])=>part(ball,'#5da35c',[-2.2+Math.sin(a)*1.02,FLOOR+5.6+y,s*(W-2.4)+Math.cos(a)*1.02],[0,a,0],[r,r*.8,.66])));
    deco.push(box('#5d3b22',2.3,FLOOR+3.2,s*(W-2.4),1.8,.6,1.8),part(rod(.2,.5,.9),'#e0ad3c',[2.3,FLOOR+3.9,s*(W-2.4)]),part(new THREE.LatheGeometry([[0,0],[.35,.05],[.9,.8],[1.1,1.9],[1,1.9],[.8,.9],[0,.2]].map(p=>new THREE.Vector2(...p)),22),'#f0c04a',[2.3,FLOOR+4.3,s*(W-2.4)]),...[-1,1].map(k=>part(new THREE.TorusGeometry(.5,.1,8,16),'#f0c04a',[2.3+k*1.15,FLOOR+5.4,s*(W-2.4)])))}
  add(deco);
  // the table and two stools
  add([part(slab(20,.8,13.4,1.2,.16),'#80624a',[0,TOP-.4,0]),part(slab(18.6,.5,12,1,.05),'#5a4030',[0,TOP-1.05,0]),...[-8,8].flatMap(x=>[-4,4].map(z=>part(rod(.55,.38,-TOP-FLOOR-2.2+.9),'#6f4324',[x,(FLOOR+TOP-1.1)/2,z])))],wood,true);
  for(const s of[-1,1]){const z=s*(BACK+.25);add([part(slab(4.6,.7,4.2,1.2,.2),'#2f5a8c',[0,SEAT-2.05,z]),part(slab(4.8,.3,4.4,1.2,.1),'#6f4324',[0,SEAT-2.5,z]),...[-1.7,1.7].flatMap(x=>[-1.5,1.5].map(q_=>part(rod(.24,.2,SEAT-2.6-FLOOR,12),'#6f4324',[x,(SEAT-2.6+FLOOR)/2,z+q_])))],wood,true)}
}

/* ---------- a student at the table ---------- */
// where the shoulder joint of a pose is, in body heights (the same skeleton as in rumble-pose.js)
const CHAIN=[['Hips',[0,.055,.002]],['Spine',[0,.06,.004]],['Spine01',[0,.06,0]],['Spine02',[.028,.08,-.009]],['Shoulder',[.054,-.023,.001]]],ARM=.113,FORE=.096,REACH=ARM+FORE-.002,T=V(),D=V(),E=V(),U=V();
function shoulder(P,s,out){out.copy(P.hip);for(const[b,o]of CHAIN){const side=b==='Shoulder';T.set((s==='Left'?1:-1)*o[0],o[1],o[2]).applyQuaternion(P.q[side?s+'Shoulder':b]);out.add(T)}return out}
// how the upper arm and forearm must point for the wrist to be at `to`, elbow out to the side and down
function arm(P,s,to){const a=shoulder(P,s,V());D.copy(to).sub(a);let n=D.length();if(n>REACH){D.multiplyScalar(REACH/n);n=REACH}if(n<.05){n=.05;D.setLength(n)}const x=(ARM*ARM-FORE*FORE+n*n)/(2*n),h=Math.sqrt(Math.max(0,ARM*ARM-x*x));E.copy(D).divideScalar(n);U.set(s==='Left'?.75:-.75,-.62,-.25);U.addScaledVector(E,-U.dot(E)).normalize();const u=E.clone().multiplyScalar(x).addScaledVector(U,h),f=D.clone().sub(u);return{u:u.toArray(),f:f.toArray()}}
// where the wrist must be so that the closed fingers are at `to`: they are a little further along the forearm
const FIST=.048;
function wrist(P,s,to,out){out.copy(to);for(let i=0;i<4;i++){const f=arm(P,s,out).f,n=Math.hypot(...f);out.set(to.x-f[0]/n*FIST,to.y-f[1]/n*FIST,to.z-f[2]/n*FIST)}return out}
const LEGS={legL:{u:[.24,-.16,1],f:[.02,-1,.12]},legR:{u:[-.24,-.16,1],f:[-.02,-1,.05]}},DOWN={u:[0,-1,0],f:[0,-1,.2]};

export async function makePlayer(scene,look,white){
  const st=await makeStudent();await st.set(look,()=>new Promise(r=>setTimeout(r,0)));const at=new THREE.Group(),dir=white?1:-1;st.root.scale.setScalar(TALL);at.add(st.root);at.position.set(0,FLOOR,dir*BACK);at.rotation.y=white?PI:0;scene.add(at);
  const P=K.newPose(),hipY=(SEAT-FLOOR)/TALL-.43,L=V(),RR=V(),hold=V(),want=V(),grip=V(),was=[13,0,20,0],rest=[0,0,0,0],oldL=V(),oldR=V(),leftL=V(),leftR=V(),arms=(l,r)=>[[l,oldL,leftL],[r,oldR,leftR]];
  const local=(v,out)=>out.set(-dir*v.x,v.y-FLOOR,-dir*(v.z)+BACK).divideScalar(TALL);     // from the table's places to the student's own
  const me={st,at,mood:'idle',moodT:0,t:rnd()*9,lean:14,turn:0,head:[16,0],look:V(),hand:null,k:{think:0,glad:0,sad:0,ouch:0}};
  const REST={L:V(.085,(TOP-FLOOR+.55)/TALL,.07),R:V(-.085,(TOP-FLOOR+.55)/TALL,.07)};
  const torso=(lean,turn,head)=>{const up=clamp((lean-38)/40);K.build(P,{hip:[0,hipY+.07*up,.01+.17*up],hips:[lean*.35,turn*.3,0],chest:[lean,turn,0],head,armL:DOWN,armR:DOWN,...LEGS})};
  // how far to lean so that a hand gets to a place
  function leanFor(s,to,turn){for(let a=12;a<=80;a+=4){torso(a,turn,[0,0,0]);if(shoulder(P,s,T.clone()).distanceTo(to)<=REACH+FIST*.9)return a}return 80}
  /* takes a piece and puts it somewhere else: from, to are places on the board, h the height to grip it at. each(v) gets the place of the piece while it moves */
  me.move=(from,to,h,lift,quick,each,done)=>{me.finish();const a=local(V(from.x,h,from.z),V()),s=a.x+local(V(to.x,h,to.z),V()).x>.12?'Left':'Right',b=local(V(to.x,h,to.z),V()),ta=clamp(-a.x*-60,-22,22),tb=clamp(-b.x*-60,-22,22),d=Math.hypot(to.x-from.x,to.z-from.z);
    me.hand={s,from,to,h,lift,each,done,t:0,A:quick?.26:.4,B:(quick?.26:.4)+d*.022,C:.42,la:leanFor(s,a,ta),lb:leanFor(s,b,tb),ta,tb,k:0,placed:false}};
  me.finish=()=>{const m=me.hand;if(!m)return;if(!m.placed){m.placed=true;m.each(m.to.x,0,m.to.z);m.done&&m.done()}me.hand=null;me.cut=true};                    // cut: the next step starts from where the arms and head are now, so nothing jumps
  me.set=(mood,t=1e9)=>{me.mood=mood;me.moodT=t};
  me.step=dt=>{me.t+=dt;const t=me.t;if((me.moodT-=dt)<0)me.set('idle');for(const k in me.k)me.k[k]+=((me.mood===k?1:0)-me.k[k])*(1-Math.exp(-dt*7));
    const k=me.k,m=me.hand;let lean=13+Math.sin(t*1.3)*1.2-10*k.glad+16*k.sad+5*k.think-5*k.ouch,turn=Math.sin(t*.37)*3,w=0;
    // the head follows what happens on the board
    local(me.look,want);let hy=clamp(Math.atan2(want.x,.42)*57*.8,-28,28),hx=26-want.z*40+Math.sin(t*1.3)*1.5;
    if(m){m.t+=dt;const q=m.t;let x,y,z;if(q<m.A){w=ease(q/m.A);x=m.from.x;y=m.h+(1-w)*1.6;z=m.from.z;lean=mix(lean,m.la,w);turn=mix(turn,m.ta,w)}
      else if(q<m.A+m.B){const e=ease((q-m.A)/m.B),l=Math.sin(PI*Math.min(1,(q-m.A)/m.B))*m.lift;w=1;x=mix(m.from.x,m.to.x,e);z=mix(m.from.z,m.to.z,e);y=m.h+l;lean=mix(m.la,m.lb,e);turn=mix(m.ta,m.tb,e);m.each(x,l,z)}
      else{if(!m.placed){m.placed=true;m.each(m.to.x,0,m.to.z);m.done&&m.done()}const e=(q-m.A-m.B)/m.C;w=1-ease(e);x=m.to.x;z=m.to.z;y=m.h+(1-w)*1.6;lean=mix(lean,m.lb,w);turn=mix(turn,m.tb,w);if(e>=1)me.hand=null}
      local(hold.set(x,y,z),hold);hold.y+=.014}                                                          // the fingers close around the top of the piece
    const nod=k.ouch*Math.sin(t*13)*9;
    const now=[lean,turn,mix(hx,lean*.35+18,w)-14*k.glad+10*k.sad,hy*(1-w*.5)+turn*.5+nod];if(me.cut){me.cutT=0;for(let i=0;i<4;i++)rest[i]=was[i]-now[i]}me.cutT=(me.cutT??9)+dt;const fade=1-ease(Math.min(1,me.cutT/.32));for(let i=0;i<4;i++)was[i]=now[i]+=rest[i]*fade;
    [lean,turn]=now;const head=[now[2],now[3],6*k.think];torso(lean,turn,head);
    L.copy(REST.L);RR.copy(REST.R);RR.y+=.004*Math.sin(t*1.3);
    const chin=shoulder(P,'Right',T.clone());                                                           // thinking: a fist under the chin
    RR.lerp(U.set(chin.x+.03,chin.y+.005,chin.z+.125).clone(),k.think);
    if(k.glad>.01){const b=.03*Math.sin(t*10);L.lerp(V(.15,P.hip.y+.30+b,.1),k.glad);RR.lerp(V(-.15,P.hip.y+.30-b,.1),k.glad)}
    if(m)(m.s==='Left'?L:RR).lerp(wrist(P,m.s,hold,grip),w);
    for(const[raw,old,left]of arms(L,RR)){if(me.cut)left.copy(old).sub(raw);old.copy(raw.addScaledVector(left,fade))}me.cut=false;
    torsoArms({L:arm(P,'Left',L),R:arm(P,'Right',RR)},lean,turn,head);K.put(P,st.bones)};
  function torsoArms(o,lean,turn,head){const up=clamp((lean-38)/40);K.build(P,{hip:[0,hipY+.07*up,.01+.17*up],hips:[lean*.35,turn*.3,0],chest:[lean,turn,0],head,armL:o.L,armR:o.R,...LEGS})}
  me.step(.016);return me}

/* ---------- the six classmates who play when the computer does ---------- */
const m=(m,main,trim='#ffffff',c={})=>({m,c:{main,trim,...c}}),kicks=(c,s='#ffffff')=>m('sneakers',c,'#ffffff',{sole:s,lace:'#ffffff'}),B={skin:'#a87047',hair:'C',hairc:'#4a2f1d',eyes:'B',eyec:'#5a3a22',brows:'B',nose:'B',mouth:'F',hat:null,eyewear:null,extra:null};
export const LOOK={...B,top:m('hoodie','#ff7a2f'),bottom:m('joggers','#2a2d38'),shoes:kicks('#ffd60a')};
export const PALS=[
  {...B,mouth:'F',skin:'#f0c8a4',hair:'D',hairc:'#d8a24a',eyes:'A',brows:'A',nose:'C',eyec:'#3f7a4a',top:m('tee','#ffd23a'),bottom:m('jeans','#3a5a92'),shoes:kicks('#e2504a')},
  {...B,brows:'A',skin:'#8d5a38',hair:'J',hairc:'#241812',eyes:'A',nose:'A',mouth:'G',top:m('varsity','#2f7a55','#f4efe0'),bottom:m('cargos','#6b6248'),shoes:kicks('#ffffff')},
  {...B,skin:'#e3b08a',hair:'U',hairc:'#8a3f1e',eyes:'A',brows:'C',mouth:'A',eyec:'#4a7fb8',top:m('hoodie','#8d5bef'),bottom:m('jeans','#2b2f4a'),shoes:kicks('#ff7fb0')},
  {...B,skin:'#6d4327',hair:'L',hairc:'#17110e',eyes:'E',brows:'E',nose:'D',mouth:'A',top:m('turtleneck','#e2504a'),bottom:m('joggers','#22242c'),shoes:kicks('#22242c')},
  {...B,skin:'#c98d5f',hair:'T',hairc:'#1b1a2a',eyes:'F',brows:'A',mouth:'A',top:m('denimjacket','#3f86c0'),bottom:m('leggings','#2b2450'),shoes:kicks('#8fd0ff')},
  {...B,skin:'#f3d2b4',hair:'K',hairc:'#2a2d38',eyes:'C',brows:'E',nose:'D',mouth:'G',eyec:'#4a7fb8',top:m('academy','#1f3a5c','#e8c25a'),bottom:m('academy','#3a3f52'),shoes:kicks('#e8c25a','#22242c')}];
