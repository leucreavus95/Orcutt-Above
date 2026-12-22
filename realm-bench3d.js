/* The piece in the middle of the crafting screen (realm-craft.js), in 3D. It turns slowly, and a finger or
   the mouse can turn it. One canvas is kept for all pieces, because the screen draws itself again after every tap. */
import * as THREE from './three.module.min.js';
import {pieceModel} from './realm-forge.js?v=202612221942';
const CALM=matchMedia('(prefers-reduced-motion:reduce)').matches,TILT=.62;
let R=null,host=null,key='',piece=null,turn=.5,grab=null,last=0,running=false;
function setup(){const cv=document.createElement('canvas');cv.setAttribute('aria-hidden','true');
  const r=new THREE.WebGLRenderer({canvas:cv,alpha:true,antialias:true}),scene=new THREE.Scene(),cam=new THREE.PerspectiveCamera(28,1,.05,20),tilt=new THREE.Group(),spin=new THREE.Group();
  r.setPixelRatio(Math.min(2,devicePixelRatio||1));tilt.add(spin);scene.add(tilt,new THREE.HemisphereLight('#ffffff','#5a4a78',2));
  const sun=(c,k,x,y,z)=>{const l=new THREE.DirectionalLight(c,k);l.position.set(x,y,z);scene.add(l)};sun('#fff3dc',2.6,1.5,2.5,2.5);sun('#9fc4ff',1.6,-2.5,1,-2);
  cv.addEventListener('pointerdown',e=>{grab=e.clientX;try{cv.setPointerCapture(e.pointerId)}catch(_){}});
  cv.addEventListener('pointermove',e=>{if(grab!=null){turn+=(e.clientX-grab)*.012;grab=e.clientX}});for(const n of['pointerup','pointercancel'])cv.addEventListener(n,()=>grab=null);
  return{cv,r,scene,cam,spin,w:0,h:0}}
const mat=(c,o)=>new THREE.MeshPhongMaterial({color:c,shininess:55,specular:'#55506a',...o});
function build(o){if(piece){R.spin.remove(piece.g);piece.parts.forEach(p=>p.q.geometry.dispose());Object.values(piece.mats).forEach(m=>m.dispose())}
  // chest, gloves and legs lie on the bench in the crafting scene. Here they stand up
  piece=pieceModel(o,mat);if(o.s>=8&&o.s<=10)piece.g.rotation.x=Math.PI/2;const b=new THREE.Box3().setFromObject(piece.g),c=b.getCenter(new THREE.Vector3());piece.g.position.sub(c);
  piece.size=b.getSize(new THREE.Vector3()).length()/2;R.spin.add(piece.g)}
function frame(t){if(!host||!host.isConnected){running=false;grab=null;return}
  const dt=Math.min(.05,(t-last)/1000||0);last=t;if(grab==null&&!CALM)turn+=dt*.45;
  const w=host.clientWidth,h=host.clientHeight;
  if(w&&h){if(w!==R.w||h!==R.h){R.w=w;R.h=h;R.r.setSize(w,h,false);R.cam.aspect=w/h;R.cam.updateProjectionMatrix()}
    const half=Math.tan(R.cam.fov*Math.PI/360);R.cam.position.z=piece.size*1.02/(half*Math.min(1,R.cam.aspect));R.spin.rotation.y=turn;R.spin.parent.rotation.x=key.startsWith('{"s":6')?TILT:.3;R.r.render(R.scene,R.cam)}
  requestAnimationFrame(frame)}
export function showPiece(el,o){R=R||setup();const k=JSON.stringify(o);if(k!==key){build(o);key=k}host=el;el.replaceChildren(R.cv);if(!running){running=true;requestAnimationFrame(frame)}}
