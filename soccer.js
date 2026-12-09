/* Recess Rumble: two ragdoll students, one ball, first to 3.
   Verlet points and constraints, so the players flop around while they run,
   jump and kick. The same simulation runs for solo play against the computer
   and for a live match, where only one side simulates and sends the result. */
const SC={
  W:760,H:400,            // the field is drawn at this size and scaled to fit
  GROUND:336,
  GOAL_W:18,GOAL_TOP:178, // goal mouth: from GOAL_TOP down to the ground
  GRAV:0.42,AIR:0.992,GROUNDF:0.74,
  BALL_R:17,BALL_BOUNCE:0.62,
  STEPS:4,                // constraint passes per frame
  WIN:3,
};
const SC_KEYS={a:{l:'KeyA',r:'KeyD',u:'KeyW',k:'KeyS'},b:{l:'ArrowLeft',r:'ArrowRight',u:'ArrowUp',k:'ArrowDown'}};

/* ---------- verlet bits ---------- */
function scPt(x,y,r){return{x,y,px:x,py:y,r:r||7}}
function scLink(a,b,len,stiff){return{a,b,len,stiff:stiff==null?1:stiff}}
function scDist(a,b){const dx=b.x-a.x,dy=b.y-a.y;return Math.hypot(dx,dy)||0.0001}

// One ragdoll: head, chest, hips, two legs, two arms.
function scDoll(x,facing,colors){
  const p={
    head:scPt(x,SC.GROUND-116,19),
    chest:scPt(x,SC.GROUND-84,13),
    hip:scPt(x,SC.GROUND-56,12),
    kneeL:scPt(x-5,SC.GROUND-29,8),footL:scPt(x-7,SC.GROUND-3,9),
    kneeR:scPt(x+5,SC.GROUND-29,8),footR:scPt(x+7,SC.GROUND-3,9),
    handL:scPt(x-20,SC.GROUND-68,8),handR:scPt(x+20,SC.GROUND-68,8),
  };
  const L=[
    scLink(p.head,p.chest,32),scLink(p.chest,p.hip,28),
    scLink(p.hip,p.kneeL,27),scLink(p.kneeL,p.footL,26),
    scLink(p.hip,p.kneeR,27),scLink(p.kneeR,p.footR,26),
    scLink(p.chest,p.handL,27,0.7),scLink(p.chest,p.handR,27,0.7),
    scLink(p.head,p.hip,59,0.5),           // keeps the spine from folding flat
    scLink(p.kneeL,p.kneeR,18,0.12),       // stops the legs scissoring through each other
  ];
  return{p,L,face:facing,colors:colors||{},kick:0,kickLeg:'footR',stun:0,
    list:Object.keys(p).map(k=>p[k])};
}

function scIntegrate(pt){
  const vx=(pt.x-pt.px)*SC.AIR,vy=(pt.y-pt.py)*SC.AIR;
  pt.px=pt.x;pt.py=pt.y;
  pt.x+=vx;pt.y+=vy+SC.GRAV;
}
function scSolve(L){
  for(let i=0;i<L.length;i++){
    const c=L[i],d=scDist(c.a,c.b),diff=(d-c.len)/d*0.5*c.stiff;
    const ox=(c.b.x-c.a.x)*diff,oy=(c.b.y-c.a.y)*diff;
    c.a.x+=ox;c.a.y+=oy;c.b.x-=ox;c.b.y-=oy;
  }
}
function scFloor(pt){
  if(pt.y>SC.GROUND-pt.r){
    pt.y=SC.GROUND-pt.r;
    pt.x-=(pt.x-pt.px)*(1-SC.GROUNDF);
    pt.py=pt.y+(pt.y-pt.py)*0.25;   // soft landing instead of a hard bounce
  }
  const lo=pt.r,hi=SC.W-pt.r;
  if(pt.x<lo){pt.x=lo;pt.px=pt.x+(pt.x-pt.px)*0.4}
  if(pt.x>hi){pt.x=hi;pt.px=pt.x+(pt.x-pt.px)*0.4}
  if(pt.y<pt.r){pt.y=pt.r;pt.py=pt.y}
}
function scGrounded(d){return d.p.footL.y>SC.GROUND-18||d.p.footR.y>SC.GROUND-18}

