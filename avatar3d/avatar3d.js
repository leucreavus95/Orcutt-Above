// 3D student avatar: one rigged body per top style, recoloured in the browser, a drawn face painted
// onto the head, and hair / hat / accessory pieces fitted to the head bone.
//   const av = await buildAvatar(look);  scene.add(av.group);  av.play('walk');  av.update(dt);
//   av.setLook(newLook)  // colours, face, hair, hat change in place; a new top reloads the body
import * as THREE from '../three.module.min.js';
import {GLTFLoader} from '../three-gltf.js';
import {clone as skelClone} from '../three-skel.js';
import {drawFace,FACE_COUNTS} from './faces.js';

const BASE=new URL('.',import.meta.url).href;
export const AV_TOPS=['tee','hoodie','jersey'];
export const AV_HAIR=['none','hair_short','hair_long','hair_curly','hair_pony'];
export const AV_HATS=['none','hat_beanie','hat_cap','hat_wizard'];
export const AV_ACC=['none','acc_glasses','acc_headphones'];
export {FACE_COUNTS};
export const AV_DEFAULT={top:'tee',hair:'hair_short',hat:'none',acc:'none',eyes:0,brows:0,nose:0,mouth:0,
  skin:'#f2c9a6',hairColor:'#4a3020',eyeColor:'#6a4426',topColor:'#3a6ad8',bottomColor:'#4a5060',shoeColor:'#22242a',hatColor:'#d84a4a',accColor:'#f2f2f2'};

const loader=new GLTFLoader(),cache={};
function load(path){return cache[path]||(cache[path]=loader.loadAsync(BASE+path))}

