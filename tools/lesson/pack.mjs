// Puts a lesson and its voice into one file, <lesson>.pack.json, to add on the teacher's Lessons page.
// node tools/lesson/pack.mjs <lesson.json>      (run narrate.py first; without it the browser's own voice reads)
import fs from 'node:fs';
import {createRequire} from 'node:module';
const R=createRequire(import.meta.url)('../../lesson-rules.js');
for(const f of process.argv.slice(2)){
  const lesson=JSON.parse(fs.readFileSync(f,'utf8')),{bad}=R.check(lesson);
  if(bad.length){console.error(`${lesson.id} has mistakes. Run check.mjs:\n  `+bad.join('\n  '));process.exit(1)}
  const dir=f.replace(/\.json$/,'')+'.audio',audio={};let voice='';
  if(fs.existsSync(dir+'/timing.json')){
    const t=JSON.parse(fs.readFileSync(dir+'/timing.json','utf8'));voice=t.voice;
    for(const s of lesson.steps||[]){
      const cues=s.cues.map(R.readCue),got=t.steps[s.id];
      if(!got||got.cues.length!==cues.length||got.cues.some((c,i)=>(c?c.marks.length:0)!==cues[i].marks.length)){console.error(`The voice for page "${s.id}" is older than the words. Run narrate.py again.`);process.exit(1)}
      audio[s.id]={mp3:fs.readFileSync(`${dir}/${s.id}.mp3`).toString('base64'),timing:got};
    }
  }else console.warn(`${lesson.id}: no voice yet, packing the words only`);
  const out=f.replace(/\.json$/,'.pack.json');fs.writeFileSync(out,JSON.stringify({lesson,voice,audio}));
  console.log(`${out}  ${(fs.statSync(out).size/1048576).toFixed(1)} MB`);
}
