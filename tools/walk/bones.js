// ROOT=<site folder> node tools/walk/bones.js : on a slow computer (makePace, realm-light.js) shadows are drawn every other picture.
// Does a walking body still show its newest pose in every picture? Fails if even one picture shows an old one.
const {chromium}=require('playwright'),http=require('http'),fs=require('fs'),path=require('path'),ROOT=process.env.ROOT||path.join(__dirname,'../..');
(async()=>{const srv=http.createServer((q,r)=>{const u=q.url.split('?')[0];if(u==='/'){r.writeHead(200,{'content-type':'text/html'});return r.end('<body>')}
  fs.readFile(path.join(ROOT,u),(e,b)=>{r.writeHead(e?404:200,{'content-type':'text/javascript'});r.end(e?'':b)})});await new Promise(r=>srv.listen(0,r));
 const br=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']}),pg=await br.newPage();await pg.goto('http://localhost:'+srv.address().port+'/');
 const res=await pg.evaluate(async()=>{const T=await import('/three.module.min.js'),{makePace}=await import('/realm-light.js'),R=new T.WebGLRenderer(),S=new T.Scene(),C=new T.PerspectiveCamera(50,1,.1,50);R.setSize(64,64);R.shadowMap.enabled=true;C.position.set(0,1,6);
  const sun=new T.DirectionalLight();sun.castShadow=true;sun.position.set(2,5,3);S.add(sun);const g=new T.BoxGeometry(),n=g.attributes.position.count,one=new Float32Array(n*4);for(let i=0;i<n;i++)one[i*4]=1;
  g.setAttribute('skinIndex',new T.Uint16BufferAttribute(new Uint16Array(n*4),4));g.setAttribute('skinWeight',new T.BufferAttribute(one,4));const m=new T.SkinnedMesh(g,new T.MeshLambertMaterial()),b=new T.Bone();m.add(b);m.bind(new T.Skeleton([b]));m.castShadow=true;S.add(m);
  const pace=makePace({renderer:R,resize(){},base:1,less(){}}),out={};for(const step of[0,1,2,3,4]){pace.set(step);let old=0;for(let i=1;i<=20;i++){b.position.x=i*.01+step;pace.shadows();R.render(S,C);if(Math.abs(m.skeleton.boneMatrices[12]-b.position.x)>1e-4)old++}out['step '+step]=old}return out});
 console.log('pictures with an old pose, of 20:',JSON.stringify(res));await br.close();srv.close();process.exit(Object.values(res).some(v=>v)?1:0)})()
