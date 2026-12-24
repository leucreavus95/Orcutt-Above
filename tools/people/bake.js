/* Makes the ready-made bodies of the Realm's people (models/people, realm-bodylist.js), with the game's own code: realm-people.js says who wears what, realm-crowd.js dresses and thins them.
   node tools/people/bake.js         after a change to anybody's look (realm-people.js, RL_CAST, a new village), to the student body, or to hair, faces and clothes. About 3 minutes; commit what it writes
   node tools/people/bake.js check   says whether that is needed
   Needs playwright and meshoptimizer (npm i meshoptimizer somewhere, and NODE_PATH to it). */
const fs=require('fs'),path=require('path'),http=require('http'),crypto=require('crypto');
const ROOT=path.join(__dirname,'../..'),OUT=path.join(ROOT,'models/people'),LIST=path.join(ROOT,'realm-bodylist.js');
const bare=f=>fs.readFileSync(path.join(ROOT,f)).toString('latin1').replace(/\?v=\d+/g,'');
// everything a body is made from, apart from the looks themselves
const sources=()=>{const h=crypto.createHash('sha1');for(const f of['student-body.glb','student-academy.glb',...fs.readdirSync(path.join(ROOT,'models/student')).sort().map(f=>'student/'+f)])h.update(fs.readFileSync(path.join(ROOT,'models',f)));
  for(const f of['student-face.js','student-facepics.js','three-simplify.js','realm-thin.js'])h.update(bare(f));
  h.update(bare('student3d.js').split('/* ---------- still pictures')[0]);h.update(bare('realm-crowd.js').split('/* ---------- the class ---------- */')[0]);return h.digest('hex').slice(0,10)};
const TYPE={'.html':'text/html','.js':'text/javascript','.json':'application/json','.svg':'image/svg+xml','.webp':'image/webp','.png':'image/png'};
const serve=()=>new Promise(ok=>{const s=http.createServer((q,r)=>{const f=path.join(ROOT,decodeURIComponent(q.url.split('?')[0]).replace(/\/$/,'/index.html'));fs.readFile(f,(e,b)=>{r.writeHead(e?404:200,{'content-type':TYPE[path.extname(f)]||'application/octet-stream'});r.end(e?'':b)})}).listen(0,()=>ok(s))});

