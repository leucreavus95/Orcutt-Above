/* The rules of Bus Lot: the parking lot, the buses that block each other, the bays, the line of students, points and the clock. Nothing here draws; bus3d.js does that.
   x goes right, z goes toward the player. The lot is W by H places; the bays lie above it, at z = BAYZ. */
export const W=8,H=7,BAYZ=-3.15,LANE=-1.15,LOTS=12,SHIFT=270,DIR=[[1,0],[0,1],[-1,0],[0,-1]];
// buses, colors, how many buses the line mixes up
const LOT=[[6,3,1],[8,3,2],[10,4,2],[12,4,2],[13,4,3],[14,5,2],[15,5,3],[16,5,3],[17,5,3],[17,6,3],[18,6,3],[20,6,3]];
export const POWERS=['bay','lift','time','heart','honk','gold'],SEATS={2:4,3:6};
export const cells=b=>Array.from({length:b.l},(_,i)=>[b.x-DIR[b.d][0]*i,b.z-DIR[b.d][1]*i]);          // x,z is where its nose stands
export const middle=b=>[b.x+.5-DIR[b.d][0]*(b.l-1)/2,b.z+.5-DIR[b.d][1]*(b.l-1)/2];
export const bayX=(i,n)=>W/2+(i-(n-1)/2)*Math.min(1.9,(W+1.6)/n);
/* a way is a list of points; at(way,s) is the place after s */
export const length=w=>{let l=0;for(let i=1;i<w.length;i++)l+=Math.hypot(w[i][0]-w[i-1][0],w[i][1]-w[i-1][1]);return l};
export function at(w,s){if(s<=0){const[a,b]=w,l=Math.hypot(b[0]-a[0],b[1]-a[1])||1;return[a[0]+(b[0]-a[0])/l*s,a[1]+(b[1]-a[1])/l*s]}for(let i=1;i<w.length;i++){const[a,b]=[w[i-1],w[i]],l=Math.hypot(b[0]-a[0],b[1]-a[1]);if(s<=l||i===w.length-1){const k=l?s/l:0;return[a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k]}s-=l}}
// can four bays do it, when the buses come in this order and only when somebody needs one
function works({buses,line}){const bay=[];let k=0;for(const c of line){let b;while(!(b=bay.find(b=>b.c===c))){if(bay.length===4||k===buses.length)return false;bay.push({c:buses[k].c,n:SEATS[buses[k++].l]})}if(!--b.n)bay.splice(bay.indexOf(b),1)}return true}
export function makeLot(n,rnd){for(;;){const l=tryLot(n,rnd);if(works(l))return l}}
function tryLot(n,rnd=Math.random){const[many,colors,mix]=LOT[Math.min(n,LOT.length-1)],int=k=>Math.floor(rnd()*k);let best=null;
  for(let tries=0;tries<14;tries++){const on=Array(W*H).fill(-1),l=[],inside=(x,z)=>x>=0&&z>=0&&x<W&&z<H,ahead=b=>{const p=[];let[x,z]=[b.x,b.z];while(inside(x+=DIR[b.d][0],z+=DIR[b.d][1]))p.push(z*W+x);return p};
    // every new bus has a free way out when it is put down, so the last one put down can always leave first
    while(l.length<many){let pick=null;for(let k=0;k<90;k++){const b={x:int(W),z:int(H),d:int(4),l:rnd()<.42?3:2},c=cells(b);if(!c.every(([x,z])=>inside(x,z)&&on[z*W+x]<0)||ahead(b).some(i=>on[i]>=0))continue;const own=new Set(c.map(([x,z])=>z*W+x)),v=l.filter(o=>ahead(o).some(i=>own.has(i))).length*2+l.filter(o=>o.free&&ahead(o).some(i=>own.has(i))).length*3+rnd()*1.5-(k>50?1:0);if(!pick||v>pick.v)pick={v,b,own}}
      if(!pick)break;const{b,own}=pick;l.forEach(o=>{if(ahead(o).some(i=>own.has(i)))o.free=false});b.free=true;own.forEach(i=>on[i]=l.length);l.push(b)}
    if(!best||l.length>best.length)best=l;if(best.length===many)break}
  const buses=best.reverse().map((b,i)=>({...b,id:i,c:i<colors?i:int(colors),in:0,state:'lot',s:0,way:null}));for(let i=buses.length-1;i>0;i--){const j=int(i+1);[buses[i].c,buses[j].c]=[buses[j].c,buses[i].c]}
  // the line: made by letting the buses leave in that order, with at most mix of them open at once
  const line=[],open=[];let k=0;const more=()=>{while(open.length<mix&&k<buses.length)open.push([buses[k].c,SEATS[buses[k++].l]])};more();while(open.length){const i=int(open.length),q=open[i],m=Math.min(q[1],1+int(4));for(let a=0;a<m;a++)line.push(q[0]);if(!(q[1]-=m)){open.splice(i,1);more()}}
  return{buses,line,order:buses.map(b=>b.id)}}