/* ---------- body analysis, done once per body file ---------- */
// Which parts of the texture are skin, top, bottom or shoes, and where the face is.
const bodyInfo={};
async function analyseBody(top){
  if(bodyInfo[top])return bodyInfo[top];
  const g=await load('bodies/'+top+'.glb');
  let sk=null;g.scene.traverse(o=>{if(o.isSkinnedMesh&&!sk)sk=o});
  const geo=sk.geometry,pos=geo.attributes.position,uv=geo.attributes.uv,si=geo.attributes.skinIndex,sw=geo.attributes.skinWeight,idx=geo.index;
  const bones=sk.skeleton.bones,bi=n=>bones.findIndex(b=>b.name===n);
  const B={head:bi('Head'),hips:bi('Hips'),lul:bi('LeftUpLeg'),rul:bi('RightUpLeg'),ll:bi('LeftLeg'),rl:bi('RightLeg'),lf:bi('LeftFoot'),rf:bi('RightFoot'),lt:bi('LeftToeBase'),rt:bi('RightToeBase')};
  g.scene.updateMatrixWorld(true);
  const v=new THREE.Vector3(),W=[];const N=pos.count;
  // vertex positions in model space (bind pose), and the bone each vertex mostly follows
  const P=new Float32Array(N*3),main=new Int16Array(N),wHead=new Float32Array(N);
  sk.skeleton.update();
  for(let i=0;i<N;i++){v.fromBufferAttribute(pos,i);sk.applyBoneTransform(i,v);v.applyMatrix4(sk.matrixWorld);P[i*3]=v.x;P[i*3+1]=v.y;P[i*3+2]=v.z;
    let best=-1,bw=0;for(let k=0;k<4;k++){const w=sw.getComponent(i,k),b=si.getComponent(i,k);if(w>bw){bw=w;best=b}if(b===B.head)wHead[i]+=w}main[i]=best}
  // head box from vertices that follow the head
  let feetY=1e9;for(let i=0;i<N;i++)feetY=Math.min(feetY,P[i*3+1]);
  const hb=new THREE.Box3();for(let i=0;i<N;i++)if(wHead[i]>.6)hb.expandByPoint(v.set(P[i*3],P[i*3+1],P[i*3+2]));
  const head={box:hb,c:hb.getCenter(new THREE.Vector3()),s:hb.getSize(new THREE.Vector3()),feetY};
  // region per triangle: 1 top, 2 bottom, 3 shoes (skin is found by colour)
  const feet=new Set([B.lf,B.rf,B.lt,B.rt]),legs=new Set([B.lul,B.rul,B.ll,B.rl,B.hips]);
  const tex=sk.material.map,img=tex.image,TW=img.width,TH=img.height;
  const reg=document.createElement('canvas');reg.width=TW;reg.height=TH;const rx=reg.getContext('2d');rx.fillStyle='#000';rx.fillRect(0,0,TW,TH);
  const tri=(a,b,c,col)=>{rx.fillStyle=col;rx.strokeStyle=col;rx.lineWidth=2;rx.beginPath();rx.moveTo(uv.getX(a)*TW,uv.getY(a)*TH);rx.lineTo(uv.getX(b)*TW,uv.getY(b)*TH);rx.lineTo(uv.getX(c)*TW,uv.getY(c)*TH);rx.closePath();rx.fill();rx.stroke()};
  const hipY=bones[B.hips]?new THREE.Vector3().setFromMatrixPosition(bones[B.hips].matrixWorld).y:0.45;
  const faceTris=[],headTris=[];
  for(let t=0;t<idx.count;t+=3){const a=idx.getX(t),b=idx.getX(t+1),c=idx.getX(t+2);
    const ms=[main[a],main[b],main[c]],y=(P[a*3+1]+P[b*3+1]+P[c*3+1])/3;
    let r=1;if(ms.some(m=>feet.has(m)))r=3;else if(ms.filter(m=>legs.has(m)).length>=2&&y<hipY+0.06)r=2;
    tri(a,b,c,r===1?'#f00':r===2?'#0f0':'#00f');
    // front-of-head triangles get the face
    if(wHead[a]>.5&&wHead[b]>.5&&wHead[c]>.5)headTris.push(a,b,c);
    {const ya=Math.min(P[a*3+1],P[b*3+1],P[c*3+1]),zc=(P[a*3+2]+P[b*3+2]+P[c*3+2])/3;if(ya>head.box.min.y-.01&&zc>head.c.z+head.s.z*.08)faceTris.push(a,b,c)}}
  // the original texture's pixels
  const oc=document.createElement('canvas');oc.width=TW;oc.height=TH;const ox=oc.getContext('2d');ox.drawImage(img,0,0);
  const orig=ox.getImageData(0,0,TW,TH),rd=rx.getImageData(0,0,TW,TH).data,od=orig.data;
  // class per pixel: 0 keep, 1 skin, 2 top, 3 bottom, 4 shoes; and brightness relative to that class
  const cls=new Uint8Array(TW*TH),lum=new Float32Array(TW*TH),sum=[0,0,0,0,0],cnt=[0,0,0,0,0];
  for(let p=0,q=0;q<TW*TH;q++,p+=4){const r=od[p],g2=od[p+1],b=od[p+2],mx=Math.max(r,g2,b),mn=Math.min(r,g2,b),sat=mx?(mx-mn)/mx:0,L=.3*r+.59*g2+.11*b;
    lum[q]=L;let k=0;
    const skinish=r>g2&&g2>=b-4&&sat>.12&&sat<.62&&mx>120&&(r-b)>25;
    const R=rd[p]>128?1:rd[p+1]>128?2:rd[p+2]>128?3:0;
    if(skinish)k=1;else if(R===3)k=4;else if(R&&sat<.2&&mx>40)k=R===2&&L<175?3:2;
    if(mx<70&&k!==4)k=0; // outlines stay dark
    cls[q]=k;if(k){sum[k]+=L;cnt[k]++}}
  const ref=sum.map((s,i)=>cnt[i]?s/cnt[i]:128);
  return bodyInfo[top]={g,orig,cls,lum,ref,TW,TH,uv,P,faceTris,headTris,head};
}