(async()=>{const{chromium}=require('playwright'),s=await serve(),at='http://localhost:'+s.address().port+'/',b=await chromium.launch(),p=await b.newPage();
  await p.route(u=>u.hostname!=='localhost',r=>r.abort());await p.addInitScript(()=>{if(window===top)window.claude={}});
  await p.goto(at);await p.waitForFunction(()=>typeof state!=='undefined'&&state);
  const people=await p.evaluate(async()=>{state=defaultState();store.kind='local';store.db=null;await realmUp();const L={};
    const add=(land,who,l)=>{if(l)(L[land]=L[land]||[]).push([who,l])};
    // Jory turns up everywhere, and whoever has no land of their own: they get a file for themselves
    for(const k of Object.keys(RL_CAST))if(k!=='dot')add(Object.keys(RL_HOME).find(r=>RL_HOME[r].split(' ').includes(k))||'x',k,rlFolk(k).look);
    for(const r in RL_REG)add(r,'race keeper',rlFolk('race keeper '+r).look);
    for(const n of RL_NODES)if(n.t==='town'){add(n.reg,'merchant',rlFolk('merchant '+n.id).look);rlVillagers(n.id).forEach(v=>add(n.reg,'villager',v.look))}
    return L});
  const mark=l=>{let h=2166136261;for(const c of JSON.stringify(l))h=Math.imul(h^c.charCodeAt(0),16777619);return(h>>>0).toString(36)};   // as in realm-bodies.js
  const list={},seen=new Map();for(const land of Object.keys(people).sort()){let n=0;people[land]=people[land].filter(([who,l])=>{const k=mark(l),t=JSON.stringify(l);if(seen.has(k)){if(seen.get(k)!==t)throw Error('two looks with one mark: '+who);return false}seen.set(k,t);list[k]=[land,n++];return true})}
  const src=sources(),old=fs.existsSync(LIST)?fs.readFileSync(LIST,'utf8'):'',body=JSON.stringify(list).replace(/\],/g,'],\n');
  if(process.argv[2]==='check'){const good=old.includes(body)&&old.includes(`FROM='${src}'`);console.log(good?'The ready-made bodies are up to date.':'OUT OF DATE: run node tools/people/bake.js and commit what it writes.');await b.close();s.close();process.exitCode=good?0:1;return}

  const{MeshoptEncoder:E}=await import(require.resolve('meshoptimizer'));await E.ready;
  await p.goto(at+'three-gltf.js');await p.setContent('<base href="'+at+'">');
  await p.evaluate(async at=>{const C=await import(at+'realm-crowd.js'),b64=a=>{const u=new Uint8Array(a.buffer,a.byteOffset,a.byteLength);let s='';for(let i=0;i<u.length;i+=32768)s+=String.fromCharCode(...u.subarray(i,i+32768));return btoa(s)};
    const flat=g=>({n:g.attributes.position.count,ix:b64(new Uint32Array(g.index.array)),...Object.fromEntries(Object.entries(g.attributes).map(([k,a])=>[k,b64(new Float32Array(a.array))]))});
    window.make=async(l,sheet)=>{const b=await C.lightBody(l),o={near:flat(b.near),far:flat(b.far),face:b.face.image.toDataURL('image/webp',.92).split(',')[1]};if(sheet)o.sheet=flat(b.st.face.sheet.geometry);if(b.own){b.near.dispose();b.far.dispose();b.face.dispose()}return o}},at);
  const floats=t=>{const u=Buffer.from(t,'base64');return new Float32Array(u.buffer.slice(u.byteOffset,u.byteOffset+u.length))},ints=t=>new Uint32Array(floats(t).buffer);
  const grid=(d,n)=>Int32Array.from(d,v=>-n<<24|Math.round(v*2**n)&0xffffff);
  const lin=v=>{const c=v<=.0031308?v*12.92:1.055*v**(1/2.4)-.055,q=Math.round(Math.min(1,Math.max(0,c))*255)/255;return Math.round((q<=.04045?q/12.92:((q+.055)/1.055)**2.4)*65535)};   // one of the 256 steps a screen shows
  const box=()=>{const parts=[];let len=0;return{put(d){const a=len;parts.push(Buffer.from(d));len+=d.length;return[a,d.length]},write(f,head){const h=Buffer.from(JSON.stringify(head)),n=Buffer.alloc(4);n.writeUInt32LE(h.length);fs.writeFileSync(f,Buffer.concat([n,h,...parts]));return len}}};
  function shape(B,g){const ix=ints(g.ix),[map,n]=E.reorderMesh(ix,true,true),P=floats(g.position),N=floats(g.normal),out=[n,ix.length];if(n>65535)throw Error('too many points');
    const put=(d,c,w,mode)=>out.push(...B.put(E.encodeGltfBuffer(new Uint8Array(d.buffer,d.byteOffset,d.byteLength),c,w,mode))),each=(T,w,fn)=>{const o=new T(n*w);for(let i=0;i<g.n;i++)if(map[i]!==0xffffffff)fn(o,map[i]*w,i);return o};
    put(Uint16Array.from(ix),ix.length,2,'TRIANGLES');put(grid(each(Float32Array,3,(o,a,i)=>o.set(P.subarray(i*3,i*3+3),a)),15),n,12,'ATTRIBUTES');
    put(E.encodeFilterOct(each(Float32Array,4,(o,a,i)=>{const l=Math.hypot(...N.subarray(i*3,i*3+3))||1;for(let k=0;k<3;k++)o[a+k]=N[i*3+k]/l}),n,4,8),n,4,'ATTRIBUTES');
    if(!g.skinIndex){const U=floats(g.uv);put(grid(each(Float32Array,2,(o,a,i)=>o.set(U.subarray(i*2,i*2+2),a)),14),n,8,'ATTRIBUTES');return out}
    const C=floats(g.color),J=floats(g.skinIndex),W=floats(g.skinWeight);
    put(each(Uint16Array,4,(o,a,i)=>{for(let k=0;k<3;k++)o[a+k]=lin(C[i*3+k])}),n,8,'ATTRIBUTES');
    const we=each(Uint8Array,4,(o,a,i)=>{const w=[...W.subarray(i*4,i*4+4)],t=w.reduce((x,y)=>x+y,0)||1,q=w.map(v=>Math.round(v/t*255));q[q.indexOf(Math.max(...q))]+=255-q.reduce((x,y)=>x+y,0);o.set(q,a)});
    put(each(Uint8Array,4,(o,a,i)=>{for(let k=0;k<4;k++)o[a+k]=we[a+k]?J[i*4+k]:0}),n,4,'ATTRIBUTES');put(we,n,4,'ATTRIBUTES');return out}
  fs.rmSync(OUT,{recursive:true,force:true});fs.mkdirSync(OUT,{recursive:true});let sheet=null;const sum=crypto.createHash('sha1');
  for(const land of Object.keys(people).sort()){const A=box(),N=box(),far={who:[],faces:[]},near={who:[]};
    for(const[,l]of people[land]){const o=await p.evaluate(([l,s])=>make(l,s),[l,!sheet]);sheet=sheet||o.sheet;far.who.push(shape(A,o.far));far.faces.push(A.put(Buffer.from(o.face,'base64')));near.who.push(shape(N,o.near))}
    far.sheet=shape(A,sheet);A.write(path.join(OUT,land+'.bin'),far);N.write(path.join(OUT,land+'-near.bin'),near);
    for(const f of[land,land+'-near'])sum.update(fs.readFileSync(path.join(OUT,f+'.bin')));console.log(land,people[land].length,'people',...[land,land+'-near'].map(f=>(fs.statSync(path.join(OUT,f+'.bin')).size/1e3|0)+' KB'))}
  fs.writeFileSync(LIST,`// Who has a ready-made body in models/people: the mark of their look, the file, and their place in it. Written by tools/people/bake.js, not by hand\nexport const STAMP='${sum.digest('hex').slice(0,8)}',FROM='${src}';\nexport const BODIES=${body};\n`);
  await b.close();s.close()})().catch(e=>{console.error(e);process.exit(1)});
