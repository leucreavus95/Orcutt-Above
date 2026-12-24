/* ================================================================
   THE HOUSING ISLAND: its neighborhoods, streets, plots and land. Used by island3d.html.
   One island for a whole class. A paved square in the middle, two main
   streets that cross there, and a neighborhood in each corner: blocks of
   plots standing back to back between straight side streets.
   x goes east, z goes south (the boat lands in the south). Everything is in metres.
   ================================================================ */
const clamp=(v,a,b)=>v<a?a:v>b?b:v,sstep=(a,b,v)=>{const t=clamp((v-a)/(b-a),0,1);return t*t*(3-2*t)},lerp=(a,b,t)=>a+(b-a)*t;
export const SQUARE=[18,15],DOCK={x:0,z0:84,z1:106};
/* the three sizes. w: along the street, d: away from it, gold: the price, tax: upkeep in gold every week, fits: how many floors a house there may have */
export const KINDS={
  small:{n:'Small plot',w:13,d:13,gold:5000,tax:3000,fits:1},
  medium:{n:'Medium plot',w:17,d:16,gold:20000,tax:5000,fits:2},
  large:{n:'Large plot',w:24,d:22,gold:60000,tax:10000,fits:3}};
/* the neighborhoods. x, z: which corner of the island; tree: what grows along its streets; flip: its green lies by the main street */
export const HOODS=[
  {n:'Blossom Row',x:-1,z:1,tree:'blossom'},{n:'Palm Harbor',x:1,z:1,tree:'palm',flip:1},
  {n:'Birch Commons',x:1,z:-1,tree:'birch'},{n:'Pine Corner',x:-1,z:-1,tree:'pine',flip:1}];
export const hoodAt=(x,z)=>squareGap(x,z)<1?null:HOODS.find(h=>h.x*x>=0&&h.z*z>=0);
/* STREETS: [x, z, x, z, half its width] */
export const STREETS=[[-93,0,93,0,3],[0,-74,0,90,3]];
for(const s of[-1,1])STREETS.push([-65,s*74,65,s*74,2.5],[-65,s*34.5,65,s*34.5,2.5],[s*65,-74,s*65,74,2.5],[s*65,34.5,s*93,34.5,1.7],[s*65,-34.5,s*93,-34.5,1.7]);
/* PLOTS: {id, k, hood, no, x, z, rot}. rot turns the plot's front (+z) to its street; no is its house number in the neighborhood. GREENS: the open lawns */
export const PLOTS=[],GREENS=[];
for(const h of HOODS){let no=1;const put=(k,u,v,du,dv)=>{const x=u*h.x,z=v*h.z;PLOTS.push({id:h.n[0]+h.n[1]+no,k,hood:h.n,no:no++,x,z,rot:Math.atan2(du*h.x,dv*h.z),...KINDS[k]})};
  // a block of small plots: one row on the main street, one on the side street behind
  for(const[v,dv]of[[11.5,-1],[25.1,1]])for(let i=0;i<3;i++)put('small',27.6+i*13.4,v,0,dv);
  // a block of medium ones beside the neighborhood's green
  const u0=h.flip?34:14;for(const[v,dv]of[[46.3,-1],[62.9,1]])for(let i=0;i<2;i++)put('medium',u0+i*17.6,v,0,dv);
  GREENS.push({x:(h.flip?14.5:51.5)*h.x,z:54.6*h.z,w:h.flip?19:20,d:32,hood:h});
  // two large ones by the sea
  for(const v of[17.2,54])put('large',79.6,v,-1,0)}
/* the storehouse, on the green by the main street: where a student's things wait when their plot is gone. Its house is one that nobody can buy, so it is not mistaken for a classmate's */
export const STOREHOUSE={id:'store',house:'bld-g-home',x:15.5,z:54.6,w:18,d:19,rot:-Math.PI/2};
export const address=p=>p.no+' '+p.hood;
// how far a spot is outside a plot (negative inside)
export function plotGap(p,x,z){const c=Math.cos(p.rot),s=Math.sin(p.rot),dx=x-p.x,dz=z-p.z;return Math.max(Math.abs(dx*c-dz*s)-p.w/2,Math.abs(dx*s+dz*c)-p.d/2)}
export const plotAt=(p,lx,lz)=>[p.x+lx*Math.cos(p.rot)+lz*Math.sin(p.rot),p.z-lx*Math.sin(p.rot)+lz*Math.cos(p.rot)];
/* ---------- the land: a long rounded shape with an uneven shore ---------- */
export function inland(x,z){const a=Math.atan2(x,z),R=36,qx=Math.abs(x)-(102-R),qz=Math.abs(z)-(89-R),d=Math.hypot(Math.max(qx,0),Math.max(qz,0))+Math.min(Math.max(qx,qz),0)-R;
  return 1.6*Math.sin(a*7+1)+1.3*Math.sin(a*12)+1.2*Math.sin(a*3+2)-d}   // metres from the water's edge
