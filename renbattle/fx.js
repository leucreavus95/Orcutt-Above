// Ren's skill effects, drawn on a 2D canvas over either battle view. Every skill is the same move
// at each evolution stage, only bigger and brighter: stage 1 → 2 → 3 (most epic).
const BASE=new URL('..',import.meta.url).href;
const IMG={};function img(n){if(!IMG[n]){const i=new Image();i.src=BASE+'art/'+n+'.webp';IMG[n]=i}return IMG[n]}
['fx-fox-ball1','fx-fox-ball2','fx-fox-ball3','fx-ren-ball','fx-ren-slash'].forEach(img);
// Meshy-painted effect art (fx-ren-*) on by default; the demo's switch turns it off to compare with the code-drawn look
export const FXOPT={painted:true};
const ready=i=>i&&i.complete&&i.naturalWidth;

const FIRE=['#fff6d8','#ffe08a','#ffb347','#ff7a1a','#e0461c'];
const rnd=(a,b)=>a+Math.random()*(b-a),pick=a=>a[Math.random()*a.length|0];

export class FX{
  constructor(cv){this.cv=cv;this.x=cv.getContext('2d');this.ps=[];this.items=[];this.shake=0;this.flash=0;this.texts=[]}
  // ---- building blocks ----
  ember(x,y,o={}){const a=o.ang??rnd(0,Math.PI*2),s=o.spd??rnd(40,160);this.ps.push({x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s-(o.up??30),g:o.g??-60,life:0,max:o.life??rnd(.4,.9),r:o.r??rnd(2,5),c:o.c??pick(FIRE),drag:o.drag??1.6})}
  burst(x,y,n,o={}){for(let i=0;i<n;i++)this.ember(x,y,o)}
  ring(x,y,r0,r1,dur,col,w=6){this.items.push({k:'ring',x,y,r0,r1,dur,t:0,col,w})}
  text(x,y,s,col='#fff'){this.texts.push({x,y,s,col,t:0})}
  // ---- skills ----
  // Ember Slash: a flaming arc off the blade, more arcs and a travelling flame wave at higher stages
  slash(stage,tip,target,facing=1){
    const R=[70,95,125][stage-1];
    for(let i=0;i<stage;i++)this.items.push({k:'arc',i,tx:target.x,ty:target.y,x:tip.x+facing*10,y:tip.y+10,r:R*(1-i*.16),a0:-1.2,a1:1.15,dur:.32+i*.05,t:-i*.05,w:[10,14,18][stage-1]*(1-i*.2),facing});
    this.burst(tip.x+facing*R*.6,tip.y+10,[14,26,44][stage-1],{spd:rnd(80,220),life:.7});
    if(stage>=2)this.items.push({k:'wave',x:tip.x,y:tip.y+20,tx:target.x,ty:target.y,t:0,dur:stage===3?.32:.26,s:stage,facing});
    else this.later(.12,()=>this.hit(stage,target,'Burn'));
    this.shake=Math.max(this.shake,[4,7,12][stage-1]);
  }
  // Foxfire Bolt: a charge at the hand, then the fireball art for that stage, then a detonation
  boltCharge(stage,hand,dur){this.items.push({k:'charge',get x(){return hand().x},get y(){return hand().y},t:0,dur,s:stage})}
  bolt(stage,from,target){
    this.items.push({k:'ball',x:from.x,y:from.y,sx:from.x,sy:from.y,tx:target.x,ty:target.y,t:0,dur:[.42,.38,.34][stage-1],s:stage,
      done:()=>{const n=[30,55,90][stage-1];this.burst(target.x,target.y,n,{spd:rnd(120,[260,340,440][stage-1]),life:rnd(.5,1),r:rnd(3,7)});
        for(let i=0;i<stage;i++)this.ring(target.x,target.y,10,[90,130,180][stage-1]*(1-i*.18),.45+i*.08,i?'#ffb347':'#fff2c0',[8,10,14][stage-1]);
        this.flash=[.25,.4,.6][stage-1];this.shake=[8,12,18][stage-1];this.text(target.x,target.y-70,stage===3?'DETONATE!':'Detonate!','#ffd36a');
        if(stage===3)for(let i=0;i<3;i++)this.items.push({k:'spirit',x:target.x,y:target.y,a:i*2.09,t:0,dur:.9})}})
  }
  // Flame Ward: a flame ring under every ally, fire pillars at stage 2, a phoenix dome at stage 3
  ward(stage,allies,caster){
    for(const a of allies){this.items.push({k:'floor',x:a.x,y:a.y,r:[46,56,66][stage-1],t:0,dur:1.6,s:stage});
      this.items.push({k:'shield',x:a.x,y:a.y-a.h*.5,rx:a.h*.42,ry:a.h*.6,t:0,dur:1.8,s:stage});
      if(stage>=2)for(let i=0;i<(stage===3?6:4);i++){const ang=i/(stage===3?6:4)*Math.PI*2;this.items.push({k:'pillar',x:a.x+Math.cos(ang)*[0,52,62][stage-1],y:a.y+Math.sin(ang)*14,h:[0,80,120][stage-1],t:-i*.04,dur:.9})}
      this.text(a.x,a.y-a.h-18,'Shield','#ffe7a0')}
    if(stage===3)this.items.push({k:'wings',x:caster.x,y:caster.y-caster.h*.55,t:0,dur:1.4,s:caster.h/150});
    this.burst(caster.x,caster.y-caster.h*.5,[16,30,50][stage-1],{up:120,life:1});
  }
  // the caster's part of Flame Ward when the shields themselves are drawn in the 3D scene
  wardCast(stage,caster){if(stage===3)this.items.push({k:'wings',x:caster.x,y:caster.y-caster.h*.55,t:0,dur:1.4,s:caster.h/150});
    this.burst(caster.x,caster.y-caster.h*.5,[16,30,50][stage-1],{up:120,life:1});this.text(caster.x,caster.y-caster.h-18,'Flame Ward','#ffe7a0')}
  hit(stage,target,label){this.burst(target.x,target.y,[10,16,24][stage-1],{spd:rnd(60,180)});this.ring(target.x,target.y,6,[50,70,95][stage-1],.3,'#fff2c0',6);if(label)this.text(target.x,target.y-60,label,'#ffb347')}
  later(s,f){this.items.push({k:'timer',t:0,dur:s,done:f})}

