// node conv.mjs hero... : renbattle/fx/<hero>.js out of the arena page's effects. ROOT: the repo
import {createRequire} from 'module';import {readFileSync as R,writeFileSync as W} from 'fs';
const ts=createRequire(import.meta.url)('/opt/node22/lib/node_modules/typescript');const ROOT=process.env.ROOT||'/home/user/Orcutt-Above';
import {HERO} from './heroes.mjs';
const KIT='puff dust bits strip crest fly stain soft ME facing fwd side fling trail saw edge ROW TEAM FRIEND swirl bow cord floaty face way'.split(' '),EN='FOES MATES TG ROWX ROWZ HOME HOMEZ add later bone hand stage size hitFoe shake halo here leg sound clock'.split(' ');
const LIVE='T V rnd clamp canvasTex dot sprite onFloor EO sstep at'.split(' '),MOD='T_DUST XX UPY curve smooth T_STEAM crestGeo crestMat ball GRAIN solid leafGeo GLEAF GPETAL two warm'.split(' ');
const parse=s=>ts.createSourceFile('x.js',s,ts.ScriptTarget.Latest,true,ts.ScriptKind.JS),K=ts.SyntaxKind;
const walk=(n,f)=>{f(n);n.forEachChild(c=>walk(c,f))};
// changes on the tree: [from, to, text]
function edit(s,find){for(let q=0;q<400;q++){const src=parse(s);let hit=null;walk(src,n=>{if(!hit){const r=find(n,src);if(r)hit=r}});if(!hit)return s;s=s.slice(0,hit[0])+hit[1+1]+s.slice(hit[1])}throw Error('no end')}
const callee=n=>n.kind===K.CallExpression&&n.expression.kind===K.Identifier?n.expression.text:null;
function clean(s){
  // words over the heads and the lamp are the page's own
  s=edit(s,n=>{if(n.kind!==K.ExpressionStatement&&n.kind!==K.CallExpression)return;const c=n.kind===K.ExpressionStatement?n.expression:n,f=callee(c);if(!['say','lit'].includes(f))return;
    let p=n.kind===K.CallExpression?n:n;if(p.kind===K.CallExpression){if(p.parent.kind===K.ExpressionStatement)p=p.parent;else if(p.parent.kind===K.ArrowFunction){p=p.parent.parent;if(callee(p)!=='later')throw Error('say in '+p.getText().slice(0,60));p=p.parent}else throw Error('say '+p.parent.getText().slice(0,60))}
    if(p.parent.kind===K.IfStatement&&p.parent.thenStatement===p)p=p.parent;return[p.getStart(),p.end,'']});
  s=edit(s,n=>{if(n.kind===K.ExpressionStatement&&n.expression.kind===K.BinaryExpression&&n.expression.operatorToken.kind===K.EqualsToken){const l=n.expression.left.getText(),r=n.expression.right.getText();if(l==='stop')return[n.getStart(),n.end,''];if(l==='shake')return[n.getStart(),n.end,`shake(${r});`]}});
  s=edit(s,n=>{if(callee(n)==='hitFoe'&&n.arguments.length){const[F,a]=n.arguments.map(x=>x.getText()),st=n.parent.kind===K.ExpressionStatement?n.parent:n,e=st===n?'':';';if(a==='null')return[st.getStart(),st.end,F+'.flinch()'+e];const m=a.match(/^(\w+)\?null:/);return[st.getStart(),st.end,(m?`${m[1]}?${F}.flinch():hitFoe()`:'hitFoe()')+e]}});
  s=edit(s,n=>{if(callee(n)==='lift')return[n.getStart(),n.end,n.arguments[0].getText()+'.lift('+n.arguments.slice(1).map(x=>x.getText()).join(',')+')']});
  s=edit(s,n=>{if(n.kind===K.Identifier&&n.text==='ang'&&!(n.parent.kind===K.PropertyAssignment&&n.parent.name===n))return[n.getStart(),n.end,'facing()'];if(n.kind===K.Identifier&&n.text==='K'&&n.parent.kind!==K.VariableDeclaration&&!(n.parent.kind===K.PropertyAccessExpression)||n.kind===K.Identifier&&n.text==='K'&&n.parent.kind===K.PropertyAccessExpression&&0)return s.__k?null:null;
    if(n.kind===K.VariableStatement&&/^const t0=now;$/.test(n.getText()))return[n.getStart(),n.end,'']});
  s=s.replace(/const t0=now;let /g,'let ').replace(/spring===z/g,'z.on').replace(/spring!==z/g,'!z.on').replace(/cam\.quaternion/g,'EYEQ').replace(/SAWL\(\)/g,'saw()').replace(/([(*])K([\/)*])/g,'$1size()$2').replace(/\*K([;,+)}])/g,'*size()$1').replace(/1\.5\*K\//g,'1.5*size()/');
  return s}
