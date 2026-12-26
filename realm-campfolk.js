/* ================================================================
   THE LANTERN PEOPLE'S CAMPS in the 3D world (Albert, Dec 25, 2026:
   "neutral monsters ... a new humanoid race living on the islands. They
   are just existing and will not attack students first ... literal
   temporary camps, sitting or standing around a temporary campfire ...
   students will see all members of the camp", 1 to 4 of them).
   Used by realm3d.html. What is said and paid there: realm-camptalk.js.
     One or two camps stand in every open land. After STAY seconds a camp packs up and stands somewhere else, with other people.
     Place, people and kind come from the day and the clock everybody shares, so a class sees the same camps. No server is needed.
     kinds   story   they know where a hidden chest is
             thief   look the same, but something stolen lies half under their blanket
             duel    a banner and a straw target: a friendly match
   A camp this student has beaten is gone for them (D.lamps.b) until it stands somewhere else.
   ================================================================ */
// x, z in metres: dry, flat ground 9 to 26 m from a road, 8 m or more from the race rings' lines (realm-racing.js) and finds, away from houses,
// monster camps, and the meadows and ways of roaming bosses and monsters.
// Trees and rocks keep off (ROOM). A land with four places has two camps, each with every second place
export const PLACES={g:[[-127,133],[-185,124]],e:[[52,144],[83,109],[11,108],[126,94]],t:[[-68,6],[-124,24]],l:[[163,-50],[174,44],[211,-36],[120,-68]],
  d:[[-175,-128]],s:[[-20,-221],[75,-158]],a:[[53,-32]]};
export const ROOM=4.8,STAY=1500;
// how often each kind comes. New students meet the storytellers first
const KINDS={g:[['story',1]],e:[['story',.6],['duel',.4]],any:[['story',.5],['duel',.25],['thief',.25]]},NEAR=80,GONE=95;
// what the thieves took, and what honest people have under their blanket: [model, its size, how wide and how high the blanket lies over it, its color]
const TAKEN=[['maze-t-bell',1.05,.48,.93,'#ffb63c'],['camp-globe',.44,.37,1.04]],OWN=[['camp-pumpkin',1.25,.49,.84],['camp-barrel',.74,.48,.86]];

// who camps at place i of land r in stay T: always the same answer for everybody
export function campOf(r,i,T,seed){const L=PLACES[r].filter((_,k)=>PLACES[r].length<4||k%2===i),rnd=seed('lamps'+r+i+'/'+T),[x,z]=L[((T%L.length)+L.length)%L.length];let k=rnd(),kind='story';for(const[n,s]of KINDS[r]||KINDS.any){if(k<s){kind=n;break}k-=s}
  const n=kind==='thief'?2+(rnd()*3|0):1+(rnd()*4|0),who=Array.from({length:n},(_,j)=>j?rnd()<.5?'lamplighter':'lampkeeper':rnd()<.65?'lamplighter':'lampkeeper');
  return{key:r+i,r,T,x,z,kind,who,item:rnd()*2|0,turn:rnd()}}