/* ---------- paint: recolour regions, then the face ---------- */
function hexRGB(h){const n=parseInt(h.slice(1),16);return[n>>16,n>>8&255,n&255]}
function paintBody(I,look,canvas,hairPts){
  const {orig,cls,lum,ref,TW,TH}=I;canvas.width=TW;canvas.height=TH;const x=canvas.getContext('2d');
  const out=x.createImageData(TW,TH),o=out.data,od=orig.data;
  const T=[null,hexRGB(look.skin),hexRGB(look.topColor),hexRGB(look.bottomColor),hexRGB(look.shoeColor)];
  for(let q=0,p=0;q<TW*TH;q++,p+=4){const k=cls[q];if(!k){o[p]=od[p];o[p+1]=od[p+1];o[p+2]=od[p+2];o[p+3]=255;continue}
    // keep the painted shading: brightness relative to the region's average, softened a little
    let s=lum[q]/ref[k];s=1+(s-1)*(k===1?.9:.75);const t=T[k];
    o[p]=Math.min(255,t[0]*s);o[p+1]=Math.min(255,t[1]*s);o[p+2]=Math.min(255,t[2]*s);o[p+3]=255}
  x.putImageData(out,0,0);
  // colour the scalp only where the hair actually sits over it, so gaps between strands never look bald
  if(hairPts&&hairPts.size){const {headTris,P,uv,head}=I,fw=head.s.x*.82,browY=head.box.min.y+head.s.y*.40+fw/2-fw*150/512,R=head.s.x*.07,cell=R,key=(x,y,z)=>((x/cell|0)+500)*1e6+((y/cell|0)+500)*1e3+((z/cell|0)+500);
    let napeY=1e9;for(const L of hairPts.values())for(let n=0;n<L.length;n+=3)if(L[n+2]<head.c.z-head.s.z*.15&&Math.abs(L[n]-head.c.x)<head.s.x*.3&&L[n+1]>head.box.min.y)napeY=Math.min(napeY,L[n+1]);napeY+=head.s.y*.04;
    const near=(px,py,pz)=>{for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++)for(let k=-1;k<=1;k++){const L=hairPts.get(key(px+i*cell,py+j*cell,pz+k*cell));if(L)for(let n=0;n<L.length;n+=3){const dx=L[n]-px,dy=L[n+1]-py,dz=L[n+2]-pz;if(dx*dx+dy*dy+dz*dz<R*R)return true}}return false};
    x.fillStyle=shadeHex(look.hairColor,-.15);x.strokeStyle=x.fillStyle;x.lineWidth=2;
    for(let t=0;t<headTris.length;t+=3){const a=headTris[t],b=headTris[t+1],c=headTris[t+2];
      const cx=(P[a*3]+P[b*3]+P[c*3])/3,cy=(P[a*3+1]+P[b*3+1]+P[c*3+1])/3,cz=(P[a*3+2]+P[b*3+2]+P[c*3+2])/3;
      // never on the face or the ears
      if(Math.abs(cx-head.c.x)>head.s.x*.39||cy<head.box.min.y+head.s.y*.32)continue;
      if(cz>head.c.z&&cy<browY+fw*.12)continue;
      if(!(near(cx,cy,cz)||(cy>head.box.max.y-head.s.y*.38&&(cz<head.c.z+head.s.z*.12||(look.hair!=='hair_curly'&&cy>browY+fw*.3)))||(cz<head.c.z&&cy>napeY)))continue;
      x.beginPath();x.moveTo(uv.getX(a)*TW,uv.getY(a)*TH);x.lineTo(uv.getX(b)*TW,uv.getY(b)*TH);x.lineTo(uv.getX(c)*TW,uv.getY(c)*TH);x.closePath();x.fill();x.stroke()}}
  // face: draw features on their own canvas, then map them onto the head triangles
  const fc=document.createElement('canvas');fc.width=fc.height=512;
  drawFace(fc,{eyes:look.eyes,brows:look.brows,nose:look.nose,mouth:look.mouth,eyeColor:look.eyeColor,browColor:shadeHex(look.hairColor,-.15),skin:look.skin});
  const {faceTris,P,uv,head}=I;
  // the face square: centred on the head, a little below the middle, ~82% of head width
  const fw=head.s.x*.82,fx0=head.c.x-fw/2,fy1=head.box.min.y+head.s.y*.40+fw/2;
  const src=i=>[(P[i*3]-fx0)/fw*512,(fy1-P[i*3+1])/fw*512],dst=i=>[uv.getX(i)*TW,uv.getY(i)*TH];
  for(let t=0;t<faceTris.length;t+=3){const a=faceTris[t],b=faceTris[t+1],c=faceTris[t+2];
    const s0=src(a),s1=src(b),s2=src(c),d0=dst(a),d1=dst(b),d2=dst(c);
    // skip triangles whose source corner is completely off the face square
    if([s0,s1,s2].every(s=>s[0]<-20||s[0]>532||s[1]<-20||s[1]>532))continue;
    drawTri(x,fc,s0,s1,s2,d0,d1,d2)}
}
function shadeHex(h,k){const[r,g,b]=hexRGB(h);const f=c=>Math.max(0,Math.min(255,Math.round(k<0?c*(1+k):c+(255-c)*k)));return'#'+[f(r),f(g),f(b)].map(v=>v.toString(16).padStart(2,'0')).join('')}
// draw the part of image `im` inside source triangle s onto destination triangle d (affine)
function drawTri(x,im,s0,s1,s2,d0,d1,d2){
  const[sx0,sy0]=s0,[sx1,sy1]=s1,[sx2,sy2]=s2,[dx0,dy0]=d0,[dx1,dy1]=d1,[dx2,dy2]=d2;
  const den=(sx1-sx0)*(sy2-sy0)-(sx2-sx0)*(sy1-sy0);if(Math.abs(den)<1e-6)return;
  const a=((dx1-dx0)*(sy2-sy0)-(dx2-dx0)*(sy1-sy0))/den,b=((dx2-dx0)*(sx1-sx0)-(dx1-dx0)*(sx2-sx0))/den,
        c=((dy1-dy0)*(sy2-sy0)-(dy2-dy0)*(sy1-sy0))/den,d=((dy2-dy0)*(sx1-sx0)-(dy1-dy0)*(sx2-sx0))/den;
  const e=dx0-a*sx0-b*sy0,f=dy0-c*sx0-d*sy0;
  // grow the destination triangle by a pixel so seams don't show
  const cx=(dx0+dx1+dx2)/3,cy=(dy0+dy1+dy2)/3,g=(X,Y)=>{const l=Math.hypot(X-cx,Y-cy)||1;return[X+(X-cx)/l*1.2,Y+(Y-cy)/l*1.2]};
  x.save();x.beginPath();x.moveTo(...g(dx0,dy0));x.lineTo(...g(dx1,dy1));x.lineTo(...g(dx2,dy2));x.closePath();x.clip();
  x.setTransform(a,c,b,d,e,f);x.drawImage(im,0,0);x.restore();
}

