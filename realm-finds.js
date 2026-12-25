/* ================================================================
   FINDS: what a student meets who leaves the path in the first three
   lands (Albert, Dec 25, 2026: "Zone 1 and zone 2 should be the hook.
   Fun, slightly challenging, and explorative. Zone 3 is where it should
   become challenging"). Used by realm3d.html.
     landmarks   F at the giant turtle, the dragon skull and the great ship lifts the camera over the land
     puzzles     wind chimes to ring in the right order (g), five fire bowls that must burn at the same time (e), five shells
                 that sing an order to remember, longer each time (t). Each keeps a chest shut until it is solved
     scenes      a small place that tells something, with one look at it. The three of t (k1 to k3) each hold a key
     ch-t        the captain's chest beside the great ship. It opens with those three keys
     prints      footsteps from the nearest road to every puzzle and scene not found yet
     near a hidden chest: a glint and a soft hum, never a mark on the map
   Only models of the camps, villages and labyrinths are used. Everything stands in the same place for every student.
   What is found is saved by the page around the world (rl3dFind in realm-ui.js), which also pays for it, once.
   ================================================================ */
import {MARKS,SIZE} from './realm-pieces.js?v=202612252358';
import {chimeSign} from './realm-mazegale.js?v=202612252358';
import {fireBowl} from './realm-cold.js?v=202612252358';

// where: x and z in metres. room: how far trees and rocks stay away. from: where on a road its footsteps begin, if not at the nearest point (k1: between two meadows of the roaming boss)
export const SPOTS={'pz-g':{x:-91,z:166,room:5.6},'sc-g':{x:-57,z:84,room:2.7},'pz-e':{x:25,z:83,room:7},'sc-e':{x:106,z:170,room:3.6},
  'pz-t':{x:-165.5,z:61.5,room:6.3},'ch-t':{x:-169.4,z:3.5,room:2.2},'k1-t':{x:-179,z:-53,room:3.2,from:[-157,-28]},'k2-t':{x:-208.5,z:12,room:3.2},'k3-t':{x:-103,z:11,room:3}};
const LANDMARKS={'lm-g':'g','lm-e':'e','lm-t':'t'},CHIMES=['sun','leaf','moon','star'];
// how long each bowl burns, in seconds, round the ring. The big ones burn longest, so whoever lights the biggest first and goes down in size gets all five
const BURN=[13,5,10,3,7.5],RING=6;
// the shells of t: how many sing in each round, how long each one sings, and how fast a student must be (1: a walk is just enough)
const SONGS=[3,4,5],SING=.8,HURRY=[1,1.05,1.25],SHELLS=5.2;
const KEYS=['k1-t','k2-t','k3-t'];
const VISTA=5.6,EASE=1.1;   // the look over the land, and how much of it goes to rising and to coming back

