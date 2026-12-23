// Lysa: panes of her amber glass. Real shapes in the look of the stones on her armor; only her third skill is here, the first two are drawn by realm-arenafx.js.
import {T,V,rnd,dot,sprite,EO} from '../live-fx.js';
export const GLOW=0xffb040;
// Glassfall: her lens sends a light over every enemy, it hardens into a pane there, and all panes drop and break at once
export const SKILLS=[null,null,{clip:'fall',beats:[.55,1.52],at:1}];
const DROP=.24,MGLASS=new T.MeshStandardMaterial({color:0xf09a24,roughness:.42,emissive:0xa84e06,emissiveIntensity:.45,flatShading:true,transparent:true,opacity:.86}),MGOLD=new T.MeshStandardMaterial({color:0xcf9a35,roughness:.6}),MIRON=new T.MeshStandardMaterial({color:0x6b6b73,roughness:.7});
const T_LIGHT=dot([[0,'rgba(255,246,214,1)'],[.3,'rgba(255,190,84,.8)'],[1,'rgba(240,120,20,0)']]);
// the diamond, 1 high: a cut stone, thick in the middle, in an iron frame with a gold clip at each corner, like her lens
const W=.33,GSTONE=(()=>{const g=new T.OctahedronGeometry(1,0);g.scale(W*.92,.46,.13);g.computeVertexNormals();return g})();
const kite=(w,h)=>{const s=new T.Shape();s.moveTo(0,h);s.lineTo(w,0);s.lineTo(0,-h);s.lineTo(-w,0);s.closePath();return s};
const GFRAME=(()=>{const s=kite(W,.5);s.holes.push(new T.Path(kite(W*.80,.40).getPoints().reverse()));return new T.ExtrudeGeometry(s,{depth:.08,bevelEnabled:true,bevelSize:.014,bevelThickness:.014,bevelSegments:2}).translate(0,0,-.04)})(),GCLIP=new T.BoxGeometry(.10,.10,.15);
const GSHARD=[[0,0,1,.1,.35,.9],[0,0,.7,-.25,.55,1.1],[0,0,.9,.4,.8,.6]].map(q=>{const s=new T.Shape();s.moveTo(q[0]-.4,q[1]-.4);s.lineTo(q[2]-.4,q[3]-.4);s.lineTo(q[4]-.4,q[5]-.4);s.closePath();const g=new T.ExtrudeGeometry(s,{depth:.16,bevelEnabled:false}).translate(0,0,-.08);return g});
function pane(){const g=new T.Group(),put=(o,m,x=0,y=0,r=0)=>{const q=new T.Mesh(o,m);q.position.set(x,y,0);q.rotation.z=r;q.castShadow=true;g.add(q)};put(GSTONE,MGLASS);put(GFRAME,MIRON);for(const[x,y]of[[0,.47],[0,-.47],[W*.93,0],[-W*.93,0]])put(GCLIP,MGOLD,x,y,Math.PI/4);return g}
export default E=>{const{FOES,add,later,tipAt,hitFoe,shake,halo}=E;
  const over=(F,i)=>F.at(1.4).add(V(-.12,.62+[0,.09,-.03,.05][i%4],0));
  // the glass flies apart, falls and lies on the floor for a moment
  function shards(p,n){for(let i=0;i<n;i++){const m=new T.Mesh(GSHARD[i%3],i%6===5?MIRON:MGLASS),s=.08+.13*Math.random(),a=Math.random()*6.283,v=V(Math.cos(a)*(.8+Math.random()*1.1),.6+Math.random()*1.6,Math.sin(a)*(.8+Math.random()*1.1)),w=V(rnd(14),rnd(14),rnd(14)),L=.8+Math.random()*.45;m.position.copy(p).add(V(rnd(.3),rnd(.4),rnd(.3)));m.rotation.set(rnd(6),rnd(6),rnd(6));m.castShadow=true;
    add(m,(f,dt)=>{v.y-=8*dt;m.position.addScaledVector(v,dt);if(m.position.y<.03&&v.y<0){m.position.y=.03;v.x*=.45;v.z*=.45;v.y*=-.25;w.multiplyScalar(.3)}m.rotation.x+=w.x*dt;m.rotation.y+=w.y*dt;m.rotation.z+=w.z*dt;m.scale.setScalar(s*Math.max(.001,Math.min(1,(L-f.t)*5)));return f.t<L})}}
  // a light on its way from the lens
  function mote(F,i,t){const o=sprite(T_LIGHT),a=tipAt(),b=over(F,i);add(o,f=>{const k=Math.min(1,f.t/t);o.position.lerpVectors(a,b,k*k*(3-2*k));o.position.y+=.5*Math.sin(Math.PI*k);o.scale.setScalar(.34);return k<1})}
  function glass(F,i,wait){const m=pane(),H=[.80,.92,.74,.86][i%4],b=over(F,i),turn=-Math.PI/2+[.34,-.26,.40,-.36][i%4];let hit=0;m.position.copy(b);halo(b.clone(),.9,.25);
    add(m,f=>{const t=f.t,u=Math.min(1,t/.2),e=EO(u)*(1+.10*Math.sin(Math.PI*u));m.scale.setScalar(H*Math.max(.001,e));const k=Math.max(0,Math.min(1,(t-wait)/DROP)),q=F.at(.75).add(V(-.15-F.w,0,0));
      m.position.lerpVectors(b,q,k*k);if(!k)m.position.y+=.025*Math.sin(t*4+i);m.rotation.set(0,turn+.10*Math.sin(t*2.2+i),0);m.rotation.z=.5*k*(i%2?-1:1);
      if(k>=1&&!hit){hit=1;hitFoe();if(!i)shake(.10);shards(q,14);return false}return true})}
  function beat(k,n){if(n===0){halo(tipAt,.8,.3);FOES.forEach((F,i)=>{mote(F,i,.3+.05*i);later(.3+.05*i,()=>glass(F,i,1.52-.55-.3-.05*i))})}}
  return{beat}};
