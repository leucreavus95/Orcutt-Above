/* Finds a way through every level with the real rules, so no trick can make a level impossible: node tools/trick/solve.mjs [level id] [save]
   Everything that hurts is a bit bigger than in the game (.05), and buttons are held for at least 1/10 s, so the way is one that hands can do. */
import {LEVELS,readLevel,fresh,copy,step,FL} from '../../trick-rules.js';
import fs from 'node:fs';
const DT=1/60,HOLD=6,MOVES=[[1,0],[1,1],[0,0],[-1,0],[-1,1],[0,1]];
class Heap{constructor(){this.a=[]}push(v){const a=this.a;let i=a.push(v)-1;while(i){const p=i-1>>1;if(a[p].f<=v.f)break;a[i]=a[p];i=p}a[i]=v}pop(){const a=this.a,r=a[0],v=a.pop();if(a.length){let i=0;for(;;){let c=i*2+1;if(c>=a.length)break;if(c+1<a.length&&a[c+1].f<a[c].f)c++;if(a[c].f>=v.f)break;a[i]=a[c];i=c}a[i]=v}return r}}
const key=s=>{const m=s.me;let k=Math.round(m.x*5)+','+Math.round(m.y*5)+','+Math.round(m.vx/2)+','+Math.round(m.vy/2.5)+(m.gr?'g':'')+m.held+(m.hop?'h':'')+s.fx.rev+s.fx.moon+(s.star?'*':'');for(const q of s.th)k+='|'+q.i+(q.p>=0?':'+Math.round(q.p*8):'')+(q.w?'w'+Math.round(q.w*6):'');return k};
export function solve(R,{star=false,max=700000,from=null,grow=.05,powers}={}){const d=R.th.length-1,H=new Heap,seen=new Set,s0=from||fresh(R),est=s=>{const T=R.th[d],q=s.th[d],a=star&&!s.star&&R.star;const D=Math.abs(T.x+q.x+.5-(a?a[0]:s.me.x))+(a?Math.abs(a[0]-s.me.x)+Math.max(0,a[1]-1-s.me.y):0);return D/5.6*1.0};H.push({s:s0,f:est(s0),g:0,p:null,m:null});let n=0;
  while(H.a.length&&n++<max){const c=H.pop();for(const m of MOVES){const s=copy(c.s),I={x:m[0],jump:m[1]};let ok=true;for(let i=0;i<HOLD;i++){step(R,s,I,DT,null,powers,grow);if(s.me.out){ok=false;break}if(s.win)break}if(!ok)continue;
      const o={s,p:c,m,g:c.g+HOLD*DT};if(s.win){if(star&&!s.star)continue;const w=[];for(let q=o;q.p;q=q.p)w.push(q.m);return{way:w.reverse(),n,t:s.t}}
      const k=key(s);if(seen.has(k))continue;seen.add(k);o.f=o.g*.8+est(s)*1.25;if(o.g<25)H.push(o)}}
  return{way:null,n}}
if(process.argv[1].endsWith('solve.mjs')){const only=process.argv[2]&&process.argv[2]!=='all'?process.argv[2]:null;let bad=0;const all={};for(const l of LEVELS){if(only&&!l.id.startsWith(only))continue;for(let v=0;v<l.v;v++)for(const star of[false,true]){const t=Date.now(),R=readLevel(l,v),r=solve(R,{star});
    // walking straight on, as somebody does the first time
    let w='';if(!star){const s=fresh(R);while(!s.me.out&&!s.win&&s.t<6)step(R,s,{x:1,jump:0},DT);w=s.win?'  JUST WALKING WORKS':'  walking: '+(s.me.out||'stuck')}
    if(!r.way)bad++;else if(!star)all[l.id+v]=r.way;console.log((r.way?'ok  ':'NO  ')+l.id+' v'+v+(star?' star':'     '),(l.n+' '.repeat(28)).slice(0,28),r.way?r.t.toFixed(1)+' s':'',r.n+' looks',Date.now()-t+' ms'+w)}}
  if(process.argv[3]==='save')fs.writeFileSync(new URL('./ways.json',import.meta.url),JSON.stringify(all));console.log(bad?bad+' NOT POSSIBLE':'every level can be done')}
