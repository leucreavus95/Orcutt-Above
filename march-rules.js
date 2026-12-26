/* The rules of Marble March: a row of marbles rolls along a track, the student in the middle shoots more marbles into it, three of a color are gone. Nothing here draws; march3d.js does that.
   The ground is 12 by 12, x goes right and z comes toward the player. b[0] is the last marble of the row, s its place on the track */
export const D=.8,SHIFT=300,SHOT=17,EDGE=8.2;
export const POWERS=['aim','slow','push','wild','lucky','time'];
const T=Math.PI*2,spin=(a,b,n,s,d=1,k=1)=>Array.from({length:Math.ceil(n*22)+1},(_,i,)=>{const u=i/Math.ceil(n*22),r=a+(b-a)*u,w=s+d*u*n*T;return[Math.cos(w)*r*k,Math.sin(w)*r]});
const rows=(z,X)=>{const L=[];z.forEach((q,i)=>{const s=i%2?-1:1;for(let j=0;j<=8;j++)L.push([s*(-X+j*X/4),q]);if(i<z.length-1){const r=(z[i+1]-q)/2;for(let j=1;j<6;j++){const a=-Math.PI/2+j*Math.PI/6;L.push([s*(X+Math.cos(a)*Math.abs(r)*.9),q+r+Math.sin(a)*r])}}});return L};
const onion=()=>{const L=[],arc=(r,a,b,n)=>{for(let i=0;i<=n;i++){const w=a+(b-a)*i/n;L.push([Math.cos(w)*r,Math.sin(w)*r])}},turn=(r,R,w,d)=>{const m=(r+R)/2,h=(R-r)/2;for(let i=1;i<6;i++){const k=i*Math.PI/6,q=m+h*Math.cos(k),z=h*Math.sin(k)/m*d;L.push([Math.cos(w+z)*q,Math.sin(w+z)*q])}};arc(5.6,-2.2,2.4,26);turn(4.15,5.6,2.4,1);arc(4.15,2.4,-2.2,22);turn(2.7,4.15,-2.2,-1);arc(2.7,-2.2,2.3,16);return L};
const box=()=>{const L=[],c=[[-5.6,-5.6],[5.6,-5.6],[5.6,5.6],[-5.6,5.6],[-5.6,-4.2],[4.2,-4.2],[4.2,4.2],[-4.2,4.2],[-4.2,-2.8],[2.8,-2.8],[2.8,2.8],[-2.8,2.8]];for(let i=0;i<c.length-1;i++){const[a,b]=[c[i],c[i+1]],l=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.round(l/1.1);for(let j=i?1:0;j<n;j++)L.push([a[0]+(b[0]-a[0])*j/n,a[1]+(b[1]-a[1])*j/n])}return L};
const wave=()=>{const L=[];for(let i=0;i<=70;i++){const u=i/70,a=-2.4+u*T*1.72,r=5.1-u*2.2+Math.sin(a*5)*.4;L.push([Math.cos(-a)*r,Math.sin(-a)*r])}return L};
/* The boards: track, where the student stands, how many marbles, colors, speed */
export const BOARDS=[
  {path:spin(5.6,2.9,1.75,-2.3),at:[0,0],n:28,kinds:4,v:.6},
  {path:rows([-5.2,-3.5,-1.8,-.1],4.7),at:[0,4.3],n:31,kinds:4,v:.62},
  {path:onion(),at:[0,0],n:35,kinds:4,v:.8},
  {path:box(),at:[0,0],n:38,kinds:5,v:.86},
  {path:wave(),at:[0,0],n:35,kinds:5,v:.68},
  {path:rows([5.4,3.8,2.2],4.7).concat([[5.35,.6],[5.4,-1],[4.9,-3],[3.4,-4.6],[1.2,-5.3],[-1.2,-5.3],[-3.4,-4.6],[-4.9,-3],[-5.3,-1.2],[-4.4,.1]]),at:[0,-1.6],n:38,kinds:5,v:.78},
  {path:spin(5.7,2.5,2.45,.6,-1),at:[0,0],n:43,kinds:6,v:.84}];
