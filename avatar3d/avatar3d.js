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
  const hb=new THREE.Box3();for(let i=0;i<N;i++)if(wHead[i]>.6)hb.expandByPoint(v.set(P[i*3],P[i*3+1],P[i*3+2]));
  const head={box:hb,c:hb.getCenter(new THREE.Vector3()),s:hb.getSize(new THREE.Vector3())};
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
function paintBody(I,look,canvas){
  const {orig,cls,lum,ref,TW,TH}=I;canvas.width=TW;canvas.height=TH;const x=canvas.getContext('2d');
  const out=x.createImageData(TW,TH),o=out.data,od=orig.data;
  const T=[null,hexRGB(look.skin),hexRGB(look.topColor),hexRGB(look.bottomColor),hexRGB(look.shoeColor)];
  for(let q=0,p=0;q<TW*TH;q++,p+=4){const k=cls[q];if(!k){o[p]=od[p];o[p+1]=od[p+1];o[p+2]=od[p+2];o[p+3]=255;continue}
    // keep the painted shading: brightness relative to the region's average, softened a little
    let s=lum[q]/ref[k];s=1+(s-1)*(k===1?.9:.75);const t=T[k];
    o[p]=Math.min(255,t[0]*s);o[p+1]=Math.min(255,t[1]*s);o[p+2]=Math.min(255,t[2]*s);o[p+3]=255}
  x.putImageData(out,0,0);
  // under any hairstyle, colour the scalp like the hair so gaps in the hair never look bald
  if(look.hair&&look.hair!=='none'){const {headTris,P,uv,head}=I,fw=head.s.x*.82,fy1=head.box.min.y+head.s.y*.40+fw/2,browY=fy1-fw*150/512;
    x.fillStyle=shadeHex(look.hairColor,-.22);x.strokeStyle=x.fillStyle;x.lineWidth=2;
    for(let t=0;t<headTris.length;t+=3){const a=headTris[t],b=headTris[t+1],c=headTris[t+2];
      const cx=(P[a*3]+P[b*3]+P[c*3])/3,cy=(P[a*3+1]+P[b*3+1]+P[c*3+1])/3,cz=(P[a*3+2]+P[b*3+2]+P[c*3+2])/3;
      if(Math.abs(cx-head.c.x)>head.s.x*.39)continue; // ears stay skin
      const front=cz>head.c.z+head.s.z*.1,line=front?browY+fw*.11:head.box.min.y+head.s.y*(cz<head.c.z-head.s.z*.1?.28:.34);
      if(cy<line)continue;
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
// how each kind of piece sits on the head: width as a share of head width, and where its
// bottom (or centre) goes, as a share of head height from the top of the head
export const FIT={
  hair_short:{w:1.1,top:.07,d:1.3,back:.05},hair_long:{w:1.1,top:.06,d:1.3,back:.06},hair_curly:{w:1.2,top:.12,d:1.2},hair_pony:{w:1.1,top:.06,d:1.28,back:.04},
  hat_beanie:{w:1.12,bottom:.50},hat_cap:{w:1.02,bottom:.47,depth:1},hat_wizard:{w:1.3,bottom:.36},
  acc_glasses:{w:.9,centerY:.6,front:-.04},acc_headphones:{w:1.22,centerY:.55}};
async function makePiece(name,color,head,withHat){
  const g=await load('parts/'+name+'.glb');const F0=FIT[name]||{};
  // some pieces were modelled turned; spin them to face forward inside a wrapper
  const o=new THREE.Group(),inner=g.scene.clone(true);inner.rotation.y=F0.yaw||0;o.add(inner);o.updateMatrixWorld(true);
  const b=new THREE.Box3().setFromObject(o),s=b.getSize(new THREE.Vector3()),c=b.getCenter(new THREE.Vector3());
  const F=FIT[name]||{w:1.1,top:.05};let w=head.s.x*F.w*(withHat&&name.startsWith('hat')?1.06:1);
  const isHair=name.startsWith('hair');
  let sc=F.depth?w/Math.max(s.x,s.z*.62):w/s.x;
  if(isHair||name==='hat_beanie')sc=Math.max(sc,head.s.z*(F.d||1.14)/s.z);
  o.scale.setScalar(sc);
  const top=head.box.max.y;let y;
  if(F.top!=null)y=top+head.s.y*F.top-b.max.y*sc;else if(F.bottom!=null)y=top-head.s.y*F.bottom-b.min.y*sc;else y=top-head.s.y*F.centerY-c.y*sc;
  let z=head.c.z-c.z*sc-(F.back||0)*head.s.z;if(F.front!=null)z=head.box.max.z+head.s.z*F.front-b.max.z*sc;
  o.position.set(head.c.x-c.x*sc,y,z);
  // hair must never cover the face: drop any hair in front of the face below the eyebrows
  if(isHair&&!window.__nocut){o.updateMatrixWorld(true);const fw=head.s.x*.82,cx=head.c.x,fy1=head.box.min.y+head.s.y*.40+fw/2,browY=fy1-fw*150/512,frontZ=head.c.z+head.s.z*.18,v=new THREE.Vector3();
    o.traverse(m=>{if(!m.isMesh)return;const G=m.geometry.clone(),ps=G.attributes.position,ix=G.index,keep=[];
      for(let t=0;t<ix.count;t+=3){let cut=0;for(let k=0;k<3;k++){v.fromBufferAttribute(ps,ix.getX(t+k)).applyMatrix4(m.matrixWorld);if(v.z>frontZ&&v.y<browY&&v.y>head.box.min.y+head.s.y*.04&&Math.abs(v.x-cx)<fw*.46)cut++}
        if(cut<2)keep.push(ix.getX(t),ix.getX(t+1),ix.getX(t+2))}
      G.setIndex(keep);m.geometry=G})}
  const col=new THREE.Color(color);
  o.traverse(m=>{if(m.isMesh){m.castShadow=true;m.material=m.material.clone();
    // pieces are modelled light grey: tint them, brighten so the chosen colour reads true
    m.material.color.copy(col).multiplyScalar(name.startsWith('hair')?1.55:1.12)}});
  o.name=name;return o;
}

export async function buildAvatar(look0={}){
  const look={...AV_DEFAULT,...look0};
  const group=new THREE.Group();let body=null,mixer=null,acts={},cur=null,headBone=null,I=null,pieces=new THREE.Group();
  const canvas=document.createElement('canvas');let tex=null;
  async function setBody(top){
    I=await analyseBody(top);
    if(body){group.remove(body);}
    body=skelClone(I.g.scene);let sk=null;body.traverse(o=>{if(o.isSkinnedMesh){sk=o;o.castShadow=true;o.frustumCulled=false}if(o.isBone&&o.name==='Head')headBone=o});
    tex=new THREE.CanvasTexture(canvas);tex.flipY=false;tex.colorSpace=THREE.SRGBColorSpace;tex.anisotropy=4;
    sk.material=sk.material.clone();sk.material.map=tex;
    group.add(body);mixer=new THREE.AnimationMixer(body);acts={};I.g.animations.forEach(c=>acts[c.name]=mixer.clipAction(c));cur=null;
    // pieces ride on the head bone: convert the bind-pose placement into head-bone space
    body.updateMatrixWorld(true);headBone.add(pieces);
    const inv=new THREE.Matrix4().copy(headBone.matrixWorld).invert();pieces.matrix.copy(inv);pieces.matrix.decompose(pieces.position,pieces.quaternion,pieces.scale);
  }
  async function setPieces(){
    pieces.clear();const hasHat=look.hat&&look.hat!=='none';
    const list=[];if(look.hair&&look.hair!=='none'&&!(hasHat&&look.hat==='hat_beanie'&&look.hair!=='hair_long'&&look.hair!=='hair_pony'))list.push([look.hair,look.hairColor]);
    if(hasHat)list.push([look.hat,look.hatColor]);if(look.acc&&look.acc!=='none')list.push([look.acc,look.accColor]);
    const made=await Promise.all(list.map(([n,c])=>makePiece(n,c,I.head,hasHat)));made.forEach(o=>pieces.add(o));
  }
  function repaint(){paintBody(I,look,canvas);tex.needsUpdate=true}
  await setBody(look.top);repaint();await setPieces();
  const api={group,look,
    play(name,ts=1){const a=acts[name]||acts.walk;if(!a)return;if(cur!==a){a.reset().play();if(cur)cur.crossFadeTo(a,.25,false);cur=a}a.timeScale=ts},
    update(dt){mixer&&mixer.update(dt)},
    async setLook(n){const old={...look};Object.assign(look,n);
      if(n.top&&n.top!==old.top){const playing=cur&&Object.keys(acts).find(k=>acts[k]===cur);await setBody(look.top);if(playing)api.play(playing)}
      repaint();
      if(['hair','hat','acc','hairColor','hatColor','accColor','top'].some(k=>n[k]!==undefined&&n[k]!==old[k]))await setPieces()},
    textureCanvas:canvas,_dbg:()=>({head:I.head,pieces,headBone})};
  api.play('pose');
  return api;
}