const names=n=>{const L=[];(function g(p){if(p.kind===K.Identifier)L.push(p.text);else p.elements.forEach(e=>e.name&&g(e.name))})(n);return L};
for(const h of process.argv.slice(2)){const H=HERO[h];let s=R('/tmp/chm/fx/'+h+'.fx.js','utf8');for(const[a,b]of H.sub||[]){if(!s.includes(a))throw Error(h+' sub '+a.slice(0,90));s=s.split(a).join(b)}
  const[top,rest]=s.split('/*KIT*/'),SKILL=new Function(top.replace('const SKILL=','return ').replace(/,DOWNB=[\s\S]*/,''))(),glow=top.match(/GLOW=(0x\w+)/)[1],downb=top.match(/DOWNB=(\[[^\]]*\])/)[1];
  let body=clean(rest.replace('/*==after==*/','').replace('/*LOW*/','').replace(/;?INK=/g,(m,i,a)=>m[0]===';'?';const INK=':'const INK='));
  for(const[a,b]of H.post||[]){if(!body.includes(a))throw Error(h+' post '+a);body=body.replace(a,b)}const src=parse(body),items=[];
  for(const n of src.statements){const lead=(ts.getLeadingCommentRanges(body,n.pos)||[]).map(r=>body.slice(r.pos,r.end)).filter(c=>c.startsWith('//')).join('\n');
    if(n.kind===K.FunctionDeclaration){if(n.name.text==='hurt')continue;items.push({names:[n.name.text],text:n.getText(),n,lead})}
    else if(n.kind===K.VariableStatement)n.declarationList.declarations.forEach((d,i)=>items.push({names:names(d.name),text:((n.declarationList.flags&1)?'let ':'const ')+d.getText()+';',own:!!(n.declarationList.flags&1),n:d,lead:i?'':lead}));
    else if(n.kind!==K.EmptyStatement)throw Error(h+': '+n.getText().slice(0,80))}
  // what stands on something of the cast belongs to the cast, the rest is made once
  const inside=new Set([...KIT,...EN]),uses=i=>{const S=new Set();walk(i.n,n=>{if(n.kind===K.Identifier&&!(n.parent.kind===K.PropertyAccessExpression&&n.parent.name===n)&&!(n.parent.kind===K.PropertyAssignment&&n.parent.name===n))S.add(n.text)});i.names.forEach(x=>S.delete(x));return S};
  items.forEach(i=>i.u=uses(i));for(let ch=true;ch;){ch=false;for(const i of items)if(!i.in&&([...i.u].some(x=>inside.has(x)||x==='E')||i.own||i.names[0]==='beat')){i.in=true;i.names.forEach(x=>inside.add(x));ch=true}}
  const out=items.filter(i=>!i.in),inn=items.filter(i=>i.in&&i.names[0]!=='BACK'),back=items.find(i=>i.names[0]==='BACK');
  const all=new Set(items.flatMap(i=>[...i.u])),imp=L=>L.filter(x=>all.has(x));if(!all.has('sstep')&&Object.values(SKILL).some(q=>q.path))all.add('sstep');if(H.live)H.live.forEach(x=>all.add(x));const own=[];if(all.has('MID')){own.push('  // the middle of the enemies, y high','  const MID=(y=.85)=>V(ROWX,y,ROWZ);');all.add('ROWX').add('ROWZ').add('V')}if(all.has('GAP')){own.push('  // how far apart they stand','  const ZS=FOES.map(q=>q.at(0).z),GAP=ZS.length>1?(Math.max(...ZS)-Math.min(...ZS))/(ZS.length-1):1;');all.add('FOES')}
  const mats=out.filter(i=>/^const \w+=(solid|two|new T\.Mesh\w+Material|\[(solid|two|new T\.Mesh\w+Material)|PC\.map\(c=>solid)/.test(i.text)&&!/canvasTex/.test(i.text)).map(i=>i.names[0]),maps=out.filter(i=>/canvasTex\(/.test(i.text)).map(i=>i.names[0]);
  all.add('warm');
  const sk=H.order.map(k=>{const q=SKILL[k];if(!q)throw Error(h+' '+k);return`{clip:'${k}',beats:${JSON.stringify(q.beats).replace(/0\./g,'.')}`+(q.at==='none'?'':',at:1')+(q.run?`,out:${(''+q.out).replace(/^0/,'')},run:{loop:'${q.gait||'charge'}',fly:1,own:1,reach:${q.reach},go:${(''+q.go).replace(/^0/,'')},path:${q.path.toString()}}`:'')+'}'});
  const pic=s=>s.trim();let bt=back.text.replace(/^const BACK=/,'').replace(/;$/,'');bt=bt.replace(/^\{clip:'(\w+)',/,`{clip:'$1',${H.quiet?'quiet:'+H.quiet+',':''}snd:${JSON.stringify(H.snd).replace(/0\./g,'.').replace(/"/g,"'")},`);
  const saw=JSON.parse(R(`/tmp/gm/saws.json`))[h];
  const L=[`// ${H.about} Made for the arena page of this champion and used as it is there (renbattle/live-fx.js, renbattle/fx-kit.js).`,
    `import {${LIVE.filter(x=>all.has(x)).join(',')}} from '../live-fx.js';`,`import {kit,${MOD.filter(x=>all.has(x)).join(',')}} from '../fx-kit.js';`,`export const GLOW=${glow};`,
    "// one line per skill: its clip and the moments when something happens, in seconds of the clip. at: it needs a target, run: the way there (reach: how close, go: the last bit",
    "// during the blow, along path), out: from here on the way home is the champion's own","export const SKILLS=["+sk.join(',\n  ')+`,\n  {clip:'down',beats:${downb}}];`,
    ...out.flatMap(i=>[...(i.lead?[i.lead]:[]),pic(i.text)]),
    `// the weapon at each stage: its length, and the place of its bone`,`const SAW=${JSON.stringify(saw).replace(/0\./g,'.').replace(/"/g,'')};`,
    ...(maps.length?[`export const maps=[${maps.map(m=>/^const \w+=PC\.map/.test(out.find(i=>i.names[0]===m).text)?'...'+m:m).join(',')}];`]:[]),
    `export const ready=()=>warm(${mats.join(',')});`,
    'export default E=>{const{'+EN.filter(x=>all.has(x)).join(',')+'}=E,'+`{${KIT.filter(x=>all.has(x)||x==='way').join(',')}}=kit(E,${items.some(i=>i.names[0]==='INK')?'INK':'[0xffffff,0xffffff]'},SAW);`,
    ...own,...inn.flatMap(i=>[...(i.lead?i.lead.split('\n'):[]),...pic(i.text).split('\n')].map(l=>'  '+l)),...(back.lead?['  '+back.lead]:[]),`  const HOMEWAY=way(${bt});`.replace('const HOMEWAY=way',body.includes('backAt(')||body.includes('BACK.')?'const BACK='+bt+',{backAt,goHome,tick}=way(BACK);//':'const{goHome,tick}=way'),'  return{beat,'+(H.tick||'tick,goHome')+'}};'];
  let t=L.join('\n')+'\n';t=t.replace(/way\(BACK\);\/\/\([^\n]*(\n(?!  return\{beat)[^\n]*)*/,'way(BACK);');
  t=t.replace(/;;+/g,';').replace(/\{;/g,'{').replace(/;\}/g,'}').replace(/\};\}/g,'}}');
  W(`${ROOT}/renbattle/fx/${h}.js`,t);console.log(h,t.length,'outside',out.length,'inside',inn.length,'maps',maps.join(),'mats',mats.join())}