export function makeFinds(A){
  const{THREE,scene,me,prop,propMat,partOf,heightAt,solidC,solidB,later}=A,places=[],spots={},trails={},ground=[];
  const done=id=>!!(A.data().finds||{})[id];
  // the nearest point of a road from where nothing stands in the way to a spot: no house, no camp, no water
  function roadTo(x,z,room){const L=[];for(const q of A.ROADS){const l=Math.hypot(q.bx-q.ax,q.bz-q.az),n=Math.ceil(l/2);for(let i=0;i<=n;i++){const u=q.ax+(q.bx-q.ax)*i/n,w=q.az+(q.bz-q.az)*i/n,d=Math.hypot(u-x,w-z);if(d<70&&!A.shrine(u,w))L.push({x:u,z:w,d})}}
    L.sort((a,b)=>a.d-b.d);return L.find(R=>{const u=(R.x-x)/R.d,w=(R.z-z)/R.d;for(let d=room;d<R.d-2;d+=1)for(const o of[-1.4,0,1.4])if(!A.open(x+u*d+w*o,z+w*d-u*o)||A.shrine(x+u*d,z+w*d))return false;return true})||{...L[0],shut:true}}
  // one model, standing on the ground at x, z
  function stand(g,name,x,z,rot,o={}){const q=new THREE.Group();q.position.set(x,heightAt(x,z)+(o.y||0),z);q.rotation.y=rot;q.scale.setScalar(o.s||1);if(o.flat)A.lean(q,x,z,rot);g.add(q);
    later(x,z,()=>prop(name,m=>{if(!m)return;const b=new THREE.Mesh(partOf(m),propMat(name,m));b.castShadow=b.receiveShadow=true;q.add(b)}));return q}
  function lockedChest(x,z,rot){const c=A.chestModel(.9);c.userData.secret=true;c.position.set(x,heightAt(x,z)-.02,z);A.lean(c,x,z,rot);scene.add(c);c.userData.solid=solidC(x,z,.5);return c}

  function buildChimes(S){const{x,z,yaw}=S,at=(u,v)=>[x+u*Math.cos(yaw)+v*Math.sin(yaw),z-u*Math.sin(yaw)+v*Math.cos(yaw)];   // v: toward the road
    S.bells=CHIMES.map((k,i)=>{const a=(i-1.5)*.72,[u,w]=at(Math.sin(a)*4.3,1-Math.cos(a)*4.3),q=new THREE.Group(),h=new THREE.Group(),b={k,x:u,z:w,h,t:0,m:null};
      q.position.set(u,heightAt(u,w)-.03,w);q.rotation.y=Math.atan2(at(0,2)[0]-u,at(0,2)[1]-w);h.position.y=2.45;q.add(h,chimeSign(THREE,k));S.g.add(q);solidC(u,w,.4);
      later(u,w,()=>prop('maze-chime',m=>{if(!m||!m.post||!m.tubes)return;const put=(to,geo,mt,y)=>{const n=new THREE.Mesh(geo,mt);n.scale.set(1.25,1,1.1);n.position.y=y;n.castShadow=n.receiveShadow=true;to.add(n);return n};
        put(q,m.post,propMat('maze-chime',m),0);b.mats=[propMat('maze-chime',m,'#f4f0f4'),propMat('maze-chime',m,'#ffe9b0',.75)];b.m=put(h,m.tubes,b.mats[0],-2.45)}));return b});
    S.tab=at(2.5,2.4);stand(S.g,'maze-tablet',...S.tab,yaw,{y:-.05});solidC(...S.tab,.6);S.chest=lockedChest(...at(0,-.4),yaw);S.rung=0;S.miss=0}

  function buildBowls(S){const{x,z,yaw}=S;S.miss=0;S.bowls=BURN.map((s,i)=>{const a=yaw+(i+.5)*Math.PI*2/5,k=.72+s*.045,u=x+Math.sin(a)*RING,w=z+Math.cos(a)*RING,b=fireBowl(A,()=>A.makeFire(.42,1.3));
      b.position.set(u,heightAt(u,w)-.04,w);b.scale.setScalar(k);b.remove(b.userData.glow);S.g.add(b);solidC(u,w,.55*k);return{x:u,z:w,s,k,b,left:0}});
    const t=[x+Math.sin(yaw)*3.4,z+Math.cos(yaw)*3.4];S.tab=t;stand(S.g,'maze-e-tablet',...t,yaw,{y:-.05});solidC(...t,.6);S.chest=lockedChest(x,z,yaw)}

  function buildShells(S){const{x,z,yaw}=S;S.miss=S.round=0;S.sea='rest';S.order=[];S.shells=SONGS.concat(0,0).map((_,i)=>{const a=yaw+(i+.5)*Math.PI*2/5,u=x+Math.sin(a)*SHELLS,w=z+Math.cos(a)*SHELLS,q=new THREE.Group(),b={i,x:u,z:w,m:null,t:0};
      q.position.set(u,heightAt(u,w),w);A.lean(q,u,w,a+Math.PI);q.scale.setScalar(1.75);S.g.add(q);solidC(u,w,.8);
      later(u,w,()=>prop('maze-t-shellcup',m=>{if(!m)return;S.mats=S.mats||[propMat('maze-t-shellcup',m,'#d3dcdc'),propMat('maze-t-shellcup',m,'#fffdf4',.12),propMat('maze-t-shellcup',m,'#fff6d2',.85)];b.m=new THREE.Mesh(partOf(m),S.mats[0]);b.m.position.y=-.04;b.m.castShadow=b.m.receiveShadow=true;q.add(b.m)}));return b});
    const t=[x+Math.sin(yaw)*2.7,z+Math.cos(yaw)*2.7];S.tab=t;stand(S.g,'maze-t-tablet',...t,yaw,{y:-.05,s:.8});solidC(...t,.55);S.chest=lockedChest(x,z,yaw)}

  function buildCaptain(S){const{x,z,yaw}=S,at=(u,v)=>[x+u*Math.cos(yaw)+v*Math.sin(yaw),z-u*Math.sin(yaw)+v*Math.cos(yaw)];
    S.chest=lockedChest(...at(-.5,0),yaw);S.tab=at(1.15,.1);stand(S.g,'maze-t-tablet',...S.tab,yaw-.2,{y:-.05,s:.7});solidC(...S.tab,.5)}

  function buildScene(id,S){const{x,z,yaw}=S,at=(u,v)=>[x+u*Math.cos(yaw)+v*Math.sin(yaw),z-u*Math.sin(yaw)+v*Math.cos(yaw)];
    if(id==='sc-g'){const b=at(1,-1.2);stand(S.g,'pc-rowboat',...b,yaw-.95,{flat:1,y:-.12});solidB(...b,1.6,3.2,yaw-.95);const f=at(-1.1,.7);stand(S.g,'campfire',...f,.4,{flat:1,y:-.03});solidC(...f,.55);const c=at(-1.9,-1);stand(S.g,'camp-crate',...c,yaw+.5,{y:-.03});solidC(...c,.5)}
    else if(id==='k1-t'){const n=at(.2,-1.2);stand(S.g,'camp-netrack',...n,yaw+.12,{y:-.04});solidB(...n,2.5,.4,yaw+.12);const b=at(-1.9,.1);stand(S.g,'camp-barrel',...b,yaw,{y:-.03});solidC(...b,.5);const c=at(1.9,.2);stand(S.g,'camp-crate',...c,yaw-.5,{y:-.03});solidC(...c,.5)}
    else if(id==='k2-t'){const n=at(0,-.6);stand(S.g,'maze-t-shellcup',...n,yaw,{s:2.3,flat:1,y:-.12});solidC(...n,1.1);for(const[u,v,s]of[[-2,-1.2,1.7],[2,-1.4,2],[1.9,.5,1.1]]){const c=at(u,v);stand(S.g,'maze-t-coral',...c,yaw+u*2,{s,flat:1,y:-.08});solidC(...c,.45*s)}}
    else if(id==='k3-t'){const n=at(0,.1);stand(S.g,'side-sandmound',...n,yaw,{flat:1,y:-.06});const c=at(1.5,-1.3);stand(S.g,'side-flag',...c,yaw,{y:-.04,s:.8});solidC(...c,.6);const p=at(-1.5,-1.2);stand(S.g,'pc-barrels',...p,yaw+.6,{y:-.04,s:.8});solidC(...p,.8)}
    else{const n=at(0,-.6);stand(S.g,'camp-nest',...n,yaw,{s:.75,flat:1,y:-.12});solidB(...n,3.1,2,yaw);stand(S.g,'camp-dragonegg',...n,yaw+.6,{s:1.7,y:.62});const c=at(2.5,.5);stand(S.g,'camp-crate',...c,yaw+.7,{y:-.03});solidC(...c,.5)}}

  // a shoe's print, toes to +z: the sole and the heel
  const PRINT=(()=>{const s=new THREE.Shape(),h=new THREE.Shape();s.absellipse(0,-.07,.085,.14,0,Math.PI*2);h.absellipse(0,.15,.062,.065,0,Math.PI*2);return new THREE.ShapeGeometry([s,h],7).rotateX(-Math.PI/2)})(),o3=new THREE.Object3D();
  // footsteps, left and right, one mesh for each trail. Trees and rocks keep off it
  function buildTrail(id,S){const R=S.road,len=R.d-S.room-1.4,n=Math.floor((len-2.6)/.72);if(n<3||R.shut)return;const ux=(S.x-R.x)/R.d,uz=(S.z-R.z)/R.d,yaw=Math.atan2(ux,uz),e=id.endsWith('-e'),L=[];
    const bend=d=>Math.sin((d-2.6)/len*Math.PI)*Math.sin(d*.22)*.9;   // nobody walks in a straight line
    for(let i=0;i<n;i++){const d=2.6+i*.72,o=bend(d)+(i%2?.15:-.15);L.push([R.x+ux*d+uz*o,R.z+uz*d-ux*o,yaw])}
    for(let i=0;i<n;i+=2)A.room(L[i][0],L[i][1],i<n-12?1.1:2.6);   // toward the end the crowns keep off too, so the place is seen
    const m=new THREE.InstancedMesh(PRINT,new THREE.MeshBasicMaterial({color:e?'#2a120c':'#3d3218',transparent:true,opacity:e?.7:.6,depthWrite:false}),n);
    trails[id]={m,L,x:R.x+ux*R.d/2,z:R.z+uz*R.d/2};scene.add(m)}
  function layTrail(T){T.L.forEach(([x,z,a],i)=>{A.lean(o3,x,z,a);o3.position.set(x,heightAt(x,z)+.045,z);o3.updateMatrix();T.m.setMatrixAt(i,o3.matrix)});T.m.instanceMatrix.needsUpdate=true;T.m.computeBoundingSphere()}

  // the glint on the nearest hidden chest: one for all of them
  const gm=new THREE.MeshBasicMaterial({color:'#fff3b0',transparent:true,depthWrite:false,side:THREE.DoubleSide}),glint=new THREE.Group();for(let i=0;i<2;i++){const q=new THREE.Mesh(new THREE.CircleGeometry(.34,4),gm);q.scale.set(.26,1,1);q.rotation.z=i*Math.PI/2;glint.add(q)}glint.visible=false;scene.add(glint);
  let humT=0,vista=null;

  function look(id,r){const[x,z]=MARKS[r],P=A.data().regs[r].poly,q=P.reduce((a,p)=>[a[0]+p[0]/P.length,a[1]+p[1]/P.length],[0,0]),[cx,cz]=A.W2(...q);
    vista={id,t:0,x,z,y:heightAt(x,z),yaw:Math.atan2(cx-x,cz-z)};me.vx=me.vz=0;A.hold(true)}
  function solve(id,S){S.solved=true;A.hear('chime',5);A.say(id==='pz-g'?'The song is whole. The chest clicks open!':id==='pz-t'?'You sang it all back to them. The chest clicks open!':'All five burn. The chest clicks open!',3200)}
  function ring(S,b){b.t=1;const n=CHIMES.indexOf(b.k);A.hear('chime',n);if(S.solved||done('pz-g'))return;const want=A.data().song||CHIMES;
    if(want[S.rung]===b.k){if(++S.rung===4)solve('pz-g',S);return}
    const was=S.rung;S.rung=want[0]===b.k?1:0;if(!was)return;S.miss++;return{msg:S.miss%3?'That one came too early. The chimes go quiet.':A.B.tip('pz-g'),ms:S.miss%3?2600:5200}}
  function light(S,b){if(b.left)return;b.left=b.s;b.b.userData.lit(true);A.hear('blow',2);if(S.bowls.every(q=>q.left>0))solve('pz-e',S)}

  // the shells: a new order for this round. It is sung first, and then the student goes from shell to shell in the same order before the sea is back
  function sing(S,wait){const n=SONGS[S.round],L=[0,1,2,3,4];for(let i=5;i>1;){const k=Math.random()*i--|0;[L[i],L[k]]=[L[k],L[i]]}
    S.order=L.slice(0,n);S.sea='sing';S.t=-(wait||.9);S.k=-1;S.at=0}
  function tideOut(S){let l=SHELLS;for(let i=1;i<S.order.length;i++){const a=S.shells[S.order[i-1]],b=S.shells[S.order[i]];l+=Math.hypot(a.x-b.x,a.z-b.z)}
    S.sea='go';S.idle=0;S.all=S.left=2.5+l/A.pace/HURRY[S.round];A.say('Your turn! Be quick, the sea is coming back.',2600)}
  function tideIn(S,why){S.miss++;A.hear('surf',1);A.say(S.miss%3?why:A.B.tip('pz-t'),S.miss%3?2800:5200);sing(S,S.miss%3?2.6:4.6)}
  function touch(S,b){A.hear('shell',b.i);b.t=.5;if(S.order[S.at]!==b.i)return tideIn(S,'Not that one. The sea rushes in, and the shells close.');
    S.idle=0;if(++S.at<S.order.length)return;S.round++;if(S.round===SONGS.length){S.sea='rest';return solve('pz-t',S)}
    A.say(S.round===1?'Right! Now they sing a longer one.':'Right! One last song, with all five.',2600);sing(S,2.4)}
  function stepShells(S,dt,D){if(S.solved){for(const b of S.shells)if(b.m)b.m.material=S.mats[2];return}
    if(S.sea!=='rest'&&D>S.room+4){S.sea='rest';S.round=0}   // whoever walks away starts over
    if(S.sea==='sing'){S.t+=dt;const k=Math.floor(S.t/SING);if(k!==S.k&&k>=0){S.k=k;if(k<S.order.length){A.hear('shell',S.order[k]);S.shells[S.order[k]].t=SING*.72}else tideOut(S)}}
    else if(S.sea==='go'){S.idle+=dt;S.left-=dt;if(S.left<=0)tideIn(S,'Too late. The sea is back, and the shells close.')}
    // after three misses the next shell shines by itself when the student hesitates
    const help=S.sea==='go'&&S.miss>2&&S.idle>2.2?S.order[S.at]:-1,on=S.sea==='go';if(S.mats&&on)S.mats[1].emissiveIntensity=.05+.4*S.left/S.all;
    for(const b of S.shells){b.t=Math.max(0,b.t-dt);if(b.m)b.m.material=S.mats[b.t>0||on&&S.order.indexOf(b.i)<S.at&&S.order.includes(b.i)||b.i===help&&S.idle%1<.5?2:on?1:0]}}
  const keys=()=>KEYS.filter(done).length;

  return{
    SPOTS,
    build(){for(const id in SPOTS){const S=spots[id]={...SPOTS[id],id,reg:id.slice(-1),g:new THREE.Group()},R=S.road=S.from?{x:S.from[0],z:S.from[1],d:Math.hypot(S.from[0]-S.x,S.from[1]-S.z)}:roadTo(S.x,S.z,S.room);S.yaw=Math.atan2(R.x-S.x,R.z-S.z);scene.add(S.g);A.room(S.x,S.z,S.room+1.3);
        id==='pz-g'?buildChimes(S):id==='pz-e'?buildBowls(S):id==='pz-t'?buildShells(S):id==='ch-t'?buildCaptain(S):buildScene(id,S);buildTrail(id,S)}
      for(const id in trails)layTrail(trails[id]);this.sync()},
    // after something was saved
    sync(){for(const id in trails)trails[id].off=done(id);for(const id in spots){const S=spots[id];if(S.chest&&done(id)){S.solved=true;S.chest.userData.open=true}}},
    // the F button: [what it says, what it does]
    use(){if(vista)return null;const d=A.data();
      for(const id in LANDMARKS){const r=LANDMARKS[id],[x,z]=MARKS[r];if(d.regs[r].open&&Math.hypot(me.x-x,me.z-z)<SIZE[id].R+1.7)return['Look over the land',()=>look(id,r)]}
      for(const id in spots){const S=spots[id];if(!d.regs[S.reg].open||Math.hypot(me.x-S.x,me.z-S.z)>S.room+2.5)continue;
        // the nearest of them all has the button
        const c=S.chest&&!done(id)&&S.chest.position,all=[...c?[c]:[],...S.tab&&!S.solved?[{x:S.tab[0],z:S.tab[1]}]:[],...S.bells||[],...S.bowls||[],...S.shells||[]].sort((p,q)=>Math.hypot(me.x-p.x,me.z-p.z)-Math.hypot(me.x-q.x,me.z-q.z)),by=(p,r)=>p===all[0]&&Math.hypot(me.x-p.x,me.z-p.z)<r;
        if(id==='ch-t'&&c&&by(c,1.9)){const n=keys();return n<KEYS.length?['Try the chest',()=>({msg:n?`Three locks. You have ${n} of the 3 keys.`:'Three locks, and no key. The stone beside it knows where they went.',ms:3400})]:['Open the three locks',()=>{S.chest.userData.open=true;A.B.find(id)}]}
        if(c&&by(c,1.9))return S.solved?['Open the chest',()=>{S.chest.userData.open=true;A.B.find(id)}]:['Try the chest',()=>({msg:id==='pz-g'?'It is shut. The stone beside it knows a song.':id==='pz-t'?'It is shut. The stone beside it tells about the shells.':'It is shut. The stone beside it tells how to open it.',ms:3400})];
        if(all[0]&&S.tab&&all[0].x===S.tab[0]&&by(all[0],1.9)){if(S.shells&&S.sea!=='rest')return null;return S.shells&&S.read?['Listen to the shells',()=>sing(S)]:['Read the stone',()=>{S.read=true;A.B.read(id)}]}
        if(S.shells&&S.sea==='go')for(const b of S.shells)if(by(b,2.1)&&!(S.order.indexOf(b.i)<S.at&&S.order.includes(b.i)))return['Touch the shell',()=>touch(S,b)];
        if(S.bells)for(const b of S.bells)if(by(b,1.7))return['Ring the '+b.k+' chime',()=>ring(S,b)];
        if(S.bowls&&!S.solved)for(const b of S.bowls)if(!b.left&&by(b,1.9))return['Light the bowl',()=>light(S,b)];
        if(!S.chest&&!done(id)&&Math.hypot(me.x-S.x,me.z-S.z)<3.4)return[id==='k3-t'?'Dig here':'Look closer',()=>{A.B.find(id)}]}
      return null},
    // no monster comes for a student who is at a puzzle
    get safe(){for(const id in spots){const S=spots[id];if(S.chest&&Math.hypot(me.x-S.x,me.z-S.z)<S.room+1.5)return true}return!!vista},
    // is a spot at a puzzle? No monster has its home there
    at:(x,z,pad)=>Object.values(spots).some(S=>S.chest&&Math.hypot(x-S.x,z-S.z)<S.room+pad),
    // a spot next to any of these places: no hidden chest there, or a student takes it for theirs
    by:(x,z,pad)=>Object.values(spots).some(S=>Math.hypot(x-S.x,z-S.z)<S.room+pad),
    fires:()=>spots['pz-e']?spots['pz-e'].bowls.filter(b=>b.left>0).map(b=>[b.x,b.z]):[],
    // hidden: the chests of realm3d.html. free: whether the student walks about outside
    step(dt,now,hidden,free){
      for(const id in spots){const S=spots[id],D=Math.hypot(me.x-S.x,me.z-S.z);S.g.visible=D<95;if(D>70)continue;
        if(S.bells)for(let i=0;i<4;i++){const b=S.bells[i];b.t=Math.max(0,b.t-dt*.55);b.h.rotation.z=Math.sin(now*.011)*.3*b.t+Math.sin(now*.0013+i)*.02;if(b.m){const on=b.t>.35||!S.solved&&(A.data().song||[]).indexOf(b.k)<S.rung;b.m.material=b.mats[+on]}}
        if(S.shells)stepShells(S,dt,D);
        if(S.bowls){let lit=0;for(const b of S.bowls){const u=b.b.userData;if(S.solved){if(!u.f.visible)u.lit(true);b.left=b.s}else if(b.left){b.left=Math.max(0,b.left-dt);if(!b.left){u.lit(false);S.out=(S.out||0)+1}}
            const k=S.solved?1:Math.min(1,.35+b.left/b.s*.75);u.f.visible=b.left>0;u.f.scale.setScalar(k);if(b.left)lit++}
          if(!lit&&S.out){if(S.out>1&&++S.miss%3===0)A.say(A.B.tip('pz-e'),5200);S.out=0}}}
      for(const id in trails){const T=trails[id];T.m.visible=!T.off&&A.data().regs[id.slice(-1)].open&&Math.hypot(me.x-T.x,me.z-T.z)<75}
      let h=null,hd=13;if(free)for(const q of hidden)if(q.out&&q.g.visible){const d=Math.hypot(q.x-me.x,q.z-me.z);if(d<hd){hd=d;h=q}}
      glint.visible=!!h;if(h){glint.position.set(h.x,h.g.position.y+1.02,h.z);glint.rotation.y=Math.atan2(A.camera.position.x-h.x,A.camera.position.z-h.z);const w=Math.sin(now*.0021);glint.scale.setScalar(Math.max(.01,w*w*w*w));glint.children.forEach((q,i)=>{q.rotation.z=i*Math.PI/2+now*.0004});
        if((humT-=dt)<0){humT=2.6;A.hear('hum',1-hd/13)}}else humT=0},
    // the look over the land: moves the camera's place (to) and what it looks at (aim) and gives how much of that counts, 0 to 1
    view(dt,to,aim){const V=vista;this.seen=0;if(!V)return 0;V.t+=dt;if(V.t>=VISTA){vista=null;A.hold(false);if(!done(V.id))A.B.find(V.id);return 0}
      const k=Math.min(1,V.t/EASE,(VISTA-V.t)/EASE),a=V.yaw+(V.t/VISTA-.5)*1.9,s=Math.sin(a),c=Math.cos(a);to.set(V.x-s*9,V.y+15,V.z-c*9);aim.set(V.x+s*34,V.y,V.z+c*34);return this.seen=k*k*(3-2*k)},
    // tests only
    spots,trails}
}
