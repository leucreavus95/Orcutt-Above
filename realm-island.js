/* ================================================================
   THE HOUSING ISLAND: its streets, plots and land. Used by island3d.html.
   One island for a whole class. A paved square in the middle, two ring
   roads, four streets, and plots of three sizes along them.
   Angles go round from the south (where the boat lands): 0 south, 90 east,
   180 north, 270 west. Everything is in metres.
   ================================================================ */
const RAD=Math.PI/180,clamp=(v,a,b)=>v<a?a:v>b?b:v,sstep=(a,b,v)=>{const t=clamp((v-a)/(b-a),0,1);return t*t*(3-2*t)},lerp=(a,b,t)=>a+(b-a)*t;
export const at=(a,r)=>[Math.sin(a*RAD)*r,Math.cos(a*RAD)*r];
export const SQUARE=20,RINGS=[46,82.5],LANE=2.5,DOCK={x:0,z0:96,z1:118};
/* kinds of plot. w: along the street, d: away from it, gold: the price, fits: how many floors a house there may have */
export const KINDS={
  small:{n:'Small plot',w:13,d:13,gold:5000,fits:1},
  large:{n:'Large plot',w:18,d:16,gold:25000,fits:2},
  shore:{n:'Waterfront plot',w:24,d:22,gold:75000,fits:3},
  hill: {n:'Hilltop plot',w:24,d:22,gold:75000,fits:3}};
/* PLOTS: {id, k, x, z, rot}. rot turns the plot's front (+z) to its street. */
export const PLOTS=[];
{const put=(k,a,r,out)=>{const[x,z]=at(a,r);PLOTS.push({id:k[0]+(PLOTS.filter(p=>p.k===k).length+1),k,x,z,a,r,rot:(out?a:a+180)*RAD,...KINDS[k]})};
  for(let q=0;q<4;q++){const m=q*90+45;
    for(const o of[-19.8,19.8])put('large',m+o,33.5);                      // round the square
    for(const o of[-30,-15,0,15,30])put('small',m+o,57);                   // facing the inner ring road
    for(const o of[-31,-18.6,-6.2,6.2,18.6,31])put('small',m+o,72,true)}   // back to back with those, facing the outer one
  for(const a of[81,99,261,279])put('shore',a,99);for(const a of[171,189])put('hill',a,99)}
// how far a spot is outside a plot (negative inside)
export function plotGap(p,x,z){const c=Math.cos(p.rot),s=Math.sin(p.rot),dx=x-p.x,dz=z-p.z;return Math.max(Math.abs(dx*c-dz*s)-p.w/2,Math.abs(dx*s+dz*c)-p.d/2)}
export const plotAt=(p,lx,lz)=>[p.x+lx*Math.cos(p.rot)+lz*Math.sin(p.rot),p.z-lx*Math.sin(p.rot)+lz*Math.cos(p.rot)];
/* ---------- the land ---------- */
const turnTo=(a,b)=>Math.abs(((a-b)%360+540)%360-180);
export function shoreR(a){const near=(c,w)=>1-sstep(w*.5,w,turnTo(a,c));return 106+12*Math.max(near(90,40),near(270,40),near(180,42))+2.2*Math.sin(a*RAD*7+1)+1.4*Math.sin(a*RAD*12)}
export const inland=(x,z)=>shoreR(Math.atan2(x,z)/RAD)-Math.hypot(x,z);   // metres from the water's edge
export function heightAt(x,z){const d=inland(x,z);if(d<0)return Math.max(-3.2,-.25+d*.28);
  const r=Math.hypot(x,z),a=Math.atan2(x,z)/RAD,hill=3.2*sstep(77+7,87,r)*(1-sstep(24,31,turnTo(a,180)))*sstep(1,6,d);
  return lerp(-.25,1.3,sstep(0,7,d))+hill}
export function roadGap(x,z){const r=Math.hypot(x,z);let g=Math.max(0,r-SQUARE);for(const R of RINGS)g=Math.min(g,Math.abs(r-R)-LANE);
  if(r>SQUARE&&r<87)g=Math.min(g,Math.min(Math.abs(x),Math.abs(z))-LANE);
  if(Math.abs(x)<4&&z>0)g=Math.min(g,Math.abs(x)-LANE);return g}
export const onDock=(x,z)=>Math.abs(x-DOCK.x)<2.3&&z>DOCK.z0&&z<DOCK.z1-.6;
export const walkable=(x,z)=>onDock(x,z)||inland(x,z)>1.6;
export const footAt=(x,z)=>onDock(x,z)?Math.max(.95,heightAt(x,z)):heightAt(x,z);
/* ---------- the streets as points and links, for anyone who finds their own way ---------- */
export const NODES=[],LINKS=[];
{const id={},n=(a,r)=>{a=(a+360)%360;const k=a+'/'+r;if(id[k]==null){id[k]=NODES.length;const[x,z]=at(a,r);NODES.push([x,z]);LINKS.push([])}return id[k]},link=(p,q)=>{LINKS[p].push(q);LINKS[q].push(p)};
  for(const R of[14,...RINGS])for(let a=0;a<360;a+=7.5)link(n(a,R),n(a+7.5,R));
  for(let a=0;a<360;a+=90){const rs=[14,31,46,64,82.5];for(let i=1;i<rs.length;i++)link(n(a,rs[i-1]),n(a,rs[i]))}
  for(let a=0;a<360;a+=45)link(n(a,9),n(a,14)),link(n(a,9),n(a+45,9));
  link(n(0,82.5),n(0,95));link(n(0,95),n(0,112))}
export function nearestNode(x,z){let b=0,m=1e9;NODES.forEach((p,i)=>{const d=Math.hypot(p[0]-x,p[1]-z);if(d<m){m=d;b=i}});return b}
export function route(from,to){const D=new Array(NODES.length).fill(1e9),P=[],open=new Set([from]);D[from]=0;
  while(open.size){let u=-1;for(const i of open)if(u<0||D[i]<D[u])u=i;open.delete(u);if(u===to)break;
    for(const v of LINKS[u]){const d=D[u]+Math.hypot(NODES[u][0]-NODES[v][0],NODES[u][1]-NODES[v][1]);if(d<D[v]-1e-6){D[v]=d;P[v]=u;open.add(v)}}}
  const out=[];for(let i=to;i!=null;i=P[i])out.unshift(i);return out}
