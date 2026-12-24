// Puts lesson packs on the site without anyone opening a page, for the nightly run.
//   node tools/lesson/publish.mjs <pack.json>... [--open 2027-01-05]
// Needs FIREBASE_KEY: the text of a service account key (Firebase console > Project settings > Service accounts), kept as a
// secret and never in this repository. New lessons go to the classes of their grade and stay hidden unless --open gives a day.
import fs from 'node:fs';
import crypto from 'node:crypto';
import {createRequire} from 'node:module';
const R=createRequire(import.meta.url)('../../lesson-rules.js');
const args=process.argv.slice(2),at=args.indexOf('--open'),day=at<0?null:args.splice(at,2)[1],files=args;
if(!files.length||at>=0&&!/^\d{4}-\d\d-\d\d$/.test(day||'')){console.error('node tools/lesson/publish.mjs <pack.json>... [--open YYYY-MM-DD]');process.exit(2)}
const emu=process.env.FIRESTORE_EMULATOR_HOST,key=process.env.FIREBASE_KEY?JSON.parse(process.env.FIREBASE_KEY):emu?{project_id:process.env.GCLOUD_PROJECT||'demo-lessons'}:null;
if(!key){console.error('FIREBASE_KEY is not set.');process.exit(2)}
// midnight in California on that day, whatever the clock here says
function opens(d){const noon=new Date(d+'T12:00:00Z'),h=+new Intl.DateTimeFormat('en-US',{timeZone:'America/Los_Angeles',hour:'numeric',hourCycle:'h23'}).format(noon);return Date.parse(d+'T00:00:00Z')+(12-h)*36e5}

async function token(){
  if(emu)return'owner';
  const b=o=>Buffer.from(JSON.stringify(o)).toString('base64url'),now=Math.floor(Date.now()/1000);
  const head=`${b({alg:'RS256',typ:'JWT'})}.${b({iss:key.client_email,scope:'https://www.googleapis.com/auth/datastore',aud:'https://oauth2.googleapis.com/token',iat:now,exp:now+3600})}`;
  const jwt=`${head}.${crypto.sign('RSA-SHA256',Buffer.from(head),key.private_key).toString('base64url')}`;
  const r=await fetch('https://oauth2.googleapis.com/token',{method:'POST',body:new URLSearchParams({grant_type:'urn:ietf:params:oauth:grant-type:jwt-bearer',assertion:jwt})});
  if(!r.ok)throw new Error(`Google refused the key (${r.status})`);return(await r.json()).access_token;
}
const T=await token(),ROOT=`projects/${key.project_id}/databases/(default)/documents`,API=`${emu?`http://${emu}`:'https://firestore.googleapis.com'}/v1/`;
const call=async(method,path,body)=>{const r=await fetch(API+path,{method,headers:{authorization:`Bearer ${T}`,'content-type':'application/json'},body:body&&JSON.stringify(body)});if(!r.ok&&r.status!==404)throw new Error(`${method} ${path.replace(ROOT,'')}: ${r.status} ${(await r.text()).slice(0,300)}`);return r.status===404?null:r.json()};
const enc=v=>v===null?{nullValue:null}:Array.isArray(v)?{arrayValue:{values:v.map(enc)}}:typeof v==='number'?Number.isInteger(v)?{integerValue:String(v)}:{doubleValue:v}:{stringValue:v};
const fields=o=>Object.fromEntries(Object.entries(o).map(([k,v])=>[k,k==='mp3'?{bytesValue:v}:enc(v)]));
// only the named fields change, so classes and the opening day survive a second run
const put=(path,o)=>call('PATCH',`${ROOT}/${path}?${Object.keys(o).map(k=>'updateMask.fieldPaths='+k).join('&')}`,{fields:fields(o)});
const list=async path=>{const out=[];let next='';do{const r=await call('GET',`${ROOT}/${path}?pageSize=300${next&&'&pageToken='+next}`);out.push(...(r&&r.documents||[]));next=r&&r.nextPageToken||''}while(next);return out};

const packs=files.flatMap(f=>{const p=JSON.parse(fs.readFileSync(f,'utf8'));return p.packs||[p]});
for(const p of packs){const{bad}=R.check(p.lesson);if(bad.length){console.error(`${p.lesson.id} has mistakes, nothing was published:\n  ${bad.join('\n  ')}`);process.exit(1)}}
const classes=(await list('classes')).map(d=>({id:d.name.split('/').pop(),name:d.fields.name?.stringValue,hr:Object.values(d.fields.hr||{})[0],owner:d.fields.owner?.stringValue}));
const owners=[...new Set(classes.map(c=>c.owner))],owner=process.env.TEACHER_UID||owners[0];
if(!owner||owners.length>1&&!process.env.TEACHER_UID){console.error(owner?'More than one teacher has classes. Set TEACHER_UID.':'No classes on the site yet.');process.exit(1)}
for(const p of packs){
  const id=p.lesson.id,{doc,key:answers,parts}=R.records(p),old=await call('GET',`${ROOT}/lessons/${id}`);
  await put('lessonkeys/'+id,{owner,json:answers});
  const mine=classes.filter(c=>c.owner===owner&&!c.hr&&R.ofGrade(c.name,p.lesson.grade));
  await put('lessons/'+id,{...doc,...(old?{}:{owner,classes:mine.map(c=>c.id),open:0,t:Date.now()})});
  for(const n in parts)await put(`lessons/${id}/parts/${n}`,{owner,...parts[n]});
  for(const d of await list(`lessons/${id}/parts`))if(!parts[d.name.split('/').pop()])await call('DELETE',d.name);
  if(day)await put('lessons/'+id,{open:opens(day)});   // last, so a class never opens a lesson that is half there
  console.log(`${id}: ${old?'updated':`new, for ${mine.map(c=>c.name).join(', ')||'no class yet'}`}${day?`, opens ${day}`:old?'':', hidden'}`);
}