// evenly spaced places on a smooth curve through the points
export function track(P){const S=[],c=(a,b,c,d,t)=>.5*(2*b+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t*t*t);for(let i=0;i<P.length-1;i++){const p=[P[Math.max(0,i-1)],P[i],P[i+1],P[Math.min(P.length-1,i+2)]];for(let j=0;j<10;j++)S.push([0,1].map(k=>c(p[0][k],p[1][k],p[2][k],p[3][k],j/10)))}S.push(P.at(-1));const l=[0];for(let i=1;i<S.length;i++)l.push(l[i-1]+Math.hypot(S[i][0]-S[i-1][0],S[i][1]-S[i-1][1]));const L=l.at(-1),N=Math.round(L/.1),Q=[];let j=0;for(let i=0;i<=N;i++){const s=i/N*L;while(j<l.length-2&&l[j+1]<s)j++;const u=(s-l[j])/(l[j+1]-l[j]||1);Q.push([S[j][0]+(S[j+1][0]-S[j][0])*u,S[j][1]+(S[j+1][1]-S[j][1])*u])}
  return{L,Q,at(s){if(s<=0){const[a,b]=[Q[0],Q[1]],l=Math.hypot(b[0]-a[0],b[1]-a[1]);return[a[0]+(b[0]-a[0])/l*s,a[1]+(b[1]-a[1])/l*s]}const f=Math.min(N-.001,s/L*N),i=Math.floor(f),u=f-i;return[Q[i][0]+(Q[i+1][0]-Q[i][0])*u,Q[i][1]+(Q[i+1][1]-Q[i][1])*u]}}}
