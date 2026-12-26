// node jump.mjs deg name... : sudden steps from one picture to the next (local turn of a bone in degrees per 1/60 s)
import * as T from 'three';import {readFileSync as R} from 'fs';
const LIM=+process.argv[2];for(const n of process.argv.slice(3)){const J=JSON.parse(R(`/tmp/c/${n}/rf.json`)).joints,C=JSON.parse(R(`/tmp/c/${n}/clips.json`)),o=[];
 for(const c of C)for(const[i,p,v]of c.tr){if(p!=='rotation')continue;const a=new T.Quaternion(),b=new T.Quaternion();let m=[0,0],pm=0,run=[];for(let k=1;k<c.t.length;k++){a.fromArray(v,k*4-4);b.fromArray(v,k*4);const d=a.angleTo(b)*57.2958/((c.t[k]-c.t[k-1])*60);if(d>LIM)run.push(d.toFixed(0)+'@'+c.t[k].toFixed(2))}
  if(run.length)o.push(c.name+' '+J[i].n+' '+run.slice(0,4).join(' ')+(run.length>4?' +'+(run.length-4):''))}
 console.log('## '+n+'\n  '+o.join('\n  '))}