/* ---------- pieces on the head ---------- */
// Every piece was made by Meshy ON this character (painted a marker colour, then cut out), and is
// stored with its origin at the chin / centre line / front of the face, 1 unit = chin height
// above the feet. So it only needs moving to our chin and scaling by our chin height.
const gainCache=new Map();
function texGain(g){if(gainCache.has(g))return gainCache.get(g);let mean=.73;
  g.scene.traverse(m=>{const im=m.isMesh&&m.material.map&&m.material.map.image;if(!im)return;try{const c=document.createElement('canvas');c.width=c.height=32;const x=c.getContext('2d');x.drawImage(im,0,0,32,32);
    const d=x.getImageData(0,0,32,32).data;let s=0,n=0;for(let i=0;i<d.length;i+=4){const L=(d[i]+d[i+1]+d[i+2])/765;s+=Math.pow(L,2.2);n++}mean=Math.pow(s/n,1/2.2)}catch(e){}});
  const k=Math.min(2.2,1/mean);gainCache.set(g,k);return k}
async function makePiece(name,color,head){
  const g=await load('fit/'+name+'.glb');const o=g.scene.clone(true);
  const k=head.box.min.y-head.feetY,grow=name.startsWith('hair')?1.07:name.startsWith('hat')?1.04:1;
  // grow hair and hats a touch around the head's centre so they sit just outside the skull
  o.scale.setScalar(k*grow);const ax=new THREE.Vector3(head.c.x,head.box.min.y,head.box.max.z);
  o.position.copy(ax).sub(head.c).multiplyScalar(grow).add(head.c);
  const col=new THREE.Color(color);
  // each piece's grey texture has its own brightness: scale the tint so it renders as the chosen colour
  const gain=texGain(g);
  o.traverse(m=>{if(m.isMesh){m.castShadow=true;m.material=m.material.clone();m.material.color.copy(col).multiplyScalar(gain);m.geometry=m.geometry.clone();
    // hats: don't draw the inside, so their ragged inner edge never shows under the brim
    if(name==='hat_wizard')m.material.side=THREE.FrontSide}});
  // our skull is a little taller than the drawn ones: grow hair / beanies until they clear its top and back
  if(name.startsWith('hair')||name.startsWith('hat')){o.updateMatrixWorld(true);const b=new THREE.Box3().setFromObject(o),c=head.c;
    const f=Math.max(1,(head.box.max.y+head.s.y*.04-c.y)/Math.max(1e-3,b.max.y-c.y),(c.z-(head.box.min.z-head.s.z*.04))/Math.max(1e-3,c.z-b.min.z));
    if(f>1){o.scale.multiplyScalar(f);o.position.sub(c).multiplyScalar(f).add(c)}}
  // a hat must not have the top of the skull poking through: lift it until its inside clears the crown
  if(name.startsWith('hat')){o.updateMatrixWorld(true);const v=new THREE.Vector3(),r=head.s.x*.14;let lo=1e9;
    o.traverse(m=>{if(!m.isMesh)return;const ps=m.geometry.attributes.position;for(let i=0;i<ps.count;i++){v.fromBufferAttribute(ps,i).applyMatrix4(m.matrixWorld);if(Math.abs(v.x-head.c.x)<r&&Math.abs(v.z-head.c.z)<r&&v.y>head.c.y)lo=Math.min(lo,v.y)}});
    const need=head.box.max.y+head.s.y*.02;if(lo<need)o.position.y+=need-lo}
  // drop bits that would sit inside the skull (hat linings, hair roots: hidden or flickering anyway)
  // and any hair hanging under the chin in front of the neck
  {o.updateMatrixWorld(true);const v=new THREE.Vector3(),c=head.c,hk=name.startsWith('hat')?1.15:1,rx=head.s.x*.5*(hk>1?.92*hk:.98),ry=head.s.y*.5*1.02*hk,rz=head.s.z*.5*1.02*hk;
    const isHair=name.startsWith('hair');
    // the hat's rim height: a low point of its back half; linings live just above it
    let rimY=-1e9;if(!isHair){const ys=[];o.traverse(m=>{if(!m.isMesh)return;const ps=m.geometry.attributes.position;for(let i=0;i<ps.count;i++){v.fromBufferAttribute(ps,i).applyMatrix4(m.matrixWorld);if(v.z<c.z)ys.push(v.y)}});ys.sort((a,b)=>a-b);
      if(ys.length){const lo=ys[Math.floor(ys.length*.04)],hi=ys[ys.length-1];rimY=lo+(hi-lo)*.22}}
    // the wizard hat's brim: the height where the hat is widest
    let brimY=-1e9;if(name==='hat_wizard'){const hb=new THREE.Box3().setFromObject(o),mid=(hb.min.y+hb.max.y)/2;let w=0;o.traverse(m=>{if(!m.isMesh)return;const ps=m.geometry.attributes.position;for(let i=0;i<ps.count;i++){v.fromBufferAttribute(ps,i).applyMatrix4(m.matrixWorld);if(v.y>mid)continue;const r=Math.hypot(v.x-c.x,v.z-c.z);if(r>w){w=r;brimY=v.y}}})}
    o.traverse(m=>{if(!m.isMesh)return;const G=m.geometry,ps=G.attributes.position,ix=G.index,keep=[];
      for(let t=0;t<ix.count;t+=3){v.set(0,0,0);for(let k=0;k<3;k++){const w=new THREE.Vector3().fromBufferAttribute(ps,ix.getX(t+k)).applyMatrix4(m.matrixWorld);v.add(w)}v.multiplyScalar(1/3);
        const e=((v.x-c.x)/rx)**2+((v.y-c.y)/ry)**2+((v.z-c.z)/rz)**2;
        if(name==='hat_wizard'&&v.y<brimY-head.s.y*.02&&Math.hypot(v.x-c.x,v.z-c.z)<head.s.x*.62)continue;
        if(isHair&&v.y<head.box.min.y+head.s.y*.12&&v.z>c.z-head.s.z*.1&&Math.abs(v.x-c.x)<head.s.x*.4)continue;
        keep.push(ix.getX(t),ix.getX(t+1),ix.getX(t+2))}
      G.setIndex(keep)})}
  o.name=name;o.updateMatrixWorld(true);return o}
