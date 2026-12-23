/* ================================================================
   VILLAGERS WHO HELP against a roaming boss while few students are there
   (Albert, Dec 22, 2026: "more as moral support"). How many come and how
   little they do is in realm-roamrules.js (HELP); this is what is seen:
   they run in from the direction of their village, keep to both sides of the
   student, throw a small light now and then, get out of the red, cheer, and
   run home when the fight is over or enough students are there.
     makeHelpers(A)  A: {scene, camera, me, folk, looks: the people of the boss's land, home: their village {x, z}, heightAt, pushOut, walkable, boss: () => {x, z}, red: (x, z) => is it dangerous there, safe: () => places that are safe while everything else is red}
       step(dt, n)   n: how many should be there now        body(id)  the one with this id, for the light of a hit
       wave(x, z, r) a ring over the ground is r m from x, z     tell(what)  'right', 'fell', 'open', 'won', 'lost'
   They are no students: no score, no gold, and the boss never aims at them.
   ================================================================ */
import * as THREE from './three.module.min.js';
import {makeEmoter} from './realm-emotes.js?v=202612230935';
import {nameTag} from './realm-crowd.js?v=202612230935';
const RUN=4.6,WALK=1.5,OUT=8,CLEAR=4.6,BODY=2.4,GAP=1.9;   // metres a second; how far from the boss they stand, how near it may come, how wide it is, and how far they keep from the student and each other
const SIDE=[.62,-.62,1.2,-1.2,1.85];   // where each has its place: turned from the line between the boss and the student
const SAY={come:['We are with you!','Here to help!','You are not alone!'],right:['Nice one!','Great answer!','Keep going!','You can do it!'],fell:['Get up, friend!','Are you all right?','Shake it off!'],open:['Now! Go, go!','It is open!'],won:['We did it!','Hooray!','What a fight!'],lost:['Next time!','We will be back!']};
const rnd=(a,b)=>a+Math.random()*(b-a),any=a=>a[Math.random()*a.length|0],turn=(a,b)=>Math.atan2(Math.sin(b-a),Math.cos(b-a)),far=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
export function makeHelpers(A){
  const all=[],{me,folk}=A;let quiet=0,late=0,over=0,at=A.boss();   // at: where the fight is, or was
  const free=(x,z,r=.4)=>{if(!A.walkable(x,z))return false;const p=A.pushOut(x,z,r);return!!p&&Math.hypot(p[0]-x,p[1]-z)<.01};
  // they come from the side of their village, out of the student's sight if they can, over open ground
  function gate(){const b=at,v=Math.atan2(A.home.x-b.x,A.home.z-b.z),cam=Math.atan2(me.x-b.x,me.z-b.z);let best=null,top=-9;
    for(let i=0;i<30;i++){const a=i*.2094+rnd(-.08,.08),d=rnd(25,31),x=b.x+Math.sin(a)*d,z=b.z+Math.cos(a)*d;if(!free(x,z))continue;let open=0;for(let k=1;k<9;k++)if(free(x+(b.x-x)*k*.085,z+(b.z-z)*k*.085))open++;
      const s=open*.6+Math.cos(a-v)*.7+Math.cos(a-cam)*1.6-(all.some(w=>far(w,{x,z})<1.6)?3:0);if(s>top){top=s;best=[x,z]}}
    return best}
  function come(i){const p=gate();if(!p)return;const g=folk.person(A.looks[i].look),w={i,id:'npc'+i,g,o:folk.of(g),x:p[0],z:p[1],rot:0,speed:0,spd:0,to:null,wait:rnd(0,.5),react:0,down:0,hop:0,y:0,leave:false,stuck:0,emo:null,tag:null,emj:rnd(5,14)};
    w.o.close=8;w.o.fixed=true;w.rot=Math.atan2(at.x-w.x,at.z-w.z);g.position.set(w.x,A.heightAt(w.x,w.z),w.z);g.rotation.y=w.rot;A.scene.add(g);all.push(w)}
  // whoever leaves runs on until the student can't see them: nobody vanishes in sight
  const P=new THREE.Vector3(),seen=w=>{P.set(w.x,A.heightAt(w.x,w.z)+1,w.z).project(A.camera);return P.z<1&&Math.abs(P.x)<1.1&&Math.abs(P.y)<1.2};
  function away(w){A.scene.remove(w.g);if(w.tag)hush(w);all.splice(all.indexOf(w),1)}
  const hush=w=>{w.g.remove(w.tag);w.tag.material.map.dispose();w.tag.material.dispose();w.tag=null};
  // one of them says something, never two at once
  function talk(kind,always){const L=all.filter(w=>w.emo&&!w.down&&!w.leave);if(!L.length||!always&&quiet>0)return;for(const w of all)if(w.tag)hush(w);const w=any(L);w.tag=nameTag(any(SAY[kind]));w.tag.position.y=2;w.tag.scale.multiplyScalar(1.25);w.g.add(w.tag);w.said=2.6;quiet=rnd(9,15)}
  const play=(w,e)=>{if(w.emo&&!w.down&&(w.speed<.5||e==='cast'))w.emo.play(e,w.speed>.5)};
  // the nearest place that isn't red
  function out(w){const b=at;let best=null,low=1e9;const test=(x,z)=>{const d=Math.hypot(x-w.x,z-w.z)+(Math.hypot(x-b.x,z-b.z)<CLEAR?6:0)+(far(me,{x,z})<GAP?3:0);if(d<low&&!A.red(x,z)&&free(x,z)){low=d;best=[x,z]}};
    for(const c of A.safe())test(c[0]+rnd(-.9,.9),c[1]+rnd(-.9,.9));for(const r of[1.6,3,4.6,6.5,9])for(let i=0;i<12;i++){const a=i*.5236+r;test(w.x+Math.sin(a)*r,w.z+Math.cos(a)*r)}
    return best}
  function post(w){const b=at,a=Math.atan2(me.x-b.x,me.z-b.z)+SIDE[w.i%SIDE.length]+rnd(-.12,.12),d=OUT+rnd(-.8,.8);return[b.x+Math.sin(a)*d,b.z+Math.cos(a)*d]}
  const good=(w,x,z)=>free(x,z)&&!A.red(x,z)&&far(me,{x,z})>GAP&&!all.some(q=>q!==w&&(far(q,{x,z})<1.3||q.to&&Math.hypot(q.to[0]-x,q.to[1]-z)<1.3));
  function think(w,dt){const b=at,db=far(w,b);let want=Math.atan2(b.x-w.x,b.z-w.z),s=0;
    if(w.down>0){w.down-=dt;w.to=null}
    else if(w.leave){w.gone+=dt;if(db>18&&!seen(w)||far(w,me)>70||w.gone>40)return away(w);
      if(!w.to||Math.hypot(w.to[0]-w.x,w.to[1]-w.z)<1)w.to=gate();if(w.to)want=Math.atan2(w.to[0]-w.x,w.to[1]-w.z);s=RUN}
    else{
      const red=A.red(w.x,w.z);if(red){if(!w.red){w.red=true;w.react=rnd(.25,.8)}w.react-=dt;if(w.react<0&&(!w.to||A.red(...w.to))){w.to=out(w)||w.to;w.react=.4}}else w.red=false;
      if(!red&&(w.wait-=dt)<0){w.wait=rnd(.5,1.1);const crowd=far(w,me)<GAP-.5;if(!w.to&&!over&&(db>12.5||db<CLEAR||crowd||Math.random()<.05))for(let i=0;i<9;i++){const p=post(w);if(good(w,...p)){w.to=p;break}}
        if(w.to&&A.red(...w.to))w.to=null}
      if(w.to){const dx=w.to[0]-w.x,dz=w.to[1]-w.z,l=Math.hypot(dx,dz);if(l<.25)w.to=null;else{want=Math.atan2(dx,dz);s=red||l>3.5||w.speed>3&&l>1?RUN:WALK*(l<.8?.7:1)}}
      if((w.emj-=dt)<0){w.emj=rnd(9,18);if(!w.to&&!red)play(w,any(['cheer','clap','flex']))}}
    if(w.hop>0){w.hop-=dt;w.y=Math.max(0,Math.sin(Math.PI*(1-w.hop/.62))*.75);if(w.hop<=0)w.y=0}
    w.speed+=(s-w.speed)*Math.min(1,dt*7);if(!s&&w.speed<.15)w.speed=0;w.spd=w.speed;w.rot+=turn(w.rot,want)*Math.min(1,dt*(s?8:4));
    // the boss never goes through them: it shoves them aside, as it does the student
    {const d=far(w,b);if(d<BODY){const k=BODY/Math.max(d,.01),p=A.pushOut(b.x+(w.x-b.x)*k,b.z+(w.z-b.z)*k,.35);if(p&&A.walkable(p[0],p[1])){w.x=p[0];w.z=p[1]}}}
    for(const q of[...all,me]){const d=Math.hypot(w.x-q.x,w.z-q.z);if(q===w||d>.95||d<.01)continue;const m=(.95-d)*Math.min(1,dt*8)/d,p=A.pushOut(w.x+(w.x-q.x)*m,w.z+(w.z-q.z)*m,.35);if(p&&A.walkable(p[0],p[1])){w.x=p[0];w.z=p[1]}}
    if(w.speed>0){const ox=w.x,oz=w.z;const x=w.x+Math.sin(w.rot)*w.speed*dt,z=w.z+Math.cos(w.rot)*w.speed*dt;
      const p=A.pushOut(x,z,.35);if(p&&A.walkable(p[0],p[1])){w.x=p[0];w.z=p[1]}
      w.stuck=Math.hypot(w.x-ox,w.z-oz)<w.speed*dt*.3?w.stuck+dt:0;if(w.stuck>1){w.to=null;w.stuck=0;w.wait=.2}}}
  return{all,body:id=>all.find(w=>w.id===id),
    // a ring over the ground: they jump it, though not every one in time
    wave(x,z,r){for(const w of all){const d=Math.hypot(w.x-x,w.z-z);if(d<r-1.4||d>r+2.2)continue;if(w.hop<=0&&!w.down&&!w.missed&&d>r+.6){if(Math.random()<.02)w.missed=1.5;else if(d<r+1.9)w.hop=.62}if(d<r+.1&&d>r-1.1&&w.y<.18)this.hit(w)}},
    hit(w){if(w.down>0||w.leave||!w.emo)return;w.down=3.4;w.to=null;w.hop=0;w.y=0;w.emo.drop();w.emo.play('floor',false)},
    // something came down at x, z
    fall(x,z,r){for(const w of all)if(Math.hypot(w.x-x,w.z-z)<r)this.hit(w)},
    tell(k){if(k==='won'||k==='lost'){over=k==='won'?6.5:2.5;for(const w of all){w.to=null;if(k==='won')setTimeout(()=>{if(all.includes(w))play(w,any(['cheer','leap','clap','dance']))},rnd(500,1500))}talk(k,true)}
      else{talk(k,k!=='right');if(k==='open'||k==='right'&&Math.random()<.3)for(const w of all)if(Math.random()<.6&&!w.to&&!w.red)play(w,any(['cheer','clap']))}},
    step(dt,n){if(n>0)at=A.boss();quiet=Math.max(0,quiet-dt);if(over>0&&(over-=dt)>0)n=all.length;else over=0;n=Math.min(n,A.looks.length,5);
      // one after another, so nobody appears in a block; and nobody new once it is over
      if(all.filter(w=>!w.leave).length<n&&!over&&(late-=dt)<0){late=.45;for(let i=0;i<n;i++)if(!all.some(w=>w.i===i)){come(i);break}}
      for(const w of all.slice()){if(!w.leave&&w.i>=n){w.leave=true;w.gone=0;w.to=null;if(w.emo)w.emo.drop()}
        if(!w.o.ready){w.o.speed=0;continue}
        if(!w.emo){w.emo=w.o.emo=makeEmoter(w.o.turn);if(!all.greeted){all.greeted=1;setTimeout(()=>talk('come',true),2600)}}
        if(w.missed>0)w.missed-=dt;think(w,dt);if(!all.includes(w))continue;if(w.tag&&(w.said-=dt)<0)hush(w);w.o.speed=w.speed;w.g.position.set(w.x,A.heightAt(w.x,w.z)+w.y,w.z);w.g.rotation.y=w.rot}
      if(!all.length)all.greeted=0},
    clear(){for(const w of all.slice())away(w);over=0}}}
