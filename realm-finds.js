/* ================================================================
   FINDS: what a student meets who leaves the path in the seven
   lands (Albert, Dec 25, 2026: "Zone 1 and zone 2 should be the hook.
   Fun, slightly challenging, and explorative. Zone 3 is where it should
   become challenging"). Used by realm3d.html.
     landmarks   F at the giant turtle, the dragon skull, the great ship, the giant sundial, the lantern tree, the blue mammoth and the giant inkwell lifts the camera over the land
     puzzles     wind chimes to ring in the right order (g), five fire bowls that must burn at the same time (e), five shells
                 that sing an order to remember, longer each time (t), four mirrors that carry a beam of light around a chest (l), four stones that whisper
                 where a key lies and don't all tell the truth (d), a snowman who plays for the last ice crystal (s), stone pages
                 to walk over in one line, each of them once (a). Each keeps a chest shut until it is solved
     scenes      a small place that tells something, with one look at it. The three of t (k1 to k3) each hold a key
     ch-t        the captain's chest beside the great ship. It opens with those three keys
     r1 to r4-l  a runaway light. It waits at one place, flies to the next when it is touched, and comes home at ch-l, to the dark
                 lamp beside its chest. Sparks lead to it instead of footsteps
     n1 to n4-d  things somebody forgot, each with one letter. With all four the student writes the lost name on the letterbox at ch-d, and its chest opens
     b1 to b3-s  embers under the snow, with nothing to see from afar. Dot says how warm it gets. Each one melts a piece of the ice round the chest at ch-s
     v1 to v3-a  the places three old pictures were drawn from. The book beside the chest at ch-a shows them, and nothing leads there
     prints      footsteps from the nearest road to every puzzle and scene not found yet, but not to the embers and the pictures
     near a hidden chest: a glint and a soft hum, never a mark on the map
     bu-g to bu-a  a stone with a riddle and a shovel beside it. The chest it tells about lies in the earth somewhere else (BURIED), and nothing shows where
   Only models of the camps, villages and labyrinths are used, and a shovel made in code. Everything stands in the same place for every student.
   What is found is saved by the page around the world (rl3dFind in realm-ui.js), which also pays for it, once.
   ================================================================ */
import {MARKS,SIZE} from './realm-pieces.js?v=202612262302';
import {chimeSign} from './realm-mazegale.js?v=202612262302';
import {fireBowl} from './realm-cold.js?v=202612262302';
import {shovel} from './realm-dig.js?v=202612262302';

// where: x and z in metres. room: how far trees and rocks stay away. from: where on a road its footsteps begin, if not at the nearest point (k1: between two meadows of the roaming boss)
export const SPOTS={'pz-g':{x:-91,z:166,room:5.6},'sc-g':{x:-57,z:84,room:2.7},'pz-e':{x:25,z:83,room:7},'sc-e':{x:106,z:170,room:3.6},
  'pz-t':{x:-165.5,z:61.5,room:6.3},'ch-t':{x:-169.4,z:3.5,room:2.2},'k1-t':{x:-179,z:-53,room:3.2,from:[-157,-28]},'k2-t':{x:-208.5,z:12,room:3.2},'k3-t':{x:-103,z:11,room:3},
  'pz-l':{x:175,z:-42.5,room:6.3},'r1-l':{x:155,z:15,room:2.2},'r2-l':{x:167,z:61,room:2.6},'r3-l':{x:195,z:21,room:2.6},'r4-l':{x:205,z:-80,room:2.6},'ch-l':{x:70,z:-27,room:3.2},
  'pz-d':{x:-150,z:-101,room:5.6},'n1-d':{x:-195,z:-141,room:2.4},'n2-d':{x:-214,z:-105,room:2.4},'n3-d':{x:-116,z:-136,room:2.4},'n4-d':{x:-34,z:-108,room:2.4},'ch-d':{x:-159,z:-129,room:2.8},
  'pz-s':{x:75,z:-171,room:3.8},'b1-s':{x:-47,z:-166,room:2.4},'b2-s':{x:-36,z:-212,room:2.4},'b3-s':{x:93,z:-176,room:2.4},'ch-s':{x:-19,z:-164,room:2.8},
  'up-g':{x:-144,z:166,room:4.6},'up-e':{x:98,z:68,room:4.6},'up-t':{x:-72,z:-44,room:4.6},'up-l':{x:94,z:10,room:4.6},'up-d':{x:-80,z:-78,room:4.6},'up-s':{x:56,z:-134,room:4.6},
  'pz-a':{x:16,z:14,room:5.6},'ch-a':{x:20,z:-62,room:2.9},'v1-a':{x:-46,z:-62,room:2.4},'v2-a':{x:-38,z:28,room:2.4},'v3-a':{x:28,z:-100,room:2.4},'up-a':{x:-6,z:56,room:4.6,from:[3.75,41.25]},
  'bu-g':{x:-70.5,z:124.5,room:1.9},'bu-e':{x:107.5,z:123.5,room:1.9},'bu-t':{x:-145.5,z:25.5,room:1.9},'bu-l':{x:122,z:-.5,room:1.9},'bu-d':{x:-162,z:-147,room:1.9},'bu-s':{x:33,z:-157.5,room:1.9},'bu-a':{x:21.5,z:-33,room:1.9}};
const LANDMARKS={'lm-g':'g','lm-e':'e','lm-t':'t','lm-l':'l','lm-d':'d','lm-s':'s','lm-a':'a'},CHIMES=['sun','leaf','moon','star'];
// how long each bowl burns, in seconds, round the ring. The big ones burn longest, so whoever lights the biggest first and goes down in size gets all five
const BURN=[13,5,10,3,7.5],RING=6;
// the shells of t: how many sing in each round, how long each one sings, and how fast a student must be (1: a walk is just enough)
const SONGS=[3,4,5],SING=.8,HURRY=[1,1.05,1.25],SHELLS=5.2;
const KEYS=['k1-t','k2-t','k3-t'];
// the four mirrors of l, in the order the light meets them: where they stand (steps of GRID to the side and toward the road) and the one quarter turn that sends the
// light on. Turning a mirror also turns the one before it, so whoever starts at the chest and works back to the lamp never spoils what is already right
const GRID=3.7,BEAM=1.25,TURN=.35,NUDGE=14,MIRRORS=[[-1,1,1],[-1,-1,0],[1,-1,3],[1,0,2]];
// the stops of the runaway light, and how long it takes to fly off
const STRAY=['r1-l','r2-l','r3-l','r4-l'],HOME='ch-l',FLY=1.7;
// the whispering stones of d: what the student is told in each round, and how many of the four tell the truth in it. Then the forgotten things, one letter each
const RULES=[['Only one of the four lies.',3],['Two of the four lie.',2],['Only one of the four tells the truth.',1]],LETTERS=['n1-d','n2-d','n3-d','n4-d'];
// the snowman's game of s: how many crystals lie on his table in each round. Whoever takes the last one wins, and each may take one to TAKE.
// He leaves a multiple of TAKE+1 whenever he can. In the first two rounds the student starts and can do the same, in the last one he starts from such a number
const GAME=[[5,6,7],[9,10,11],[12,16]],TAKE=3,TURNS=1.1;
// the embers of s: how near each word is said, in metres, from far to near
const EMBERS=['b1-s','b2-s','b3-s'],WARM=[[17,'It is a little warmer here.'],[11,'Warm! Keep going.'],[6.5,'Hot! It must be close.'],[3,'Very hot! It is right under the snow here.']];
// the stone pages of a, 5 to the side and 4 deep (#: a page): three shapes for each round, each with a line that meets every page once. Then how far apart
// they lie, how far from the middle of one a foot still counts as on it (less for a page that is already written on), and the mistakes until Dot helps
const LINES=[['..##./..###/....#/..###','##.../####./##.#./.....','###../###../#..../##...'],['..###/.####/####./..##.','##.#./####./###../###..','##.../#####/###.#/.##..'],['#####/#####/#####/#...#','####./###.#/#####/####.','####./#####/#####/##.#.']],PAGE=1.4,ON=.58,INKED=.42,HELP=3;
const VIEWS=['v1-a','v2-a','v3-a'];
/* Steps that nobody can see, round and up to a chest in the air (Albert, Dec 25). n: how many, rise and gap: from one to the next, in metres, side: which way round.
   A jump goes 1.1 m up and, at a walk, 2.7 m far before it comes down through .75 m, so every step can be reached without running */
const CLIMBS={'up-g':{n:5,rise:.7,gap:2.1,side:1},'up-e':{n:6,rise:.75,gap:2.3,side:-1},'up-t':{n:7,rise:.78,gap:2.4,side:1},'up-l':{n:8,rise:.82,gap:2.5,side:-1},'up-d':{n:9,rise:.85,gap:2.6,side:1},'up-s':{n:10,rise:.85,gap:2.6,side:-1},'up-a':{n:11,rise:.85,gap:2.6,side:1}};
const WAY=3.4,TREAD=.95,TOP=1.9,EDGE=.35,FLOAT=2.6;   // how far the steps stand from the middle, how wide one is, the last one under the chest, how much farther it holds whoever stands on it (a jump starts with bent knees), and how fast the wind carries a student down
/* Chests in the earth (Albert, Dec 25: "chests buried underground", "not visible - only by clues"). Where each lies, in metres. Its riddle in RL_FINDS counts big steps
   of 1 m from something the student can see: the boat, the egg, the giant shell, the giant sundial, the chair by the sea, the blue mammoth, the giant inkwell. Whoever moves one of those moves its chest too */