export function makeCampfolk(A){
  const{THREE,scene,me,prop,propMat,heightAt}=A,all=[];
  for(const r in PLACES)for(let i=0;i<(PLACES[r].length>3?2:1);i++)all.push({r,i,C:null,g:null});
  const stay=S=>Math.floor((A.now()+S.i*STAY/2)/STAY),mine=()=>A.data().lamps||{},beaten=C=>(mine().b||{})[C.key]===C.T,told=C=>(mine().s||{})[C.key]===C.T;
  const CLOTH={g:'#7d4a86',e:'#3f6f8c',t:'#a8503c',l:'#4a5f9e',d:'#8a6a3a',s:'#a04848',a:'#4d7a5a'},mats={};
  function stand(g,name,x,z,rot,o={}){const q=new THREE.Group();A.lean(q,x,z,rot);q.position.set(x,heightAt(x,z)+(o.y||0),z);q.scale.setScalar(o.s||1);g.add(q);prop(name,m=>{if(m)for(const k in m)if(k!=='map'){const b=new THREE.Mesh(m[k],propMat(name,m,k==='cloth'?o.cloth:o.tint));b.castShadow=b.receiveShadow=true;q.add(b)}});return q}
  /* a woven blanket thrown over something. Its shape (DRAPE) fell once over a round post .45 m wide and .85 m high in a cloth test, pushed to one side, so
     whoever walks round it sees what is under it. 23 x 23 points, x y z as 16 bits from -1.4 to 1.4 m */
  let gDrape=null;const drape=()=>{if(gDrape)return gDrape;const N=22,u=new Uint16Array(Uint8Array.from(atob(DRAPE),c=>c.charCodeAt(0)).buffer),P=new Float32Array(u.length),X=[],U=[];for(let i=0;i<u.length;i++)P[i]=u[i]/65535*2.8-1.4;
    for(let i=0;i<=N;i++)for(let j=0;j<=N;j++){U.push(i/N,j/N);if(i<N&&j<N){const q=i*(N+1)+j;X.push(q,q+1,q+N+1,q+1,q+N+2,q+N+1)}}
    gDrape=new THREE.BufferGeometry();gDrape.setAttribute('position',new THREE.BufferAttribute(P,3));gDrape.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));gDrape.setIndex(X);gDrape.computeVertexNormals();return gDrape};
  // its cloth: the color of the land, woven, with bands across both ends
  const cloth=col=>mats[col]||(mats[col]=(()=>{const c=document.createElement('canvas'),n=c.width=c.height=128,x=c.getContext('2d');x.fillStyle=col;x.fillRect(0,0,n,n);
    for(const[y,h,k]of[[8,5,'#e6d6b0'],[17,9,'#2b2a33'],[20,3,'#e6d6b0'],[30,3,'#e6d6b0'],[93,3,'#e6d6b0'],[102,9,'#2b2a33'],[105,3,'#e6d6b0'],[115,5,'#e6d6b0']]){x.globalAlpha=.85;x.fillStyle=k;x.fillRect(0,y,n,h)}
    for(let i=0;i<n;i+=2){x.globalAlpha=.1;x.fillStyle='#000';x.fillRect(i,0,1,n);x.fillStyle='#fff';x.fillRect(0,i,n,1)}const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;return A.seeThrough(new THREE.MeshLambertMaterial({map:t,side:THREE.DoubleSide}))})());
  function blanket(g,x,z,rot,r,h,col){const m=new THREE.Mesh(drape(),cloth(col));A.lean(m,x,z,rot);m.position.set(x,heightAt(x,z),z);m.scale.set(r/.45,h/.85,r/.45);m.castShadow=m.receiveShadow=true;g.add(m);return m}

  // puts a camp up. People sit and stand on the far side of the fire, so whoever comes from the road sees them all
  function pitch(S,C){const g=S.g=new THREE.Group(),{x,z}=C,road=A.toRoad(x,z),at=(a,d)=>[x+Math.sin(road+a)*d,z+Math.cos(road+a)*d];S.C=C;S.solid=[];S.folk=[];S.road=road;scene.add(g);
    const solid=(p,r)=>S.solid.push(A.solidC(p[0],p[1],r));stand(g,'campfire',x,z,C.turn*6,{y:-.03});S.fire=A.makeFire(.42,1.15);S.fire.position.set(x,heightAt(x,z)+.1,z);g.add(S.fire);solid([x,z],.55);
    const back=Math.PI,n=C.who.length,L=[[0],[-.62,.62],[-1.1,0,1.1],[-1.55,-.52,.52,1.55]][n-1];
    // their things
    let p=at(back+(n%2?.5:0),4.1);stand(g,'tent',...p,Math.atan2(x-p[0],z-p[1]),{s:.92});solid(p,1.15);
    p=at(back-1.02,3.5);stand(g,'camp-sack',...p,C.turn*5,{s:.95});solid(p,.4);
    if(C.kind==='duel'){p=at(back+1.35,3.4);stand(g,'camp-target',...p,Math.atan2(x-p[0],z-p[1]));solid(p,.45);p=at(back+.98,3.9);stand(g,'pc-banner',...p,Math.atan2(x-p[0],z-p[1]),{s:.54,cloth:CLOTH[C.r]});solid(p,.3)}
    else{const[name,s,wide,high,tint]=(C.kind==='thief'?TAKEN:OWN)[C.item];p=at(back+1.4,3.1);const turn=road+back+1.4+(C.turn<.5?1:-1)*1.2;S.thing=[stand(g,name,...p,turn,{s,tint}),blanket(g,...p,turn,wide,high,CLOTH[C.r])];solid(p,.5)}
    // the people. do: what each does while nothing happens
    C.who.forEach((id,j)=>{const a=back+L[j],up=C.kind==='duel'?j%2===0:n>1&&j===n-1,q=at(a,up?1.95:1.72),h=A.figure(1.6);h.position.set(q[0],heightAt(...q),q[1]);g.add(h);solid(q,.36);
      const F={id,g:h,x:q[0],z:q[1],face:Math.atan2(x-q[0],z-q[1]),rest:up?j%3===0&&C.kind==='duel'?'pose':'warm':'sit',late:(j*1.7+C.turn*3)%5};F.near=F.rest==='pose';S.folk.push(F);A.enemyModel(h,{id},1.6,C.r)})}
  function strike(S){if(!S.g)return;scene.remove(S.g);S.solid.forEach(A.dropSolid);S.g.traverse(o=>{if(o.isSkinnedMesh)o.skeleton.dispose()});S.g=S.C=null}
  // a beaten camp: the people are gone and the fire is out. What thieves had under their blanket went home with the student (its solid is the last one before the people's)
  function leave(S){for(const F of S.folk)S.g.remove(F.g);S.fire.visible=false;S.empty=true;S.solid.slice(-S.folk.length).forEach(A.dropSolid);S.solid.length-=S.folk.length;S.folk=[];if(S.C.kind==='thief'){S.thing.forEach(m=>S.g.remove(m));A.dropSolid(S.solid.pop())}}

  // the nearest hidden chest of this land, for a storyteller's hint: which way it is, and about how many steps
  const WAYS=['north','northeast','east','southeast','south','southwest','west','northwest'];
  function hint(C){let b=null,d=1e9;for(const h of A.hidden){if(h.r!==C.r||!h.out)continue;const l=Math.hypot(h.x-C.x,h.z-C.z);if(l<d){d=l;b=h}}
    return b&&{way:WAYS[Math.round(Math.atan2(b.x-C.x,C.z-b.z)/(Math.PI/4)+8)%8],steps:Math.max(10,Math.round(d/.75/10)*10)}}
  const close=()=>{for(const S of all)if(S.g&&!S.empty&&Math.hypot(me.x-S.C.x,me.z-S.C.z)<4.2)return S;return null};

  return{
    PLACES,all,
    // before the trees stand
    reserve(){for(const r in PLACES)for(const[x,z]of PLACES[r])A.room(x,z,ROOM)},
    // the F button at a camp
    use(){const S=close();if(!S)return null;const C=S.C;return[C.kind==='duel'?'Meet the duelists':'Greet the campers',()=>A.B.lamps({key:C.key,T:C.T,reg:C.r,kind:C.kind,who:C.who,item:C.item,lv:A.lv(C.r,C.x,C.z),hint:C.kind==='story'?hint(C):null,sit:()=>A.sit(Math.atan2(C.x-me.x,C.z-me.z))})]},
    get safe(){const S=close();return!!S},
    // is a spot at a place of theirs, camp or not? No monster has its home there
    at:(x,z,pad)=>all.some(S=>PLACES[S.r].some(([u,w])=>Math.hypot(x-u,z-w)<ROOM+pad)),
    fires:()=>all.filter(S=>S.g&&S.fire.visible).map(S=>[S.C.x,S.C.z]),
    hide(){for(const S of all)if(S.g)S.g.visible=false},
    step(dt,now){
      for(const S of all){const T=stay(S);let C=S.C;
        if(!C||C.T!==T){const N=campOf(S.r,S.i,T,A.seed);
          // nobody sees a camp go or come: it changes when the student is far away. Until then the old one stays
          if(C){const d=Math.hypot(me.x-C.x,me.z-C.z),e=Math.hypot(me.x-N.x,me.z-N.z);if(d<GONE*.7||e<GONE*.5&&N.x!==C.x)continue;strike(S)}C=N}
        const D=Math.hypot(me.x-C.x,me.z-C.z),open=A.data().regs[S.r].open;
        if(!S.g){if(D<NEAR&&open&&!(beaten(C)&&!S.C)){S.empty=false;pitch(S,C)}else continue}
        else if(D>GONE||!open){strike(S);continue}
        S.g.visible=true;if(!S.empty&&beaten(C))leave(S);if(S.empty)continue;
        for(const F of S.folk){const M=F.g.userData.model;if(!M)continue;const lead=F===S.folk[0];
          if(!F.on){F.on=true;A.modelAnim(M,F.rest,1);M.cur.time=F.late;M.yaw=F.face}
          let want=F.face,clip=F.rest;if(lead&&told(C)&&C.kind!=='duel'&&F.rest==='sit')clip='tell';
          // whoever only stands there looks at the student who comes
          if(F.near&&D<6)want=Math.atan2(me.x-F.x,me.z-F.z);
          if(M.cur!==M.A[clip])A.modelAnim(M,clip,1);const w=Math.atan2(Math.sin(want-M.yaw),Math.cos(want-M.yaw));M.yaw+=w*Math.min(1,dt*2.5);A.modelTurn(M,dt);if(D<55)M.mx.update(dt)}}},
    // tests only: puts any camp at a place now
    show(r,i,o){const S=all.find(q=>q.r===r&&q.i===i);strike(S);pitch(S,{...campOf(r,i,stay(S),A.seed),...o});S.empty=false;return S.C}
  }}
const DRAPE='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';
