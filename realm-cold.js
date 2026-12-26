/* ================================================================
   REALM COLD: the winter of Frostfall. A bar of warmth, snow driven
   past the student, and a white veil over everything far away. The veil
   is the picture of realm-dark.js in white, so it costs no light in the
   3D scene. Used by the camps and the lost patrol (realm-camps.js).
   ================================================================ */
import {darkOf} from './realm-dark.js?v=202612261132';
const WHITE='228,238,248';
export function coldOf(A){if(A.cold)return A.cold;const{THREE,scene,me}=A,veil=A.camera?darkOf(A):null,says={};let box=null,snow=null,o=null;
  function make(){const st=document.createElement('style');st.textContent='.cold{position:absolute;left:50%;top:max(9%,62px);transform:translateX(-50%);width:200px;text-align:center;font:700 13px system-ui,sans-serif;text-shadow:0 1px 3px #000}.cold b{display:inline-block;padding:2px 10px;border-radius:8px;background:rgba(12,16,28,.78)}.cold u{display:block;height:11px;margin-top:4px;border-radius:6px;background:rgba(10,16,30,.75);border:1px solid rgba(255,255,255,.55);overflow:hidden}.cold i{display:block;height:100%}';document.head.appendChild(st);
    box=document.createElement('div');box.className='cold hudbar';box.innerHTML='<b></b><u><i></i></u>';document.querySelector('.hud').appendChild(box);
    snow=new THREE.InstancedMesh(new THREE.BoxGeometry(1,.035,.035),new THREE.MeshBasicMaterial({color:'#ffffff',transparent:true,opacity:.75,depthWrite:false}),40);snow.frustumCulled=false;snow.renderOrder=3;scene.add(snow);o=new THREE.Object3D();
    snow.userData=Array.from({length:40},(_,i)=>[(i*37%40)/40,(i*53%40)/40,(i*71%40)/40,.7+(i%5)*.13])}
  /* who asks: 'camp' or 'ridge'. w: warmth, 0 to 1. see: how far the student sees, in metres, 0 for everything. wind: 0 to 1. lights: [x,y,z,radius]
     that shine through the snow. The one that asks is served until it calls off(). */
  function draw(who,now,{w,see,wind,lights,text}){if(!box)make();says[who]=1;const y=A.heightAt(me.x,me.z)+me.jy;
    box.style.display='';box.querySelector('b').textContent=text||(w<.35?'You are freezing! Find a fire':'Warmth');const i=box.querySelector('i');i.style.width=Math.max(0,w*100)+'%';i.style.background=w<.35?'linear-gradient(90deg,#3f7fd0,#9fd8ff)':'linear-gradient(90deg,#ff8a2a,#ffd76a)';
    // the colder the student, the closer the white comes
    const k=Math.max(see?.9:0,Math.max(0,.6-w)*1.25),r=see?see*(.75+.25*w):5+w*9;if(veil)veil.draw('cold '+who,k,[[me.x,y,me.z,r,1],...(lights||[]).map(q=>[q[0],q[1],q[2],q[3],.85])],[],WHITE);
    snow.visible=wind>.02;if(snow.visible){const t=now*.001;snow.count=Math.round(40*Math.min(1,.25+wind));snow.userData.forEach(([a,b,c,v],n)=>{const u=(a+t*(.35+wind*1.1)*v)%1;o.position.set(me.x+13-u*26,y+.2+b*4.6-u*1.1,me.z-9+c*18+Math.sin(t*2+n)*.3);o.rotation.set(0,.12,.05);o.scale.set(.25+wind*1.5,1,1);o.updateMatrix();snow.setMatrixAt(n,o.matrix)});snow.instanceMatrix.needsUpdate=true}}
  function off(who){if(!says[who])return;delete says[who];if(veil)veil.off('cold '+who);if(!Object.keys(says).length&&box){box.style.display='none';snow.visible=false}}
  return A.cold={draw,off}}

// the bowl's picture without its glow: iron with frost on it and gray, cold coals
let cold=null;function ashes(A,map){if(cold||!map?.image)return cold||map;const i=map.image,cv=document.createElement('canvas');cv.width=i.width;cv.height=i.height;const x=cv.getContext('2d',{willReadFrequently:true});x.drawImage(i,0,0);const d=x.getImageData(0,0,i.width,i.height),p=d.data;
  for(let k=0;k<p.length;k+=4){const l=p[k]*.35+p[k+1]*.45+p[k+2]*.2,hot=p[k]-p[k+2]>50,v=hot?70+l*.55:58+l*1.35;p[k]=v*.92;p[k+1]=v*.98;p[k+2]=v*1.08}
  x.putImageData(d,0,0);cold=new A.THREE.CanvasTexture(cv);cold.colorSpace=map.colorSpace;cold.flipY=map.flipY;cold.wrapS=map.wrapS;cold.wrapT=map.wrapT;cold.anisotropy=map.anisotropy;return cold}
/* an iron bowl on three legs. lit: whether it burns */
export function fireBowl(A,flame){const{THREE,mat}=A,g=new THREE.Group(),iron=mat('#3c4654',{flatShading:true}),G=(q,m,x,y,z)=>{const n=new THREE.Mesh(q,m);n.position.set(x,y,z);n.castShadow=n.receiveShadow=true;g.add(n);return n};
  let bowl=null,on=false;
  A.prop('camp-firestand',m=>{if(m){const mats=[A.propMat('camp-firestand-cold',{...m,map:ashes(A,m.map)}),A.propMat('camp-firestand',m,'',.55)];   // cold coals are gray
      bowl=new THREE.Mesh(A.partOf(m),mats[+on]);bowl.castShadow=bowl.receiveShadow=true;bowl.userData.mats=mats;g.add(bowl);return}
    G(new THREE.CylinderGeometry(.62,.34,.4,10),iron,0,1.02,0);G(new THREE.TorusGeometry(.62,.06,6,16).rotateX(Math.PI/2),iron,0,1.22,0);for(let i=0;i<3;i++){const a=i*2.094,l=G(new THREE.CylinderGeometry(.05,.07,1.2,5),iron,Math.sin(a)*.42,.55,Math.cos(a)*.42);l.rotation.set(-Math.cos(a)*.22,0,Math.sin(a)*.22)}
    for(let i=0;i<6;i++)G(new THREE.DodecahedronGeometry(.17,0),mat('#2b2a30',{flatShading:true}),Math.sin(i*1.05)*.32,1.2,Math.cos(i*1.05)*.32)});
  const f=flame();f.position.y=1.05;f.visible=false;g.add(f);const glow=new THREE.Mesh(new THREE.CircleGeometry(3.2,28).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({color:'#ffb45a',transparent:true,opacity:.3,depthWrite:false}));glow.position.y=.1;glow.visible=false;g.add(glow);
  g.userData={f,glow,lit(v){on=v;if(bowl)bowl.material=bowl.userData.mats[+v]}};return g}
