/* ================================================================
   CLASSMATES AT WORK (Albert, Dec 24, 2026: "Fix all five"), used by
   realm-gather.js and drawn on the bodies of realm-crowd.js.
   A student who chops, mines, picks, crafts or cooks tells the others
   what they work on, in the same message that tells which doors they hold
   open (telling() in realm-gather.js):
     Wg210_1298-3      at this tree, rock or bush, with so many hits left in it
     Dg210_1298        it is done, for the next few seconds
     Fc_g_6_-heat      at the workbench or the pot: what is made, then the step
     Fc_g_6_-lift2     the finished piece in hand, and how rare it is (or how many meals)
     Gd-e              digs a hole with a shovel, and in which land's earth
     Csack-135         carried on the back in a camp: which model, and its size in hundredths
     Cf-52  Cn-100     a flame in both hands, in the world or in the Night Archive, and its size
   Here the classmate's body does that work, with the student's own moves,
   tools and scenes. It has no sounds, buttons or numbers, and nobody gets anything
   from it. What a classmate cut down is gone here too, and grows back as after a villager.
   ================================================================ */
import * as THREE from './three.module.min.js';
import {makeForge} from './realm-forge.js?v=202612262305';
import {makeFire} from './realm-fire.js?v=202612262305';
import {loadOf,BACK} from './realm-campgoals.js?v=202612262305';
import {makeCook} from './realm-cook.js?v=202612262305';
import {shovel,digPose,SCOOP,OFF} from './realm-dig.js?v=202612262305';
const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),lerp=THREE.MathUtils.lerp,ease=x=>x*x*(3-2*x),UP=V(0,1,0),none=()=>{};
// the steps at the bench and the pot in their order. Those of one number belong to different pieces
const STEP={lay:0,heat:1,cut:1,fold:2,pour:2,work:3,bend:4,cool:4,set:4,tap:5,ask:6,lift:7,show:8},HOLD=/^(heat|cut|fold|pour|bend|set)$/,HELD=/^(lift|show)$/;
const LOAD=/^C(f|n|sack|[a-z]+(?:-[a-z]+){0,2})-(\d{1,3})$/;
const STEPS=.6,clamp=THREE.MathUtils.clamp;   // this long they take for the step round, in seconds
const READY=.78,LETGO=.86;   // a step with the key held waits just short of its end until the classmate is through with it
/* A: what realm3d.html gives to makeGather. K: kit, benches, fires, busy(bench): the student is at work there.
   Returns a maker: for a classmate o of realm-crowd.js, what plays their work */