export const BURIED={'bu-g':[-67,84],'bu-e':[106,156],'bu-t':[-192.5,12],'bu-l':[147.5,-5],'bu-d':[-195,-155],'bu-s':[7.7,-124.1],'bu-a':[63.5,-32.6]};
const NEAR=18,HIT=2.2,DEEP=.95;   // how near a student who read the riddle can dig, how near is right, and how deep the chest lies
const VISTA=5.6,EASE=1.1;   // the look over the land, and how much of it goes to rising and to coming back

/* What the four stones say, so that the key can lie under one of them only: drawn again until just one place makes the right number of them tell the truth.
   say: the four sentences, key: the stone it lies under */
export function whispers(round,rnd=Math.random){const n=RULES[round][1],pick=L=>L[rnd()*L.length|0];
  for(;;){const kind=[0,1,2,3].map(()=>rnd()*(round?6:5)|0),say=[],is=[];if(new Set(kind).size<3||kind.filter(k=>k===5).length>1)continue;
    for(const i of[0,1,2,3].sort((a,b)=>(kind[a]===5)-(kind[b]===5))){const o=[0,1,2,3].filter(j=>j!==i),j=pick(o),l=pick(o.filter(q=>q!==j)),J='the '+CHIMES[j]+' stone';
      [say[i],is[i]]=[['It is under me.',k=>k===i],['It is not under me.',k=>k!==i],[`It is under ${J}.`,k=>k===j],[`It is not under ${J}.`,k=>k!==j],[`It is under ${J} or the ${CHIMES[l]} stone.`,k=>k===j||k===l],[`${J[0].toUpperCase()+J.slice(1)} is lying.`,k=>!is[j](k)]][kind[i]]}
    const fits=[0,1,2,3].filter(k=>is.filter(f=>f(k)).length===n);if(fits.length===1)return{say,key:fits[0]}}}

