// Checks lesson files for broken pen marks, blanks that nothing writes, wrong arithmetic and unclear narration.
// node tools/lesson/check.mjs <lesson.json> [more.json]
import fs from 'node:fs';
import {createRequire} from 'node:module';
const R=createRequire(import.meta.url)('../../lesson-rules.js');
let failed=0;
if(process.argv.length<3){console.error('Which lesson? node tools/lesson/check.mjs <lesson.json>');process.exit(2)}
for(const f of process.argv.slice(2)){
  let L;try{L=JSON.parse(fs.readFileSync(f,'utf8'))}catch(e){console.log(`✗ ${f}\n   not readable: ${e.message}`);failed++;continue}
  const{bad,note,words}=R.check(L);
  console.log(`${bad.length?'✗':'✓'} ${L.id}: ${(L.steps||[]).length} pages, about ${Math.round(words/150*10)/10} minutes of talking, ${(L.practice||[]).length} practice, ${(L.quiz||[]).length} quiz`);
  bad.forEach(b=>console.log('   FIX  '+b));note.forEach(n=>console.log('   look '+n));
  if(bad.length)failed++;
}
process.exit(failed?1:0);
