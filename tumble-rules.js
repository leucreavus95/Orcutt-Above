/* Boxes and balls that fall, stack and knock each other over, in a flat world (x to the right, y up). Used by Recess Slingshot.
   Every touch keeps the push it needed last time, so stacks stand still instead of trembling. Nothing here draws or knows about points. */
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));let ids=1;
export function box(x,y,w,h,o={}){const m=o.fixed?0:w*h*(o.dense||1);return{id:ids++,k:'box',x,y,a:0,vx:0,vy:0,w:0,hw:w/2,hh:h/2,im:m?1/m:0,ii:m?12/(m*(w*w+h*h)):0,m,f:o.f??.55,e:o.e||0,reach:Math.hypot(w,h)/2,hit:0,...o}}
export function orb(x,y,r,o={}){const m=o.mass||Math.PI*r*r*(o.dense||1);return{id:ids++,k:'orb',x,y,a:0,vx:0,vy:0,w:0,r,im:1/m,ii:2/(m*r*r),m,f:o.f??.5,e:o.e??.25,reach:r,hit:0,...o}}
// touches of two boxes: the side with the least overlap, then the two points of the other box that lie on it
function boxes(A,B,out){const ca=Math.cos(A.a),sa=Math.sin(A.a),cb=Math.cos(B.a),sb=Math.sin(B.a),dx=B.x-A.x,dy=B.y-A.y;let best=-1e9,ref=0,nx=0,ny=0;
  const axis=(ux,uy,h,who,i)=>{const d=dx*ux+dy*uy,o=who?A:B,co=who?ca:cb,so=who?sa:sb,s=Math.abs(d)-h-Math.abs(ux*co+uy*so)*o.hw-Math.abs(-ux*so+uy*co)*o.hh;if(s>0)return false;if(s>best+.004+Math.abs(best)*.02){best=s;ref=who*2+i;const q=d<0?-1:1;nx=ux*q;ny=uy*q}return true};
  if(!axis(ca,sa,A.hw,0,0)||!axis(-sa,ca,A.hh,0,1)||!axis(cb,sb,B.hw,1,0)||!axis(-sb,cb,B.hh,1,1))return;
  // R holds the side, I leans against it; n points from R to I
  const flip=ref>1,R=flip?B:A,I=flip?A:B,rx=flip?-nx:nx,ry=flip?-ny:ny,cr=flip?cb:ca,sr=flip?sb:sa,ci=flip?ca:cb,si=flip?sa:sb,wide=ref%2===0,h=wide?R.hw:R.hh,len=wide?R.hh:R.hw,tx=-ry,ty=rx;
  const lx=-(rx*ci+ry*si),ly=-(-rx*si+ry*ci);let p,q,e;if(Math.abs(lx)>Math.abs(ly)){const s=Math.sign(lx)||1;p=[s*I.hw,-s*I.hh];q=[s*I.hw,s*I.hh];e=s>0?0:2}else{const s=Math.sign(ly)||1;p=[s*I.hw,s*I.hh];q=[-s*I.hw,s*I.hh];e=s>0?1:3}
  const w=([a,b])=>[I.x+a*ci-b*si-R.x,I.y+a*si+b*ci-R.y];let P=w(p),Q=w(q),tp=P[0]*tx+P[1]*ty,tq=Q[0]*tx+Q[1]*ty;const d=tq-tp;let u0=0,u1=1;if(Math.abs(d)>1e-9){const a=(-len-tp)/d,b=(len-tp)/d;u0=Math.max(0,Math.min(a,b));u1=Math.min(1,Math.max(a,b))}else if(Math.abs(tp)>len)return;if(u0>u1)return;
  [u0,u1].forEach((u,i)=>{const X=P[0]+(Q[0]-P[0])*u,Y=P[1]+(Q[1]-P[1])*u,s=X*rx+Y*ry-h;if(s<=.0)out.push({A,B,nx,ny,x:R.x+X-rx*s*.5,y:R.y+Y-ry*s*.5,s,key:A.id+'_'+B.id+'_'+ref+e+i})})}
function orbBox(O,B,out){const c=Math.cos(B.a),s=Math.sin(B.a),dx=O.x-B.x,dy=O.y-B.y,lx=dx*c+dy*s,ly=-dx*s+dy*c;let qx=clamp(lx,-B.hw,B.hw),qy=clamp(ly,-B.hh,B.hh),nx,ny,d;
  if(qx===lx&&qy===ly){const ex=B.hw-Math.abs(lx),ey=B.hh-Math.abs(ly);if(ex<ey){nx=Math.sign(lx)||1;ny=0;qx=nx*B.hw;d=-ex}else{nx=0;ny=Math.sign(ly)||1;qy=ny*B.hh;d=-ey}}else{const a=lx-qx,b=ly-qy;d=Math.hypot(a,b);if(d>O.r)return;nx=a/d;ny=b/d}
  out.push({A:B,B:O,nx:nx*c-ny*s,ny:nx*s+ny*c,x:B.x+qx*c-qy*s,y:B.y+qx*s+qy*c,s:d-O.r,key:B.id+'_'+O.id})}