// Players stay loosely upright: a gentle nudge on the head, never a rigid pose.
// Standing up is applied as equal and opposite pairs: whatever lifts the head
// presses the feet down, so the ragdoll can hold itself up without quietly
// pushing itself across the field.
function scUpright(d){
  if(d.stun>0)return;
  const p=d.p;
  // lean: head back over the hips, hips give a little the other way
  const lean=(p.hip.x-p.head.x)*0.03;
  p.head.x+=lean;p.hip.x-=lean*0.35;p.chest.x-=lean*0.3;
  // height: lift the head and chest, press down through the feet
  const lift=((p.hip.y-58)-p.head.y)*0.09;
  if(lift<0){
    p.head.y+=lift;p.chest.y+=lift*0.4;
    p.footL.y-=lift*0.7;p.footR.y-=lift*0.7;
  }
  if(scGrounded(d)){
    const base=Math.max(p.footL.y,p.footR.y),drop=(base-52)-p.hip.y;
    if(drop<0){p.hip.y+=drop*0.16;p.footL.y-=drop*0.4;p.footR.y-=drop*0.4}
    // feet gather back under the hips
    [['footL','kneeL',-9],['footR','kneeR',9]].forEach(([fk,kk,off])=>{
      if(d.kick&&d.kickLeg===fk)return;     // the kicking leg swings free
      const f=p[fk],pull=(p.hip.x+off-f.x)*0.10;
      f.x+=pull;p.hip.x-=pull*0.25;
      p[kk].x+=(p.hip.x+off*0.5-p[kk].x)*0.07;
    });
  }
  // bleed off flail: without this the limbs keep feeding themselves
  [p.head,p.chest,p.handL,p.handR].forEach(q=>{q.px+=(q.x-q.px)*0.06});
}
function scMove(d,inp){
  const g=scGrounded(d),push=g?0.58:0.22;
  if(d.stun>0){d.stun--;return}
  if(inp.l){d.p.hip.x-=push;d.p.chest.x-=push*0.8;d.face=-1}
  if(inp.r){d.p.hip.x+=push;d.p.chest.x+=push*0.8;d.face=1}
  if(inp.u&&g&&!d.jumped){
    d.p.hip.py+=9.2;d.p.chest.py+=8;d.p.head.py+=6.4;d.jumped=12;
  }
  if(d.jumped)d.jumped--;
  if(inp.k&&!d.kick){d.kick=14;d.kickLeg=d.face>0?'footR':'footL'}
  if(d.kick){
    d.kick--;
    const f=d.p[d.kickLeg],k=d.p[d.kickLeg==='footR'?'kneeR':'kneeL'];
    f.x+=d.face*2.2;f.y-=1.15;k.x+=d.face*0.7;
    // arms swing with the kick, which is most of the comedy
    d.p.handL.y-=0.35;d.p.handR.y-=0.35;
  }
}

