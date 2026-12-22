/* Draws the Recess Rumble crowd: real student figures in random looks, each standing, clapping and cheering, on one see-through picture.
   Run in the browser from the site's root (it needs student.js loaded first): const c=await(await import('./tools/rumble/crowd.js')).crowd();
   Save the canvas it gives back as art/rumble/crowd.webp. Columns are people, rows are poses. */
import * as THREE from '../../three.module.min.js';
import {makeStudent} from '../../student3d.js';
import * as K from '../../rumble-pose.js';
export const COLS=16,ROWS=4,W=128,H=176;
export async function crowd(rand,lookOf){
  const st=await makeStudent(),S=new THREE.Scene(),P=K.newPose(),R=new THREE.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true});
  R.setSize(W*2,H*2,false);S.add(st.root,new THREE.HemisphereLight('#eef6ff','#8a8f9a',2.2));const d=new THREE.DirectionalLight('#fff3da',2.2);d.position.set(1.2,3,2.2);S.add(d);
  const h=1.22,w=h*W/H,cam=new THREE.OrthographicCamera(-w/2,w/2,h-.02,-.02,.1,10);cam.position.set(0,0,4);cam.rotation.x=0;
  const cv=document.createElement('canvas');cv.width=W*COLS;cv.height=H*ROWS;const x=cv.getContext('2d');x.imageSmoothingQuality='high';
  for(let i=0;i<COLS;i++){const l=lookOf(rand(i%2?'f':'m'));if(['wings','backpack'].includes(l.extra&&l.extra.m))l.extra=null;await st.set(l);st.root.rotation.y=(i%5-2)*.12;
    [()=>K.run(P,{v:0,ph:0,t:i}),()=>K.clap(P,i*.13),()=>K.cheer(P,.22,1),()=>K.cheer(P,.2+i*.05,i%3?2:0)].forEach((f,j)=>{f();K.put(P,st.bones);R.render(S,cam);x.drawImage(R.domElement,i*W,j*H,W,H)})}
  return cv}
