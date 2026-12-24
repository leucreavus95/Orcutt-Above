/* Makes room for the student's arms in things they wear: whatever a hand or elbow would go through while standing, walking, jogging or
   sprinting is moved out of its way, softly, together with everything around it. Runs in a page, on a dressed figure (makeStudent):
     room(THREE, st, parts, {way, reach, gap})   parts: the skinned meshes of one item. Changes their points and normals; returns the furthest any point went
   way: 'back' (capes, wings, long hair) or 'in' (skirts, toward the middle). reach: how far around a touched spot the rest gives way too. past: how far behind the thing an arm may already be, and still pushes it along.
   top: nothing higher than this is pushed, and it fades out from just below. blur: how far the pushes are smoothed out, for cloth that should stay even */
const CLIPS={idle:[0],walk:16,jog:16,dash:16};
export function room(T,st,parts,{way='back',reach=.08,gap=.006,past=.004,top=9,blur=0,clips=CLIPS}){
  const s=st.skin,B=st.bones,V=()=>new T.Vector3(),names=s.skeleton.bones.map(b=>b.name),g=s.geometry,at=g.attributes.position,si=g.attributes.skinIndex,sw=g.attributes.skinWeight;
  // every limb as a line with a thickness, measured on the body as it was made
  const home=b=>V().setFromMatrixPosition(s.skeleton.boneInverses[names.indexOf(b)].clone().invert()),limbs=[];
  for(const k of['Left','Right'])for(const[a,b,own]of[['Arm','ForeArm',/^(Left|Right)Arm$/],['ForeArm','Hand',/ForeArm/],['Hand',null,/Hand/]]){
    const p=home(k+a),q=b?home(k+b):p.clone().addScaledVector(p.clone().sub(home(k+'ForeArm')).normalize(),.07),D=[],v=V(),L=new T.Line3(p,q),c=V();
    for(let i=0;i<at.count;i++){let m=0;for(let j=1;j<4;j++)if(sw.getComponent(i,j)>sw.getComponent(i,m))m=j;const n=names[si.getComponent(i,m)];if(!n.startsWith(k)||!own.test(n))continue;v.fromBufferAttribute(at,i);D.push(v.distanceTo(L.closestPointToPoint(v,true,c)))}
    D.sort((x,y)=>x-y);limbs.push({bone:names.indexOf(k+a),p,q,r:D[D.length*.9|0]+gap})}
  const P=[];for(const o of parts){const n=o.geometry.attributes.position;for(let i=0;i<n.count;i++)P.push({o,i,b:V().fromBufferAttribute(n,i),d:0})}
  const M=new T.Matrix4(),M2=new T.Matrix4(),p=V(),u=V(),a=V(),b=V(),w=V(),line=new T.Line3();
  for(const[c,N]of Object.entries(clips))for(const t of Array.isArray(N)?N:Array.from({length:N},(_,i)=>i/N)){
    st.mixer.stopAllAction();const act=st.clips[c].reset().play();act.time=t*act.getClip().duration;st.mixer.update(0);st.root.updateMatrixWorld(true);
    const now=limbs.map(l=>{M.multiplyMatrices(s.skeleton.bones[l.bone].matrixWorld,s.skeleton.boneInverses[l.bone]);return{a:l.p.clone().applyMatrix4(M),b:l.q.clone().applyMatrix4(M),r:l.r}});
    for(const q of P){if(q.b.y>top)continue;const k=q.o.skeleton,I=q.o.geometry.attributes.skinIndex,W=q.o.geometry.attributes.skinWeight;M.elements.fill(0);
      for(let j=0;j<4;j++){const x=W.getComponent(q.i,j);if(!x)continue;const n=I.getComponent(q.i,j);M2.multiplyMatrices(k.bones[n].matrixWorld,k.boneInverses[n]);for(let e=0;e<16;e++)M.elements[e]+=M2.elements[e]*x}
      p.copy(q.b).applyMatrix4(M);if(way==='back')u.set(0,0,-1);else u.set(-Math.sign(q.b.x),0,0);u.transformDirection(M);
      // along its way out: where it leaves the arm it is in
      for(const l of now){line.set(l.a,l.b);line.closestPointToPoint(p,true,a);if(a.distanceTo(p)>l.r+.13)continue;for(let x=0,seen=false;x<.12;x+=.004){b.copy(p).addScaledVector(u,x);line.closestPointToPoint(b,true,w);const inside=w.distanceTo(b)<l.r;if(inside){seen=true;q.d=Math.max(q.d,x+.004)}else if(seen||x>=past)break}}}}
  const hit=P.filter(q=>q.d>0);if(!hit.length)return 0;
  // the neighbours give way as well, less the further off they are
  const soft=x=>{x=Math.min(1,Math.max(0,x));return x*x*(3-2*x)};let far=0;
  const move=new Map(P.map(q=>{let m=0;for(const h of hit){const k=1-q.b.distanceTo(h.b)/reach;if(k>0&&h.d>m)m=Math.max(m,h.d*soft(k*1.6))}return[q,m]}));
  if(blur){const all=[...move.keys()],one=[...new Map(all.map(q=>[[q.b.x,q.b.y,q.b.z].map(v=>Math.round(v/.006)).join(),q])).values()],own=one.map(q=>move.get(q)),out=all.map(q=>{let m=0,n=0;one.forEach((h,i)=>{const d=q.b.distanceToSquared(h.b)/(blur*blur);if(d<6){const w=Math.exp(-d);m+=w*own[i];n+=w}});return n?m/n*1.12:move.get(q)});all.forEach((q,i)=>move.set(q,out[i]))}
  if(top<9)for(const[q,m]of move)move.set(q,m*soft((top+.05-q.b.y)/.17));
  const byPoint=new Map(parts.map(o=>[o,[]]));for(const[q,m]of move)byPoint.get(q.o)[q.i]=m;
  return shift(T,parts,(q,i,o)=>{const m=byPoint.get(o)[i];if(!m)return;far=Math.max(far,m);if(way==='back')q.z-=m;else q.x-=Math.sign(q.x)*Math.min(m,Math.abs(q.x))}),far}