export function makeMateWork(A,K){
  const{kit}=K,pool=[],mates=new Set(),mute=new Proxy({},{get:()=>none});
  const parse=k=>{const q={gone:[]};for(const w of(k||'').split(',')){let m;if(m=/^W(\w+)-(\d)$/.exec(w))q.at={id:m[1],hp:+m[2]};else if(m=/^D(\w+)$/.exec(w))q.gone.push(m[1]);else if((m=/^F(\w+)-([a-z]+)(\d?)$/.exec(w))&&Object.hasOwn(STEP,m[2]))q.make={key:m[1],st:m[2],r:+m[3]||0};else if(m=/^Gd-([a-z])$/.exec(w))q.dig=m[1];else if(m=LOAD.exec(w))q.load={k:m[1],s:clamp(+m[2],10,250)/100}}return q};
  const free=t=>t&&!kit.down.has(t.id)&&kit.theirs!==t;   // the student may be at the same tree: then it stays until they are done

  /* ---------- the bench and the pot ---------- */
  // the student's scenes a second time, in a group of their own. The classmate stands in for the student, and drive() for the key
  function stage(){const scene=new THREE.Group(),me={x:0,z:0,vx:0,vz:0,yaw:0,g:null},S={scene,me,hold:false,mate:null},ring={className:'',style:{},lastChild:{style:{}}},benches=[];
    const own=o=>Object.fromEntries(Object.entries(o).map(([k,value])=>[k,{value,writable:true}])),A2=Object.create(A,own({scene,me,B:mute,sound:null,say:none,maze:()=>false,busy:()=>false,dragging:()=>true,camYaw:0,useHeld:()=>S.hold}));
    const K2={TALL:kit.TALL,chips:kit.chips,ring,onScreen:()=>[0,0],float:none,benches,rigOf:()=>S.mate.rig};
    S.smith=makeForge(A2,K2);S.cook=makeCook(A2,K2);A.scene.add(scene);
    // benches and pots as they stand now, without their words. A pot somebody already cooks in keeps that food's color
    S.look=()=>{const at=(b,userData)=>({...b,lab:{},real:b,g:{position:b.g.position,scale:b.g.scale,userData}});
      benches.splice(0,99,...K.benches.filter(b=>b.g).map(b=>at(b,{ham:[]})));
      S.cook.fires.splice(0,99,...K.fires.filter(b=>b.g).map(b=>{const U=b.g.userData;return at(b,used(b)?{...U,soup:{material:{color:U.base.clone()},position:V()}}:U)}))};
    return S}
  const used=b=>K.busy(b)||[...mates].some(m=>m.bench===b);
  const hammer=b=>{const H=b.g&&b.g.userData.ham;if(H&&!K.busy(b))H.forEach(q=>q.visible=!used(b))};   // the hammer that lies on the bench is in somebody's hand

  return o=>{
    let R=null,dirty=false,w=0,last=null,tail=0,now=parse(''),cur=null,sprig=null,S=null,run='',late=0,again=0,left=0,shown=false;const tools={},M={yaw:0,off:0,piv:new THREE.Group()};
    const spot=()=>o.g.position,near=()=>Math.hypot(spot().x-A.me.x,spot().z-A.me.z);
    // the tree, rock or bush they went to
    function begin({id,hp}){const t=kit.things.find(q=>q.id===id);cur=t?{t,hp,s:0,n:0,W:null,lift:0}:null;if(!cur)return;const c=cur,was=t.lift;tail=0;
      kit.ready(t,{x:o.x,z:o.z},(W,sp,todo)=>{if(kit.theirs===t){c.lift=t.lift;t.lift=was}else c.lift=t.lift;if(W&&sp){c.W=W;c.sp=sp;c.todo=todo}})}
    function leave(){const b=cur&&kit.plants.get(cur.t.id);if(b)b.tug=0;cur=null}   // walked off in the middle: a bush stays as they left it
    function done(id){const mine=cur&&cur.t.id===id,t=mine?cur.t:kit.things.find(q=>q.id===id);if(mine){if(cur.todo)for(const _ of cur.todo);tail=.8}
      if(free(t))kit.take(t,mine?cur.W:null,o,shown&&near()<70);if(mine)cur=null}
    function told(k){const q=parse(k),had=now;now=q;for(const id of q.gone)if(!had.gone.includes(id))done(id);
      if(!q.at){if(cur)leave()}else if(!cur||cur.t.id!==q.at.id){if(cur)leave();if(!q.gone.includes(q.at.id))begin(q.at)}else cur.hp=q.at.hp;
      if((q.at||q.make||q.dig)&&o.emo)o.emo.drop()}

    /* ---------- chopping, mining, picking ---------- */
    function outdoors(dt){const{t,W,sp}=cur;if(cur.todo&&cur.todo.next().done)cur.todo=null;if(!W)return;cur.s+=dt;const s=cur.s,here=free(t),close=near()<40;
      if(t.job==='pick'){const q=s-.5,c=q<0?0:q%2.3,n=Math.max(0,Math.floor(q/2.3)),p=q<0?ease(s/.5):kit.pickAt(q),b=here&&kit.plants.get(t.id),side=n%2>0;last={job:'pick',p,side,reg:t.reg};
        if(b){b.ka=o.yaw;b.tug=q<0||c<.45?0:c<.75?.012*Math.sin(c*70):c<1?.17*Math.min(1,(p-2.4)/.22):0;if(c>.95&&n>=cur.n){cur.n=n+1;b.tug=0;b.kick=1;if(close&&R)kit.chips(R.fist(side?'Left':'Right'),kit.bit(t),5,1.6,.04)}
          const keep=Math.ceil(13*cur.hp/t.max);b.has.forEach((h,i)=>{if(h&&i>=keep)kit.fruitSet(b,i,false)})}}
      else{const[p,give]=kit.swing(t.job,s,sp.stop),n=Math.max(0,Math.floor((s-kit.WIND-kit.DROP)/kit.LOOP)+1);last={job:t.job,p,give,lift:cur.lift};
        if(n>cur.n){cur.n=n;if(here&&close){kit.chips(sp.point?turned(sp.point.clone()):V(t.x,t.y+1,t.z),kit.bit(t),6,2);if(t.job==='chop')kit.chips(V(t.x,t.y+t.s*.65,t.z),'#8fae5a',4,1.6,.07)}}}}
    // after the last hit: they look a moment, and the tool comes down
    function after(dt){if(tail<=0||!last)return;tail-=dt;last.give=0;if(last.job==='pick')last.p=Math.min(4,last.p+dt*(last.p<3?3.6:2.4));else if(tail<.55)last.p=Math.max(1.5,last.p-dt*1.1)}
    const pose=()=>last.job==='pick'?kit.reach(last.p,{berry:[-.06,.33,.27],left:last.side}):kit.pose({job:last.job,lift:last.lift},last.p);
    function tool(k){if(!tools[k]){tools[k]=kit.tools[k].clone();A.scene.add(tools[k])}return tools[k]}
    function bunch(){const p=last&&last.job==='pick'&&w>.5&&last.p;if(sprig)sprig.visible=false;if(!(p>2.5&&p<3.92))return;if(!sprig||sprig.userData.reg!==last.reg){if(sprig)A.scene.remove(sprig);sprig=kit.sprigOf(last.reg).clone();sprig.userData={reg:last.reg};A.scene.add(sprig)}
      const a=o.yaw+round,k=p>3.4?Math.max(0,1-(p-3.4)/.5):1;sprig.visible=true;sprig.position.copy(R.fist(last.side?'Left':'Right'));sprig.scale.setScalar(.55+.45*k);sprig.quaternion.setFromUnitVectors(UP,V(Math.sin(a)*.8*(2*k-1),.9*k+.12,Math.cos(a)*.8*(2*k-1)).normalize())}

    // somebody else has their spot, so they are drawn beside it (realm-friends.js): as far round the tree, still facing it
    // at the fire and the water the same, round what the tongs hold, and at the pot
    // way: how far round, on the side where nobody stands. round: how far they are turned now, k: how far they are on the way there, 0 to 1
    let round=0,k=0,u=0,way=0,at=null;const goal={x:0,z:0},beside=()=>Math.hypot(o.ax||0,o.az||0)>.25,TONGS=/^(heat|cool)$/;
    const put=a=>{const dx=o.x-hub.x,dz=o.z-hub.z,C=Math.cos(a),N=Math.sin(a);goal.x=hub.x+dx*C+dz*N;goal.z=hub.z-dx*N+dz*C;return goal};
    const open=(a,more)=>{const p=put(a),x=p.x-hub.x,z=p.z-hub.z,m=1+.2/(Math.hypot(x,z)||1);return o.clear(p.x,p.z,hub.x+x*m,hub.z+z*m,more)};
    // the nearest free place on the way round, on either side. They stay there while it is free. None: 0, straight beside their spot
    function choose(){if(!o.aside||!o.clear)return 0;if(way&&open(way,0))return way;for(const more of[.15,0])for(let a=.2;a<2.1;a+=.15)for(const q of[a,-a])if(open(q,more))return q;return 0}
    function place(dt){const W=cur&&cur.W,F=!W&&scene(),f=F&&F.state,P=f&&(f.P?TONGS:/^(lay|work|ask)$/).test(f.st)?f.real||f.at:null,c=W?W.mid:P;
      if(c&&(at===c||u<=0)){if(at!==c){way=0;at=c}hub.copy(c);const a=choose();if(a){put(a);o.aside[0]=goal.x-o.x;o.aside[1]=goal.z-o.z;   // the step aside goes to that side from the start, and they stay there when the work is done
          if(!way||u<.02)way=a;else way+=clamp(a-way,-dt*3,dt*3)}
        u=clamp(u+(a?dt:-dt)/STEPS,0,1)}
      else if(c||!(tail>0&&u)){u=Math.max(0,u-dt/STEPS)}
      if(u<=0){round=k=way=0;at=c;return}k=u*u*(3-2*u);round=way*k;const g=spot(),x=g.x,z=g.z;put(round);g.x=lerp(x,goal.x,k);g.z=lerp(z,goal.z,k);g.y=A.heightAt(g.x,g.z)+(o.up||0);o.turn.rotation.y+=round;put(way)}
    /* ---------- carrying ---------- */
    let load=null,cup=0;const flame=()=>!!now.load&&/^[fn]$/.test(now.load.k);
    function carry(){const q=now.load;if(load&&(!q||load.k!==q.k)){A.scene.remove(load.g);load=null}if(!q)return;shown=true;
      if(!load){load={k:q.k,g:q.k==='f'?makeFire(.42,1.3):q.k==='n'?makeFire(.17,.5):loadOf(A,q.k,q.s)};A.scene.add(load.g)}
      const p=spot(),a=o.yaw+round,f=flame(),d=f?.53:-BACK.off;load.g.visible=true;if(f&&R&&cup>.02)R.over(load.g,a);else load.g.position.set(p.x+Math.sin(a)*d,p.y+(f?1.02:BACK.up),p.z+Math.cos(a)*d);load.g.rotation.y=a;
      if(f)load.g.scale.setScalar(load.at=load.at?load.at+(q.s-load.at)*.1:q.s);else load.g.scale.setScalar(BACK.size)}
    const hub=V(),turned=p=>p.sub(hub).applyAxisAngle(UP,round).add(hub);

    /* ---------- digging ---------- */
    let spade=null,hole=null,ds=0,dw=0,scoops=0,thrown=0;
    function digging(dt){const reg=now.dig;if(!reg&&dw<=0)return null;dw=lerp(dw,reg?1:0,Math.min(1,dt*(reg?12:9)));if(!reg){if(hole){hole.left=5;hole=null}if(dw<.02){dw=ds=scoops=thrown=0;return null}}
      if(!spade){spade=shovel();A.scene.add(spade)}const c=kit.dig.earth(reg||'g'),n=Math.floor(ds/SCOOP),q=ds-n*SCOOP,clod=spade.userData.clod,a=o.yaw,p=spot(),x=p.x+Math.sin(a)*OFF,z=p.z+Math.cos(a)*OFF,close=near()<40;
      if(reg){ds+=dt;clod.material.color.set(c);
        if(scoops===n&&q>.34){scoops++;if(!hole)hole=kit.dig.open({x,z,yaw:a,reg});hole.to=Math.min(1,.45+.14*scoops);if(close)kit.chips(V(x,A.heightAt(x,z)+.08,z),c,6,1.5,.05)}
        if(thrown===n&&q>1.42){thrown++;hole.rise=Math.min(1,thrown/4);if(close)kit.chips(spade.localToWorld(V(0,.02,.52)),c,7,1.4,.06)}}
      clod.visible=!!reg&&q>.62&&q<1.45;return[digPose(ds),dw,spade,0]}

    /* ---------- crafting and cooking ---------- */
    const scene=()=>S&&(S.cook.on?S.cook:S.smith.on?S.smith:null);
    function shut(){const F=scene(),b=api.bench;if(F)F.end();api.bench=null;if(b)hammer(b)}
    // plays the step they are at. Returns the pose, or null
    function indoors(dt){const q=now.make;if(!q&&!S)return null;if(q&&!S){S=pool.pop()||stage();S.mate=api}
      const me=S.me;me.x=spot().x;me.z=spot().z;me.vx=o.mx0||0;me.vz=o.mz0||0;me.yaw=o.yaw+round;me.g=o.g;me.hands=()=>R.fist('Left').add(R.fist('Right')).multiplyScalar(.5);S.scene.visible=true;let F=scene();
      if(!q)run='';if(F&&(!q||q.key!==run)&&!HELD.test(F.st)){shut();F=null}
      if(q&&!F&&run!==q.key&&(again-=dt)<=0){again=.4;const opt=A.B.mateWork&&A.B.mateWork(q.key);if(opt){me.x=o.x;me.z=o.z;S.look();const f=opt.kind==='cook'?S.cook:S.smith;if(f.start({...opt,fast:false,resume:false})){F=f;run=q.key;late=0;api.bench=f.state.b.real;hammer(api.bench);if(HELD.test(q.st))f.jump('ask');else if(q.st!=='lay')f.jump(q.st)}me.x=spot().x;me.z=spot().z}}
      if(F){const f=F.state,mine=STEP[f.st==='go'?f.next||'lay':f.st],theirs=q&&q.key===run?STEP[q.st]:mine;
        if(q&&HELD.test(q.st)&&mine<7)F.finish(q.r);
        else{const gap=theirs-mine;late=gap>0?late+dt:0;if(late>(gap>1?2.5:6)){F.jump(q.st);late=0}}
        if(f.P&&HOLD.test(f.st)&&f.was&&theirs>mine&&o.spd>.6)f.h=Math.max(f.h,LETGO);   // they walk on already
        if(f.P){S.hold=HOLD.test(f.st)&&(f.free||f.st==='heat'||f.st==='cut')&&f.h<(theirs>mine?LETGO:READY);
          if(f.st==='tap'&&!f.over&&(left-=dt)<=0&&(theirs>mine||f.tap<.8)){left=.32;F.press()}else if(f.st==='cool'&&f.t>1.28&&f.shut!==9)F.press();
          if(f.veil!=null){f.P.g.visible=f.veil;f.veil=null}
          if(f.at!==f.moved){f.real=f.at;f.at=f.moved=f.at.clone()}const n=TONGS.test(f.st)?0:1;f.at.set(f.real.x+(o.ax||0)*n,f.real.y,f.real.z+(o.az||0)*n)}   // drawn beside their spot: the finished piece comes along, the fire and the water stay
        F.drive(dt,0);F=scene();if(!F&&api.bench)shut()}
      M.piv.position.copy(spot());M.piv.rotation.y=o.yaw+round;return[S.cook,S.smith].map(f=>f.body(M.piv,M,dt)).find(Boolean)||null}
    function light(dt){if(!S)return;S.smith.after(dt,R);S.cook.after(dt,R);const F=scene(),f=F&&F.state;
      // somebody else has the anvil, at work or watching, and this one is drawn beside it: the piece shows while they hold it, in the tongs or in their hands
      if(f&&f.P&&!/^(heat|cool|go|lift|show)$/.test(f.st)&&beside()){f.veil=f.P.g.visible;f.P.g.visible=false}}

    const api={bench:null,carry,get loaded(){return!!now.load&&!flame()},get rig(){return R},get scene(){const F=scene();return F&&F.state},get on(){return w>.02||dw>.02||!!cur||!!scene()},told,place,goal,get round(){return round},
      // before the body's own moves: what was put on top of them last time goes away
      before(){if(dirty){R.before();dirty=false}},
      step(dt){shown=true;if(!R&&(cur||now.make||now.dig||flame()))R=kit.rig(o.turn,1);if(!R)return;   // 1: this body has its size already
        const walks=o.spd>1.2;let f=null;if(cur)outdoors(dt);else after(dt);f=indoors(dt)||digging(dt);if(spade)spade.visible=dw>.4;
        w=lerp(w,(cur&&cur.W||tail>0)&&!f&&!walks?1:0,Math.min(1,dt*(cur?12:9)));if(w<.01)w=0;
        for(const k in tools)tools[k].visible=false;
        cup+=((flame()&&!f&&!w&&!(o.emo&&o.emo.on)?1:0)-cup)*Math.min(1,dt*8);   // both hands under the flame, as in realm3d.html
        if(cup>.02&&!f&&!w){R.after();dirty=true;R.cup(cup,o.saddle?o.saddle.up:0)}
        if(f||w&&last){R.after();dirty=true;if(f)R.pose(f[0],f[1],f[2],f[3]);else{const t=last.job!=='pick'&&tool(last.job);R.pose(pose(),w,t||null,last.give||0);if(t)t.visible=w>.4}}
        bunch();light(dt)},
      // out of sight: the time goes on, but nothing is drawn
      hide(dt){if(shown){shown=false;for(const k in tools)tools[k].visible=false;if(sprig)sprig.visible=false;if(spade)spade.visible=false;if(S)S.scene.visible=false;if(load)load.g.visible=false}if(cur)cur.s+=dt;if(now.make)late+=dt;tail=0},
      drop(){if(cur)leave();for(const k in tools)A.scene.remove(tools[k]);if(sprig)A.scene.remove(sprig);if(spade)A.scene.remove(spade);if(hole)hole.left=2;if(load){A.scene.remove(load.g);load=null}if(S){shut();S.scene.visible=false;pool.push(S);S=null}mates.delete(api)}};
    mates.add(api);return api}}
