/* The trading stand in every village: a counter under a striped awning, with crates of what classmates swap.
   Drawn in the same style as the workbench. +z is the side the student stands on. P: the region's plant colours. */
export function standModel(THREE,L,shadow,P){
  const g=new THREE.Group(),flat=c=>L(c,{flatShading:true}),oak=flat('#a87440'),oak2=flat('#b7814a'),dk=flat('#6d4526'),red=flat('#c8463c'),cream=flat('#f3e6c8'),gold=flat('#f2c14a'),cu=flat('#d9803c'),fr=flat(P.c),gr=flat(P.leaf[1]);
  const add=(geo,m,x,y,z,rx=0,ry=0,rz=0)=>{const q=shadow(new THREE.Mesh(geo,m));q.position.set(x,y,z);q.rotation.set(rx,ry,rz);g.add(q);return q},B=(w,h,d,m,...r)=>add(new THREE.BoxGeometry(w,h,d),m,...r);
  // the counter, planked in front
  for(let i=0;i<8;i++)B(.29,.78,.06,i%2?oak:oak2,-1.05+i*.3,.41,.36);B(2.5,.09,.86,oak2,0,.86,0);B(2.4,.06,.7,dk,0,.12,0);
  for(const x of[-1.17,1.17]){B(.11,2.3,.11,dk,x,1.15,.36);B(.11,2.75,.11,dk,x,1.375,-.4);B(.07,.07,.8,dk,x,2.4,0,.5)}B(2.45,.09,.09,dk,0,2.24,.36);B(2.45,.09,.09,dk,0,2.7,-.4);
  // the awning: stripes that slope down to the front, each with a rounded flap
  const n=9,w=2.8/n,a=Math.atan2(.52,1.15),len=1.32;for(let i=0;i<n;i++){const m=i%2?cream:red,x=-1.4+w*(i+.5);B(w,.045,len,m,x,2.52,.05,a);B(w,.13,.035,m,x,2.18,.66);add(new THREE.CylinderGeometry(w/2,w/2,.035,14,1,false,Math.PI/2,Math.PI).rotateX(Math.PI/2),m,x,2.115,.66)}
  // scales in the middle: this is a place where both sides count
  add(new THREE.CylinderGeometry(.13,.16,.05,12),gold,0,.93,.1);add(new THREE.CylinderGeometry(.022,.022,.5,8),gold,0,1.18,.1);B(.62,.03,.03,gold,0,1.42,.1);
  for(const s of[-1,1]){for(const o of[-.07,.07])add(new THREE.CylinderGeometry(.006,.006,.25,4),gold,s*.3+o*.5,1.3,.1,0,0,Math.sign(o)*.29);add(new THREE.CylinderGeometry(.13,.07,.045,14),gold,s*.3,1.17,.1)}
  add(new THREE.OctahedronGeometry(.06),cu,-.3,1.24,.1);add(new THREE.IcosahedronGeometry(.055),fr,.27,1.23,.1);add(new THREE.IcosahedronGeometry(.045),fr,.34,1.22,.13);
  // two tilted crates on the counter: metal on one side, the region's harvest on the other
  const crate=(x,fill)=>{const c=new THREE.Group(),b=(w,h,d,X,Y,Z)=>{const q=shadow(new THREE.Mesh(new THREE.BoxGeometry(w,h,d),oak));q.position.set(X,Y,Z);c.add(q)};b(.56,.03,.42,0,.015,0);for(const s of[-1,1]){b(.56,.15,.03,0,.09,s*.2);b(.03,.15,.42,s*.27,.09,0)}
    for(let i=0;i<4;i++)for(let j=0;j<3;j++){const q=fill(i*3+j);q.position.set(-.19+i*.127,.13+(i*7+j*5)%3*.014,-.12+j*.12);q.rotation.set(i,j,i+j);c.add(shadow(q))}c.position.set(x,.92,.04);c.rotation.x=.2;g.add(c)};
  crate(-.8,()=>new THREE.Mesh(new THREE.OctahedronGeometry(.075),cu));crate(.8,i=>new THREE.Mesh(i%4===3?new THREE.TetrahedronGeometry(.08):new THREE.IcosahedronGeometry(.066),i%4===3?gr:fr));
  // firewood and a barrel beside the stand's back posts
  for(const[x,y]of[[-.62,.27],[-.36,.27],[-.49,.48]])add(new THREE.CylinderGeometry(.11,.11,.6,9).rotateX(Math.PI/2),dk,x,y,-.02);
  return g}