/* ---------- the match ---------- */
function scNewMatch(seed){
  return{
    a:scDoll(SC.W*0.3,1),b:scDoll(SC.W*0.7,-1),
    ball:scPt(SC.W/2,SC.GROUND-170,SC.BALL_R),
    score:{a:0,b:0},t:0,
    freeze:70,            // countdown before kick-off
    scored:null,over:null,
    seed:seed||1,
  };
}
function scResetPositions(m,toward){
  m.a=scDoll(SC.W*0.3,1,m.a.colors);m.b=scDoll(SC.W*0.7,-1,m.b.colors);
  m.ball=scPt(SC.W/2+(toward||0)*60,SC.GROUND-170,SC.BALL_R);
  m.freeze=70;
}
function scBallVsDoll(ball,d){
  for(let i=0;i<d.list.length;i++){
    const pt=d.list[i],dx=ball.x-pt.x,dy=ball.y-pt.y;
    const dist=Math.hypot(dx,dy)||0.001,min=ball.r+pt.r;
    if(dist>=min)continue;
    const nx=dx/dist,ny=dy/dist,overlap=min-dist;
    // the ball gives way more than the player does
    ball.x+=nx*overlap*0.82;ball.y+=ny*overlap*0.82;
    pt.x-=nx*overlap*0.18;pt.y-=ny*overlap*0.18;
    // pass the limb's speed into the ball, so a swinging foot really sends it
    const pvx=(pt.x-pt.px),pvy=(pt.y-pt.py);
    const boost=d.kick&&(pt===d.p.footL||pt===d.p.footR)?1.9:1.1;
    ball.px-=pvx*boost;ball.py-=pvy*boost;
  }
}
function scBallPhysics(m){
  const b=m.ball;
  scIntegrate(b);
  if(b.y>SC.GROUND-b.r){
    b.y=SC.GROUND-b.r;
    b.py=b.y+(b.y-b.py)*SC.BALL_BOUNCE;
    b.px=b.x-(b.x-b.px)*0.985;
  }
  if(b.y<b.r){b.y=b.r;b.py=b.y+(b.y-b.py)*SC.BALL_BOUNCE}
  // side walls, except the goal mouths
  const inMouth=b.y>SC.GOAL_TOP;
  if(!inMouth){
    if(b.x<b.r){b.x=b.r;b.px=b.x+(b.x-b.px)*SC.BALL_BOUNCE}
    if(b.x>SC.W-b.r){b.x=SC.W-b.r;b.px=b.x+(b.x-b.px)*SC.BALL_BOUNCE}
  }else{
    if(b.x<-40){b.x=-40;b.px=b.x}
    if(b.x>SC.W+40){b.x=SC.W+40;b.px=b.x}
  }
}
function scGoalCheck(m){
  const b=m.ball;
  if(b.y<=SC.GOAL_TOP)return null;
  if(b.x+b.r<SC.GOAL_W)return 'b';   // into the left goal: right-hand player scores
  if(b.x-b.r>SC.W-SC.GOAL_W)return 'a';
  return null;
}
// One tick of the whole world. inA/inB are {l,r,u,k}.
function scStep(m,inA,inB){
  m.t++;
  if(m.over)return;
  if(m.scored){
    m.scored--;
    if(!m.scored)scResetPositions(m,0);
    return;
  }
  if(m.freeze>0){m.freeze--;}
  const live=m.freeze<=0;
  [[m.a,live?inA:{},1],[m.b,live?inB:{},-1]].forEach(([d,inp])=>{
    scMove(d,inp||{});
    d.list.forEach(scIntegrate);
  });
  scUpright(m.a);scUpright(m.b);
  for(let s=0;s<SC.STEPS;s++){
    scSolve(m.a.L);scSolve(m.b.L);
    m.a.list.forEach(scFloor);m.b.list.forEach(scFloor);
  }
  scBallPhysics(m);
  if(live){scBallVsDoll(m.ball,m.a);scBallVsDoll(m.ball,m.b)}
  // players bump each other around a bit
  scDollVsDoll(m.a,m.b);
  if(live){
    const g=scGoalCheck(m);
    if(g){
      m.score[g]++;m.scored=80;m.lastGoal=g;
      if(m.score[g]>=SC.WIN)m.over=g;
    }
  }
}
function scDollVsDoll(x,y){
  for(let i=0;i<x.list.length;i++)for(let j=0;j<y.list.length;j++){
    const a=x.list[i],b=y.list[j],dx=b.x-a.x,dy=b.y-a.y;
    const d=Math.hypot(dx,dy)||0.001,min=a.r+b.r;
    if(d>=min)continue;
    const nx=dx/d,ny=dy/d,push=(min-d)*0.22;
    a.x-=nx*push;a.y-=ny*push;b.x+=nx*push;b.y+=ny*push;
  }
}

