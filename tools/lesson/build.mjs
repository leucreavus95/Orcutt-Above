// The whole lesson line in one command, for one folder of lesson files:
//   node tools/lesson/build.mjs <folder> [--voice elevenlabs:<voice id>]
// Checks every lesson, records what is new or changed, and packs it. A lesson with a mistake is left out and named at the end.
// Then add the .pack.json files on the Lessons page, or run publish.mjs.
import fs from 'node:fs';
import path from 'node:path';
import {spawnSync} from 'node:child_process';
const here=import.meta.dirname,[dir,...rest]=process.argv.slice(2);
if(!dir){console.error('node tools/lesson/build.mjs <folder> [--voice elevenlabs:<voice id>]');process.exit(2)}
const run=(cmd,args)=>{const r=spawnSync(cmd,args,{encoding:'utf8',stdio:['ignore','pipe','pipe']});return{ok:r.status===0,out:(r.stdout+r.stderr).trim()}};
const time=f=>fs.existsSync(f)?fs.statSync(f).mtimeMs:0,bad=[];
for(const f of fs.readdirSync(dir).filter(f=>f.endsWith('.json')&&!f.endsWith('.pack.json')).sort()){
  const file=path.join(dir,f),base=file.replace(/\.json$/,''),id=path.basename(base);
  const done=time(base+'.pack.json')>Math.max(time(file),time(base+'.audio/timing.json'));
  if(done&&!rest.length){console.log(`${id}: nothing new`);continue}
  let r=run('node',[path.join(here,'check.mjs'),file]);
  if(r.ok&&JSON.parse(fs.readFileSync(file,'utf8')).steps?.length)r=run('python3',[path.join(here,'narrate.py'),file,...rest]);
  if(r.ok){const said=r.out.split('\n').pop();r=run('node',[path.join(here,'pack.mjs'),file]);if(r.ok)console.log(`${id}: ready. ${said}`)}
  if(!r.ok){bad.push(id);console.log(`${id}: LEFT OUT\n${r.out}`)}
}
if(bad.length){console.log(`\n${bad.length} left out: ${bad.join(', ')}`);process.exit(1)}
