// Swappable faces for the shared student body. Eyes, eyebrows and mouths are painted layers on one thin sheet that follows the head;
// noses are small raised shapes grown out of the head surface, so they join the skin without an edge. Everything sits on the Head bone.
// Positions use the pixels of the front picture: 1024 px = .36 body heights, centred on x 0, y .875.
import pics from './student-facepics.js?v=202612251036';
const PX=.36/1024,X0=274,Y0=380,X1=750,Y1=830,W=952,H=900,px=x=>(x-512)*PX,py=y=>.875-(y-512)*PX;
// bumps: [x, y, half width, reach up, reach down, height]; holes: [x, y, half width, half height]
const NOSE={
  A:{b:[[512,669,42,50,36,29]]},
  B:{b:[[512,642,34,104,70,12],[512,678,34,50,30,25],[490,684,20,24,18,12],[534,684,20,24,18,12]]},
  C:{b:[[512,667,38,56,34,25],[490,676,25,28,21,17],[534,676,25,28,21,17]],h:[[497,687,6.5,3.6],[527,687,6.5,3.6]]},
  D:{b:[[512,648,31,40,26,23],[497,654,17,19,16,11],[527,654,17,19,16,11]],h:[[501,661,5.5,3.6],[523,661,5.5,3.6]]},
  E:{b:[[512,648,27,100,62,13],[512,685,27,56,23,27]]},
  F:{b:[[512,663,31,38,26,23]],h:[[503,676,4.6,2.8],[521,676,4.6,2.8]]},
  G:{b:[[512,668,42,54,32,26],[478,677,30,28,21,19],[546,677,30,28,21,19]],h:[[492,688,8,3.8],[532,688,8,3.8]]},
  H:{b:[[512,650,31,31,31,33]]},
  I:{b:[[512,636,27,116,66,14],[512,688,29,64,25,27]],h:[[503,701,4.6,2.8],[521,701,4.6,2.8]]},
  J:{b:[[512,612,25,64,62,19],[512,650,27,84,46,15],[512,684,30,46,24,25],[493,690,17,18,14,11],[531,690,17,18,14,11]]},
  K:{b:[[512,664,21,74,26,35],[512,640,25,96,44,9]],h:[[504,679,4.2,2.6],[520,679,4.2,2.6]]},
  L:{b:[[512,632,38,104,74,15],[512,675,43,54,31,27],[483,683,25,25,19,15],[541,683,25,25,19,15]],h:[[495,692,7,3.6],[529,692,7,3.6]]}};
// the painted layers, shared by every face on the page; facePics(look) fetches the ones a look needs, before its turn to be drawn
const load={},// unpacked beside the page: at its first drawing a picture would stop it for a moment
  pic=(id,part)=>load[id+part]??=fetch(pics[id][part][2]).then(r=>r.blob()).then(b=>createImageBitmap(b)).catch(()=>new Promise((a,b)=>{const i=new Image();i.onload=()=>a(i);i.onerror=e=>{delete load[id+part];b(e)};i.src=pics[id][part][2]})),has=(id,part)=>id&&pics[id]&&pics[id][part]?pic(id,part):null;
