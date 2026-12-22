/* ================================================================
   REALM DARK: the night of Hollowmere. A small picture laid over the
   3D view and under the buttons: dark everywhere, with a soft hole at
   every light. Eyes shine through it where a monster looks this way.
   The camps (realm-camps.js) and the Night Archive (realm-mazenight.js)
   each say what is lit; the darker of the two is drawn.
   Costs one small 2D picture a frame, and no light in the 3D scene.
   ================================================================ */
const WIDE=256;
export function darkOf(A){if(A.dark)return A.dark;const{THREE,camera}=A,cv=document.createElement('canvas');cv.style.cssText='position:fixed;inset:0;width:100%;height:100%;pointer-events:none;display:none';
  document.querySelector('.hud').before(cv);const x=cv.getContext('2d'),says={},v=new THREE.Vector3(),w=new THREE.Vector3(),side=new THREE.Vector3();
  // where a spot is in the small picture, and how many of its pixels a metre is there; null behind the camera
  const see=(a,b,c)=>{v.set(a,b,c);w.copy(v).applyMatrix4(camera.matrixWorldInverse);if(w.z>-.4)return null;const m=cv.height/2/Math.tan(camera.fov*Math.PI/360)/-w.z;v.project(camera);return[(v.x+1)/2*cv.width,(1-v.y)/2*cv.height,m]};
  /* who: 'camp' or 'maze'. k: how dark, 0 to 1. lights: [x,y,z,radius,strength]. eyes: [x,y,z,color] */
  function draw(who,k,lights,eyes,color){says[who]=k>.01?{k,lights,eyes,color}:null;const S=Object.values(says).filter(Boolean).sort((a,b)=>b.k-a.k)[0];if(!S){if(cv.style.display!=='none')cv.style.display='none';return}
    if(who!==Object.keys(says).find(n=>says[n]===S))return;
    const h=Math.max(80,Math.round(WIDE/Math.max(.3,camera.aspect)));if(cv.width!==WIDE||cv.height!==h){cv.width=WIDE;cv.height=h}cv.style.display='';
    x.globalCompositeOperation='source-over';x.clearRect(0,0,WIDE,h);x.fillStyle=`rgba(${S.color||'7,6,20'},${(.955*S.k).toFixed(3)})`;x.fillRect(0,0,WIDE,h);x.globalCompositeOperation='destination-out';
    // the camera looks down at the floor, so a round pool of light is a flat one here; it is a bit taller, for whoever stands in it
    const down=Math.abs(camera.getWorldDirection(side).y);
    for(const[a,b,c,r,p]of S.lights){const q=see(a,b+.5,c);if(!q)continue;const R=r*q[2];if(R<1||q[0]<-R||q[0]>WIDE+R||q[1]<-R||q[1]>h+R)continue;x.save();x.translate(q[0],q[1]);x.scale(1,Math.min(1,down*.85+.28));const g=x.createRadialGradient(0,0,0,0,0,R),s=p==null?1:p;g.addColorStop(0,`rgba(0,0,0,${s})`);g.addColorStop(.55,`rgba(0,0,0,${s*.9})`);g.addColorStop(.8,`rgba(0,0,0,${s*.45})`);g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.beginPath();x.arc(0,0,R,0,7);x.fill();x.restore()}
    x.globalCompositeOperation='source-over';
    for(const[a,b,c,col]of S.eyes){const q=see(a,b,c);if(!q)continue;const r=Math.max(.8,.075*q[2]),d=Math.max(1.5,.17*q[2]);x.fillStyle=col||'#ffd23a';for(const s of[-1,1]){x.beginPath();x.ellipse(q[0]+s*d,q[1],r*1.25,r,s*.35,0,7);x.fill()}}}
  return A.dark={draw,off(who){draw(who,0,[],[])}}}

/* A pale thing that hates light and noise. It has no eyes, only a finger to its lips. */
export function hushModel(A){const{THREE}=A,g=new THREE.Group(),m=o=>new THREE.MeshBasicMaterial({color:'#eceaf6',transparent:true,opacity:o,depthWrite:false,side:THREE.DoubleSide});
  const body=new THREE.Mesh(new THREE.LatheGeometry([[0,2.3],[.24,2.24],[.36,2],[.34,1.72],[.42,1.5],[.52,1],[.5,.6],[.66,.25],[.5,.12]].map(q=>new THREE.Vector2(...q)),14),m(.72)),veil=new THREE.Mesh(new THREE.ConeGeometry(.95,2,12,1,true),m(.22)),hand=new THREE.Mesh(new THREE.CapsuleGeometry(.055,.42,3,6),m(.95)),mouth=new THREE.Mesh(new THREE.CircleGeometry(.09,10),new THREE.MeshBasicMaterial({color:'#2a2540'}));
  veil.position.y=1.05;hand.position.set(.05,1.72,.42);hand.rotation.z=.12;mouth.position.set(0,1.86,.36);g.add(body,veil,hand,mouth);
  g.userData.float=(now,s)=>{g.children[0].rotation.y=now*.0006;veil.rotation.y=-now*.0009;veil.scale.set(1+Math.sin(now*.003+s)*.08,1,1+Math.cos(now*.0026+s)*.08);g.position.y=(g.userData.y||0)+.18+Math.sin(now*.0021+s)*.12};return g}