// with a hat on, hide only the hair that would sit inside the hat or poke up through it
function tuckHair(hair,hat){
  hat.updateMatrixWorld(true);hair.updateMatrixWorld(true);
  const hb=new THREE.Box3().setFromObject(hat),c=hb.getCenter(new THREE.Vector3()),v=new THREE.Vector3();
  // the hat's rim: lowest point of its back half (a cap's brim sits lower at the front)
  const ys=[];hat.traverse(m=>{if(!m.isMesh)return;const ps=m.geometry.attributes.position;for(let i=0;i<ps.count;i++){v.fromBufferAttribute(ps,i).applyMatrix4(m.matrixWorld);if(v.z<c.z)ys.push(v.y)}});
  ys.sort((a,b)=>a-b);let rim=ys.length?ys[Math.floor(ys.length*.04)]:hb.min.y;
  rim+=(hb.max.y-hb.min.y)*.08;
  hair.traverse(m=>{if(!m.isMesh)return;const G=m.geometry,ps=G.attributes.position,ix=G.index,keep=[];
    for(let t=0;t<ix.count;t+=3){let y=0;for(let k=0;k<3;k++)y+=v.fromBufferAttribute(ps,ix.getX(t+k)).applyMatrix4(m.matrixWorld).y;
      if(y/3<rim)keep.push(ix.getX(t),ix.getX(t+1),ix.getX(t+2))}
    G.setIndex(keep)})}