export const facePics=l=>Promise.all([['eyes','eyes'],['eyes','iris'],['brows','brows'],['mouth','mouth'],['marks','marks'],['beard','beard']].map(([k,part])=>has(l[k],part)));
const LINE='ABCEIM';  // mouths that are a single closed line
// The shape of the head and the paint of the bare body are the same for every student: worked out once, shared by all on the page
const edges={},same=new Map(),once=(k,f)=>{if(!same.has(k))same.set(k,f());return same.get(k)};
export async function makeFace(THREE,skin,head){
  // the front of the head, read from the body in its rest pose
  const g=skin.geometry,P=g.attributes.position,N=g.attributes.normal,I=g.index.array,who=P.count+' '+I.length+' ';
  const cell=.01,key=(x,y)=>Math.floor(x/cell)*1000+Math.floor(y/cell),spots=()=>once(who+'spots',()=>{const tri=[];
    for(let i=0;i<I.length;i+=3){const t=[I[i],I[i+1],I[i+2]];if(t.every(k=>P.getZ(k)>.0&&P.getY(k)>.74&&Math.abs(P.getX(k))<.12))tri.push(t)}
    const bins=new Map();
    for(const t of tri){const xs=t.map(k=>P.getX(k)),ys=t.map(k=>P.getY(k));for(let a=Math.floor(Math.min(...xs)/cell);a<=Math.floor(Math.max(...xs)/cell);a++)for(let b=Math.floor(Math.min(...ys)/cell);b<=Math.floor(Math.max(...ys)/cell);b++){const k=a*1000+b;if(!bins.has(k))bins.set(k,[]);bins.get(k).push(t)}}
    return bins});
  const at=(x,y)=>{let best=null;for(const[a,b,c]of spots().get(key(x,y))||[]){const ax=P.getX(a),ay=P.getY(a),bx=P.getX(b)-ax,by=P.getY(b)-ay,cx=P.getX(c)-ax,cy=P.getY(c)-ay,d=bx*cy-cx*by;if(Math.abs(d)<1e-12)continue;
    const u=((x-ax)*cy-cx*(y-ay))/d,v=(bx*(y-ay)-(x-ax)*by)/d,w=1-u-v;if(u<-1e-4||v<-1e-4||w<-1e-4)continue;const m=q=>w*q(a)+u*q(b)+v*q(c),z=m(k=>P.getZ(k));if(!best||z>best[0])best=[z,m(k=>N.getX(k)),m(k=>N.getY(k)),m(k=>N.getZ(k))]}return best};
  // a net of points laid over the head; keep(x,y) says which squares to draw
  const net=(x0,x1,y0,y1,s,fn)=>{const nx=Math.round((x1-x0)/s),ny=Math.round((y1-y0)/s),pos=[],nor=[],uv=[],col=[],ok=[],ix=[];
    for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){const u=x0+i*(x1-x0)/nx,v=y0+j*(y1-y0)/ny,b=at(px(u),py(v))||[0,0,0,1],q=fn(u,v,b);ok.push(q.keep&&b[0]>0);pos.push(px(u),py(v),q.z);nor.push(...q.n);uv.push((u-X0)/(X1-X0),1-(v-Y0)/(Y1-Y0));col.push(q.c,q.c*(q.c<1?.86:1),q.c*(q.c<1?.8:1))}
    for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const a=j*(nx+1)+i,b=a+1,c=a+nx+1,d=c+1;if([a,b,c,d].some(k=>ok[k]))ix.push(a,c,b,b,c,d)}
    const o=new THREE.BufferGeometry();o.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));o.setAttribute('normal',new THREE.Float32BufferAttribute(nor,3));o.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));o.setAttribute('color',new THREE.Float32BufferAttribute(col,3));o.setIndex(ix);return o};
  const boneAt=new THREE.Matrix4().copy(skin.skeleton.boneInverses[skin.skeleton.bones.indexOf(head)]).multiply(skin.bindMatrix);  // rest pose -> head bone
  const hang=(o)=>{o.matrixAutoUpdate=false;o.matrix.copy(boneAt);o.frustumCulled=false;head.add(o);return o};
  const can=document.createElement('canvas');can.width=W;can.height=H;const cx=can.getContext('2d'),tex=new THREE.CanvasTexture(can);tex.colorSpace=THREE.SRGBColorSpace;tex.anisotropy=8;
  const sheet=hang(new THREE.Mesh(once(who+'sheet',()=>net(X0,X1,Y0,Y1,8,(u,v,b)=>({keep:1,z:b[0]+.0005,n:b.slice(1),c:1}))),new THREE.MeshStandardMaterial({map:tex,emissive:'#ffffff',emissiveMap:tex,emissiveIntensity:.14,transparent:true,depthWrite:false,roughness:.9,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2})));sheet.receiveShadow=true;sheet.renderOrder=1;
  const noses={},can2=document.createElement('canvas'),nx=(can2.width=W,can2.height=H,can2.getContext('2d')),dots=new THREE.CanvasTexture(can2),skinMat=new THREE.MeshStandardMaterial({map:dots,color:'#e9b892',roughness:.9,vertexColors:true,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1});
  const nose=id=>{if(!noses[id]){const{b,h=[]}=NOSE[id],hi=(u,v)=>{let s=0;for(const[x,y,w,up,dn,t]of b){const r=((u-x)/w)**2+((v-y)/(v<y?up:dn))**2;if(r<1)s+=(t*(1-r)**2)**2}return Math.sqrt(s)},
    dark=(u,v)=>h.reduce((m,[x,y,w,t])=>Math.max(m,Math.min(1,Math.max(0,(1.35-Math.hypot((u-x)/w,(v-y)/t))/.6))),0);
    const m=noses[id]=hang(new THREE.Mesh(once(who+'nose '+id,()=>net(440,584,532,716,2,(u,v,B)=>{const t=hi(u,v),d=dark(u,v),e=.75,sx=(hi(u+e,v)-hi(u-e,v))/(2*e),sy=-(hi(u,v+e)-hi(u,v-e))/(2*e),nz=Math.max(.3,B[3]),n=new THREE.Vector3(B[1]/nz-sx,B[2]/nz-sy,1).normalize();return{keep:t>0,z:B[0]+t*PX-d*3*PX,n:n.toArray(),c:1-.6*d}})),skinMat));m.castShadow=m.receiveShadow=true}
    for(const k in noses)noses[k].visible=k===id};
  const tmp=document.createElement('canvas');tmp.width=W;tmp.height=H;const tx=tmp.getContext('2d');
  // grey layer x colour, scaled so the layer's usual grey gives exactly that colour
  const tinted=(im,[x,y],c,mid)=>{const k=new THREE.Color(c).getRGB({},THREE.SRGBColorSpace),s=255/mid;tx.globalCompositeOperation='source-over';const w=im.width,h=im.height;tx.clearRect(x,y,w,h);tx.drawImage(im,x,y);tx.globalCompositeOperation='multiply';tx.fillStyle=`rgb(${[k.r,k.g,k.b].map(v=>Math.min(255,Math.round(v*255*s)))})`;tx.fillRect(x,y,w,h);tx.globalCompositeOperation='destination-in';tx.drawImage(im,x,y);cx.drawImage(tmp,x,y,w,h,x,y,w,h)};
  // Eyebrows always stay clear of the eyes. The gap is measured from the pictures, so any new eyes or eyebrows are covered too.
  const GAP=32,edge=(im,[x,y],id,low)=>edges[id]??=(()=>{const w=Math.min(im.width,W-x),h=Math.min(im.height,H-y);tx.globalCompositeOperation='source-over';tx.clearRect(x,y,w,h);tx.drawImage(im,x,y);const d=tx.getImageData(x,y,w,h).data,o=new Array(W).fill(null);for(let i=0;i<w;i++)for(let k=0;k<h;k++){const j=low?h-1-k:k;if(d[(j*w+i)*4+3]>60){o[x+i]=y+j;break}}return o})();
  const lift=(e,b,eyes,brows)=>{const t=edge(e,pics[eyes].eyes,'e'+eyes),u=edge(b,pics[brows].brows,'b'+brows,true);let g=Infinity;for(let i=0;i<W;i++)if(t[i]!==null&&u[i]!==null)g=Math.min(g,t[i]-u[i]);return Math.max(0,GAP-g)};
  // skin tone: only the skin part of the body's paint is changed; the grey undershirt and its soft edge stay as they are
  const src=skin.material.map,im=src.image,bc=document.createElement('canvas');bc.width=im.width;bc.height=im.height;const bx=bc.getContext('2d',{willReadFrequently:true});bx.drawImage(im,0,0);
  const SKIN=[233,184,146],CLOTH=[180,185,192],{base,share}=once(who+'paint '+bc.width,()=>{const base=bx.getImageData(0,0,bc.width,bc.height),D=CLOTH.map((v,i)=>v-SKIN[i]),DD=D.reduce((a,v)=>a+v*v,0),share=new Float32Array(base.data.length/4);for(let i=0;i<share.length;i++){let q=0;for(let k=0;k<3;k++)q+=(base.data[i*4+k]-SKIN[k])*D[k];share[i]=1-Math.min(1,Math.max(0,q/DD))}return{base,share}}),body=new THREE.CanvasTexture(bc);body.flipY=src.flipY;body.colorSpace=src.colorSpace;body.channel=src.channel;body.wrapS=src.wrapS;body.wrapT=src.wrapT;body.anisotropy=8;skin.material.map=body;skin.material.needsUpdate=true;
  let toned='',dim=1,lumS=190;const lum=c=>{const k=new THREE.Color(c).getRGB({},THREE.SRGBColorSpace);return(.3*k.r+.59*k.g+.11*k.b)*255};const tone=async(c,wait)=>{if(c===toned)return;const k=new THREE.Color(c).getRGB({},THREE.SRGBColorSpace),t=[k.r*255,k.g*255,k.b*255],p=new Uint8ClampedArray(base.data),r=t[0]-SKIN[0],g=t[1]-SKIN[1],b=t[2]-SKIN[2];for(let i=0,j=0;i<share.length;i++,j+=4){if(wait&&i&&!(i&262143)&&await wait())return;const s=share[i];if(s>0){p[j]+=r*s;p[j+1]+=g*s;p[j+2]+=b*s}}toned=c;bx.putImageData(new ImageData(p,bc.width,bc.height),0,0);body.needsUpdate=true;skinMat.color.set(c);lumS=lum(c);dim=Math.min(1,lumS/150)**1.7};
  // eyebrows too close to the skin's own brightness are darkened, so they never fade into it
  const browInk=c=>{const l=lum(c);if(Math.abs(l-lumS)>=34)return c;const k=new THREE.Color(c).getRGB({},THREE.SRGBColorSpace),f=Math.min(1,lumS*.4/l);return new THREE.Color().setRGB(k.r*f,k.g*f,k.b*f,THREE.SRGBColorSpace)};
  // Details go on under the eyes: 'skin' ones deepen the skin colour, 'light' ones lighten it, 'paint' ones keep their own colours.
  // The nose carries the freckles too, so they run across it.
  const detail=(im,[x,y,,how],c)=>{if(how==='skin')tinted(im,[x,y],c,255);else if(how==='light')tinted(im,[x,y],new THREE.Color(c).lerp(new THREE.Color('#fbe6d8'),.6),255);else cx.drawImage(im,x,y);if(how==='skin')nx.drawImage(im,x,y)};
  let turn=0;
  return{sheet,noses,skin:skinMat,async set({eyes,brows,mouth,nose:n,iris,hair,tone:c,marks,beard},pause){const my=++turn,[e,i,b,m,k,st]=await Promise.all([pic(eyes,'eyes'),has(eyes,'iris'),pic(brows,'brows'),pic(mouth,'mouth'),has(marks,'marks'),has(beard,'beard')]);if(my!==turn)return;
    // pause: see student3d.js. A newer look that arrives meanwhile starts over by itself
    const wait=async()=>{await pause();return my!==turn};
    nose(n);if(pause&&await wait())return;if(pause){await tone(c,wait);if(await wait())return}else tone(c);cx.clearRect(0,0,W,H);nx.fillStyle='#fff';nx.fillRect(0,0,W,H);if(k)detail(k,pics[marks].marks,c);dots.needsUpdate=true;if(st)tinted(st,pics[beard].beard,browInk(hair),255);if(pause&&await wait())return;
    cx.drawImage(e,...pics[eyes].eyes.slice(0,2));if(i)tinted(i,pics[eyes].iris,iris,150);if(LINE.includes(mouth)){const v=Math.round(255*dim),h=`#${v.toString(16).padStart(2,'0').repeat(3)}`;tinted(m,pics[mouth].mouth,h,255)}else cx.drawImage(m,...pics[mouth].mouth.slice(0,2));const[ox,oy]=pics[brows].brows;tinted(b,[ox,oy-lift(e,b,eyes,brows)],browInk(hair),205);tex.needsUpdate=true}}}