export function newGame({rnd=Math.random,first=0}={}){const any=l=>l[Math.floor(rnd()*l.length)];let boardT=0,stuckT=0,saved=null;
  const G={phase:'play',mode:'play',score:0,t:0,time:SHIFT,n:first,hearts:3,bays:[],bayN:4,buses:[],line:[],lifts:0,combo:0,since:9,best:0,filled:0,powers:new Set(),events:[],wait:0,done:0,
    speed:()=>G.powers.has('honk')?1.7:1,
    lot(again){if(!again)saved=makeLot(G.n,rnd);G.buses=saved.buses.map(b=>({...b}));G.line=saved.line.map((c,i)=>({c,id:i}));G.order=saved.order;G.gold=G.powers.has('gold')?any(G.buses).id:-1;G.bays=Array(G.bayN).fill(null);G.lifts=G.powers.has('lift')?1:0;G.mode='play';G.combo=0;boardT=.7;stuckT=0;G.events.push({k:'lot',n:G.n,again})},
    who(x,z){return G.buses.find(b=>b.state==='lot'&&cells(b).some(([a,c])=>a===x&&c===z))},
    // the first bus in the way, and how far it is
    block(b){let[x,z]=[b.x,b.z];for(let k=0;;k++){x+=DIR[b.d][0];z+=DIR[b.d][1];if(x<0||z<0||x>=W||z>=H)return null;const o=G.who(x,z);if(o)return{o,far:k}}},
    canGo:b=>b.state==='lot'&&!G.block(b),
    send(b,air){if(G.phase!=='play'||G.mode!=='play'||!b||b.state!=='lot')return false;const i=G.bays.indexOf(null);if(i<0){G.events.push({k:'full'});return false}
      if(air){if(G.lifts<1)return false;G.lifts--}else{const q=G.block(b);if(q){G.time=Math.max(1,G.time-1);G.events.push({k:'bump',b,o:q.o,far:q.far});return false}}
      const[x,z]=middle(b),bx=bayX(i,G.bayN),w=[[x,z]];if(!air){const L=-.95,R=W+.95;if(b.d===0)w.push([R,z],[R,LANE]);else if(b.d===2)w.push([L,z],[L,LANE]);else if(b.d===3)w.push([x,LANE]);else{const s=x<W/2?L:R;w.push([x,H+.95],[s,H+.95],[s,LANE])}w.push([bx,LANE])}w.push([bx,BAYZ]);
      b.state='go';b.way=w;b.far=length(w);b.s=0;b.air=!!air;b.bay=i;G.bays[i]=b;G.events.push({k:air?'lift':'go',b});return true},
    choose(k){if(k==='bay')G.bayN=5;if(k==='time')G.time+=40;else if(k==='heart')G.hearts++;else G.powers.add(k);G.phase='play';G.lot()},
    step(dt=1/60){if(G.phase!=='play')return;G.t+=dt;const v=G.speed();
      for(const b of G.buses){if(b.state==='go'){b.s+=dt*(b.air?9:15)*v;if(b.s>=b.far){b.s=b.far;b.state='bay';G.events.push({k:'park',b})}}else if(b.state==='full'){if((b.hold-=dt)<=0){b.state='out';const x=bayX(b.bay,G.bayN);b.way=[[x,BAYZ],[x,LANE],[W+16,LANE]];b.s=0;b.far=length(b.way);G.bays[b.bay]=null;G.events.push({k:'out',b})}}else if(b.state==='out'){b.s+=dt*14*v;if(b.s>=b.far)b.state='gone'}}
      if(G.mode==='clear'){if((G.wait-=dt)>0)return;G.n++;if(G.n>=LOTS){G.score+=Math.ceil(G.time)*10+G.hearts*200;G.won=true;G.phase='over';G.events.push({k:'over'});return}
        if(G.n%2===0){const l=POWERS.filter(k=>k==='time'||k==='heart'||!(k==='bay'?G.bayN>4:G.powers.has(k)));G.offer=[];while(G.offer.length<3)G.offer.push(l.splice(Math.floor(rnd()*l.length),1)[0]);G.phase='pick';G.events.push({k:'pick'})}else G.lot();return}
      if(G.mode==='jam'){if((G.wait-=dt)>0)return;if(G.hearts<=0){G.phase='over';G.events.push({k:'over'})}else G.lot(true);return}
      const s=Math.ceil(G.time);G.time-=dt;if(Math.ceil(G.time)<s&&G.time<10&&G.time>0)G.events.push({k:'tick'});if(G.time<=0){G.time=0;G.phase='over';G.events.push({k:'over'});return}
      G.since+=dt;if(G.since>7)G.combo=0;
      // the first student in the line gets on, if a bus of that color stands in a bay
      if((boardT-=dt)<=0&&G.line.length){const p=G.line[0],b=G.bays.find(b=>b&&b.state==='bay'&&b.c===p.c&&b.in<SEATS[b.l]);if(b){G.line.shift();b.in++;stuckT=0;G.score+=5;G.events.push({k:'board',p,b,seat:b.in-1});boardT=.13/v;
          if(b.in===SEATS[b.l]){b.state='full';b.hold=.55;G.filled++;G.combo=G.since<7?G.combo+1:1;G.since=0;G.best=Math.max(G.best,G.combo);const pts=(b.id===G.gold?200:20)*Math.min(5,G.combo);G.score+=pts;G.events.push({k:'full bus',b,pts,m:Math.min(5,G.combo)});if(!G.line.length){G.mode='clear';G.wait=1.9;const pts=200+G.n*50;G.score+=pts;G.done++;G.events.push({k:'clear',pts})}}return}}
      // nobody can get on and no bay is free
      if(G.line.length&&G.bays.every(b=>b&&b.state==='bay')&&!G.bays.some(b=>b.c===G.line[0].c)){stuckT+=dt;if(stuckT>1){G.mode='jam';G.wait=2;G.hearts--;G.combo=0;G.events.push({k:'jam'})}}else stuckT=0}};
  G.lot();return G}
