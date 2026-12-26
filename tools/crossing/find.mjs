/* Looks for cheap bridges, to set the money of a board: node tools/crossing/find.mjs <board 1-8> <a|b> [tries] ; starts from the road alone or from the way written down */
import {BOARDS,makeSim,wayParts,newGame,PARTS,KINDS} from '../../crossing-rules.js';
const[n,j,T=2500]=process.argv.slice(2),L={...BOARDS[n-1]['ab'.indexOf(j)],money:9999};let s=+(process.argv[5]||7);const r=()=>(s=(s*16807)%2147483647)/2147483647,ri=k=>Math.floor(r()*k);
const G=newGame({rnd:()=>0});Object.defineProperty(G,'L',{get:()=>L});
const put=l=>{G.parts=[];let rest=l;for(let i=0;i<12&&rest.length;i++)rest=rest.filter(([k,a,b,c,d])=>{if(!G.joint(a,b))[a,b,c,d]=[c,d,a,b];if(!G.joint(a,b))return true;G.build(k,a,b,c,d);return false});G.events=[];return G.parts.map(p=>[p.k,p.x,p.y,p.X,p.Y])};
const strict=1,val=l=>{const S=makeSim(L,G.parts,{load:L.load*1.06});let e='';for(let i=0;i<60*12&&!e;i++){S.step();for(const q of S.events.splice(0))if(q.k!=='snap')e=q.k;else if(!strict||S.first)e='x'}const c=9999-G.left,snaps=S.M.filter(m=>m.off).length;const pk=Math.max(...S.M.filter(m=>!m.half).map(m=>m.peak));return e==='across'&&!snaps?c+Math.max(0,pk-.85)*60:3000-S.B.w[0].x*100-S.t*5};
const t0=Date.now();let cur=put(wayParts(L.way)),cv=val(cur),best=cur,bv=cv;
for(let i=0;i<+T;i++){let l=cur.map(q=>[...q]);const m=r();if(m<.45||l.length<3){const q=l[ri(l.length)],[x,y]=r()<.5?[q[1],q[2]]:[q[3],q[4]],k=KINDS[r()<.72?1:L.at.length||r()<.3?2:1],R=PARTS[k].long,X=x+ri(R*2+1)-Math.floor(R),Y=y+ri(R*2+1)-Math.floor(R);l.push([k,x,y,X,Y])}
 else if(m<.75)l.splice(ri(l.length),1);else{const q=l[ri(l.length)],e=r()<.5?1:3,o=[q[e],q[e+1]],d=[ri(3)-1,ri(3)-1];for(const p of l)for(const f of[1,3])if(p[f]===o[0]&&p[f+1]===o[1]){p[f]+=d[0];p[f+1]+=d[1]}}
 l=put(l);if(!l.length)continue;const v=val(l),temp=Math.max(1,30*(1-i/T));if(v<cv||r()<Math.exp((cv-v)/temp)){cur=l;cv=v}if(Date.now()-t0>40000)break;if(v<bv){best=l;bv=v}}
console.log(n+j,'cost',Math.round(bv),best.map(([k,...q])=>`'${k[0]} ${q[0]},${q[1]} ${q[2]},${q[3]}'`).join(','));
