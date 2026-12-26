// Joins lesson packs into one file per grade, so putting every lesson on the site is one drop on the Lessons page.
//   node tools/lesson/bundle.mjs <folder of packs> <folder to write to>
import fs from 'node:fs';
import path from 'node:path';
const [from,to]=process.argv.slice(2);
if(!to){console.error('node tools/lesson/bundle.mjs <folder of packs> <folder to write to>');process.exit(2)}
const packs=fs.readdirSync(from).filter(f=>f.endsWith('.pack.json')).map(f=>JSON.parse(fs.readFileSync(path.join(from,f),'utf8')));
fs.mkdirSync(to,{recursive:true});
for(const g of new Set(packs.map(p=>p.lesson.grade))){
  const mine=packs.filter(p=>p.lesson.grade===g),out=path.join(to,`${g}th-grade-lessons.json`);
  fs.writeFileSync(out,JSON.stringify({packs:mine}));
  console.log(`${out}: ${mine.length} lessons, ${Math.round(fs.statSync(out).size/1e6)} MB`);
}
