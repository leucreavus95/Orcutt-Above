// the skill icons of the seven: their real weapons (cut out of the models) with what each skill does. node icons8.js [ids] -> /tmp/ico7/sk-<id>-<n>.png
const {chromium}=require('playwright'),http=require('http'),fs=require('fs');const ROOT=process.env.ROOT||'/home/user/Orcutt-Above',OUT='/tmp/ico7/';fs.mkdirSync(OUT,{recursive:true});
const S=http.createServer((q,r)=>{const u=q.url.split('?')[0];if(u=='/'){r.setHeader('content-type','text/html');return r.end(`<script type=importmap>{"imports":{"three":"/three.module.min.js"}}</script><canvas id=c></canvas><script type=module src=/__i.js></script>`)}
const f=u=='/__i.js'?__dirname+'/icons8.page.js':ROOT+u;fs.readFile(f,(e,b)=>{if(e){console.log('MISSING',u);r.statusCode=404;return r.end()}r.setHeader('content-type',/js$/.test(f)?'text/javascript':'application/octet-stream');r.end(b)})}).listen(0,async()=>{
const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']}),p=await b.newPage();p.on('pageerror',e=>console.log('PE',e.message));p.on('console',m=>/error/.test(m.type())&&console.log(m.text().slice(0,300)));
await p.route(/meshopt_decoder/,r=>r.fulfill({contentType:'text/javascript',headers:{'access-control-allow-origin':'*'},body:fs.readFileSync('/tmp/rw/gt/node_modules/meshoptimizer/meshopt_decoder.mjs','utf8')}));
await p.goto('http://127.0.0.1:'+S.address().port);await p.waitForFunction('window.ok',null,{timeout:40000});
for(const id of(process.argv[2]||'chain,boar,sab,ray,drum,bow,panda').split(','))for(const n of[1,2,3]){const d=await p.evaluate(([i,n])=>icon(i,n),[id,n]);fs.writeFileSync(OUT+`raw-${id}-${n}.png`,Buffer.from(d.split(',')[1],'base64'))}
await b.close();S.close()});