// moves the points of some meshes with f(point, number, mesh), which changes the point, and turns their normals along
export function shift(T,parts,f){const V=()=>new T.Vector3();
  const flat=o=>{const n=o.geometry.attributes.position,key=new Map(),id=[];for(let i=0;i<n.count;i++){const k=[n.getX(i),n.getY(i),n.getZ(i)].map(v=>Math.round(v*1e5)).join();if(!key.has(k))key.set(k,i);id.push(key.get(k))}
    return{id,normals(at){const q=new T.BufferGeometry();q.setAttribute('position',at);q.setIndex(Array.from(o.geometry.index.array,i=>id[i]));q.computeVertexNormals();return q.attributes.normal.array}}};
  for(const o of parts){const F=flat(o),n=o.geometry.attributes.position,nn=o.geometry.attributes.normal,old=F.normals(n),p=new Float32Array(n.count*3),nf=new Float32Array(n.count*3),x=V(),y=V(),Q=new T.Quaternion();
    for(let i=0;i<n.count;i++){x.fromBufferAttribute(n,i);f(x,i,o);x.toArray(p,i*3)}
    const to=new T.BufferAttribute(p,3),neu=F.normals(to);o.geometry.setAttribute('position',to);
    for(let i=0;i<n.count;i++){const j=F.id[i]*3;x.fromArray(old,j);y.fromArray(neu,j);Q.setFromUnitVectors(x,y);x.fromBufferAttribute(nn,i).applyQuaternion(Q).normalize().toArray(nf,i*3)}
    o.geometry.setAttribute('normal',new T.BufferAttribute(nf,3))}}
// long hair: a little narrower and further off the back at the height of the elbows, so they pass beside and under it, and still the same style
export function comb(T,parts,{narrow,off,from=.76}){const soft=x=>{x=Math.min(1,Math.max(0,x));return x*x*(3-2*x)};shift(T,parts,p=>{const k=soft((from-p.y)/.13);p.x*=1-(1-narrow)*k;p.z-=off*k})}
// turns a rigid thing on the back about a point, in the plane of the back, and slides it: for a board or bag that an elbow would strike
export function turn(T,parts,[cx,cy],deg,dx=0,dy=0,dz=0){const M=new T.Matrix4().makeTranslation(cx+dx,cy+dy,dz).multiply(new T.Matrix4().makeRotationZ(deg*Math.PI/180)).multiply(new T.Matrix4().makeTranslation(-cx,-cy,0));
  for(const o of parts)for(const k of['position','normal']){const n=o.geometry.attributes[k],f=new Float32Array(n.count*3),v=new T.Vector3();for(let i=0;i<n.count;i++){v.fromBufferAttribute(n,i);k==='normal'?v.transformDirection(M):v.applyMatrix4(M);v.toArray(f,i*3)}o.geometry.setAttribute(k,new T.BufferAttribute(f,3))}}
// folds both wings back about upright hinges at x and -x, and slides them in and forward: each wing stays flat and whole. What lies on the middle (the strip on the back) stays.
export function fold(T,parts,[x,z],deg,[dx,dz]=[0,0]){const Y=new T.Vector3(0,1,0);
  for(const o of parts){const P=o.geometry.attributes.position,N=o.geometry.attributes.normal,p=new Float32Array(P.count*3),n=new Float32Array(P.count*3),v=new T.Vector3(),h=new T.Vector3();
    // the loose pieces of the mesh, and how far each lies from the middle
    const up=Array.from({length:P.count},(_,i)=>i),top=i=>{while(up[i]!==i)i=up[i]=up[up[i]];return i},at=new Map();
    for(let i=0;i<P.count;i++){const k=[P.getX(i),P.getY(i),P.getZ(i)].map(c=>Math.round(c*1e5)).join();if(at.has(k))up[top(i)]=top(at.get(k));else at.set(k,i)}
    for(let i=0;i<o.geometry.index.count;i+=3){const a=top(o.geometry.index.getX(i));for(const j of[1,2])up[top(o.geometry.index.getX(i+j))]=a}
    const mid=new Map();for(let i=0;i<P.count;i++){const k=top(i),m=mid.get(k)||[0,0];m[0]+=P.getX(i);m[1]++;mid.set(k,m)}
    for(let i=0;i<P.count;i++){const m=mid.get(top(i)),c=m[0]/m[1],s=Math.abs(c)<x?0:Math.sign(c),a=s*deg*Math.PI/180;h.set(s*x,0,z);v.fromBufferAttribute(P,i);
      if(s){v.sub(h).applyAxisAngle(Y,a).add(h);v.x-=s*dx;v.z+=dz}v.toArray(p,i*3);v.fromBufferAttribute(N,i).applyAxisAngle(Y,a).toArray(n,i*3)}
    o.geometry.setAttribute('position',new T.BufferAttribute(p,3));o.geometry.setAttribute('normal',new T.BufferAttribute(n,3))}}
