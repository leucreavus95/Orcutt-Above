/* ================================================================
   REALM CAMP GOALS: what stands in a camp because of its goal
   (sacks to carry, sluices, things to blow up, more cages, the drum
   or bell) and the monster that runs to sound the alarm. The rules live in realm-goals.js;
   realm-camps.js calls this file while it builds and runs a camp.
   ================================================================ */
const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
const HOLD=6,FLEE=5.2,STEP=.6,SWELL=1.36,AGAIN=10;   // seconds an open sluice stays open alone; how fast the runner runs; how fine its way is looked for; how much bigger the dammed pond is; seconds until a fire barrel is back when all are gone

// a thing to carry, as big as in the camp's goal. name: 'sack', or a model of the camps, labyrinths or side quests. Classmates see it on the back of whoever carries it (realm-matework.js)
export const loadOf=(A,name,size)=>{const m=A.piece(/^(maze|side)-/.test(name)?name:'camp-'+name);m.scale.setScalar(size);const g=new A.THREE.Group();g.add(m);return g};
export const BACK={off:.42,up:.62,size:.8};   // how far behind the student it hangs, how high, and how much smaller than on the ground
const loadIs=T=>[T.model||'sack',T.size||(T.model?.75:1.35)];
export function goalsOf({A,at,local,depth,B,say,G,standUp,darkBy}){
  const{THREE,scene,me,mat}=A;
  const shore=new THREE.MeshLambertMaterial({color:'#8a7350'});
  const ring=()=>{const m=new THREE.Mesh(new THREE.RingGeometry(.72,.86,30).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({color:'#ffd96a',transparent:true,opacity:.7,depthWrite:false}));m.position.y=.1;return m};
  let load=null;   // what the student carries: {c,i,m}
  const live=c=>c.built&&c.goal&&c.D.task&&c.open&&!c.D.done&&!c.wait;
  const far=(c,x,z)=>{const[u,v]=at(c,x,z);return Math.hypot(u-me.x,v-me.z)};
  const over=c=>c.packs.every(P=>P.gone);

  function clear(c){const q=c.goal;if(!q)return;if(load&&load.c===c)drop();c.g.remove(q.g);q.solids.forEach(A.dropSolid);q.items.forEach(s=>{if(s.solid)A.dropSolid(s.solid)});q.people.forEach(p=>scene.remove(p));if(q.run)scene.remove(q.run.g);if(q.pond)q.pond.scale.set(q.size[0],1,q.size[1]);c.goal=null}
  // called whenever the save has changed: the right things for the goal the camp has now
  function sync(c){const T=c.D.task;if(!T){clear(c);return}
    if(c.goal&&c.goal.key===T.key){c.goal.t=T;show(c);return}
    clear(c);const q=c.goal={key:T.key,t:T,g:new THREE.Group(),solids:[],people:[],items:[]};c.g.add(q.g);const post=(x,z,r)=>q.solids.push(A.solidC(...at(c,x,z),r));
    if(T.k==='sacks'){q.to=T.to==='fire'?c.fireAt:T.to;q.items=T.at.map(([x,z])=>{const g=new THREE.Group(),m=thing(T);g.position.set(x,0,z);g.add(m,ring());q.g.add(g);return{x,z,g,m,ring:g.children[1]}});q.pile=T.at.map((_,i)=>{const m=thing(T),a=i*2.1;if(T.to==='fire'&&!T.keep)return null;const far=T.keep?1.15:.4;m.scale.multiplyScalar(.8);m.position.set(q.to[0]+Math.sin(a)*far,T.y||(T.where==='on the cart'?.78:.1),q.to[1]+Math.cos(a)*far);m.rotation.y=a;q.g.add(m);return m});
      if(T.bin){const b=A.piece(T.bin);b.position.set(q.to[0],0,q.to[1]);q.g.add(b);post(...q.to,.75)}
      // the place to bring them is marked while something is carried
      if(T.to!=='fire'){q.mark=ring();q.mark.position.set(q.to[0],.1,q.to[1]);q.mark.userData.k=T.bin||T.y?2:1.2;q.g.add(q.mark)}}
    else if(T.k==='blast'){q.items=T.at.map(([x,z],i)=>{const g=new THREE.Group(),r=ring();g.position.set(x,0,z);r.scale.setScalar(1.5);g.add(thing(T),r);if(T.model==='crate'){const top=thing(T);top.position.set(.12,1.05,-.06);top.scale.setScalar(.8);top.rotation.y=.6;g.add(top)}g.rotation.y=i*1.3;q.g.add(g);return{x,z,g,ring:r,solid:A.solidC(...at(c,x,z),.62)}});q.back=0}
    else if(T.k==='sluice'){q.items=T.at.map(([x,z])=>{const g=new THREE.Group(),post0=A.piece('camp-turnwheel'),w=A.piece('camp-turnwheeltop');post0.scale.set(1.05,.86,1.05);w.position.y=1.565;w.scale.set(1.1,1.1,1.1);g.add(post0,w);g.position.set(x,0,z);const r=ring();r.scale.setScalar(1.5);g.add(r);q.g.add(g);post(x,z,.5);return{x,z,w,ring:r,left:0}});
      // the pond of the camp itself, dammed up until it is much too big; the wet ground shows where it stood
      const p=c.g.userData.pond;if(p){q.pond=p;q.size=[p.scale.x,p.scale.z];q.mud=new THREE.Mesh(new THREE.CircleGeometry(1,40).rotateX(-Math.PI/2),shore);q.mud.position.set(p.position.x,.045,p.position.z);q.mud.receiveShadow=true;q.g.add(q.mud);q.lv=T.st.dry?0:1}}
    else if(T.k==='cages'){q.items=T.at.map(([x,z],i)=>{const g=new THREE.Group(),d=new THREE.Group();g.position.set(x,0,z);d.position.set(-.65,.24,.78);d.add(A.piece('camp-cagedoor'));g.add(A.piece('camp-cage'),d);q.g.add(g);q.solids.push(A.solidB(...at(c,x,z),2.7,2.3,c.rot));const p=A.person(T.who[i]);scene.add(p);q.people.push(p);return{x,z,d,p,out:0}})}
    else if(T.alarm==='bell'){const g=q.drum=new THREE.Group(),b=q.bell=new THREE.Group(),m=A.piece('maze-t-bell'),k=q.clap=A.piece('maze-t-clapper');g.add(A.piece('maze-t-bellframe'),b);b.position.set(0,2.5,.06);m.scale.setScalar(1.3);m.position.y=-1.11;k.scale.setScalar(.62);k.position.y=-1.24;b.add(m,k);g.scale.setScalar(.85);g.position.set(T.at[0],0,T.at[1]);q.g.add(g);
      for(const e of[-1,0,1])post(T.at[0]+e*.95,T.at[1],.45)}
    else if(T.alarm==='drum'){const[x,z]=T.at,m=A.piece('camp-wardrum');q.drum=m;m.position.set(x,0,z);q.g.add(m);post(x,z,.7)}
    show(c)}
  const thing=T=>loadOf(A,...loadIs(T));
  function show(c){const q=c.goal,T=q.t,st=T.st;
    if(T.k==='sacks'){q.items.forEach((s,i)=>{const safe=!!(st.in||{})[i],mine=load&&load.c===c&&load.i===i;s.safe=safe;s.g.visible=!safe&&!mine;s.torn=over(c);s.ring.visible=!s.torn;s.m.scale.y=s.torn?.4:1;if(q.pile[i])q.pile[i].visible=safe})}
    else if(T.k==='blast')q.items.forEach((s,i)=>{const was=s.safe;s.safe=!!(st.in||{})[i];s.g.visible=!s.safe;s.ring.visible=!over(c);if(s.safe&&!was&&s.solid){A.dropSolid(s.solid);s.solid=null}});
    else if(T.k==='cages')q.items.forEach((s,i)=>s.free=!!(st.out||{})[i]);
    else if(T.k==='runner'){if(q.clap)q.clap.visible=!st.off;else if(q.drum)q.drum.rotation.z=st.off?1.45:0;if(st.off&&!q.drum&&!c.off&&c.look){c.off=true;c.hornG.visible=c.look.visible=c.lamp.visible=false}
      if(st.run&&!q.run&&!over(c))flee(c,st.run-1)}}

  /* ---------- carrying ---------- */
  function drop(){if(!load)return;const{c,m}=load;scene.remove(m);load=null;if(c.goal)show(c)}
  function lift(c,i){const m=thing(c.goal.t);scene.add(m);load={c,i,m};show(c);A.hear('lay');say(c.goal.said?'':'You can’t run with this. If they catch you, you drop it.',3000);c.goal.said=1;return null}
  function bring(){const{c,i}=load,m=load.m;scene.remove(m);load=null;const r=B.campGoal(c.id,'in',i);A.hear(c.goal&&c.goal.t.to==='fire'?'quench':'lay');return r}

  /* ---------- the one that gets away ----------
     Its way through the camp is looked for once, on a grid. A long picture is run in parts: it takes one step of the grid at a time, so on a slow
     computer it would run much slower. It waits a moment, so the student sees it, and then it runs. With only a few steps to go it waits longer. */
  const alarmAt=(c)=>c.goal.t.at||c.tower;
  function way(c,x,z,u,v){const N=Math.ceil((c.r+2)/STEP),key=(i,j)=>(i+N)*(2*N+1)+j+N,I=Math.round(x/STEP),J=Math.round(z/STEP),from=new Map([[key(I,J),null]]),Q=[[I,J]];let end=null;
    for(let h=0;h<Q.length;h++){const[i,j]=Q[h];if(Math.hypot(i*STEP-u,j*STEP-v)<1.9){end=[i,j];break}
      for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]]){const m=i+a,n=j+b,k=key(m,n);if(Math.abs(m)>N||Math.abs(n)>N||from.has(k)||depth(c.k.poly,m*STEP,n*STEP)<.3)continue;const[p,q]=at(c,m*STEP,n*STEP),w=A.pushOut(p,q,.35);if(!w||Math.hypot(w[0]-p,w[1]-q)>.06)continue;from.set(k,[i,j]);Q.push([m,n])}}
    const P=[];for(let e=end;e;e=from.get(key(...e)))P.unshift([e[0]*STEP,e[1]*STEP]);return P}
  function flee(c,i){const q=c.goal,pk=c.packs[i],[u,v]=alarmAt(c);let[x,z]=local(c,pk.hx,pk.hz);
    const g=A.figure(1.5),D=c.D.packs[i],m=D.m.filter((q,j)=>j!==D.lead).pop();A.enemyModel(g,m,1.5,c.id[0]);const b=G.bang();b.position.y=2.7;g.add(b);scene.add(g);
    const P=way(c,x,z,u,v);q.run={g,x,z,P,n:0,w:1.6+Math.max(0,1.6-P.length*STEP/(q.t.pace||FLEE)),yaw:c.rot,i};say('One got away! Catch it before it reaches the '+q.t.alarm+'!',3400)}
  function run(c,dt,now,quiet){const q=c.goal,r=q.run,[x,z]=at(c,r.x,r.z);let v=0;
    if(!quiet){if(r.w>0)r.w-=dt;else for(let k=Math.max(1,Math.ceil(dt/.034)),h=dt/k;k--&&!r.end&&!(r.w>0);){const p=r.P[r.n];if(!r.P.length){r.w=.8;r.P=way(c,r.x,r.z,...alarmAt(c))}   // the tide or a shelf is in the way: it waits
      else if(!p){r.end=1}else{const dx=p[0]-r.x,dz=p[1]-r.z,d=Math.hypot(dx,dz),pace=q.t.pace||FLEE,s=Math.min(d,pace*h);v=pace;if(d<.05+pace*h)r.n++;if(d>1e-4){r.x+=dx/d*s;r.z+=dz/d*s;r.want=c.rot+Math.atan2(dx,dz)}}}
      const caught=Math.hypot(x-me.x,z-me.z)<1.45&&r.w<=0;
      if(caught||r.end){scene.remove(r.g);q.run=null;const st=q.t.st;delete st.run;
        if(caught){A.hear('lay');B.campGoal(c.id,'caught');say('Caught! The '+q.t.alarm+' stays quiet.',2600)}
        else{st.rang=1;q.ring=3;B.campGoal(c.id,'rang');A.hear('alarm');c.call=true;say('The '+q.t.alarm+' sounds! The whole camp is coming.',3200)}
        return}}
    r.yaw+=wrap((r.want==null?r.yaw:r.want)-r.yaw)*Math.min(1,dt*9);r.g.position.set(x,A.heightAt(x,z),z);const M=r.g.userData.model;
    if(M){M.yaw=r.yaw;A.modelAnim(M,v?'run':'pose',v?M.pace[1]*v:1);A.modelTurn(M,dt);M.mx.update(dt)}else r.g.position.y+=Math.abs(Math.sin(now*.014))*.12}

  /* ---------- what F does here ---------- */
  function here(camps){if(load&&load.c.goal){const q=load.c.goal;if(far(load.c,...q.to)<2.7)return[q.t.put,bring];return null}
    for(const c of camps){if(!live(c))continue;const q=c.goal,T=q.t;
      if(T.k==='sacks'){for(let i=0;i<q.items.length;i++){const s=q.items[i];if(!s.safe&&!s.torn&&far(c,s.x,s.z)<1.8)return['Take the '+T.thing,()=>lift(c,i)]}}
      else if(T.k==='sluice'&&!T.st.dry){for(const s of q.items)if(s.left<=0&&far(c,s.x,s.z)<1.9)return[T.use||'Open the sluice',()=>sluice(c,s)]}
      else if(T.k==='cages'){for(let i=0;i<q.items.length;i++){const s=q.items[i];if(!s.free&&far(c,s.x,s.z)<2.6)return['Open the cage',()=>B.campGoal(c.id,'out',i)]}}
      else if(q.drum&&!T.st.off&&far(c,...T.at)<2)return[T.take,()=>{B.campGoal(c.id,'off');A.hear('chop');return{msg:T.off}}]}
    return null}
  function sluice(c,s){s.left=HOLD;A.hear('quench');const q=c.goal,o=q.items.find(k=>k!==s);
    if(o.left>0){q.items.forEach(k=>k.left=0);const r=B.campGoal(c.id,'dry');q.t.st.dry=1;return r}
    if(!q.said){q.said=1;return{msg:q.t.first||'It won’t stay open for long. Run to the other one!',ms:3000}}return null}

  /* ---------- fire barrels and lights ----------
     The barrels, lamps and bowls belong to the camp (realm-camps.js). Here they are only watched. */
  function burst(c,dt){const q=c.goal,left=q.items.filter(s=>!s.safe);if(!left.length||over(c))return;
    for(const b of c.barrels){if(b.v)b.sent=1;else if(b.sent){b.sent=0;if(!b.gone)continue;const s=left.find(s=>Math.hypot(s.x-b.x,s.z-b.z)<1.75);if(s){const r=B.campGoal(c.id,'in',q.items.indexOf(s));(q.t.st.in||(q.t.st.in={}))[q.items.indexOf(s)]=1;show(c);say(r.msg||'Got it! One more.',3200);return}}}
    // nobody runs out of barrels while something is still standing
    if(c.barrels.every(b=>b.gone)){if((q.back+=dt)>AGAIN){q.back=0;const b=c.barrels.reduce((a,b)=>far(c,b.x0,b.z0)>far(c,a.x0,a.z0)?b:a);standUp(c,b);say('There is one more fire barrel.',2600)}}else q.back=0}
  const lights=c=>c.goal.t.of==='heat'?c.heat.map(h=>({x:h.x,z:h.z,on:h.t>0})):c.lamps.map(l=>({x:l.x,z:l.z,on:l.lit}));
  const need=c=>c.goal.t.need||lights(c).length;
  function lit(c){const q=c.goal;if(q.t.st.dry||over(c)||lights(c).filter(l=>l.on).length<need(c))return;q.t.st.dry=1;const r=B.campGoal(c.id,'dry');A.hear('quench');say(r.msg,4200)}

  /* ---------- each frame ---------- */
  function step(c,dt,now,quiet){const q=c.goal;if(!q)return;const T=q.t,pulse=1+Math.sin(now*.004)*.08;
    for(const s of q.items)if(s.ring)s.ring.scale.setScalar((T.k==='sluice'||T.k==='blast'?1.5:1)*pulse);
    if(q.mark){q.mark.visible=!!load&&load.c===c;q.mark.scale.setScalar(q.mark.userData.k*pulse)}
    if(q.bell&&!quiet){q.ring=Math.max(0,(q.ring||0)-dt);q.bell.rotation.x=Math.sin(now*.009)*.5*Math.min(1,q.ring)}
    if(!quiet&&live(c)){if(T.k==='blast')burst(c,dt);else if(T.k==='lights')lit(c)}
    if(T.k==='sluice'){const dry=!!T.st.dry;for(const s of q.items){const was=s.left;if(!dry&&!quiet)s.left=Math.max(0,s.left-dt);if(was>0&&!s.left&&!dry)say(T.slip||'It slipped shut. Both have to be open at the same time.',3000);
        s.ring.visible=!dry&&s.left<=0&&!over(c);const want=dry||s.left>0?4.7*(dry?1:Math.min(1,s.left/HOLD+.15)):0;s.turn=(s.turn||0)+(want-(s.turn||0))*Math.min(1,dt*4);s.w.rotation.y=s.turn}
      if(q.pond){q.lv+=((dry?0:q.items.some(s=>s.left>0)?.93:1)-q.lv)*Math.min(1,dt*.9);const[a,b]=q.size,k=.82+(SWELL-.82)*q.lv+Math.sin(now*.0016)*.012;q.pond.scale.set(a*k,1,b*k);q.mud.scale.set(a*SWELL+.2,1,b*SWELL+.2)}}
    if(T.k==='cages')for(const s of q.items){s.out+=((s.free?1:0)-s.out)*Math.min(1,dt*2.2);s.d.rotation.y=-1.9*Math.min(1,s.out*1.6);const w=Math.max(0,s.out-.35)/.65,[x,z]=at(c,s.x+w*.5,s.z+w*2.1);s.p.position.set(x,c.h+.3*(1-Math.min(1,w*2)),z);s.p.rotation.y=c.rot}
    if(q.run)run(c,dt,now,quiet);
    if(load&&load.c===c){const m=load.m,y=A.heightAt(me.x,me.z)+me.jy;m.position.set(me.x-Math.sin(me.yaw)*BACK.off,y+BACK.up,me.z-Math.cos(me.yaw)*BACK.off);m.rotation.y=me.yaw;m.scale.setScalar(BACK.size);if(Math.hypot(c.x-me.x,c.z-me.z)>c.r+7)drop()}}

  // the goal in the corner of the screen while the student is in the camp: what, how far, and where the arrow points.
  // A pack that stands in the dark is far stronger, so there the arrow leads to the lamp beside it first. s: the few words a phone held sideways has room for
  function hud(camps){const c=camps.find(c=>live(c)&&Math.hypot(c.x-me.x,c.z-me.z)<c.r+1.5&&depth(c.k.poly,...local(c,me.x,me.z))>-1.5);if(!c)return null;const q=c.goal,T=q.t,st=T.st,near=L=>L.length?L.reduce((a,b)=>far(c,b.x,b.z)<far(c,a.x,a.z)?b:a):null;
    const first=()=>' Light the lamp next to them first.',rest=()=>lamp()?first():c.packs.some(P=>P.gone)?' Beat the rest.':' Beat them all.',o=(d,p,s)=>{const w=p&&at(c,p.x,p.z);return{n:T.n,d,s,to:w}},cage={x:c.cage[0],z:c.cage[1]},next=()=>{const L=c.packs.filter(P=>!P.gone);return L.length?L.reduce((a,b)=>Math.hypot(b.x-me.x,b.z-me.z)<Math.hypot(a.x-me.x,a.z-me.z)?b:a):null},
      lamp=()=>{const P=next();return P&&darkBy(c,P)},pack=()=>{const P=next();if(!P)return c.D.wild?null:cage;const l=lamp();if(l)return l;const[x,z]=local(c,P.x,P.z);return{x,z}};
    if(over(c)&&T.k!=='cages')return o('All beaten. Open the cage.',cage,'Open the cage');
    if(T.k==='sacks'){const n=q.items.filter(s=>s.safe).length,N=q.items.length;return load?o('Carry it over. Don’t get caught.',{x:q.to[0],z:q.to[1]},'Carry it over'):n<N?o(`${n} of ${N} ${T.where}. ${T.why}`,near(q.items.filter(s=>!s.safe)),`${n} of ${N} ${T.where}`):o('All safe. Now they are weaker.'+rest(),pack())}
    if(T.k==='sluice'){const w=q.items.filter(s=>s.left<=0),s=q.items.find(s=>s.left>0);return st.dry?o((T.end||'The water is gone. They can’t heal.')+rest(),pack()):s?o((T.next||'The other sluice!')+' '+Math.ceil(s.left)+' s',w[0],(T.next||'The other sluice!')+' '+Math.ceil(s.left)+' s'):o((T.todo||'Open both sluices at the same time.')+' '+T.why,near(w))}
    if(T.k==='blast'){const L=q.items.filter(s=>!s.safe),b=c.barrels.filter(b=>!b.gone).map(b=>({x:b.x,z:b.z}));return!L.length?o('Blown up. Now they are weaker.'+rest(),pack()):o(`Kick a fire barrel into the ${T.thing}${L.length>1?'s':''}. ${T.why}`,b.some(p=>far(c,p.x,p.z)<2.4)?near(L):near(b)||near(L),`${q.items.length-L.length} of ${q.items.length} blown up`)}
    if(T.k==='lights'){const L=lights(c),off=L.filter(l=>!l.on),w=T.of==='heat'?'fires':'lamps';return st.dry?o('They all burned. Now they are weaker.'+rest(),pack()):o(`${L.length-off.length} of ${need(c)} ${w} burn. All at the same time! ${T.why}`,near(off),`${L.length-off.length} of ${need(c)} ${w} burn`)}
    if(T.k==='cages'){const L=q.items.filter(s=>!s.free);return!L.length?over(c)?o('One cage is left.',pack(),'Open the cage'):o('Everyone is free. Beat the rest.',pack()):over(c)?o(`Open the last cage${L.length>1?'s':''}. Nobody is left behind.`,near(L),'Open the last cage'+(L.length>1?'s':'')):T.keys>0?o('You have a key. Open a cage: they help in your next fight.',near(L),'You have a key'):o('Every pack you beat leaves a key.'+(lamp()?first():''),pack(),`${q.items.length-L.length} of ${q.items.length} free`)}
    const r=q.run;return r?o('Catch it!',r,'Catch it!'):o(st.rang?'They have heard it. Beat them all.':st.off?`The ${T.alarm} ${q.bell?'can’t ring any more':'is gone'}. Beat them all.`:`After a fight, one runs to the ${T.alarm}. Catch it.`,pack())}
  // people and the runner are only drawn when the student is close enough to see them
  const near=(c,v)=>{if(!v&&load&&load.c===c)drop();const q=c.goal;if(!q||q.seen===v)return;q.seen=v;q.people.forEach(p=>p.visible=v);if(q.run)q.run.g.visible=v};
  // after a lost fight: hands empty, nobody on the run, both sluices shut
  const reset=c=>{drop();const q=c.goal;if(!q)return;if(q.run){scene.remove(q.run.g);q.run=null}for(const s of q.items)if(s.left)s.left=0};
  return{sync,here,reset,step,near,hud,drop,get heavy(){return!!load},
    get telling(){if(!load||!load.c.goal)return'';const[k,s]=loadIs(load.c.goal.t);return'C'+k+'-'+Math.round(s*100)}}}
