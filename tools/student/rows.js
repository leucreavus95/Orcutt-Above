/* The rows pose.js and hit.js ask for: every model of a slot in its first colour, read from WEAR in student.js.
   node rows.js <slot> <models with commas, or *> ['{"hair":"Q"}' the rest of the look] ['{"light":1,"zoom":[1,.8],"follow":"Spine02","yaw":[3.7]}' more for each row]
   node hit.js "$(node rows.js extra '*')"      node pose.js out.jpg "$(node rows.js bottom midi,pleated)" "idle dash:.1 sit:2 wolf:2.3" */
const fs=require('fs'),path=require('path'),src=fs.readFileSync(path.join(process.env.ROOT||path.resolve(__dirname,'../..'),'student.js'),'utf8').split('\n');
const first=src.findIndex(l=>l.startsWith('const WEAR=[')),items=[];
for(let i=first+1;/^ \{id:/.test(src[i])||/^ *\/\//.test(src[i]);i++)if(/^ \{/.test(src[i]))items.push(eval('('+src[i].trim().replace(/,?\s*(\/\/.*)?$/,'').replace(/\];?$/,'')+')'));
const[,,slot,models,look,more]=process.argv,seen={};for(const w of items)if(w.slot===slot&&w.d.m)seen[w.d.m]??=w.d;
console.log(JSON.stringify((models==='*'?Object.keys(seen):models.split(',')).map(m=>({n:m,slot,l:{[slot]:{m,c:seen[m].c},...JSON.parse(look||'{}')},...JSON.parse(more||'{}')}))));