/* ---------- a simple computer opponent ---------- */
function scBotInput(m,side){
  const me=side==='a'?m.a:m.b,ball=m.ball;
  const dir=side==='a'?1:-1;           // which way this player attacks
  const own=side==='a'?0:SC.W;         // the goal this player defends
  const inp={};
  const bx=ball.x,gap=bx-me.p.hip.x;
  const behind=dir>0?bx<me.p.hip.x:bx>me.p.hip.x;
  // stay goal-side of the ball, then run at it
  const target=behind?bx-dir*52:bx;
  if(target<me.p.hip.x-10)inp.l=true;
  if(target>me.p.hip.x+10)inp.r=true;
  if(Math.abs(gap)<46&&ball.y<SC.GROUND-60&&scGrounded(me)&&Math.random()<0.08)inp.u=true;
  if(Math.abs(gap)<52&&!behind)inp.k=true;
  // nudge it back out if it is loitering in its own goal
  if(Math.abs(me.p.hip.x-own)<70&&Math.abs(gap)>160)dir>0?inp.r=true:inp.l=true;
  return inp;
}

/* ---------- drawing ---------- */
function scAvatarImage(s){
  // The student's own avatar, rasterised once, drawn as the ragdoll's head.
  try{
    if(!s||typeof avatarSVG!=='function')return null;
    let svg=avatarSVG({...s.equip},true).replace('viewBox="0 0 200 220"','viewBox="56 38 88 88" width="176" height="176"');
    // inline SVG inherits the page namespace; as a standalone image it needs its own
    if(!/xmlns=/.test(svg))svg=svg.replace('<svg ','<svg xmlns="http://www.w3.org/2000/svg" ');
    const img=new Image();
    img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg);
    return img;
  }catch(e){return null}
}
function scLimb(g,a,b,w,col){
  g.strokeStyle=col;g.lineWidth=w;g.lineCap='round';
  g.beginPath();g.moveTo(a.x,a.y);g.lineTo(b.x,b.y);g.stroke();
}
function scDrawDoll(g,d,kit,img){
  const p=d.p;
  scLimb(g,p.hip,p.kneeL,13,kit.dark);scLimb(g,p.kneeL,p.footL,11,kit.dark);
  scLimb(g,p.hip,p.kneeR,13,kit.dark);scLimb(g,p.kneeR,p.footR,11,kit.dark);
  [p.footL,p.footR].forEach(f=>{g.fillStyle=kit.shoe;g.beginPath();g.ellipse(f.x,f.y,11,7,0,0,7);g.fill()});
  scLimb(g,p.chest,p.handL,10,kit.main);scLimb(g,p.chest,p.handR,10,kit.main);
  scLimb(g,p.chest,p.hip,26,kit.main);        // torso
  scLimb(g,p.head,p.chest,11,kit.skin||'#e3b896');
  if(img&&img.complete&&img.naturalWidth){
    const r=24;g.save();
    g.beginPath();g.arc(p.head.x,p.head.y,r,0,7);g.clip();
    g.drawImage(img,p.head.x-r,p.head.y-r,r*2,r*2);
    g.restore();
    g.strokeStyle=kit.main;g.lineWidth=3;g.beginPath();g.arc(p.head.x,p.head.y,r,0,7);g.stroke();
  }else{
    g.fillStyle=kit.skin||'#e3b896';g.beginPath();g.arc(p.head.x,p.head.y,20,0,7);g.fill();
  }
}
function scDrawField(g,m){
  const sky=g.createLinearGradient(0,0,0,SC.GROUND);
  sky.addColorStop(0,'#1a2a4a');sky.addColorStop(1,'#2e4068');
  g.fillStyle=sky;g.fillRect(0,0,SC.W,SC.GROUND);
  g.fillStyle='#39414d';g.fillRect(0,SC.GROUND,SC.W,SC.H-SC.GROUND);
  g.strokeStyle='rgba(255,255,255,.18)';g.lineWidth=3;
  g.setLineDash([9,13]);
  g.beginPath();g.moveTo(SC.W/2,90);g.lineTo(SC.W/2,SC.GROUND);g.stroke();
  g.setLineDash([]);
  g.beginPath();g.arc(SC.W/2,SC.GROUND,66,Math.PI,0);g.stroke();
  [0,1].forEach(side=>{
    const x=side?SC.W-SC.GOAL_W:0;
    g.fillStyle='rgba(255,255,255,.1)';g.fillRect(x,SC.GOAL_TOP,SC.GOAL_W,SC.GROUND-SC.GOAL_TOP);
    g.strokeStyle='#e9eef6';g.lineWidth=5;
    g.beginPath();g.moveTo(side?SC.W-2:2,SC.GROUND);g.lineTo(side?SC.W-2:2,SC.GOAL_TOP);
    g.lineTo(side?SC.W-SC.GOAL_W:SC.GOAL_W,SC.GOAL_TOP);g.stroke();
  });
}
function scDrawBall(g,b){
  g.save();g.translate(b.x,b.y);
  g.rotate((b.x/SC.BALL_R)%(Math.PI*2));
  g.fillStyle='#f7f7fa';g.beginPath();g.arc(0,0,SC.BALL_R,0,7);g.fill();
  g.fillStyle='#22252c';
  for(let i=0;i<5;i++){
    const a=i/5*Math.PI*2;
    g.beginPath();g.arc(Math.cos(a)*8,Math.sin(a)*8,3.4,0,7);g.fill();
  }
  g.restore();
  g.strokeStyle='rgba(0,0,0,.25)';g.lineWidth=1.5;
  g.beginPath();g.arc(b.x,b.y,SC.BALL_R,0,7);g.stroke();
}

