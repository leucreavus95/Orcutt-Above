/* ================================================================
   ROUND SHADOWS: on Chromebooks and on every computer that doesn't
   reach 60 pictures a second, a soft circle on the ground stands in
   for each detailed shadow (Albert, Dec 23). People and monsters
   bring their own (blob in realm3d.html, realm-crowd.js). The ones
   for trees, rocks, houses, chests and wild animals are here: all of
   them together are one draw call.
   things(add): calls add(x, z, half its width, half its depth, how it
   is turned) for whatever stands near the student. movers(add): the
   same for what walks about.
   ================================================================ */
import * as THREE from './three.module.min.js';
const MOST=260,MOVING=6,LIFT=.05,ANEW=5;   // ANEW: metres the student walks before the circles are laid out again
// fuller in the middle than the circles under people, so it still shows around a trunk or a wall
export const softCircle=()=>{const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d'),g=x.createRadialGradient(32,32,2,32,32,31);g.addColorStop(0,'rgba(0,0,0,.52)');g.addColorStop(.6,'rgba(0,0,0,.4)');g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.fillRect(0,0,64,64);return new THREE.CanvasTexture(c)};
export function makeRounds({scene,me,heightAt,things,movers}){
  const mat=new THREE.MeshBasicMaterial({map:softCircle(),transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}),geo=new THREE.PlaneGeometry(2,2).rotateX(-Math.PI/2);
  const O=new THREE.Object3D(),up=new THREE.Vector3(0,1,0),lie=new THREE.Vector3(),turn=new THREE.Quaternion();
  const layer=n=>{const m=new THREE.InstancedMesh(geo,mat,n);m.count=0;m.frustumCulled=false;m.visible=false;m.renderOrder=1;scene.add(m);return m},still=layer(MOST),moving=layer(MOVING);
  // a circle lies flat on the slope it is on
  const put=m=>(x,z,w,d=w,rot=0)=>{if(m.count>=m.instanceMatrix.count)return;const r=Math.max(.3,Math.min(w,d)*.6);
    lie.set(heightAt(x-r,z)-heightAt(x+r,z),2*r,heightAt(x,z-r)-heightAt(x,z+r)).normalize();O.quaternion.setFromUnitVectors(up,lie).multiply(turn.setFromAxisAngle(up,rot));
    O.position.set(x,heightAt(x,z)+LIFT,z);O.scale.set(w,1,d);O.updateMatrix();m.setMatrixAt(m.count++,O.matrix)};
  const putStill=put(still),putMoving=put(moving);let at=null,when=0;
  return{still,moving,
    step(now,on){still.visible=on;moving.visible=on;if(!on){at=null;return}
      // laid out again after a few steps, and now and then for what was cut, opened or built meanwhile
      if(!at||now-when>2500||Math.hypot(at[0]-me.x,at[1]-me.z)>ANEW){at=[me.x,me.z];when=now;still.count=0;things(putStill);still.instanceMatrix.needsUpdate=true}
      moving.count=0;movers(putMoving);moving.visible=moving.count>0;if(moving.count)moving.instanceMatrix.needsUpdate=true}}}
