// Paints the Realm's ground tiles. Every stroke is drawn wrapped, so tiles repeat without a seam.
const N=1024,OUT=512;
let sd=1;const R=()=>{sd=(sd+0x6D2B79F5)|0;let t=Math.imul(sd^sd>>>15,sd|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296};
const rr=(a,b)=>a+R()*(b-a),mix=(a,b,t)=>a+(b-a)*t,sm=(a,b,x)=>{const t=Math.min(1,Math.max(0,(x-a)/(b-a)));return t*t*(3-2*t)};
const hex=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)),css=(c,a)=>`rgba(${c.map(v=>Math.round(Math.max(0,Math.min(255,v)))).join()},${a==null?1:a})`,cm=(a,b,t)=>a.map((v,i)=>mix(v,b[i],t)),sc=(c,k)=>c.map(v=>v*k);
// noise that repeats every tile
function noise(f){const g=Float32Array.from({length:f*f},R);return(x,y)=>{x=x/N*f;y=y/N*f;const i=Math.floor(x),j=Math.floor(y);let u=x-i,v=y-j;u=u*u*(3-2*u);v=v*v*(3-2*v);const G=(a,b)=>g[((b%f+f)%f)*f+(a%f+f)%f];return mix(mix(G(i,j),G(i+1,j),u),mix(G(i,j+1),G(i+1,j+1),u),v)}}
function fbm(f,o){const L=[];for(let i=0;i<o;i++)L.push(noise(f<<i));return(x,y)=>{let s=0,a=.5,t=0;for(const n of L){s+=n(x,y)*a;t+=a;a*=.5}return s/t}}
function base(x,fn){const im=x.createImageData(N,N),d=im.data;for(let j=0;j<N;j++)for(let i=0;i<N;i++){const c=fn(i,j),k=(j*N+i)*4;d[k]=c[0];d[k+1]=c[1];d[k+2]=c[2];d[k+3]=255}x.putImageData(im,0,0)}
function wrap(x,px,py,r,f){for(const a of[-N,0,N])for(const b of[-N,0,N]){if(px+a<-r||px+a>N+r||py+b<-r||py+b>N+r)continue;x.save();x.translate(px+a,py+b);f(x);x.restore()}}
function blob(x,r,n,j){const p=[];for(let i=0;i<n;i++){const a=i/n*6.283;p.push([Math.cos(a)*r*(1-R()*j),Math.sin(a)*r*(1-R()*j)])}return p}
function path(x,p){x.beginPath();const m=(a,b)=>[(a[0]+b[0])/2,(a[1]+b[1])/2];let s=m(p[p.length-1],p[0]);x.moveTo(...s);p.forEach((q,i)=>x.quadraticCurveTo(...q,...m(q,p[(i+1)%p.length])));x.closePath()}
// a rounded pebble with a lit top left and a shadow
function pebble(x,px,py,r,c,flat){const p=blob(x,r,7,.35),s=flat||.8,a=R()*3;wrap(x,px,py,r*2,q=>{q.scale(1,s);q.save();q.translate(r*.18,r*.28);q.rotate(a);path(q,p);q.fillStyle='rgba(20,14,8,.38)';q.fill();q.restore();q.rotate(a);path(q,p);q.fillStyle=css(sc(c,.78));q.fill();q.save();q.clip();q.rotate(-a);q.translate(-r*.2,-r*.26);q.rotate(a);path(q,p.map(v=>[v[0]*.86,v[1]*.86]));q.fillStyle=css(c);q.fill();q.rotate(-a);q.beginPath();q.ellipse(-r*.2,-r*.25,r*.42,r*.26,-.5,0,7);q.fillStyle=css(sc(c,1.16),.8);q.fill();q.restore()})}
// one blade: a tapered curve, dark at the root
function blade(q,x,y,l,w,a,b,c0,c1){const tx=x+Math.sin(a)*l,ty=y-Math.cos(a)*l,mx=x+Math.sin(a*.35)*l*.55,my=y-Math.cos(a*.35)*l*.55,g=q.createLinearGradient(x,y,tx,ty);g.addColorStop(0,c0);g.addColorStop(1,c1);q.fillStyle=g;q.beginPath();q.moveTo(x-w,y);q.quadraticCurveTo(mx-w*.8,my,tx,ty);q.quadraticCurveTo(mx+w*.8,my,x+w,y);q.fill()}
const T={
 grass(x){const n=fbm(4,4),m=fbm(8,3);base(x,(i,j)=>cm([46,74,28],[74,108,40],n(i,j)));
  for(let k=0;k<5200;k++){const px=R()*N,py=(k/5200*1.0)*N,v=n(px,py),u=m(px,py),L=rr(20,38)*mix(.75,1.25,v),hue=sm(.4,.68,u),c=cm(cm([88,130,46],[150,178,72],v*R()*1.5),[172,176,84],hue*.5*R()),n2=3+(R()*3|0),B=[];
   for(let i=0;i<n2;i++)B.push([rr(-9,9),rr(-3,3),L*rr(.7,1.1),rr(2,3.4),rr(-.8,.8),rr(.82,1.12)]);
   wrap(x,px,py,60,q=>{for(const b of B)blade(q,b[0],b[1],b[2],b[3],b[4],0,css(sc(c,.42*b[5]),.85),css(sc(c,b[5])))})}
  // clover and tiny leaves in the thicker patches
  for(let k=0;k<260;k++){const px=R()*N,py=R()*N;if(n(px,py)<.52)continue;const r=rr(4,7),a=R()*6,c=cm([84,138,62],[118,166,76],R());wrap(x,px,py,20,q=>{q.rotate(a);for(let i=0;i<3;i++){q.rotate(2.094);q.beginPath();q.ellipse(0,-r*.8,r*.62,r*.72,0,0,7);q.fillStyle='rgba(20,36,10,.3)';q.fill();q.beginPath();q.ellipse(-.8,-r*.9,r*.55,r*.64,0,0,7);q.fillStyle=css(c);q.fill()}})}},
 basalt(x){cells(x,46,[[92,74,68],[116,92,80],[78,64,62]],[30,18,16],{gap:5,rough:.16,light:1.22});const n=fbm(8,3);
  for(let k=0;k<900;k++)dot(x,R()*N,R()*N,rr(1,3.2),[36,26,26],.45);for(let k=0;k<120;k++)pebble(x,R()*N,R()*N,rr(4,11),cm([84,68,62],[124,98,84],R()));
  for(let k=0;k<1500;k++){const px=R()*N,py=R()*N;if(n(px,py)>.55)dot(x,px,py,rr(1,3),[168,140,122],.28)}},
 marble(x){cells(x,30,[[226,216,194],[240,232,214],[212,200,178]],[150,134,104],{gap:4,rough:.07,light:1.05});veins(x,26,[168,150,118],.35);veins(x,12,[255,250,236],.6);for(let k=0;k<500;k++)dot(x,R()*N,R()*N,rr(1,2.4),[170,150,118],.3)},
 litter(x){const n=fbm(5,4);base(x,(i,j)=>cm([44,34,48],[74,58,76],n(i,j)));
  for(let k=0;k<1700;k++){const px=R()*N,py=R()*N,l=rr(12,24),w=l*rr(.28,.42),a=R()*6.28,c=cm(cm([104,84,112],[132,104,120],R()),[84,98,92],R()<.25?1:0),d=rr(.72,1.15);wrap(x,px,py,40,q=>{q.rotate(a);const lf=()=>{q.beginPath();q.moveTo(-l,0);q.quadraticCurveTo(-l*.1,-w*1.5,l,0);q.quadraticCurveTo(-l*.1,w*1.5,-l,0)};q.save();q.rotate(-a);q.translate(2,4);q.rotate(a);lf();q.fillStyle='rgba(10,4,16,.4)';q.fill();q.restore();lf();q.fillStyle=css(sc(c,d));q.fill();q.strokeStyle=css(sc(c,d*.62),.8);q.lineWidth=1.4;q.beginPath();q.moveTo(-l*1.2,0);q.lineTo(l*.85,0);q.stroke()})}
  for(let k=0;k<70;k++)twig(x,[70,52,62]);},
 snow(x){const n=fbm(3,5),m=fbm(9,3);base(x,(i,j)=>{const a=n(i,j),h=n(i+9,j+9),l=(a-h)*9+m(i,j)*.16;return cm([196,212,230],[250,253,255],Math.min(1,Math.max(0,.55+l+(a-.5)*.5)))});
  for(let k=0;k<1500;k++)dot(x,R()*N,R()*N,rr(.8,2.2),R()<.6?[255,255,255]:[172,194,220],.55);for(let k=0;k<26;k++){const px=R()*N,py=R()*N;wrap(x,px,py,60,q=>{for(let i=0;i<5;i++)blade(q,(i-2)*4,0,20+i%3*7,2,(i-2)*.24,0,css([120,132,128],.8),css([170,172,150]))})}},
 paving(x){cells(x,34,[[178,160,128],[196,178,146],[160,142,112]],[92,82,54],{gap:9,rough:.1,light:1.12});veins(x,10,[112,98,74],.45);
  for(let k=0;k<700;k++){const px=R()*N,py=R()*N;if(!GAP(px,py))continue;const c=cm([112,120,62],[150,150,80],R());wrap(x,px,py,30,q=>{for(let i=0;i<4;i++)blade(q,(i-1.5)*3,0,12+i%2*6,1.8,(i-1.5)*.35,0,css(sc(c,.5),.8),css(c))})}},
 dirt(x){const n=fbm(4,5),m=fbm(22,3);base(x,(i,j)=>{const a=n(i,j),h=n(i+7,j+8),l=(a-h)*3.2+(m(i,j)-.5)*.5;return sc(cm([128,98,66],[176,142,100],Math.min(1,Math.max(0,.5+l))),1)});
  for(let k=0;k<2200;k++)dot(x,R()*N,R()*N,rr(1,3),R()<.5?[92,68,44]:[202,172,130],.3);
  for(let k=0;k<330;k++){const r=R()<.8?rr(3,8):rr(9,19);pebble(x,R()*N,R()*N,r,cm(cm([150,132,108],[184,168,142],R()),[138,128,120],R()*.6))}},
 sand(x){const n=fbm(3,4),m=fbm(40,2);const wv=(i,j)=>Math.sin((j/N*15+(n(i,j)-.5)*3.2)*6.283);base(x,(i,j)=>{const w=wv(i,j),g=wv(i,j+4)-w,l=.5+g*.42+(m(i,j)-.5)*.35+(n(i,j)-.5)*.4;return cm([196,172,126],[240,224,184],Math.min(1,Math.max(0,l)))});
  for(let k=0;k<3200;k++)dot(x,R()*N,R()*N,rr(.7,1.9),R()<.5?[166,138,96]:[255,246,216],.4);for(let k=0;k<44;k++)pebble(x,R()*N,R()*N,rr(4,9),cm([232,214,196],[214,176,158],R()))},
 noise(x){const a=fbm(3,5),b=fbm(4,5),c=fbm(2,4),s=v=>sm(.22,.78,v)*255;base(x,(i,j)=>[s(a(i,j)),s(b(i,j)),s(c(i,j))])},
};
function dot(x,px,py,r,c,a){wrap(x,px,py,r+2,q=>{q.beginPath();q.arc(0,0,r,0,7);q.fillStyle=css(c,a);q.fill()})}
function twig(x,c){const px=R()*N,py=R()*N,l=rr(24,60),a=R()*6.28,b=rr(-14,14);wrap(x,px,py,80,q=>{for(const[o,k]of[[3,'rgba(8,4,12,.4)'],[0,css(sc(c,1.25))]]){q.save();q.translate(o*.6,o);q.rotate(a);q.strokeStyle=k;q.lineWidth=4;q.lineCap='round';q.beginPath();q.moveTo(-l,0);q.quadraticCurveTo(0,b,l,0);q.moveTo(l*.2,b*.4);q.lineTo(l*.5,b+12);q.stroke();q.restore()}})}
function veins(x,n,c,a){for(let k=0;k<n;k++){let px=R()*N,py=R()*N,d=R()*6.28;const P=[[0,0]];let u=0,v=0;for(let i=0;i<7+R()*9;i++){d+=rr(-.7,.7);u+=Math.cos(d)*22;v+=Math.sin(d)*22;P.push([u,v])}wrap(x,px,py,380,q=>{q.strokeStyle=css(c,a);q.lineWidth=rr(1.2,2.6);q.lineJoin='round';q.beginPath();P.forEach((p,i)=>i?q.lineTo(...p):q.moveTo(...p));q.stroke()})}}
// broken stone: nearest-point cells with a bevel, wobbled edges and gaps
let GAP=()=>false;
function cells(x,n,cols,gapc,o){const side=Math.round(Math.sqrt(n)),st=N/side,P=[];for(let j=0;j<side;j++)for(let i=0;i<side;i++)P.push({x:(i+.5+rr(-.36,.36))*st,y:(j+.5+rr(-.36,.36))*st,c:cm(cols[R()*3|0],cols[R()*3|0],R()),t:[rr(-.1,.1),rr(-.1,.1)],k:rr(.92,1.08)});
 const w1=fbm(9,3),w2=fbm(9,3),tx=fbm(24,3),big=fbm(4,3),E=new Float32Array(N*N);
 base(x,(i,j)=>{const u=i+(w1(i,j)-.5)*46,v=j+(w2(i,j)-.5)*46;let a=1e9,b=1e9,A=null,B=null,ax,ay,bx,by;const ci=Math.floor(u/st),cj=Math.floor(v/st);
  for(let q=-2;q<3;q++)for(let r=-2;r<3;r++){const p=P[((cj+r)%side+side)%side*side+((ci+q)%side+side)%side],gx=p.x+Math.floor((ci+q)/side)*N-u,gy=p.y+Math.floor((cj+r)/side)*N-v,d=gx*gx+gy*gy;if(d<a){b=a;B=A;bx=ax;by=ay;a=d;A=p;ax=gx;ay=gy}else if(d<b){b=d;B=p;bx=gx;by=gy}}
  const dx=bx-ax,dy=by-ay,L=Math.hypot(dx,dy)||1,e=((ax+bx)/2*dx+(ay+by)/2*dy)/L;E[j*N+i]=e;
  const t=tx(i,j),bev=1-sm(o.gap,o.gap+13,e),lit=-(dx*.5+dy*.85)/L;   // light from the top left
  let c=sc(A.c,A.k*(1+(t-.5)*o.rough*4+(big(i,j)-.5)*.2+(ax*A.t[0]+ay*A.t[1])/st*.6));c=sc(c,1+bev*(lit*-.30));return cm(sc(gapc,.8+t*.5),c,sm(o.gap-3,o.gap+2,e))});
 GAP=(i,j)=>E[(j|0)*N+(i|0)]<o.gap}
window.paint=(k,seed)=>{sd=seed;const c=document.createElement('canvas');c.width=c.height=N;const x=c.getContext('2d',{willReadFrequently:true});T[k](x);const o=document.createElement('canvas');o.width=o.height=OUT;const y=o.getContext('2d');y.imageSmoothingQuality='high';y.drawImage(c,0,0,OUT,OUT);return o};
window.KEYS=Object.keys(T);