/* ---------- the playable game ----------
   soccerGame(canvas, student, done, resume, P)
   P absent  : practice against the computer
   P present : live match, {ch, role:'a'|'b', oppUid, oppName, oppSid} */
function soccerGame(cv,s,done,resume,P){
  const g=cv.getContext('2d');
  let raf=0,stopped=false,W=0,H=0,scale=1,ox=0,oy=0,acc=0,last=performance.now();
  let m=scNewMatch(),keys={},touch={},shake=0,flash=0,finished=false;
  const live=!!(P&&P.ch);
  const mySide=live?P.role:'a',oppSide=mySide==='a'?'b':'a';
  const KIT={a:{main:'#4aa8ff',dark:'#2b6fb5',shoe:'#ffd60a',skin:'#e8c9a8'},
             b:{main:'#ff5fa2',dark:'#b23a6e',shoe:'#9be15d',skin:'#e8c9a8'}};
  const myImg=scAvatarImage(s);
  const oppImg=live&&P.oppSid&&typeof S==='function'?scAvatarImage(S(P.oppSid)):null;
  const myName=(s&&s.name||'You').split(' ')[0];
  const oppName=live?String(P.oppName||'Them').split(' ')[0]:'Computer';

  /* input */
  const down=e=>{
    if(e.repeat)return;
    const k=e.code;
    if(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Space'].includes(k))e.preventDefault();
    keys[k]=true;
  };
  const up=e=>{keys[e.code]=false};
  window.addEventListener('keydown',down);window.addEventListener('keyup',up);
  const myInput=()=>({
    l:!!(keys.ArrowLeft||keys.KeyA||touch.l),
    r:!!(keys.ArrowRight||keys.KeyD||touch.r),
    u:!!(keys.ArrowUp||keys.KeyW||keys.Space||touch.u),
    k:!!(keys.ArrowDown||keys.KeyS||touch.k),
  });
  // on-screen buttons for phones and touchscreen Chromebooks
  const BTN=[{id:'l',t:'◀'},{id:'r',t:'▶'},{id:'u',t:'JUMP'},{id:'k',t:'KICK'}];
  const btnBox=id=>{
    const bw=W*0.115,bh=Math.min(66,H*0.17),y=H-bh-10;
    const i={l:0,r:1,u:2,k:3}[id];
    return i<2?{x:10+i*(bw+8),y,w:bw,h:bh}:{x:W-10-(4-i)*(bw+8)+8,y,w:bw,h:bh};
  };
  const hitBtn=(x,y)=>BTN.find(b=>{const r=btnBox(b.id);return x>=r.x&&x<=r.x+r.w&&y>=r.y&&y<=r.y+r.h});
  const pts={};
  const ptDown=e=>{const r=cv.getBoundingClientRect(),b=hitBtn(e.clientX-r.left,e.clientY-r.top);
    if(b){e.preventDefault();pts[e.pointerId]=b.id;touch[b.id]=true}};
  const ptUp=e=>{const id=pts[e.pointerId];if(id){touch[id]=false;delete pts[e.pointerId]}};
  cv.addEventListener('pointerdown',ptDown);
  window.addEventListener('pointerup',ptUp);window.addEventListener('pointercancel',ptUp);

  /* live match plumbing: the 'a' side simulates and publishes, 'b' sends input */
  const net=live?{last:0,buf:[],sent:0,lastIn:''}:null;
  function netPublish(){
    const now=performance.now();
    if(now-net.last<66)return;      // ~15 updates a second
    net.last=now;
    P.ch.state(scPack(m));
  }
  function netSendInput(){
    const i=myInput(),key=(i.l?1:0)+''+(i.r?1:0)+(i.u?1:0)+(i.k?1:0);
    const now=performance.now();
    if(key===net.lastIn&&now-net.sent<180)return;
    net.lastIn=key;net.sent=now;
    P.ch.input(key);
  }
  function netReceive(){
    const raw=P.ch.oppState;
    if(!raw||raw===net.lastRaw)return;
    net.lastRaw=raw;
    const got=scUnpack(raw);
    if(got)net.buf.push({t:performance.now(),m:got});
    while(net.buf.length>4)net.buf.shift();
  }

  function step(){
    if(!live){
      scStep(m,myInput(),scBotInput(m,'b'));
      return;
    }
    if(mySide==='a'){
      const oppIn=scUnpackInput(P.ch.oppInput);
      scStep(m,myInput(),oppIn);
      netPublish();
    }else{
      netSendInput();netReceive();
      // the guest shows the host's world, eased so it does not jitter
      const latest=net.buf[net.buf.length-1];
      if(latest)scBlend(m,latest.m,0.35);
    }
  }

  function fit(){
    const w=cv.clientWidth||720,h=cv.clientHeight||420,d=Math.min(2,window.devicePixelRatio||1);
    if(w!==W||h!==H){W=w;H=h;cv.width=Math.round(w*d);cv.height=Math.round(h*d)}
    g.setTransform(d,0,0,d,0,0);
    scale=Math.min(W/SC.W,H/SC.H);
    ox=(W-SC.W*scale)/2;oy=(H-SC.H*scale)/2;
  }
  function draw(){
    g.clearRect(0,0,W,H);
    g.fillStyle='#10141c';g.fillRect(0,0,W,H);
    g.save();
    g.translate(ox+(shake?(Math.random()-0.5)*shake:0),oy);g.scale(scale,scale);
    scDrawField(g,m);
    const near=mySide==='a'?m.a:m.b,far=mySide==='a'?m.b:m.a;
    scDrawDoll(g,far,KIT[oppSide],oppImg);
    scDrawDoll(g,near,KIT[mySide],myImg);
    scDrawBall(g,m.ball);
    g.restore();
    drawHud();
    if(shake)shake*=0.86;
    if(flash>0)flash--;
  }
  function drawHud(){
    const mine=m.score[mySide],theirs=m.score[oppSide];
    g.textAlign='center';g.textBaseline='middle';
    g.font='700 '+Math.round(Math.min(38,W*0.05))+'px system-ui, sans-serif';
    g.fillStyle='#fff';
    g.fillText(mine+' – '+theirs,W/2,30);
    g.font='600 '+Math.round(Math.min(15,W*0.022))+'px system-ui, sans-serif';
    g.fillStyle=KIT[mySide].main;g.textAlign='right';g.fillText(myName,W/2-54,30);
    g.fillStyle=KIT[oppSide].main;g.textAlign='left';g.fillText(oppName,W/2+54,30);
    g.textAlign='center';
    if(m.freeze>0&&!m.over){
      const n=Math.ceil(m.freeze/20);
      g.font='800 '+Math.round(Math.min(90,W*0.13))+'px system-ui, sans-serif';
      g.fillStyle='rgba(255,255,255,.9)';
      g.fillText(n>0?String(n):'GO!',W/2,H*0.42);
    }
    if(m.scored&&!m.over){
      g.font='800 '+Math.round(Math.min(64,W*0.09))+'px system-ui, sans-serif';
      g.fillStyle=m.lastGoal===mySide?'#9be15d':'#ff8fa3';
      g.fillText(m.lastGoal===mySide?'GOAL!':'They scored',W/2,H*0.4);
    }
    if(!live&&m.t<260&&!m.over){
      g.font='600 '+Math.round(Math.min(15,W*0.021))+'px system-ui, sans-serif';
      g.fillStyle='rgba(255,255,255,.55)';
      g.fillText('A/D or ←→ to run · W or ↑ to jump · S or ↓ to kick',W/2,H-16);
    }
    // touch buttons, only once a finger has been used
    if(Object.keys(pts).length||touch.shown){
      touch.shown=true;
      BTN.forEach(b=>{const r=btnBox(b.id);
        g.fillStyle=touch[b.id]?'rgba(255,255,255,.3)':'rgba(255,255,255,.12)';
        g.beginPath();g.roundRect(r.x,r.y,r.w,r.h,10);g.fill();
        g.fillStyle='#fff';g.font='700 14px system-ui, sans-serif';
        g.fillText(b.t,r.x+r.w/2,r.y+r.h/2);
      });
    }
  }

  function finish(){
    if(finished)return;finished=true;
    const mine=m.score[mySide],theirs=m.score[oppSide];
    stop();
    if(live)done({win:mine>theirs,my:mine,opp:theirs});
    else done(mine,mine>theirs?'Beat the computer '+mine+'–'+theirs:'Lost '+mine+'–'+theirs);
  }
  function loop(now){
    if(stopped)return;
    raf=requestAnimationFrame(loop);
    fit();
    let dt=Math.min(100,now-last);last=now;
    acc+=dt;
    let guard=0;
    while(acc>=16.7&&guard++<4){step();acc-=16.7}
    if(m.scored===79)shake=14;
    draw();
    if(live&&P.ch.gone&&!finished){stop();done({win:true,my:m.score[mySide],opp:m.score[oppSide],left:'them'});return}
    if(m.over&&!finished&&!m.scored)finish();
  }
  function stop(){
    if(stopped)return;stopped=true;
    cancelAnimationFrame(raf);
    window.removeEventListener('keydown',down);window.removeEventListener('keyup',up);
    cv.removeEventListener('pointerdown',ptDown);
    window.removeEventListener('pointerup',ptUp);window.removeEventListener('pointercancel',ptUp);
  }
  raf=requestAnimationFrame(loop);
  return stop;
}

/* ---------- packing the world for the wire ----------
   Positions only, rounded to whole pixels, as one short string. */
function scPack(m){
  const out=[m.score.a,m.score.b,m.freeze,m.scored||0,m.over?(m.over==='a'?1:2):0,
    Math.round(m.ball.x),Math.round(m.ball.y)];
  [m.a,m.b].forEach(d=>d.list.forEach(p=>{out.push(Math.round(p.x),Math.round(p.y))}));
  return out.join(',');
}
function scUnpack(str){
  const n=String(str||'').split(',').map(Number);
  if(n.length<7+32)return null;
  return{score:{a:n[0],b:n[1]},freeze:n[2],scored:n[3],over:n[4]===1?'a':n[4]===2?'b':null,
    ball:{x:n[5],y:n[6]},pts:n.slice(7)};
}
// Ease the shown world toward the host's, so a late packet does not snap.
function scBlend(m,got,k){
  m.score=got.score;m.freeze=got.freeze;m.scored=got.scored;
  if(got.over&&!m.over)m.over=got.over;
  if(got.scored&&!m.lastGoal)m.lastGoal=got.score.a>m.score.a?'a':'b';
  const ease=(p,x,y)=>{p.px=p.x;p.py=p.y;p.x+=(x-p.x)*k;p.y+=(y-p.y)*k};
  ease(m.ball,got.ball.x,got.ball.y);
  let i=0;
  [m.a,m.b].forEach(d=>d.list.forEach(p=>{ease(p,got.pts[i],got.pts[i+1]);i+=2}));
}
function scUnpackInput(key){
  const k=String(key||'0000');
  return{l:k[0]==='1',r:k[1]==='1',u:k[2]==='1',k:k[3]==='1'};
}