  // ---- per frame ----
  update(dt){
    for(const p of this.ps){p.life+=dt;p.vx*=Math.exp(-p.drag*dt);p.vy=p.vy*Math.exp(-p.drag*dt)+p.g*dt;p.x+=p.vx*dt;p.y+=p.vy*dt}
    this.ps=this.ps.filter(p=>p.life<p.max);
    for(const it of this.items){it.t+=dt;
      if(it.k==='ball'){const u=Math.min(1,it.t/it.dur),e=u*u*(3-2*u);it.x=it.sx+(it.tx-it.sx)*e;it.y=it.sy+(it.ty-it.sy)*e-Math.sin(u*Math.PI)*30;
        for(let i=0;i<it.s*2;i++)this.ember(it.x,it.y,{spd:rnd(10,60),life:rnd(.25,.5),r:rnd(2,4+it.s)})}
      if(it.k==='wave'){const u=Math.min(1,it.t/it.dur);it.cx=it.x+(it.tx-it.x)*u;it.cy=it.y+(it.ty-it.y)*u;for(let i=0;i<it.s;i++)this.ember(it.cx,it.cy+rnd(-30,30),{spd:rnd(20,80),life:.4})}
      if(it.k==='charge'&&it.t>0)for(let i=0;i<it.s;i++){const a=rnd(0,7),d=rnd(30,60+it.s*20);this.ps.push({x:it.x+Math.cos(a)*d,y:it.y+Math.sin(a)*d,vx:-Math.cos(a)*d*2.2,vy:-Math.sin(a)*d*2.2,g:0,life:0,max:.42,r:rnd(2,4),c:pick(FIRE),drag:0})}
      if(it.k==='pillar'&&it.t>0&&it.t<.6)this.ember(it.x+rnd(-6,6),it.y,{ang:-Math.PI/2+rnd(-.15,.15),spd:rnd(120,220),up:0,g:-40,life:.6,r:rnd(3,6)})
      if(it.t>=it.dur&&!it.fired){it.fired=1;if(it.k==='wave')this.hit(it.s,{x:it.tx,y:it.ty},'Burn');it.done&&it.done()}}
    this.items=this.items.filter(it=>it.t<it.dur+.05);
    for(const t of this.texts)t.t+=dt;this.texts=this.texts.filter(t=>t.t<1.1);
    this.shake*=Math.exp(-dt*9);this.flash=Math.max(0,this.flash-dt*1.6);
  }
  draw(){const x=this.x,W=this.cv.width,H=this.cv.height;x.clearRect(0,0,W,H);x.save();x.globalCompositeOperation='lighter';
    for(const it of this.items){if(it.t<0)continue;const u=Math.min(1,it.t/it.dur);
      if(it.k==='arc'&&FXOPT.painted&&ready(IMG['fx-ren-slash'])){const im=IMG['fx-ren-slash'],h=it.r*1.35,w=h*im.naturalWidth/im.naturalHeight;
        // the painted arc is wiped on from top to bottom as the blade swings, then fades
        const rev=Math.min(1,u*2.2);x.save();x.translate(it.tx-it.facing*it.r*.2,it.ty-it.r*.32);x.rotate(-it.facing*.5);x.scale(-it.facing,1);x.globalAlpha=(1-Math.max(0,u-.35)/.65)*(1-it.i*.25);
        x.beginPath();x.rect(-w/2,-h/2,w,h*rev);x.clip();x.drawImage(im,-w/2,-h/2,w,h);x.restore()}
      else if(it.k==='arc'){x.save();x.translate(it.x,it.y);x.scale(it.facing,1);const a1=it.a0+(it.a1-it.a0)*Math.min(1,u*1.8);
        for(let k=0;k<3;k++){x.beginPath();x.arc(0,0,it.r-k*it.w*.5,it.a0,a1);x.strokeStyle=['#fff6d8','#ffb347','#e0461c'][k];x.globalAlpha=(1-u)*[1,.8,.6][k];x.lineWidth=it.w*(1-k*.25);x.lineCap='round';x.stroke()}x.restore()}
      if(it.k==='wave'&&it.cx!=null){x.save();x.translate(it.cx,it.cy);x.scale(it.facing,1);x.globalAlpha=1-u*.4;const h=[0,70,110][it.s-1];
        const g=x.createRadialGradient(0,0,4,0,0,h);g.addColorStop(0,'#fff6d8');g.addColorStop(.4,'#ffb347');g.addColorStop(1,'rgba(224,70,28,0)');x.fillStyle=g;
        x.beginPath();x.moveTo(-10,-h);x.quadraticCurveTo(h*.7,0,-10,h);x.quadraticCurveTo(h*.25,0,-10,-h);x.fill();x.restore()}
      if(it.k==='ball'&&FXOPT.painted&&ready(IMG['fx-ren-ball'])){const im=IMG['fx-ren-ball'],h=[30,38,48][it.s-1],w=h*im.naturalWidth/im.naturalHeight;
        // point the painted fireball (head on the right of the picture) along its flight
        const ang=Math.atan2(it.y-(it.py??it.y),it.x-(it.px??it.x-1));it.px=it.x;it.py=it.y;
        x.save();x.translate(it.x,it.y);x.rotate(ang);const fl=1+Math.sin(it.t*40)*.04;x.scale(fl,1/fl);x.globalAlpha=1;x.drawImage(im,-w*.68,-h*.55,w,h);x.restore()}
      else if(it.k==='ball'){const im=IMG['fx-fox-ball'+it.s];const sz=[60,80,110][it.s-1];x.globalAlpha=1;if(im&&im.complete&&im.naturalWidth){x.save();x.translate(it.x,it.y);x.rotate(it.t*8);x.drawImage(im,-sz/2,-sz/2,sz,sz);x.restore()}
        else{const g=x.createRadialGradient(it.x,it.y,2,it.x,it.y,sz/2);g.addColorStop(0,'#fff');g.addColorStop(.5,'#ffb347');g.addColorStop(1,'rgba(224,70,28,0)');x.fillStyle=g;x.beginPath();x.arc(it.x,it.y,sz/2,0,7);x.fill()}}
      if(it.k==='charge'&&it.t>0){const r=(8+it.s*6)*(.4+u);const g=x.createRadialGradient(it.x,it.y,1,it.x,it.y,r*1.8);g.addColorStop(0,'#fff6d8');g.addColorStop(.35,'#ffb347');g.addColorStop(1,'rgba(224,70,28,0)');x.globalAlpha=.9;x.fillStyle=g;x.beginPath();x.arc(it.x,it.y,r*1.8,0,7);x.fill()}
      if(it.k==='ring'){x.globalAlpha=1-u;x.strokeStyle=it.col;x.lineWidth=it.w*(1-u*.6);x.beginPath();x.ellipse(it.x,it.y,it.r0+(it.r1-it.r0)*u,(it.r0+(it.r1-it.r0)*u)*.45,0,0,7);x.stroke()}
      if(it.k==='floor'){const a=Math.min(1,it.t*4)*(1-Math.max(0,u-.7)/.3);x.globalAlpha=a*.9;for(let k=0;k<it.s+1;k++){x.strokeStyle=['#ffe08a','#ffb347','#ff7a1a','#e0461c'][k];x.lineWidth=5;x.beginPath();x.ellipse(it.x,it.y,it.r*(1-k*.12)+Math.sin(it.t*9+k)*2,it.r*.34*(1-k*.12),0,0,7);x.stroke()}}
      if(it.k==='shield'){const a=Math.min(1,it.t*3)*(1-Math.max(0,u-.6)/.4);const g=x.createRadialGradient(it.x,it.y,it.rx*.4,it.x,it.y,it.rx*1.1);g.addColorStop(0,'rgba(255,200,90,0)');g.addColorStop(.8,`rgba(255,170,60,${.18+.08*it.s})`);g.addColorStop(1,`rgba(255,230,160,${.5+.12*it.s})`);
        x.globalAlpha=a;x.fillStyle=g;x.beginPath();x.ellipse(it.x,it.y,it.rx,it.ry,0,0,7);x.fill()}
      if(it.k==='pillar'&&it.t>0){const a=Math.sin(Math.min(1,u)*Math.PI);const g=x.createLinearGradient(it.x,it.y,it.x,it.y-it.h);g.addColorStop(0,'#ff7a1a');g.addColorStop(.6,'#ffb347');g.addColorStop(1,'rgba(255,240,200,0)');x.globalAlpha=a*.8;x.fillStyle=g;x.fillRect(it.x-7,it.y-it.h*a,14,it.h*a)}
      if(it.k==='wings'){const a=Math.sin(Math.min(1,u)*Math.PI),s=it.s*(0.8+u*.5);x.save();x.translate(it.x,it.y);x.globalAlpha=a*.85;
        for(const sd of[-1,1]){const g=x.createLinearGradient(0,0,sd*160*s,-60*s);g.addColorStop(0,'#fff2c0');g.addColorStop(.5,'#ffb347');g.addColorStop(1,'rgba(224,70,28,0)');x.fillStyle=g;x.beginPath();x.moveTo(0,0);
          for(let f=0;f<5;f++){const fa=-.2-f*.28;x.quadraticCurveTo(sd*(60+f*28)*s,(-90+f*22)*s,sd*Math.cos(fa)*(150-f*10)*s,Math.sin(fa)*(150-f*10)*s)}x.quadraticCurveTo(sd*40*s,30*s,0,0);x.fill()}x.restore()}
      if(it.k==='spirit'){const a=it.a+it.t*5,r=40+it.t*60;const px=it.x+Math.cos(a)*r,py=it.y+Math.sin(a)*r*.5-it.t*80;const g=x.createRadialGradient(px,py,1,px,py,18);g.addColorStop(0,'#fff');g.addColorStop(.4,'#ffcf6a');g.addColorStop(1,'rgba(255,122,26,0)');x.globalAlpha=1-u;x.fillStyle=g;x.beginPath();x.arc(px,py,18,0,7);x.fill()}}
    for(const p of this.ps){const u=p.life/p.max;x.globalAlpha=1-u;x.fillStyle=p.c;x.beginPath();x.arc(p.x,p.y,p.r*(1-u*.5),0,7);x.fill()}
    x.restore();
    if(this.flash>0){x.fillStyle=`rgba(255,220,160,${this.flash*.35})`;x.fillRect(0,0,W,H)}
    x.save();x.textAlign='center';x.font='900 22px system-ui,sans-serif';for(const t of this.texts){x.globalAlpha=1-t.t/1.1;x.lineWidth=5;x.strokeStyle='rgba(40,10,0,.8)';x.strokeText(t.s,t.x,t.y-t.t*40);x.fillStyle=t.col;x.fillText(t.s,t.x,t.y-t.t*40)}x.restore();
  }
  offset(){return this.shake>.3?[rnd(-1,1)*this.shake,rnd(-1,1)*this.shake]:[0,0]}
}
