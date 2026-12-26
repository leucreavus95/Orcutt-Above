// Checks an explanations file against the answer key of its worksheet:  node tools/fix/check.mjs <coach/G7U4L14.json> <keys/G7U4L14.json>
import fs from 'node:fs';
import {createRequire} from 'node:module';
const R=createRequire(import.meta.url)('../../lesson-rules.js');
const [coach,key]=process.argv.slice(2,4).map(f=>JSON.parse(fs.readFileSync(f,'utf8')));
const steps=new Set(coach.steps.map(s=>s.id)),fill=q=>({explain:'-',...q}),used=new Set(),bad=[];
const typed=q=>['number','percent','pair','choice'].includes(q.type)&&!(q.type!=='choice'&&typeof q.answer==='string');
const again=key.questions.map(q=>{
  const f=coach.fix[q.id];if(!f){bad.push(`"${q.id}" has no entry in fix`);return null}
  if(!f.say||!f.say['*'])bad.push(`"${q.id}": say needs a "*" for every other answer`);
  for(const s of Object.values(f.say||{})){used.add(s);if(!steps.has(s))bad.push(`"${q.id}": there is no explanation "${s}"`)}
  if(f.type)return fill({id:q.id,...f});
  if(!typed(q)){bad.push(`"${q.id}" is a ${q.type} question: give it a type and an answer the page can check`);return null}
  return q.type==='choice'?fill({id:q.id,q:f.q,type:'choice',choices:q.choices,answer:q.choices.indexOf(q.answer)}):fill({id:q.id,q:f.q,type:q.type==='pair'?'pair':'number',answer:q.answer,check:[].concat(q.answer).map(String)});
}).filter(Boolean);
for(const id in coach.fix)if(!key.questions.some(q=>q.id===id))bad.push(`"${id}" is not on the worksheet`);
for(const s of steps){if(!coach.more[s])bad.push(`"${s}" has no question in more`);if(!used.has(s))bad.push(`"${s}" is never used`)}
const more=Object.entries(coach.more).map(([s,q])=>{if(!steps.has(s))bad.push(`more has "${s}", which is not an explanation`);return fill({id:'more-'+s,...q})});
const got=R.check({...coach,practice:again,quiz:more});
// no words a student sees or hears may hold the answer to the problem being fixed
const all=[...bad,...got.bad];for(const q of again)if(q.type==='number'&&new RegExp(`(^|[^\\d.])${String(q.answer).replace('.','\\.')}(?![\\d.]*\\d)`).test(q.tip||''))all.push(`"${q.id}": the tip gives the answer`);
console.log(all.length?all.join('\n'):`${coach.title}: ${coach.steps.length} explanations, ${again.length} questions. All good.`);if(got.note.length)console.log(got.note.join('\n'));
process.exit(all.length?1:0);