export function newGame({rnd=Math.random,first=0}={}){let ids=1;const ri=n=>Math.floor(rnd()*n),TR=BOARDS.map(b=>track(b.path));
  const G={phase:'play',mode:'play',score:0,t:0,time:SHIFT,n:first,done:0,b:[],fly:[],aim:0,now:0,then:1,combo:0,best:0,out:0,shots:0,tries:0,powers:new Set(),events:[],wait:0,slow:0,back:0,cool:0,tr:null,B:null,
    kinds(){const s=[...new Set(G.b.filter(q=>q.s>-1).map(q=>q.k))];return s.length?s:[0]},
    pick(){const s=G.kinds();return s[ri(s.length)]},
    board(){const B=G.B=BOARDS[G.n];G.tr=TR[G.n];G.b=[];let k=ri(B.kinds),run=0;for(let i=0;i<B.n;i++){if(run<1){const o=k;do k=ri(B.kinds);while(k===o);run=1+ri(2)+(rnd()<.18?1:0)}run--;const last=G.b.at(-1),two=G.b.at(-2);if(last&&two&&last.k===k&&two.k===k)k=(k+1)%B.kinds;G.b.push({id:ids++,k,s:0,o:0,p:''})}
      G.b.forEach((q,i)=>q.s=(i-B.n)*D);G.fly=[];G.mode='roll';G.into=G.tr.L*.4;G.slow=G.back=G.combo=0;G.pow=6;G.now=ri(B.kinds);G.then=ri(B.kinds);G.count=0;G.cool=.4;G.events.push({k:'board',n:G.n})},
    swap(){if(G.phase!=='play')return;[G.now,G.then]=[G.then,G.now];G.events.push({k:'swap'})},
    shoot(a=G.aim){if(G.phase!=='play'||G.mode==='clear'||G.mode==='lost'||G.cool>0)return false;G.aim=a;const[x,z]=G.B.at;G.fly.push({id:ids++,k:G.now,x:x+Math.cos(a)*1.1,z:z+Math.sin(a)*1.1,vx:Math.cos(a)*SHOT,vz:Math.sin(a)*SHOT});G.shots++;G.count++;G.cool=.28;const s=G.kinds();G.now=G.then===6||s.includes(G.then)?G.then:G.pick();G.then=G.powers.has('wild')&&G.count%6===5?6:G.pick();G.events.push({k:'shoot'});return true},
    // the first marble a shot touches: for the line that shows the way and for the bots
    trace(a){const[x0,z0]=G.B.at,c=Math.cos(a),s=Math.sin(a);let best=null,d=99;for(let i=0;i<G.b.length;i++){const q=G.b[i];if(q.s<.2)continue;const[x,z]=G.tr.at(q.s),dx=x-x0,dz=z-z0,u=dx*c+dz*s;if(u<0)continue;const w=Math.abs(dx*s-dz*c);if(w<D*.94){const h=u-Math.sqrt((D*.94)**2-w*w);if(h<d){d=h;best=i}}}return{i:best,d,x:x0+c*Math.min(d,11),z:z0+s*Math.min(d,11)}},
    touching:(i,j)=>G.b[j]&&G.b[i]&&Math.abs(G.b[j].s-G.b[i].s)<D+.06,
    put(f,i){const q=G.b[i],[x,z]=G.tr.at(q.s),[X,Z]=G.tr.at(q.s+.1),front=(f.x-x)*(X-x)+(f.z-z)*(Z-z)>0,j=front?i+1:i;let k=f.k;if(k===6)k=q.k;const n={id:f.id,k,s:front?q.s+D:q.s,o:0,p:'',x:f.x,z:f.z,fresh:1};G.b.splice(j,0,n);let at=n.s;for(let m=j+1;m<G.b.length;m++){const w=G.b[m];if(w.s<at+D-.001){w.o-=at+D-w.s;w.s=at+D;at=w.s}else break}G.events.push({k:'land',q:n});G.combo=0;G.match(j)},
    match(i){const q=G.b[i];if(!q)return false;let a=i,b=i;while(a>0&&G.b[a-1].k===q.k&&G.touching(a-1,a))a--;while(b<G.b.length-1&&G.b[b+1].k===q.k&&G.touching(b,b+1))b++;if(b-a<2)return false;G.drop(G.b.slice(a,b+1));return true},
    drop(l){G.combo++;const S=new Set(l),Q=[...l];while(Q.length){const q=Q.shift();if(q.p==='boom'){const[x,z]=G.tr.at(q.s);G.events.push({k:'boom',x,z});for(const w of G.b)if(!S.has(w)&&w.s>0){const[a,b]=G.tr.at(w.s);if(Math.hypot(a-x,b-z)<2){S.add(w);Q.push(w)}}}else if(q.p==='slow'){G.slow=6;G.events.push({k:'slow'})}else if(q.p==='back'){G.back=1.5;G.events.push({k:'back'})}}
      const pts=S.size*10*Math.min(6,G.combo)*(S.size>4?2:1),m=[...S].map(q=>({...q,at:G.tr.at(q.s)}));G.score+=pts;G.out+=S.size;G.best=Math.max(G.best,G.combo);if(G.powers.has('push'))G.back=Math.max(G.back,.35);let x=0,z=0;for(const q of m){x+=q.at[0];z+=q.at[1]}G.events.push({k:'gone',m,pts,combo:G.combo,x:x/m.length,z:z/m.length});G.b=G.b.filter(q=>!S.has(q))},
    choose(k){if(k==='time')G.time+=40;else G.powers.add(k);G.phase='play';G.board()},
    step(dt=1/60){if(G.phase!=='play')return;G.t+=dt;const s=Math.ceil(G.time);G.time-=dt;if(Math.ceil(G.time)<s&&G.time<10&&G.time>0)G.events.push({k:'tick'});if(G.time<=0){G.time=0;G.phase='over';G.events.push({k:'over'});return}
      G.cool=Math.max(0,G.cool-dt);const b=G.b,L=G.tr.L;for(const q of b)q.o*=Math.exp(-dt*16);
      if(G.mode==='clear'||G.mode==='lost'){if(G.mode==='lost'){for(const q of b)q.s+=dt*16;G.b=b.filter(q=>q.s<L)}if((G.wait-=dt)>0)return;if(G.mode==='lost'){G.tries++;G.board();return}G.n++;G.tries=0;if(G.n>=BOARDS.length){G.score+=Math.ceil(G.time)*10;G.won=true;G.phase='over';G.events.push({k:'over'});return}const l=POWERS.filter(k=>k==='time'||!G.powers.has(k));G.offer=[];while(G.offer.length<3)G.offer.push(l.splice(ri(l.length),1)[0]);G.phase='pick';G.events.push({k:'pick'});return}
      // the row rolls: the last marble pushes the ones it touches
      if(b.length){const f=b.at(-1).s/L;let v=G.B.v*(G.powers.has('slow')?.8:1)*(G.slow>0?.4:1)*(f>.8?.62:1);if(G.mode==='roll'){v=9;if(b.at(-1).s>G.into)G.mode='play'}else if(b.at(-1).s<L*.2)v*=2.2;if(G.slow>0)G.slow-=dt;
        if(G.back>0){G.back-=dt;const d=5*dt;let i=b.length-1;while(i>0&&G.touching(i-1,i))i--;for(const q of b)q.s-=d}else b[0].s+=v*dt;
        for(let i=1;i<b.length;i++){const g=b[i].s-b[i-1].s;if(g<D){if(b[i].loose&&g<D){b[i].loose=false;G.events.push({k:'clack'})}b[i].s=b[i-1].s+D}else if(g>D+.06){b[i].loose=true;
          // two ends of the same color pull each other
          if(b[i].k===b[i-1].k){let e=i;while(e<b.length-1&&G.touching(e,e+1))e++;const d=Math.min(g-D,(b[i].pull=Math.min(15,(b[i].pull||1)+22*dt))*dt);for(let m=i;m<=e;m++)b[m].s-=d;if(b[i].s-b[i-1].s<=D+.01){b[i].s=b[i-1].s+D;b[i].pull=0;b[i].loose=false;if(!G.match(i))G.combo=0;break}}}}
        if((G.pow-=dt)<0&&G.mode==='play'){G.pow=(G.powers.has('lucky')?4:8)+rnd()*3;const l=b.filter(q=>q.s>.5&&!q.p);if(l.length){const q=l[ri(l.length)];q.p=['boom','slow','back'][ri(3)];q.pt=G.t+13;G.events.push({k:'mark',q})}}for(const q of b)if(q.p&&G.t>q.pt)q.p='';
        if(G.b.length&&G.b.at(-1).s>=L-.1){G.mode='lost';G.wait=1.9;G.events.push({k:'lost'});return}}
      if(!G.b.length&&G.mode!=='clear'){const pts=300+G.n*100;G.score+=pts;G.done++;G.mode='clear';G.wait=1.8;G.fly=[];G.events.push({k:'clear',pts});return}
      for(let i=G.fly.length;i--;){const f=G.fly[i];for(let k=0;k<3&&f;k++){f.x+=f.vx*dt/3;f.z+=f.vz*dt/3;let hit=-1,d=D*.94;for(let j=0;j<G.b.length;j++){if(G.b[j].s<.2)continue;const[x,z]=G.tr.at(G.b[j].s),l=Math.hypot(x-f.x,z-f.z);if(l<d){d=l;hit=j}}if(hit>=0){G.fly.splice(i,1);G.put(f,hit);break}if(Math.hypot(f.x,f.z)>EDGE+1.5){G.fly.splice(i,1);G.combo=0;G.events.push({k:'miss'});break}}}}};
  G.board();return G}