export async function buildAvatar(look0={}){
  const look={...AV_DEFAULT,...look0};
  const group=new THREE.Group();let hairPts=null,body=null,mixer=null,acts={},cur=null,headBone=null,I=null,pieces=new THREE.Group();
  const canvas=document.createElement('canvas');let tex=null;
  async function setBody(top){
    I=await analyseBody(top);
    if(body){group.remove(body);}
    body=skelClone(I.g.scene);let sk=null;body.traverse(o=>{if(o.isSkinnedMesh){sk=o;o.castShadow=true;o.frustumCulled=false}if(o.isBone&&o.name==='Head')headBone=o});
    tex=new THREE.CanvasTexture(canvas);tex.flipY=false;tex.colorSpace=THREE.SRGBColorSpace;tex.anisotropy=4;
    sk.material=sk.material.clone();sk.material.map=tex;sk.material.side=THREE.DoubleSide;
    group.add(body);mixer=new THREE.AnimationMixer(body);acts={};I.g.animations.forEach(c=>acts[c.name]=mixer.clipAction(c));cur=null;
    // pieces ride on the head bone: convert the bind-pose placement into head-bone space
    // work in the body's own space, whatever way the avatar is turned right now
    const gp=group.position.clone(),gr=group.rotation.clone(),gs=group.scale.clone();group.position.set(0,0,0);group.rotation.set(0,0,0);group.scale.set(1,1,1);
    group.updateMatrixWorld(true);headBone.add(pieces);
    const inv=new THREE.Matrix4().copy(headBone.matrixWorld).invert();pieces.matrix.copy(inv);pieces.matrix.decompose(pieces.position,pieces.quaternion,pieces.scale);
    group.position.copy(gp);group.rotation.copy(gr);group.scale.copy(gs);group.updateMatrixWorld(true);
  }
  async function setPieces(){
    const has=k=>look[k]&&look[k]!=='none';
    const [hair,hat,acc]=await Promise.all([has('hair')&&makePiece(look.hair,look.hairColor,I.head),has('hat')&&makePiece(look.hat,look.hatColor,I.head),has('acc')&&makePiece(look.acc,look.accColor,I.head)]);
    // "hat hair": short styles hide under a hat (the scalp under the brim stays hair-coloured);
    // long styles keep what hangs below the hat
    let hairShown=hair;
    if(hair&&hat){hat.scale.multiplyScalar(1.05);hat.updateMatrixWorld(true);if(['hair_short','hair_curly','hair_pony'].includes(look.hair))hairShown=null;else tuckHair(hair,hat)}
    hairPts=null;if(hair){hairPts=new Map();const cell=I.head.s.x*.1,v=new THREE.Vector3();hair.updateMatrixWorld(true);
      hair.traverse(m=>{if(!m.isMesh)return;const ps=m.geometry.attributes.position,ix=m.geometry.index;for(let t=0;t<ix.count;t++){v.fromBufferAttribute(ps,ix.getX(t)).applyMatrix4(m.matrixWorld);
        const k=((v.x/cell|0)+500)*1e6+((v.y/cell|0)+500)*1e3+((v.z/cell|0)+500);let L=hairPts.get(k);if(!L)hairPts.set(k,L=[]);L.push(v.x,v.y,v.z)}})}
    if(hair&&!hairShown)hairPts=null;
    pieces.clear();[hairShown,hat,acc].forEach(o=>o&&pieces.add(o));
  }
  function repaint(){paintBody(I,look,canvas,hairPts);tex.needsUpdate=true}
  await setBody(look.top);await setPieces();repaint();
  const api={group,look,
    play(name,ts=1){const a=acts[name]||acts.walk;if(!a)return;if(cur!==a){a.reset().play();if(cur)cur.crossFadeTo(a,.25,false);cur=a}a.timeScale=ts},
    update(dt){mixer&&mixer.update(dt)},
    async setLook(n){const old={...look};Object.assign(look,n);
      if(n.top&&n.top!==old.top){const playing=cur&&Object.keys(acts).find(k=>acts[k]===cur);await setBody(look.top);if(playing)api.play(playing)}
      if(['hair','hat','acc','hairColor','hatColor','accColor','top'].some(k=>n[k]!==undefined&&n[k]!==old[k]))await setPieces();
      repaint()},
    textureCanvas:canvas,_dbg:()=>({head:I.head,pieces,headBone})};
  api.play('pose');
  return api;
}