/* Where a line can begin that meets every page of a shape once, or -1. At the rim if it can, where a student comes in. pages: the numbers of its pages, 0 to 19 */
const beside=(a,b)=>Math.abs(a%5-b%5)+Math.abs((a/5|0)-(b/5|0))===1;
export function lineStart(pages){const run=(i,left)=>!left.length||left.some(q=>beside(i,q)&&run(q,left.filter(n=>n!==q))),rim=q=>pages.filter(n=>beside(q,n)).length<4;
  const L=[...pages.filter(rim),...pages.filter(q=>!rim(q))],i=L.findIndex(q=>run(q,pages.filter(n=>n!==q)));return i<0?-1:L[i]}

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

  // a glowing ball: the runaway light, and the light in its lamp
  const halo=(()=>{let t=null;return()=>{if(t)return t;const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d'),r=g.createRadialGradient(32,32,2,32,32,31);r.addColorStop(0,'rgba(255,246,200,1)');r.addColorStop(.35,'rgba(255,196,60,.62)');r.addColorStop(1,'rgba(255,170,40,0)');g.fillStyle=r;g.fillRect(0,0,64,64);return t=new THREE.CanvasTexture(c)}})();
  function glow(r){const g=new THREE.Group(),h=new THREE.Sprite(new THREE.SpriteMaterial({map:halo(),transparent:true,depthWrite:false}));h.scale.setScalar(r*7);g.add(new THREE.Mesh(new THREE.SphereGeometry(r,14,10),new THREE.MeshBasicMaterial({color:'#fffbe6'})),h);return g}

  function buildMirrors(S){const{x,z,yaw}=S,at=(u,v)=>[x+u*Math.cos(yaw)+v*Math.sin(yaw),z-u*Math.sin(yaw)+v*Math.cos(yaw)];S.at=at;S.miss=S.wait=0;
    // so many turns away from being right, at least seven in all
    let X;do X=MIRRORS.map(()=>1+Math.random()*3|0);while(X.reduce((a,n)=>a+n)<7);
    S.mirrors=MIRRORS.map(([u,v,k],i)=>{const[a,b]=at(u*GRID,v*GRID),q=new THREE.Group(),m={i,u,v,x:a,z:b,q,k:k+8-X[i]-(X[i+1]||0),m:null};q.position.set(a,heightAt(a,b)-.04,b);q.rotation.y=yaw+(m.k+.5)*Math.PI/2;q.scale.setScalar(.72);S.g.add(q);solidC(a,b,.62);
      later(a,b,()=>prop('side-mirror',p=>{if(!p)return;S.mats=S.mats||[propMat('side-mirror',p,'#dcdce4'),propMat('side-mirror',p,'#fff6d8',.6)];m.m=new THREE.Mesh(partOf(p),S.mats[0]);m.m.castShadow=m.m.receiveShadow=true;q.add(m.m)}));return m});
    const l=at(GRID,GRID),a=yaw-Math.PI/2;stand(S.g,'camp-watchlamp',...l,a,{y:-.04,s:.55});stand(S.g,'camp-watchlamptop',...l,a,{y:BEAM-.63,s:.88});solidC(...l,.5);
    const eye=glow(.2);eye.position.set(l[0]+Math.sin(a)*.42,heightAt(...l)+BEAM,l[1]+Math.cos(a)*.42);S.g.add(eye);
    // the beam: a bright core in a soft shaft, one piece for each stretch
    S.beam=[[.045,'#fffdf0',.95],[.15,'#ffe07a',.34]].map(([r,c,o])=>{const m=new THREE.InstancedMesh(new THREE.CylinderGeometry(r,r,1,8,1,true).rotateX(Math.PI/2),new THREE.MeshBasicMaterial({color:c,transparent:true,opacity:o,depthWrite:false}),8);m.frustumCulled=false;m.renderOrder=2;S.g.add(m);return m});
    const t=at(-1.5,5);S.tab=t;stand(S.g,'maze-l-tablet',...t,yaw,{y:-.05,s:.85});solidC(...t,.55);S.chest=lockedChest(x,z,yaw);
    S.eye=new THREE.Group();S.eye.position.set(x,heightAt(x,z)+BEAM+.12,z);S.eye.scale.setScalar(.8);S.g.add(S.eye);later(x,z,()=>prop('maze-l-prism',p=>{if(!p)return;S.gems=[propMat('maze-l-prism',p,'#a9b4d8'),propMat('maze-l-prism',p,'#fff2c0',.9)];S.gem=new THREE.Mesh(partOf(p),S.gems[0]);S.gem.position.y=-.5;S.eye.add(S.gem)}));
    shine(S)}
  // the way of the light from the lamp, mirror by mirror. It ends at the back of a mirror, at one that is still turning, in the crystal, or a little way out of the ring
  function shine(S){let u=1,v=1,du=-1,dv=0,home=false,far=5;const L=[[1,1]],met=new Set(),put=[];
    for(let i=0;i<8;i++){let n=1,m=null;for(;n<4;n++){if(!(u+du*n)&&!(v+dv*n)){home=true;break}m=S.mirrors.find(q=>q.u===u+du*n&&q.v===v+dv*n);if(m||u+du*n===1&&v+dv*n===1)break}
      if(n===4){L.push([u+du*far/GRID,v+dv*far/GRID]);break}u+=du*n;v+=dv*n;L.push([u,v]);if(!m)break;
      const a=(m.k+.5)*Math.PI/2,nu=Math.sign(Math.sin(a)),nv=Math.sign(Math.cos(a)),d=du*nu+dv*nv;if(d>0||S.wait>0&&m.turning)break;met.add(m);[du,dv]=[du-d*nu,dv-d*nv]}
    const P=L.map(([a,b])=>{const[x,z]=S.at(a*GRID,b*GRID);return new THREE.Vector3(x,heightAt(x,z)+BEAM,z)});
    for(let i=1;i<P.length;i++){o3.position.copy(P[i-1]).lerp(P[i],.5);o3.scale.set(1,1,P[i].distanceTo(P[i-1]));o3.lookAt(P[i]);o3.updateMatrix();put.push(o3.matrix.clone())}o3.scale.setScalar(1);o3.rotation.set(0,0,0);
    for(const b of S.beam){b.count=put.length;put.forEach((m,i)=>b.setMatrixAt(i,m));b.instanceMatrix.needsUpdate=true}
    S.met=met;S.home=home;return home}
  function turn(S,b){for(const m of S.mirrors){m.turning=m===b||m.i===b.i-1;if(m.turning)m.k++}S.wait=TURN;S.miss++;A.hear('lay',b.i);shine(S)}
  function stepMirrors(S,dt){if(S.wait>0&&(S.wait-=dt)<=0){const was=S.lit||0;S.wait=0;shine(S);S.lit=S.met.size;if(S.home&&!S.solved)solve('pz-l',S);else if(S.lit>was)A.hear('chime',Math.min(3,S.lit-1));
        if(!S.solved&&S.miss>=NUDGE&&(S.miss-NUDGE)%12<1)A.say(A.B.tip('pz-l'),5600)}
    if(S.solved&&!S.home){S.mirrors.forEach((m,i)=>{m.k=MIRRORS[i][2]});shine(S)}   // solved on an earlier visit
    for(const m of S.mirrors){const to=S.yaw+(m.k+.5)*Math.PI/2;m.q.rotation.y+=Math.min(to-m.q.rotation.y,dt*Math.PI/2/TURN);if(m.m)m.m.material=S.mats[+S.met.has(m)]}
    if(S.gem)S.gem.material=S.gems[+S.home];S.eye.rotation.y+=dt*(S.home?1.2:.25)}

  // the whispering stones: a light floats over each one that still has something to say
  function buildStones(S){const{x,z,yaw}=S,at=(u,v)=>[x+u*Math.cos(yaw)+v*Math.sin(yaw),z-u*Math.sin(yaw)+v*Math.cos(yaw)];S.round=S.miss=0;S.told=whispers(0);
    S.stones=CHIMES.map((k,i)=>{const a=(i-1.5)*.76,[u,w]=at(Math.sin(a)*4.2,1-Math.cos(a)*4.2),y=heightAt(u,w),q=new THREE.Group(),b={i,k,x:u,z:w,heard:false},s=chimeSign(THREE,k);stand(S.g,'camp-grave',u,w,Math.atan2(at(0,2)[0]-u,at(0,2)[1]-w),{y:-.05,s:.75});solidC(u,w,.6);
      q.position.set(u,y,w);s.scale.set(.8,.8,1);s.position.y=1.95;b.light=glow(.09);b.light.position.y=2.65;q.add(s,b.light);S.g.add(q);return b});
    S.tab=at(2.5,2.4);stand(S.g,'maze-d-tablet',...S.tab,yaw,{y:-.05,s:.85});solidC(...S.tab,.6);S.chest=lockedChest(...at(0,-.4),yaw)}
  function listen(S,b){const all=()=>S.stones.every(q=>q.heard),was=all();b.heard=true;A.hear('hum',1);const first=!was&&all()&&!S.dug;return{msg:`The ${b.k} stone whispers: “${S.told.say[b.i]}”`+(first?' That was the last one. The board in front has written it all down.':''),ms:first?6400:4200}}
  function dig(S,b){S.dug=true;A.hear('lay',b.i);const right=b.i===S.told.key;if(right&&++S.round===RULES.length)return solve('pz-d',S);S.told=whispers(S.round);for(const q of S.stones)q.heard=false;
    if(right){A.hear('chime',S.round);return{msg:`Piece ${S.round} of the key! The stones whisper something new. ${RULES[S.round][0]}`,ms:5600}}
    S.miss++;return{msg:S.miss%3?'Only earth. The stones giggle and whisper something new.':A.B.tip('pz-d'),ms:S.miss%3?3200:7600}}

  // the letterbox without a name, and what its owner left behind
  function buildNameless(S){const{x,z,yaw}=S,at=(u,v)=>[x+u*Math.cos(yaw)+v*Math.sin(yaw),z-u*Math.sin(yaw)+v*Math.cos(yaw)],b=at(1.3,-.3);S.chest=lockedChest(x,z,yaw);stand(S.g,'camp-letterbox',...b,yaw-.15,{y:-.04});solidC(...b,.45);S.box=b;S.tab=at(-1.6,.2);stand(S.g,'maze-d-tablet',...S.tab,yaw+.25,{y:-.05,s:.75});solidC(...S.tab,.5)}
  function buildThing(id,S){const{x,z,yaw}=S,at=(u,v)=>[x+u*Math.cos(yaw)+v*Math.sin(yaw),z-u*Math.sin(yaw)+v*Math.cos(yaw)];
    if(id==='n1-d'){const b=at(-.2,-.6),l=at(1.1,-.8);stand(S.g,'fur-g-chair',...b,yaw+.2,{y:-.03});solidC(...b,.6);stand(S.g,'camp-readlamp',...l,yaw,{y:-.03});solidC(...l,.4)}
    else if(id==='n2-d'){const k=at(0,-.5),c=at(1.5,-.2);stand(S.g,'camp-kettle',...k,yaw+.3,{y:-.03});solidC(...k,.6);stand(S.g,'camp-crate',...c,yaw-.4,{y:-.03});solidC(...c,.5)}
    else if(id==='n3-d'){const g=at(-.5,-.6),b=at(1.2,-.3);stand(S.g,'camp-globe',...g,yaw,{y:-.03,s:.8});solidC(...g,.6);stand(S.g,'camp-bookheap',...b,yaw+.5,{y:-.04,s:.75});solidC(...b,.65)}
    else{const b=at(.2,-.7);stand(S.g,'pc-rowboat',...b,yaw+1.2,{flat:1,y:-.12});solidB(...b,1.6,3.2,yaw+1.2)}}

  // the snowman behind his table, with the crystals on it
  function buildGame(S){const{x,z,yaw}=S,at=(u,v)=>[x+u*Math.cos(yaw)+v*Math.sin(yaw),z-u*Math.sin(yaw)+v*Math.cos(yaw)],m=at(0,-1.8),t=at(0,-.3),k=1.35;S.round=S.miss=S.wait=S.back=0;
    stand(S.g,'camp-snowman',...m,yaw,{y:-.05});solidC(...m,.85);stand(S.g,'camp-table',...t,yaw,{y:-.03,s:k});solidB(...t,2*k,k,yaw);S.table=t;
    S.chest=lockedChest(...at(2.6,-.8),yaw-.25);S.tab=at(-2.5,.1);stand(S.g,'maze-s-tablet',...S.tab,yaw+.25,{y:-.05,s:.85});solidC(...S.tab,.55);
    later(...t,()=>prop('camp-icespike',p=>{if(!p)return;const I=S.ice=new THREE.InstancedMesh(partOf(p),propMat('camp-icespike',p),16),y=heightAt(...t)-.05+.88*k;for(let i=0;i<16;i++){const[a,b]=at((i%8-3.5)*.31,-.3+(i<8?.28:-.28));o3.position.set(a,y,b);o3.rotation.set(0,i*2.1,0);o3.scale.setScalar(.5+i%3*.05);o3.updateMatrix();I.setMatrixAt(i,o3.matrix)}o3.rotation.set(0,0,0);o3.scale.setScalar(1);I.castShadow=true;I.computeBoundingSphere();S.g.add(I)}));
    deal(S)}
  function deal(S){const L=GAME[S.round];S.left=L[Math.random()*L.length|0];S.fresh=true;S.wait=S.back=0}
  const some=n=>n===1?'1 crystal':n+' crystals';
  function play(S){if(S.fresh&&S.round===2){S.fresh=false;S.wait=TURNS*.6;return{msg:'This time the snowman starts.',ms:1600}}ask(S)}
  function ask(S,said=''){S.fresh=false;A.B.game(`${said}${S.left===1?'1 crystal is':S.left+' crystals are'} left. How many do you take?`,Math.min(TAKE,S.left),n=>{if(S.solved||S.wait||S.back)return;S.left-=n;A.hear('lay',n);if(S.left){S.wait=TURNS;return}
      if(++S.round===GAME.length)return solve('pz-s',S);A.hear('chime',S.round);A.say(S.round===1?'You took the last one! The snowman wants another round, with more crystals.':'You won again! One last round, and this time he starts.',3600);S.deal=1.6})}
  function stepGame(S,dt,D){if(S.ice)S.ice.count=S.solved?0:S.left;if(S.solved)return;
    if(D>S.room+4){if(!S.fresh||S.deal){S.deal=0;deal(S)}return}   // whoever walks away starts this round over
    if(S.deal>0&&(S.deal-=dt)<=0)deal(S);
    if(S.wait>0&&(S.wait-=dt)<=0){S.wait=0;const n=S.left%(TAKE+1)||1+Math.random()*Math.min(TAKE,S.left)|0;S.left-=n;A.hear('lay',0);
      if(S.left){S.took=n;S.back=TURNS;return}
      S.miss++;A.say(S.miss%2?`The snowman takes ${some(n)}, and that was the last. Try again!`:A.B.tip('pz-s'),S.miss%2?3400:7600);S.deal=1.6}
    if(S.back>0&&(S.back-=dt)<=0){S.back=0;ask(S,`The snowman takes ${S.took}. `)}}

  // the stone pages: slabs with the game's own paper on them, and the ink that follows the student from page to page
  function buildPages(S){const{x,z,yaw}=S,at=(u,v)=>[x+u*Math.cos(yaw)+v*Math.sin(yaw),z-u*Math.sin(yaw)+v*Math.cos(yaw)];S.round=S.miss=S.wait=S.said=0;S.path=[];S.off=true;
    S.mid=i=>at((i%5-2)*PAGE,((i/5|0)-1.5)*PAGE+.5);
    S.under=()=>{const a=me.x-x,b=me.z-z,u=(a*Math.cos(yaw)-b*Math.sin(yaw))/PAGE+2,v=(a*Math.sin(yaw)+b*Math.cos(yaw)-.5)/PAGE+1.5,i=Math.round(u),j=Math.round(v),k=i>=0&&i<5&&j>=0&&j<4?i+j*5:-1;
      return{k:S.pages.includes(k)?k:-1,far:Math.max(Math.abs(u-i),Math.abs(v-j))*PAGE,out:Math.max(-u,u-4,-v,v-3)*PAGE>PAGE/2+.8}};
    const map=new THREE.TextureLoader().load(new URL('models/realm/namepage-blank.webp',import.meta.url).href);map.colorSpace=THREE.SRGBColorSpace;
    const geo=new THREE.BoxGeometry(1.28,.12,1.28),uv=geo.attributes.uv;for(let i=0;i<uv.count;i++)uv.setXY(i,.34+uv.getX(i)*.35,.32+uv.getY(i)*.35);   // the sheet in the middle of that picture
    S.slabs=new THREE.InstancedMesh(geo,new THREE.MeshLambertMaterial({map}),20);S.slabs.receiveShadow=true;S.slabs.setColorAt(0,PALE);
    S.ink=new THREE.InstancedMesh(new THREE.BoxGeometry(1,.02,1),new THREE.MeshLambertMaterial({color:'#1d2450'}),40);
    for(const m of[S.slabs,S.ink]){m.count=0;m.frustumCulled=false;S.g.add(m)}
    S.tab=at(2.3,4.4);stand(S.g,'maze-a-tablet',...S.tab,yaw,{y:-.05,s:.9});solidC(...S.tab,.55);S.chest=lockedChest(...at(0,-3.8),yaw);newPages(S)}
  function newPages(S){const L=LINES[S.round],t=L[Math.random()*L.length|0],flip=Math.random()<.5;S.pages=[];t.split('/').forEach((r,j)=>[...r].forEach((c,i)=>{if(c==='#')S.pages.push((flip?4-i:i)+j*5)}));
    S.first=lineStart(S.pages);S.path=[];S.off=true;S.pages.forEach((k,i)=>{const[x,z]=S.mid(k);A.lean(o3,x,z,S.yaw);o3.position.set(x,heightAt(x,z),z);o3.updateMatrix();S.slabs.setMatrixAt(i,o3.matrix)});o3.rotation.set(0,0,0);
    S.slabs.count=S.pages.length;S.slabs.instanceMatrix.needsUpdate=true;inkUp(S)}
  // the ink: a dot on every page of the line, and a stroke from each to the next
  const PALE=new THREE.Color(1.35,1.35,1.35),GOLD=new THREE.Color('#ffc95c'),HINT=new THREE.Color();
  function inkUp(S){let n=0;const put=(x,y,z,a,w,l)=>{o3.position.set(x,y,z);o3.rotation.set(0,a,0);o3.scale.set(w,1,l);o3.updateMatrix();S.ink.setMatrixAt(n++,o3.matrix)};
    S.path.forEach((k,i)=>{const[x,z]=S.mid(k),y=heightAt(x,z)+.085;put(x,y,z,S.yaw+Math.PI/4,i?.24:.42,i?.24:.42);if(i){const[a,b]=S.mid(S.path[i-1]);put((x+a)/2,(y+heightAt(a,b)+.085)/2,(z+b)/2,Math.atan2(x-a,z-b),.15,PAGE)}});
    o3.scale.setScalar(1);o3.rotation.set(0,0,0);S.ink.count=n;S.ink.instanceMatrix.needsUpdate=true;
    S.pages.forEach((k,i)=>S.slabs.setColorAt(i,S.path.includes(k)?GOLD:PALE));S.slabs.instanceColor.needsUpdate=true}
  // the line is lost: a new one can begin once the student has stepped off the pages
  function smudge(S,t){const n=S.path.length;S.path=[];S.off=true;inkUp(S);if(n<3)return;S.miss++;A.hear('blow',.6);A.say(S.miss%HELP?t:A.B.tip('pz-a'),S.miss%HELP?3400:6800)}
  function stepPages(S,dt,D,now){if(S.solved){if(!S.path.length){S.path=S.pages.slice();inkUp(S);S.ink.count=0}return}   // solved on an earlier visit: all gold
    S.said-=dt;if(S.wait>0){if((S.wait-=dt)<=0)newPages(S);return}
    if(S.miss>=HELP&&!S.path.length){HINT.copy(PALE).lerp(GOLD,.5+.5*Math.sin(now*.005));S.slabs.setColorAt(S.pages.indexOf(S.first),HINT);S.slabs.instanceColor.needsUpdate=true}
    if(D>S.room+4){if(S.path.length){S.path=[];S.off=true;inkUp(S)}return}
    if(me.jy>.05)return;   // whoever jumps over a page has not stepped on it
    const u=S.under(),k=u.k,L=S.path,last=L[L.length-1];
    if(k<0||u.far>ON){if(k<0)S.off=false;if(k<0&&L.length===1){S.path=[];inkUp(S)}else if(u.out&&L.length)smudge(S,'You left the pages, and the ink dried. Start a new line.');return}
    if(S.off||k===last)return;
    if(k===L[L.length-2]){L.pop();inkUp(S);return}   // one step back takes the last page off the line again
    if(L.includes(k)){if(u.far<INKED)smudge(S,'You stepped on the wet ink, and the line is gone. Step off and start again.');return}
    if(L.length&&!beside(last,k)){if(u.far<INKED&&S.said<=0){S.said=5;A.say('The line can only go on to a page right beside the last one.',3000)}return}
    L.push(k);inkUp(S);A.hear('lay',L.length%4);
    if(L.length===S.pages.length){if(++S.round===LINES.length)return solve('pz-a',S);S.wait=2.2;A.hear('chime',S.round);A.say(S.round===1?'One line, and every page has a part of it! Here come more pages.':'Another whole line! One more, the longest of all.',3400)}
    else if(!S.pages.some(q=>beside(k,q)&&!L.includes(q)))A.say('No blank page beside you. Walk back along the line, or step off and start again.',3600)}

  // the picture book beside its chest, and a stand at every place where one of its pictures was drawn
  function buildBook(S){const{x,z,yaw}=S,at=(u,v)=>[x+u*Math.cos(yaw)+v*Math.sin(yaw),z-u*Math.sin(yaw)+v*Math.cos(yaw)];S.chest=lockedChest(...at(-.7,-.3),yaw);
    S.tab=at(1.1,.1);stand(S.g,'camp-lectern',...S.tab,yaw,{y:-.04});solidC(...S.tab,.55);const l=at(2,-.7);stand(S.g,'camp-readlamp',...l,yaw-.3,{y:-.03});solidC(...l,.35)}
  function buildView(S){stand(S.g,'camp-musicstand',S.x,S.z,S.yaw,{y:-.03});solidC(S.x,S.z,.4);const b=[S.x+Math.cos(S.yaw)*1.2,S.z-Math.sin(S.yaw)*1.2];stand(S.g,'maze-d-inkpot',...b,S.yaw+.6,{y:-.04,s:.55});solidC(...b,.4)}

  // the frozen chest: a bowl for the embers, and three pieces of ice in front of it, one for each
  function buildFrozen(S){const{x,z,yaw}=S,at=(u,v)=>[x+u*Math.cos(yaw)+v*Math.sin(yaw),z-u*Math.sin(yaw)+v*Math.cos(yaw)],f=at(1.7,-.4);S.chest=lockedChest(x,z,yaw);
    S.tab=at(-1.8,.2);stand(S.g,'maze-s-tablet',...S.tab,yaw+.25,{y:-.05,s:.8});solidC(...S.tab,.5);S.bowl=fireBowl(A,()=>A.makeFire(.42,1.3));S.bowl.position.set(f[0],heightAt(...f)-.04,f[1]);S.bowl.scale.setScalar(.85);S.bowl.remove(S.bowl.userData.glow);S.g.add(S.bowl);solidC(...f,.5);
    S.shards=[[-.62,.3,1],[.62,.3,1.1],[0,.62,.8]].map(([u,v,s],i)=>stand(S.g,'camp-icespike',...at(u,v),yaw+i*2,{y:-.05,s}))}
  const embers=()=>EMBERS.filter(done).length;
  function stepFrozen(S,dt){const n=done('ch-s')?3:embers();S.shards.forEach((q,i)=>{const to=i<n?0:1;q.userData.k=q.userData.k===undefined?to:q.userData.k+Math.max(-dt*.7,Math.min(dt*.7,to-q.userData.k));q.visible=q.userData.k>.02;q.scale.y=[1,1.1,.8][i]*Math.max(.02,q.userData.k)});
    if(S.lit!==n){S.lit=n;S.bowl.userData.lit(n>0);S.bowl.userData.f.visible=n>0;S.bowl.userData.f.scale.setScalar(.35+n*.22)}}
  // an ember: only its glow in the snow, and only from close by
  function buildEmber(S){const m=new THREE.Mesh(new THREE.PlaneGeometry(3.4,3.4).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({map:halo(),color:'#ff9a4a',transparent:true,opacity:0,depthWrite:false}));m.position.set(S.x,heightAt(S.x,S.z)+.07,S.z);A.lean(m,S.x,S.z,0);S.g.add(m);S.warm=m;S.band=0;S.talk=0}
  function stepEmber(id,S,dt,now,D,free){const on=!done(id)&&A.data().regs.s.open;S.warm.visible=on&&D<7;if(!on)return;S.warm.material.opacity=Math.max(0,1-D/7)*(.8+.2*Math.sin(now*.003));S.talk-=dt;if(!free||S.talk>0)return;
    let n=0;for(const[r]of WARM)if(D<r+(n<S.band?1:0))n++;if(n===S.band)return;const up=n>S.band;S.band=n;S.talk=1.4;if(up)A.hear('hum',n/4);A.say(up?WARM[n-1][1]:n?'Colder again.':'Cold. There is nothing here.',up?2600:1800)}

  // what the runaway light has found at each stop. It hovers over the last thing
  function buildStray(id,S){const{x,z,yaw}=S,at=(u,v)=>[x+u*Math.cos(yaw)+v*Math.sin(yaw),z-u*Math.sin(yaw)+v*Math.cos(yaw)];let l;
    if(id==='r1-l'){const c=at(0,0);stand(S.g,'maze-l-candles',...c,yaw,{y:-.03,s:1.1});solidC(...c,.6);l=[...c,1.75]}
    else if(id==='r2-l'){const b=at(-.5,-1.3),c=at(.9,.2);stand(S.g,'camp-choirbench',...b,yaw+.15,{y:-.04});solidB(...b,2.6,1,yaw+.15);stand(S.g,'camp-musicstand',...c,yaw+Math.PI+.4,{y:-.03});solidC(...c,.4);l=[...c,1.75]}
    else if(id==='r3-l'){const m=at(0,-1);stand(S.g,'side-mirror',...m,yaw,{y:-.05,s:.8});solidB(...m,1.7,.6,yaw);l=[...at(0,.1),1.45]}
    else{const m=at(0,-.9);stand(S.g,'camp-lens',...m,yaw+.1,{y:-.05});solidB(...m,2.6,.9,yaw+.1);const c=at(1.9,.4);stand(S.g,'camp-crate',...c,yaw-.4,{y:-.03});solidC(...c,.5);l=[...at(0,.2),1.6]}
    S.ball=glow(.17);S.ball.position.set(l[0],heightAt(l[0],l[1])+l[2],l[1]);S.rest=S.ball.position.clone();
    S.ray=new THREE.Mesh(new THREE.CylinderGeometry(.5,.12,13,12,1,true).translate(0,6.5,0),new THREE.MeshBasicMaterial({color:'#ffc23a',transparent:true,opacity:.38,depthWrite:false,side:THREE.DoubleSide}));S.ball.add(S.ray);S.g.add(S.ball);S.fly=0}
  function buildHome(S){const{x,z,yaw}=S,at=(u,v)=>[x+u*Math.cos(yaw)+v*Math.sin(yaw),z-u*Math.sin(yaw)+v*Math.cos(yaw)],l=at(1.5,-.6);
    S.chest=lockedChest(x,z,yaw);stand(S.g,'side-lamppost',...l,yaw,{y:-.04});solidC(...l,.35);S.lamp=glow(.24);S.lamp.children[1].scale.setScalar(3.2);S.lamp.position.set(l[0],heightAt(...l)+2.72,l[1]);S.g.add(S.lamp);S.tab=at(-1.7,.3);stand(S.g,'maze-l-tablet',...S.tab,yaw+.25,{y:-.05,s:.8});solidC(...S.tab,.5)}
  // where the light waits now; nothing once it is home
  const stray=()=>STRAY.find(id=>!done(id));
  function stepStray(id,S,dt,now){const here=stray()===id;S.ball.visible=here;if(!here)return;const b=S.ball.position,r=S.rest;
    if(!S.fly){b.set(r.x+Math.sin(now*.0011)*.12,r.y+Math.sin(now*.0023)*.1,r.z+Math.cos(now*.0013)*.12);return}
    S.fly+=dt;const n=spots[STRAY[STRAY.indexOf(id)+1]||HOME],d=Math.hypot(n.x-r.x,n.z-r.z),k=Math.min(1,S.fly/FLY),f=k*k*30;b.set(r.x+(n.x-r.x)/d*f,r.y+k*k*7+Math.sin(k*9)*.4*(1-k),r.z+(n.z-r.z)/d*f);
    if(S.fly>=FLY){S.fly=0;A.B.find(id)}}

  function buildScene(id,S){const{x,z,yaw}=S,at=(u,v)=>[x+u*Math.cos(yaw)+v*Math.sin(yaw),z-u*Math.sin(yaw)+v*Math.cos(yaw)];
    if(id==='sc-g'){const b=at(1,-1.2);stand(S.g,'pc-rowboat',...b,yaw-.95,{flat:1,y:-.12});solidB(...b,1.6,3.2,yaw-.95);const f=at(-1.1,.7);stand(S.g,'campfire',...f,.4,{flat:1,y:-.03});solidC(...f,.55);const c=at(-1.9,-1);stand(S.g,'camp-crate',...c,yaw+.5,{y:-.03});solidC(...c,.5)}
    else if(id==='k1-t'){const n=at(.2,-1.2);stand(S.g,'camp-netrack',...n,yaw+.12,{y:-.04});solidB(...n,2.5,.4,yaw+.12);const b=at(-1.9,.1);stand(S.g,'camp-barrel',...b,yaw,{y:-.03});solidC(...b,.5);const c=at(1.9,.2);stand(S.g,'camp-crate',...c,yaw-.5,{y:-.03});solidC(...c,.5)}
    else if(id==='k2-t'){const n=at(0,-.6);stand(S.g,'maze-t-shellcup',...n,yaw,{s:2.3,flat:1,y:-.12});solidC(...n,1.1);for(const[u,v,s]of[[-2,-1.2,1.7],[2,-1.4,2],[1.9,.5,1.1]]){const c=at(u,v);stand(S.g,'maze-t-coral',...c,yaw+u*2,{s,flat:1,y:-.08});solidC(...c,.45*s)}}
    else if(id==='k3-t'){const n=at(0,.1);stand(S.g,'side-sandmound',...n,yaw,{flat:1,y:-.06});const c=at(1.5,-1.3);stand(S.g,'side-flag',...c,yaw,{y:-.04,s:.8});solidC(...c,.6);const p=at(-1.5,-1.2);stand(S.g,'pc-barrels',...p,yaw+.6,{y:-.04,s:.8});solidC(...p,.8)}
    else{const n=at(0,-.6);stand(S.g,'camp-nest',...n,yaw,{s:.75,flat:1,y:-.12});solidB(...n,3.1,2,yaw);stand(S.g,'camp-dragonegg',...n,yaw+.6,{s:1.7,y:.62});const c=at(2.5,.5);stand(S.g,'camp-crate',...c,yaw+.7,{y:-.03});solidC(...c,.5)}}

  // a climb: the footsteps from the road stop in front of the first step. The last one lies in the middle, with the chest on its far side
  function buildClimb(S){const C=CLIMBS[S.id],turn=2*Math.asin(C.gap/2/WAY)*C.side,at=i=>[S.x+Math.sin(S.yaw+i*turn)*WAY,S.z+Math.cos(S.yaw+i*turn)*WAY],y0=heightAt(...at(0));
    S.steps=[];for(let i=0;i<=C.n;i++){const[x,z]=i<C.n?at(i):[S.x,S.z];S.steps.push({x,z,y:y0+C.rise*(i+1),r:i<C.n?TREAD:TOP,seen:false})}
    const last=at(C.n-1),top=S.steps[C.n],a=Math.atan2(last[0]-S.x,last[1]-S.z),c=S.chest=A.chestModel(.9);c.userData.secret=c.userData.high=true;c.position.set(S.x-Math.sin(a)*.95,top.y,S.z-Math.cos(a)*.95);c.rotation.y=a;c.visible=false;S.g.add(c);
    const o=c.userData.solid=solidC(c.position.x,c.position.z,.5),h=top.y-heightAt(c.position.x,c.position.z);o.lo=h-.6;o.hi=h+2;   // solid up there only
    S.solved=true;S.at=-1;S.falls=0;S.prints=new THREE.InstancedMesh(PRINT,new THREE.MeshBasicMaterial({color:'#fff0b8',transparent:true,opacity:.9,depthWrite:false,side:THREE.DoubleSide}),C.n*2);S.prints.count=0;S.prints.frustumCulled=false;S.g.add(S.prints)}
  // floor: the height the student stands on or falls to while a climb holds them, or null. eye: the same for the camera, which follows softly
  let floor=null,eye=null,stood=0,wasX=0,wasZ=0,wind=false;
  // a student has come up on step i: their own prints light up on it, and stay for the next try
  function stand1(S,i){const q=S.steps[i],top=i===S.steps.length-1;S.at=i;if(q.seen)return;q.seen=true;A.hear('chime',top?3:i%4);if(!i)A.say('You are standing on something nobody can see!',3000);if(top)return;
    for(const o of[-.13,.13]){const c=Math.cos(me.yaw||0),s=Math.sin(me.yaw||0);o3.position.set(me.x+c*o,q.y+.03,me.z-s*o);o3.rotation.set(0,me.yaw||0,0);o3.scale.setScalar(1.15);o3.updateMatrix();S.prints.setMatrixAt(S.prints.count++,o3.matrix)}
    o3.scale.setScalar(1);o3.rotation.set(0,0,0);S.prints.instanceMatrix.needsUpdate=true}
  function stepClimb(S,D,now){const got=done(S.id);if(!got&&S.gone){S.gone=S.chest.userData.open=false;for(const q of S.steps)q.seen=false;S.prints.count=0;S.prints.instanceMatrix.needsUpdate=true}
    // once the chest is empty the steps are gone for good, and the wind sets down whoever still stands up there
    if(got&&!S.gone&&(floor===null||S.chest.userData.gone&&!A.busy())){S.gone=true;if(floor!==null){wind=true;A.hear('blow',1);A.say('The steps are gone. The wind carries you down.',3600)}}
    const last=S.steps.length-1;S.prints.visible=!S.gone;S.chest.visible=!S.gone&&(S.at>=last-1||S.chest.visible&&(floor!==null||got));
    if(S.gone||got)return;const q=S.steps[Math.min(last,S.at+1)];
    if(!S.told&&floor===null&&D<WAY+3.4){S.told=true;A.say('The footsteps stop here, in front of nothing. As if somebody had walked up into the air.',6000)}
    if(S.at<last&&D<WAY+7&&!me.rides){spark.visible=true;spark.position.set(q.x,q.y+.22,q.z);spark.rotation.y=Math.atan2(A.camera.position.x-q.x,A.camera.position.z-q.z);const w=Math.max(0,Math.sin(now*.0026));spark.scale.setScalar(Math.max(.01,w*w*.95))}}

  // the stone with the riddle, the shovel somebody left beside it, and the chest, far away in the earth
  const knows=id=>!!(A.data().finds||{})['cl'+id.slice(2)];
  function buildBuried(S){const{x,z,yaw,reg}=S,at=(u,v)=>[x+u*Math.cos(yaw)+v*Math.sin(yaw),z-u*Math.sin(yaw)+v*Math.cos(yaw)],[bx,bz]=BURIED[S.id],t=at(-.35,0),h=at(.75,.25);
    S.tab=t;stand(S.g,'maze-'+(reg==='g'?'':reg+'-')+'tablet',...t,yaw,{y:-.05,s:.85});solidC(...t,.55);
    const q=S.spade=new THREE.Group(),s=shovel();s.scale.setScalar(1.65);s.rotation.set(Math.PI/2-.16,0,.12);s.position.y=.84;q.add(s);q.position.set(h[0],heightAt(...h),h[1]);q.rotation.y=yaw-.5;S.g.add(q);
    A.room(bx,bz,3);const c=S.chest=A.chestModel(.9);c.userData.secret=true;c.position.set(bx,heightAt(bx,bz)-DEEP,bz);c.visible=false;scene.add(c);const o=c.userData.solid=solidC(bx,bz,.5);o.lo=98;o.hi=99;S.up=0;S.last=null;S.miss=0}
  function digAt(S){const[bx,bz]=BURIED[S.id],d=Math.hypot(me.x-bx,me.z-bz),right=d<HIT,a=me.yaw||0,D=A.dig();
    if(right)return D.start(bx,bz,{reg:S.reg,n:4,hit:true,keep:true,then:h=>{S.hole=h;S.up=.001;S.chest.rotation.set(.05,Math.atan2(me.x-bx,me.z-bz),.07);S.chest.userData.solid.lo=null;S.chest.userData.solid.hi=null;A.hear('chime',5);aside(S)}});
    D.start(me.x+Math.sin(a)*.8,me.z+Math.cos(a)*.8,{reg:S.reg,n:2,then:()=>{const was=S.last;S.last=d;S.miss++;
      A.say(S.miss%3===0?A.B.tip(S.id):d<4.5?'Only earth, but it is loose here. You are very close!':was===null||Math.abs(was-d)<.7?d<10?'Only earth. But something tells you it is not far.':'Only earth, hard as stone. Nobody ever dug here.':d<was?'Only earth. But you are closer than last time!':'Only earth. The last hole was closer.',S.miss%3?3600:6400)}})}
  // the chest comes up in front of the student, who would hide it: the view goes round to the side, unless it stands there already or the student turns it
  function aside(S){const a=Math.atan2(me.x-S.chest.position.x,me.z-S.chest.position.z),d=A.camYaw()-a,w=Math.atan2(Math.sin(d),Math.cos(d));S.view=Math.abs(w)<.95?{to:a+(w>.02?1.1:-1.1),t:1.6}:null}
  function stepBuried(S,dt){if(S.view&&((S.view.t-=dt)<0||!A.turnCam(S.view.to,Math.min(1,dt*3.5))))S.view=null;
    const got=done(S.id),c=S.chest;S.spade.visible=!got&&!knows(S.id);if(!S.up){c.visible=false;return}
    S.up=Math.min(1,S.up+dt*1.4);const k=1-(1-S.up)**3;c.visible=true;c.position.y=heightAt(c.position.x,c.position.z)-DEEP+k*(DEEP-.12);
    if(got&&c.userData.gone&&S.hole){S.hole.left=2.5;S.hole=null;S.up=0}}

  // a shoe's print, toes to +z: the sole and the heel
  const PRINT=(()=>{const s=new THREE.Shape(),h=new THREE.Shape();s.absellipse(0,-.07,.085,.14,0,Math.PI*2);h.absellipse(0,.15,.062,.065,0,Math.PI*2);return new THREE.ShapeGeometry([s,h],7).rotateX(-Math.PI/2)})(),SPARK=new THREE.CircleGeometry(.13,4).rotateX(-Math.PI/2),o3=new THREE.Object3D();
  // footsteps, left and right, one mesh for each trail. Trees and rocks keep off it
  function buildTrail(id,S){if(EMBERS.includes(id)||VIEWS.includes(id))return;const R=S.road,len=R.d-S.room-(S.steps?.1:1.4),n=Math.floor((len-2.6)/.72);if(n<3||R.shut)return;const ux=(S.x-R.x)/R.d,uz=(S.z-R.z)/R.d,yaw=Math.atan2(ux,uz),e=id.endsWith('-e'),D=id.endsWith('-d'),ice=id.endsWith('-s'),L=[];
    const bend=d=>Math.sin((d-2.6)/len*Math.PI)*Math.sin(d*.22)*.9;   // nobody walks in a straight line
    for(let i=0;i<n;i++){const d=2.6+i*.72,o=bend(d)+(i%2?.15:-.15);L.push([R.x+ux*d+uz*o,R.z+uz*d-ux*o,yaw])}
    for(let i=0;i<n;i+=2)A.room(L[i][0],L[i][1],i<n-12?1.1:2.6);   // toward the end the crowns keep off too, so the place is seen
    const r=STRAY.includes(id),m=new THREE.InstancedMesh(r?SPARK:PRINT,new THREE.MeshBasicMaterial({color:r?'#fff0a0':D?'#c9b8ff':e?'#2a120c':ice?'#3f5f8c':'#3d3218',transparent:true,opacity:r?.95:D?.55:e?.7:.6,depthWrite:false}),n);
    trails[id]={m,L,x:R.x+ux*R.d/2,z:R.z+uz*R.d/2};scene.add(m)}
  function layTrail(T){T.L.forEach(([x,z,a],i)=>{A.lean(o3,x,z,a);o3.position.set(x,heightAt(x,z)+.045,z);o3.updateMatrix();T.m.setMatrixAt(i,o3.matrix)});T.m.instanceMatrix.needsUpdate=true;T.m.computeBoundingSphere()}

  // the glint on the nearest hidden chest: one for all of them
  const gm=new THREE.MeshBasicMaterial({color:'#fff3b0',transparent:true,depthWrite:false,side:THREE.DoubleSide}),glint=new THREE.Group();for(let i=0;i<2;i++){const q=new THREE.Mesh(new THREE.CircleGeometry(.34,4),gm);q.scale.set(.26,1,1);q.rotation.z=i*Math.PI/2;glint.add(q)}glint.visible=false;scene.add(glint);
  const spark=glint.clone();scene.add(spark);   // where the next step of a climb is
  let humT=0,vista=null;

  function look(id,r){const[x,z]=MARKS[r],P=A.data().regs[r].poly,q=P.reduce((a,p)=>[a[0]+p[0]/P.length,a[1]+p[1]/P.length],[0,0]),[cx,cz]=A.W2(...q);
    vista={id,t:0,x,z,y:heightAt(x,z),yaw:Math.atan2(cx-x,cz-z)};me.vx=me.vz=0;A.hold(true);document.body.classList.add('vista')}
  function solve(id,S){S.solved=true;A.hear('chime',5);A.say(id==='pz-a'?'Three lines, and not one page left blank. The chest clicks open!':id==='pz-g'?'The song is whole. The chest clicks open!':id==='pz-t'?'You sang it all back to them. The chest clicks open!':id==='pz-l'?'The light reaches the crystal. The chest clicks open!':id==='pz-d'?'The last piece of the key! It fits, and the chest clicks open!':id==='pz-s'?'You won all three rounds! The snowman bows, and the chest clicks open.':'All five burn. The chest clicks open!',3200)}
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
  const HUSH=1.5;let hush=0;   // for so many seconds after a press at one of these places

  return{
    // do the stone pages of a lie here? No grass grows there. All 20 places count, because every round uses others
    paged(x,z){const S=spots['pz-a'];if(!S||!S.mid)return false;const a=x-S.x,b=z-S.z,c=Math.cos(S.yaw),s=Math.sin(S.yaw);return Math.abs(a*c-b*s)<PAGE*2.5+.3&&Math.abs(a*s+b*c-.5)<PAGE*2+.3},
    SPOTS,
    build(){for(const id in SPOTS){const S=spots[id]={...SPOTS[id],id,reg:id.slice(-1),g:new THREE.Group()},R=S.road=S.from?{x:S.from[0],z:S.from[1],d:Math.hypot(S.from[0]-S.x,S.from[1]-S.z)}:roadTo(S.x,S.z,S.room);S.yaw=Math.atan2(R.x-S.x,R.z-S.z);scene.add(S.g);A.room(S.x,S.z,S.room+1.3);
        id==='pz-g'?buildChimes(S):id==='pz-e'?buildBowls(S):id==='pz-t'?buildShells(S):id==='ch-t'?buildCaptain(S):id==='pz-l'?buildMirrors(S):id===HOME?buildHome(S):id==='pz-d'?buildStones(S):id==='ch-d'?buildNameless(S):CLIMBS[id]?buildClimb(S):BURIED[id]?buildBuried(S):LETTERS.includes(id)?buildThing(id,S):id==='pz-s'?buildGame(S):id==='ch-s'?buildFrozen(S):EMBERS.includes(id)?buildEmber(S):id==='pz-a'?buildPages(S):id==='ch-a'?buildBook(S):VIEWS.includes(id)?buildView(S):STRAY.includes(id)?buildStray(id,S):buildScene(id,S);buildTrail(id,S)}
      for(const id in trails)layTrail(trails[id]);this.sync()},
    // after something was saved
    sync(){for(const id in trails)trails[id].off=done(id)||STRAY.includes(id)&&stray()!==id;for(const id in spots){const S=spots[id];if(S.chest&&done(id)){S.solved=true;S.chest.userData.open=true}}},
    // the F button: [what it says, what it does]
    use(){const u=this.offer();return u&&[u[0],()=>{hush=HUSH;return u[1]()}]},
    // is the student in the middle of a puzzle? Then the F button never turns into a classmate's card: whoever presses it twice in a hurry means the mirror, not the friend beside them
    get playing(){if(hush>0)return true;for(const id in spots){const S=spots[id];if(!S.solved&&(S.sea&&S.sea!=='rest'||S.wait>0||S.back>0||S.deal>0||S.fly>0||S.bowls&&S.bowls.some(b=>b.left>0)||S.path&&S.path.length>0)&&Math.hypot(me.x-S.x,me.z-S.z)<S.room+2.5)return true}return false},
    offer(){if(vista)return null;const d=A.data();
      for(const id in BURIED){const S=spots[id];if(S.up>=1&&!done(id)&&Math.hypot(me.x-S.chest.position.x,me.z-S.chest.position.z)<HIT+.2)return['Open the chest',()=>{S.chest.userData.open=true;A.B.find(id)}]}
      for(const id in LANDMARKS){const r=LANDMARKS[id],[x,z]=MARKS[r];if(d.regs[r].open&&Math.hypot(me.x-x,me.z-z)<SIZE[id].R+1.7)return['Look over the land',()=>look(id,r)]}
      for(const id in spots){const S=spots[id];if(!d.regs[S.reg].open||Math.hypot(me.x-S.x,me.z-S.z)>S.room+2.5)continue;
        if(BURIED[id]){if(!done(id)&&Math.hypot(me.x-S.tab[0],me.z-S.tab[1])<1.9)return['Read the stone',()=>A.B.read(id)];continue}
        // the nearest of them all has the button
        const c=S.chest&&!done(id)&&(!S.steps||S.at===S.steps.length-1)&&S.chest.position,all=[...c?[c]:[],...S.tab&&!S.solved?[{x:S.tab[0],z:S.tab[1]}]:[],...S.bells||[],...S.bowls||[],...S.shells||[],...S.mirrors||[],...S.stones||[],...S.box&&!done(id)?[{x:S.box[0],z:S.box[1]}]:[],...S.table&&!S.solved?[{x:S.table[0],z:S.table[1]}]:[]].sort((p,q)=>Math.hypot(me.x-p.x,me.z-p.z)-Math.hypot(me.x-q.x,me.z-q.z)),by=(p,r)=>p===all[0]&&Math.hypot(me.x-p.x,me.z-p.z)<r;
        if(id==='ch-t'&&c&&by(c,1.9)){const n=keys();return n<KEYS.length?['Try the chest',()=>({msg:n?`Three locks. You have ${n} of the 3 keys.`:'Three locks, and no key. The stone beside it knows where they went.',ms:3400})]:['Open the three locks',()=>{S.chest.userData.open=true;A.B.find(id)}]}
        if(id===HOME&&c&&by(c,1.9))return stray()?['Try the chest',()=>({msg:'It has no lock, only a dark lamp beside it. The stone knows where its light went.',ms:3800})]:['Open the chest',()=>{S.chest.userData.open=true;A.B.find(id)}];
        if(id==='ch-s'&&c&&by(c,1.9)){const n=embers();return n<3?['Try the chest',()=>({msg:n?`The ice is melting. You have ${n} of the 3 embers.`:'It is frozen shut. The stone beside it knows what melts this ice.',ms:3400})]:['Open the chest',()=>{S.chest.userData.open=true;A.B.find(id)}]}
        if(id==='ch-a'&&c&&by(c,1.9)){const n=VIEWS.filter(done).length;return n<VIEWS.length?['Try the chest',()=>({msg:n?`It is still shut. You have found ${n} of the 3 places.`:'It is shut. The book beside it is full of old pictures.',ms:3400})]:['Open the chest',()=>{S.chest.userData.open=true;A.B.find(id)}]}
        if(S.table&&!S.solved&&all[0].x===S.table[0]&&by(all[0],2.3))return S.wait||S.back||S.deal>0?null:[S.fresh?'Play with the snowman':'Your turn',()=>play(S)];
        if(S.box&&all[0]&&all[0].x!==S.tab[0]&&by(all[0],1.9)){const n=LETTERS.filter(done).length;return n<LETTERS.length?['Look at the letterbox',()=>({msg:n?`The chest waits for a name. You have ${n} of its 4 letters.`:'A chest that opens to a name, and a letterbox with no name on it. The board beside it knows more.',ms:3800})]:['Write the name',()=>{A.B.spell()}]}
        if(S.ball){if(stray()===id&&!S.fly&&Math.hypot(me.x-S.rest.x,me.z-S.rest.z)<2.3)return['Touch the light',()=>{S.fly=.001;A.hear('chime',3)}];continue}
        if(c&&by(c,1.9))return S.solved?['Open the chest',()=>{S.chest.userData.open=true;A.B.find(id)}]:['Try the chest',()=>({msg:id==='pz-g'?'It is shut. The stone beside it knows a song.':id==='pz-t'?'It is shut. The stone beside it tells about the shells.':id==='pz-l'?'It is shut, and the crystal over it is dark. The stone tells about the light.':id==='pz-d'?'It is shut. The key lies under the stones, in three pieces.':id==='pz-a'?'It is shut. The stone in front of the pages knows why.':id==='pz-s'?'It is shut. The snowman only opens it for somebody who beats him.':'It is shut. The stone beside it tells how to open it.',ms:3400})];
        if(all[0]&&S.tab&&all[0].x===S.tab[0]&&by(all[0],1.9)){if(S.shells&&S.sea!=='rest')return null;return S.shells&&S.read?['Listen to the shells',()=>sing(S)]:[id==='ch-a'?'Open the picture book':S.reg==='d'?'Read the board':'Read the stone',()=>{S.read=true;A.B.read(id,S.stones&&{rule:RULES[S.round][0],round:S.round,said:S.stones.filter(q=>q.heard).map(q=>[q.k,S.told.say[q.i]])})}]}
        if(S.shells&&S.sea==='go')for(const b of S.shells)if(by(b,2.1)&&!(S.order.indexOf(b.i)<S.at&&S.order.includes(b.i)))return['Touch the shell',()=>touch(S,b)];
        if(S.mirrors&&!S.solved&&!(S.wait>0))for(const b of S.mirrors)if(by(b,2.1))return['Turn the mirror',()=>turn(S,b)];
        if(S.stones&&!S.solved)for(const b of S.stones)if(by(b,1.9))return S.stones.every(q=>q.heard)?['Dig at the '+b.k+' stone',()=>dig(S,b)]:['Listen to the '+b.k+' stone',()=>listen(S,b)];
        if(S.bells)for(const b of S.bells)if(by(b,1.7))return['Ring the '+b.k+' chime',()=>ring(S,b)];
        if(S.bowls&&!S.solved)for(const b of S.bowls)if(!b.left&&by(b,1.9))return['Light the bowl',()=>light(S,b)];
        if(S.warm){if(!done(id)&&Math.hypot(me.x-S.x,me.z-S.z)<2)return['Dig in the snow',()=>{A.hear('lay',1);A.B.find(id)}];continue}
        if(!S.chest&&!done(id)&&Math.hypot(me.x-S.x,me.z-S.z)<3.4)return[id==='k3-t'?'Dig here':VIEWS.includes(id)?'Look at the view':'Look closer',()=>{A.B.find(id)}]}
      return null},
    // the same, when nothing else is there to do: a hole in the ground, for whoever has read the riddle. Right over the chest (over) it comes before a tree or a plant beside it
    digs(over){if(vista||me.jy||floor!==null)return null;for(const id in BURIED){const S=spots[id],[x,z]=BURIED[id];if(!S.up&&!done(id)&&knows(id)&&A.data().regs[S.reg].open&&Math.hypot(me.x-x,me.z-z)<(over?HIT:NEAR))return['Dig here',()=>digAt(S)]}return null},
    // no monster comes for a student who is at a puzzle
    get safe(){for(const id in spots){const S=spots[id];if(S.chest&&!S.gone&&Math.hypot(me.x-S.x,me.z-S.z)<S.room+1.5||S.up&&!done(id)&&Math.hypot(me.x-S.chest.position.x,me.z-S.chest.position.z)<5)return true}return!!vista},
    // is a spot at a puzzle? No monster has its home there
    at:(x,z,pad)=>Object.values(spots).some(S=>S.chest&&Math.hypot(x-S.x,z-S.z)<S.room+pad)||Object.values(BURIED).some(b=>Math.hypot(x-b[0],z-b[1])<2+pad),
    // a spot next to any of these places: no hidden chest there, or a student takes it for theirs
    by:(x,z,pad)=>Object.values(spots).some(S=>Math.hypot(x-S.x,z-S.z)<S.room+pad)||Object.values(BURIED).some(b=>Math.hypot(x-b[0],z-b[1])<2+pad),
    fires:()=>spots['pz-e']?spots['pz-e'].bowls.filter(b=>b.left>0).map(b=>[b.x,b.z]):[],
    // hidden: the chests of realm3d.html. free: whether the student walks about outside
    step(dt,now,hidden,free){spark.visible=false;hush=Math.max(0,hush-dt);
      for(const id in spots){const S=spots[id],D=Math.hypot(me.x-S.x,me.z-S.z);S.g.visible=D<95;if(S.spade)stepBuried(S,dt);if(D>70)continue;
        if(S.bells)for(let i=0;i<4;i++){const b=S.bells[i];b.t=Math.max(0,b.t-dt*.55);b.h.rotation.z=Math.sin(now*.011)*.3*b.t+Math.sin(now*.0013+i)*.02;if(b.m){const on=b.t>.35||!S.solved&&(A.data().song||[]).indexOf(b.k)<S.rung;b.m.material=b.mats[+on]}}
        if(S.steps)stepClimb(S,D,now);if(S.shells)stepShells(S,dt,D);if(S.mirrors)stepMirrors(S,dt);if(S.ball)stepStray(id,S,dt,now);if(S.lamp)S.lamp.visible=!stray();if(S.table)stepGame(S,dt,D);if(S.shards)stepFrozen(S,dt);if(S.slabs)stepPages(S,dt,D,now);if(S.warm)stepEmber(id,S,dt,now,D,free);if(S.stones)for(const b of S.stones){b.light.visible=!S.solved&&!b.heard;b.light.position.y=2.65+Math.sin(now*.002+b.i*1.7)*.08}
        if(S.bowls){let lit=0;for(const b of S.bowls){const u=b.b.userData;if(S.solved){if(!u.f.visible)u.lit(true);b.left=b.s}else if(b.left){b.left=Math.max(0,b.left-dt);if(!b.left){u.lit(false);S.out=(S.out||0)+1}}
            const k=S.solved?1:Math.min(1,.35+b.left/b.s*.75);u.f.visible=b.left>0;u.f.scale.setScalar(k);if(b.left)lit++}
          if(!lit&&S.out){if(S.out>1&&++S.miss%3===0)A.say(A.B.tip('pz-e'),5200);S.out=0}}}
      for(const id in trails){const T=trails[id];T.m.visible=!T.off&&A.data().regs[id.slice(-1)].open&&Math.hypot(me.x-T.x,me.z-T.z)<75}
      let h=null,hd=13;if(free)for(const q of hidden)if(q.out&&q.g.visible){const d=Math.hypot(q.x-me.x,q.z-me.z);if(d<hd){hd=d;h=q}}
      glint.visible=!!h;if(h){glint.position.set(h.x,h.g.position.y+1.02,h.z);glint.rotation.y=Math.atan2(A.camera.position.x-h.x,A.camera.position.z-h.z);const w=Math.sin(now*.0021);glint.scale.setScalar(Math.max(.01,w*w*w*w));glint.children.forEach((q,i)=>{q.rotation.z=i*Math.PI/2+now*.0004});
        if((humT-=dt)<0){humT=2.6;A.hear('hum',1-hd/13)}}else humT=0},
    // the floor under the student, over the ground: fl, or a step of a climb when their feet are on it or above it. What they fall from it goes into me.jy, so they stay where they are and come down
    climb(fl){let S=null;for(const id in CLIMBS){const q=spots[id];if(q&&q.steps){if(Math.hypot(me.x-q.x,me.z-q.z)<WAY+3)S=q;else q.at=-1}}
      if(Math.hypot(me.x-wasX,me.z-wasZ)>3)floor=eye=null;wasX=me.x;wasZ=me.z;   // traveled
      if(!S&&floor===null)return fl;const y=heightAt(me.x,me.z),feet=(floor??y+me.fl)+me.jy;let to=y+fl,at=-1;
      if(S&&!S.gone&&!me.rides&&A.data().regs[S.reg].open)S.steps.forEach((q,i)=>{if(q.y>to&&q.y<=feet+.15&&Math.hypot(me.x-q.x,me.z-q.z)<q.r+(i===S.at&&!me.jy?EDGE:0)){to=q.y;at=i}});
      if(floor===null&&at<0){if(S)S.at=-1;return fl}
      me.jy=Math.max(feet-to,me.jy>0?.001:0);if(me.jy<.02&&me.jv<=0&&at>=0)me.jy=0;
      if(wind)me.jv=Math.max(me.jv,-FLOAT);if(at>=0&&!me.jy&&at!==S.at)stand1(S,at);
      if(at<0&&me.jy<.02){floor=null;wind=false;if(S){if(S.at>=0&&!S.gone&&++S.falls%3===1)A.say('Watch for the small sparkle. It shows where the next step is.',4200);S.at=-1}return fl}
      if(floor===null)stood=y+fl;   // the first jump begins on the ground
      floor=to;if(at>=0&&!me.jy)stood=to;return to-y},
    // is a spot under the invisible steps? Bookshelves, which never make room for anything, stay away from there
    under:(x,z)=>Object.keys(CLIMBS).some(id=>Math.hypot(x-SPOTS[id].x,z-SPOTS[id].z)<SPOTS[id].room),
    get up(){return floor!==null},
    // how high classmates see the student: on the step they jumped off until they land on the next one (the jump itself is seen anyway), or where they are when they fall
    high(fl){return floor===null?fl:Math.min(stood,floor+me.jy)-heightAt(me.x,me.z)},
    // the height the camera goes by
    eye(y,dt){if(floor===null&&eye===null)return y;const to=y+Math.max(0,me.jy-1.2);eye=eye===null?to:eye+(to-eye)*(1-Math.exp(-dt*7));const e=eye;if(floor===null&&Math.abs(e-y)<.03)eye=null;return e},
    // the look over the land (from in front of the lantern tree, which is too tall to look past): moves the camera's place (to) and what it looks at (aim) and gives how much of that counts, 0 to 1
    view(dt,to,aim){const V=vista;this.seen=0;if(!V)return 0;V.t+=dt;if(V.t>=VISTA){vista=null;A.hold(false);document.body.classList.remove('vista');if(!done(V.id))A.B.find(V.id);return 0}
      const k=Math.min(1,V.t/EASE,(VISTA-V.t)/EASE),a=V.yaw+(V.t/VISTA-.5)*1.9,s=Math.sin(a),c=Math.cos(a),b=V.id==='lm-d'?-8:9;to.set(V.x-s*b,V.y+15,V.z-c*b);aim.set(V.x+s*34,V.y,V.z+c*34);return this.seen=k*k*(3-2*k)},
    // tests only
    spots,trails}
}