export function heightAt(x,z){const d=inland(x,z);return d<0?Math.max(-3.2,-.25+d*.28):lerp(-.25,1.3,sstep(0,6,d))}
export function squareGap(x,z){const r=6,qx=Math.abs(x)-SQUARE[0]+r,qz=Math.abs(z)-SQUARE[1]+r;return Math.hypot(Math.max(qx,0),Math.max(qz,0))+Math.min(Math.max(qx,qz),0)-r}
const segGap=(x,z,[ax,az,bx,bz,w])=>{const dx=bx-ax,dz=bz-az,t=clamp(((x-ax)*dx+(z-az)*dz)/(dx*dx+dz*dz),0,1);return Math.hypot(x-ax-dx*t,z-az-dz*t)-w};
// only: the streets to look at, where the others are known to be far off (streetsNear)
export function roadGap(x,z,only=STREETS){let g=squareGap(x,z);for(const s of only)g=Math.min(g,segGap(x,z,s));return g}
export const streetsNear=(x,z,far)=>STREETS.filter(s=>segGap(x,z,s)<far);
export const onDock=(x,z)=>Math.abs(x-DOCK.x)<2.3&&z>DOCK.z0&&z<DOCK.z1-.6;
export const walkable=(x,z)=>onDock(x,z)||inland(x,z)>1.6;
export const footAt=(x,z)=>onDock(x,z)?Math.max(.95,heightAt(x,z)):heightAt(x,z);
/* ---------- the streets as points and links, for anyone who finds their own way ---------- */
export const NODES=[],LINKS=[];
{const id={},n=(x,z)=>{const k=x+'/'+z;if(id[k]==null){id[k]=NODES.length;NODES.push([x,z]);LINKS.push([])}return id[k]},link=(p,q)=>{LINKS[p].push(q);LINKS[q].push(p)};
  for(const[ax,az,bx,bz]of STREETS){const flat=az===bz,at=new Set(flat?[ax,bx]:[az,bz]),[a,b]=flat?[ax,bx]:[az,bz],lo=Math.min(a,b),hi=Math.max(a,b);
    for(const s of STREETS)if((s[1]===s[3])!==flat){const c=flat?s[0]:s[1],o=flat?az:ax,e=flat?[s[1],s[3]]:[s[0],s[2]];if(c>=lo&&c<=hi&&o>=Math.min(...e)&&o<=Math.max(...e))at.add(c)}
    for(const c of[-12,12])if(!flat&&!ax||flat&&!az)at.add(c);
    const L=[...at].sort((p,q)=>p-q),mid=v=>(flat?!az:!ax)&&Math.abs(v)<12,P=v=>flat?n(v,az):n(ax,v);
    for(let i=1;i<L.length;i++){if(mid(L[i])||mid(L[i-1])||L[i-1]===-12&&L[i]===12)continue;const k=Math.ceil((L[i]-L[i-1])/11);let was=P(L[i-1]);for(let j=1;j<=k;j++){const v=j===k?L[i]:+(L[i-1]+(L[i]-L[i-1])*j/k).toFixed(2),q=P(v);link(was,q);was=q}}}
  // round the tree in the square
  const ring=[];for(let i=0;i<8;i++){const a=i*Math.PI/4;ring.push(n(+(Math.sin(a)*8).toFixed(2),+(Math.cos(a)*8).toFixed(2)))}ring.forEach((p,i)=>link(p,ring[(i+1)%8]));
  link(ring[0],n(0,12));link(ring[2],n(12,0));link(ring[4],n(0,-12));link(ring[6],n(-12,0));
  link(n(0,90),n(0,100))}
export function nearestNode(x,z){let b=0,m=1e9;NODES.forEach((p,i)=>{const d=Math.hypot(p[0]-x,p[1]-z);if(d<m){m=d;b=i}});return b}
export function route(from,to){const D=new Array(NODES.length).fill(1e9),P=[],open=new Set([from]);D[from]=0;
  while(open.size){let u=-1;for(const i of open)if(u<0||D[i]<D[u])u=i;open.delete(u);if(u===to)break;
    for(const v of LINKS[u]){const d=D[u]+Math.hypot(NODES[u][0]-NODES[v][0],NODES[u][1]-NODES[v][1]);if(d<D[v]-1e-6){D[v]=d;P[v]=u;open.add(v)}}}
  const out=[];for(let i=to;i!=null;i=P[i])out.unshift(i);return out}
