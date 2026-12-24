/* Every Locker item in every pose, own body and classmate's body.
   node pose.js out.jpg '<rows json>' "<pose pose ...>" [W=170] [yaws ".5 3.6"]
   row: {n:label, l:{look parts}, light:1 for the classmate's near body, 2 for the far one, yaw:[...]} */
const {chromium}=require('playwright'),http=require('http'),fs=require('fs'),path=require('path');(async()=>{const RT=process.env.ROOT||require('path').resolve(__dirname,'../..'),srv=http.createServer((q,r)=>{const u=decodeURIComponent(q.url.split('?')[0]);if(u==='/')return r.writeHead(200,{'content-type':'text/html'}),r.end('<canvas></canvas>');fs.readFile(path.join(RT,u),(e,b)=>{r.writeHead(e?404:200,{'content-type':u.endsWith('.js')?'text/javascript':'application/octet-stream'});r.end(b||'')})}).listen(0);
const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']}),p=await b.newPage();p.on('pageerror',e=>console.log('PE',e.message));p.on('console',m=>['error','warning'].includes(m.type())&&!/GPU stall|favicon/.test(m.text())&&console.log('CE',m.text()));await p.goto('http://localhost:'+srv.address().port);
const rows=JSON.parse(process.argv[3]),poses=process.argv[4].split(' '),W=+process.argv[5]||170,yaws=(process.argv[6]||'.5 3.6').split(' ').map(Number);
const u=await p.evaluate(async([rows,poses,W,yaws])=>{
 const M=await import('/student3d.js'),T=M.THREE,C=await import('/realm-crowd.js'),E=await import('/realm-emotes.js'),V=await import('/realm-moves.js'),Rd=await import('/realm-ride.js'),H=Math.round(W*1.2);
 const D={skin:'#e9b892',hair:'A',hairc:'#4a3426',eyes:'A',eyec:'#6b4426',brows:'A',nose:'A',mouth:'A',marks:'',beard:'',top:{m:'tee',c:{main:'#3f8fc4',trim:'#e8e2d0'}},bottom:{m:'joggers',c:{main:'#7f828a',trim:'#3b3d45'}},shoes:{m:'sneakers',c:{main:'#c43d3d',sole:'#f3efe4',lace:'#f3efe4'}}};
 const R=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});R.setSize(W,H);const S=new T.Scene();S.background=new T.Color('#9fb7c9');S.add(new T.HemisphereLight('#fff','#b9a48f',2.1));const k=new T.DirectionalLight('#fff3df',2);k.position.set(1.2,2.2,3);S.add(k);const fl=new T.Mesh(new T.PlaneGeometry(9,9).rotateX(-Math.PI/2),new T.MeshLambertMaterial({color:'#8a9a6a'}));fl.position.y=0;S.add(fl);const k2=new T.DirectionalLight('#dfe8ff',1.2);k2.position.set(-1.2,2,-3);S.add(k2);
 const st=await M.makeStudent(),TALL=1.65;st.root.scale.setScalar(TALL);S.add(st.root);
 const oak=new T.MeshLambertMaterial({color:'#a87440'}),steel=new T.MeshLambertMaterial({color:'#c9d2d8'}),tool=new T.Group();const hf=new T.Mesh(new T.CylinderGeometry(.0115,.0135,.5,8).rotateX(Math.PI/2),oak);hf.position.z=.14;const hd=new T.Mesh(new T.BoxGeometry(.03,.14,.07),steel);hd.position.set(0,-.04,.37);tool.add(hf,hd);S.add(tool);
 const rg=V.rig(st.root,1),em=E.makeEmoter(st.root),rd=Rd.makeRider(st.root);let mounts={};
 const c=document.createElement('canvas'),nY=r=>(r.yaw||yaws).length;c.width=W*poses.length+0;c.height=H*rows.reduce((a,r)=>a+nY(r),0);const x=c.getContext('2d'),cam=new T.OrthographicCamera(-1,1,1,-1,.1,20);let y0=0;
 let light=null;
 for(const r of rows){const look={...D,...r.l};await st.set(look);if(light){light.removeFromParent();light=null}
  const body=st.skin.parent;
  if(r.light){const lb=await C.lightBody(look),src=lb.st.skin,sk=new T.Skeleton(src.skeleton.bones.map(b=>st.bones[b.name]),src.skeleton.boneInverses),m=new T.SkinnedMesh(r.light===2?lb.far:lb.near,new T.MeshLambertMaterial({vertexColors:true}));m.bind(sk,src.bindMatrix);m.frustumCulled=false;light=m;
    st.root.traverse(o=>{if(o.isMesh&&o.visible)o.userData.hid=1});body.add(m);window.__hide=()=>st.root.traverse(o=>{if(o.isMesh&&o!==m&&o.visible&&o!==st.face.sheet)o.visible=false});}
  for(let i=0;i<poses.length;i++){const[n,t0]=poses[i].split(':'),t=+(t0||0);for(const q of Object.values(mounts))q.g.visible=false;tool.visible=false;
   em.before();if(st.__rd){rd.before();st.__rd=0}rg.before();em.drop();st.mixer.stopAllAction();const clip=st.clips[n]?n:'idle',a=st.clips[clip].reset().play();a.time=st.clips[n]?t*a.getClip().duration:.5;st.mixer.update(0);rg.after();st.root.updateMatrixWorld(true);let wide=1,cy=.56*TALL;
   if(n==='chop'||n==='mine'){tool.visible=true;rg.pose(V.sample(n,t),1,tool,0);wide=1.15}
   else if(n==='pick')rg.pose(V.gather(t,{berry:[-.06,.33,.27],left:false}),1,null,0);
   else if(E.EMOTES[n]){em.play(n,false);for(let z=0;z<t;z+=.05){em.before();em.step(.05,false)};wide=1.12}
   else if(Rd.MOUNTS[n]){let m=mounts[n];if(!m){m=mounts[n]=Rd.makeMount(n,await Rd.loadMount(n));S.add(m.g)}m.g.visible=true;const spd=[0,7,9.5][t|0];for(let z=0;z<1+(t%1);z+=.033)m.step(.033,spd);S.updateMatrixWorld(true);rd.after();rd.sit(m.g.localToWorld(m.seat.clone()),TALL,1,spd>8?1:spd>4?.45:0);st.__rd=1;wide=1.45;cy=.72*TALL}
   if(r.light)window.__hide();
   st.root.updateMatrixWorld(true);let h=1.26*TALL*wide,w=h*W/H;Object.assign(cam,{left:-w/2,right:w/2,top:h/2,bottom:-h/2});if(r.zoom){const[zy,zh]=r.zoom;h=zh*TALL;w=h*W/H;Object.assign(cam,{left:-w/2,right:w/2,top:h/2,bottom:-h/2});cy=zy*TALL;if(r.follow){const q=st.bones[r.follow].getWorldPosition(new T.Vector3());cam.userData.at=q}}cam.updateProjectionMatrix();
   (r.yaw||yaws).forEach((yaw,j)=>{const at=r.zoom&&r.follow?cam.userData.at:new T.Vector3(0,cy,0);cam.position.set(at.x+Math.sin(yaw)*6,at.y+(r.up??1.2),at.z+Math.cos(yaw)*6);cam.lookAt(at);R.render(S,cam);x.drawImage(R.domElement,i*W,(y0+j)*H);x.fillStyle='#000';x.font='11px sans-serif';if(!i)x.fillText(r.n+(r.light?' MATE':''),3,(y0+j)*H+12);x.fillText(poses[i],i*W+3,(y0+j)*H+H-4)})}
  y0+=nY(r)}
 return c.toDataURL('image/jpeg',.88)},[rows,poses,W,yaws]);fs.writeFileSync(process.argv[2],Buffer.from(u.split(',')[1],'base64'));await b.close();srv.close()})().catch(e=>{console.error(e);process.exit(1)})