function orbs(A,B,out){const dx=B.x-A.x,dy=B.y-A.y,d=Math.hypot(dx,dy)||1e-6;if(d>A.r+B.r)return;out.push({A,B,nx:dx/d,ny:dy/d,x:A.x+dx/d*A.r,y:A.y+dy/d*A.r,s:d-A.r-B.r,key:A.id+'_'+B.id})}
export function world(){const W={bodies:[],old:new Map(),g:-10,touches:[],
  add(b){W.bodies.push(b);return b},
  step(dt=1/60){const L=W.bodies,T=[];for(const b of L){b.hit=0;b.by=null;if(b.im){b.vy+=W.g*dt*(b.float??1);b.w*=.995}}
    for(let i=0;i<L.length;i++)for(let j=i+1;j<L.length;j++){const A=L[i],B=L[j];if(!A.im&&!B.im||A.pass&&B.pass)continue;const r=A.reach+B.reach;if(Math.abs(A.x-B.x)>r||Math.abs(A.y-B.y)>r)continue;A.k==='box'?B.k==='box'?boxes(A,B,T):orbBox(B,A,T):B.k==='box'?orbBox(A,B,T):orbs(A,B,T)}
    for(const c of T){const{A,B,nx,ny}=c;c.ax=c.x-A.x;c.ay=c.y-A.y;c.bx=c.x-B.x;c.by=c.y-B.y;const ra=c.ax*ny-c.ay*nx,rb=c.bx*ny-c.by*nx,ta=c.ax*nx+c.ay*ny,tb=c.bx*nx+c.by*ny;c.mn=1/(A.im+B.im+A.ii*ra*ra+B.ii*rb*rb);c.mt=1/(A.im+B.im+A.ii*ta*ta+B.ii*tb*tb);
      const v=(B.vx-B.w*c.by-A.vx+A.w*c.ay)*nx+(B.vy+B.w*c.bx-A.vy-A.w*c.ax)*ny,e=Math.max(A.e,B.e);c.go=.2/dt*Math.max(0,-c.s-.008)+(v<-1.2?-v*e:0);c.fr=Math.sqrt(A.f*B.f);const o=W.old.get(c.key);c.pn=o?o.pn:0;c.pt=o?o.pt:0;c.p0=c.pn;push(c,c.pn,c.pt)}
    for(let k=0;k<12;k++)for(const c of T){const{A,B,nx,ny}=c;let vx=B.vx-B.w*c.by-A.vx+A.w*c.ay,vy=B.vy+B.w*c.bx-A.vy-A.w*c.ax;const p=Math.max(0,c.pn+c.mn*(c.go-(vx*nx+vy*ny))),d=p-c.pn;c.pn=p;push(c,d,0);vx=B.vx-B.w*c.by-A.vx+A.w*c.ay;vy=B.vy+B.w*c.bx-A.vy-A.w*c.ax;const m=c.fr*c.pn,t=clamp(c.pt-c.mt*(-vx*ny+vy*nx),-m,m),q=t-c.pt;c.pt=t;push(c,0,q)}
    W.old=new Map(T.map(c=>[c.key,c]));for(const c of T){if(c.pn>c.A.hit){c.A.hit=c.pn;c.A.by=c.B}if(c.pn>c.B.hit){c.B.hit=c.pn;c.B.by=c.A}}W.touches=T;
    for(const b of L){if(!b.im)continue;b.x+=b.vx*dt;b.y+=b.vy*dt;b.a+=b.w*dt}},
  // the fastest thing that still moves
  stir(){let m=0;for(const b of W.bodies)if(b.im)m=Math.max(m,Math.hypot(b.vx,b.vy),Math.abs(b.w)*.4);return m}};return W}
function push(c,pn,pt){const{A,B,nx,ny}=c,x=nx*pn-ny*pt,y=ny*pn+nx*pt;A.vx-=x*A.im;A.vy-=y*A.im;A.w-=A.ii*(c.ax*y-c.ay*x);B.vx+=x*B.im;B.vy+=y*B.im;B.w+=B.ii*(c.bx*y-c.by*x)}
