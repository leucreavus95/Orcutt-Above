/* ================================================================
   ORCUTT ABOVE · THE REALM · the lantern people
   A peaceful folk with lanterns for heads. They camp around small fires all over the lands and never strike first
   (their camps in the 3D world: realm-campfolk.js; what a student does there: realm-camptalk.js).
   Here is what they are in a fight: the tall Lamplighter and the round Lampkeeper. Their models are models/lamplighter.glb and
   lampkeeper.glb, their moves renbattle/foe3d.js, the color of their light per land realm-foeskin.js.
   Loaded after realm-captains.js, whose tools it uses, and realm-craft.js.
   ================================================================ */
RL_MON.lamplighter={n:'Lamplighter',m:[.95,1.05,.9,104],sk:[rlSk('Wick Toss',{m:3.3,fx:[['burn',1,20]]}),rlSk('Lights Out',{cd:4,tg:'eA',m:1.3,fx:[['atkBreak',1,30]]})]};
RL_MON.lampkeeper={n:'Lampkeeper',m:[1.25,.9,1.15,92],sk:[rlSk('Rolling Lamp',{m:3.3}),rlSk('Hearth Glow',{cd:4,tg:'aA',fx:[['heal',10]]})]};
Object.assign(RL_MON3D,{lamplighter:{tall:236,view:[520,500,250,360]},lampkeeper:{tall:196,view:[520,460,260,320]}});
Object.assign(BH_RUN,{'m:lamplighter':[2.6,1.18],'m:lampkeeper':[2.5,1.02],'m:lampkeeper:roll':[4,4]});
RL_PART.lamplighter=RL_PART.lampkeeper='dust';
CAP_WAY.lampkeeper={run:['roll'],go:0,home:'rebound'};
// the light in their heads: its color, and the darker edge of a flame of it (the same lands as in realm-foeskin.js)
const LAMP_FIRE={g:['#ffc24a','#e8871a'],e:['#ff8a34','#d0380c'],t:['#4fdce6','#0f86b8'],l:['#ffe08a','#d99a1e'],d:['#bd86ff','#6a2cc0'],s:['#a8e4ff','#4c97d8'],a:['#ffb45a','#c8681a']};
const lampCol=u=>LAMP_FIRE[rlFoeSkin(u)]||LAMP_FIRE.g;
const lampLick=(p,size,[c,edge],o)=>{foePuff(p,size,{col:edge,pale:.1,...o});foePuff(p,size*.7,{col:c,pale:.6,...o})};

// Wick Toss: he plucks a flame out of his own lantern and throws it
async function lampToss(u,e){const q=fxSpot(e.t[0]),a=fxSpot(u.uid),d=fxDir(u),C=lampCol(u),lead=.98;if(!q||!a)return false;const m=a.m,k0=fxTone(C[0],.8);RlFig3d.move(u.uid,0,lead);
  // it burns in his palm, wherever his hand goes
  const palm=()=>{const p=fxHand(u.uid,d);return p&&{x:p.x,y:p.y+.07*m}},hid=t=>Math.min(1,Math.max(.12,Math.abs(t-.75)*12-.3));   // hid: about .75 s his hand is behind him, and the flame with it
  fxLater(.46,()=>fxAdd(lead-.46,0,(c,k)=>{const p=palm();if(!p)return;const g=Math.min(1,k*5)*hid(.46+k*(lead-.46));c.globalCompositeOperation='lighter';fxPic(c,FX_DOT[k0],p.x,p.y,.4*m*g,{a:.6});fxPic(c,FX_DOT[k0],p.x,p.y,.2*m*g,{a:1})}));
  for(let t=.48;t<lead-.02;t+=.03)if(hid(t)>.9)fxLater(t,()=>{const p=palm();if(p)lampLick({x:p.x+vR(-.02,.02)*m,y:p.y},vR(.11,.16)*m,C,{vy:-.4*m,life:.14})});
  await rlbDelay(lead*1000);const p=palm()||{x:a.x+d*.4*m,y:a.y-.8*m},b=fxAt(q,d,-.06,.6),fly=.3;let owed=0;
  fxAdd(fly,0,(c,k,dt)=>{const x=fxMix(p,b,k);x.y-=.32*m*4*k*(1-k);c.globalCompositeOperation='lighter';fxPic(c,FX_DOT[k0],x.x,x.y,.55*m,{a:.9});fxPic(c,FX_DOT[k0],x.x,x.y,.26*m,{a:1});owed+=dt*80;while(owed>1){owed--;lampLick({x:x.x+vR(-.04,.04)*m,y:x.y+vR(-.04,.04)*m},vR(.12,.22)*m,C,{vy:-.35*m,life:vR(.18,.34)})}});
  await rlbDelay(fly*1000);const n=q.m;foeBlast(b,11,n,1.7,C[0]);RlFig3d.knock(q.uid);rlbShake(false);
  // three small flames stay on him a moment
  for(let i=0;i<3;i++){const x=(i-1)*.24*n,y=(.35+.22*(i%2))*n;for(let t=.05+i*.05;t<.85;t+=.055)fxLater(t,()=>lampLick({x:q.x+x+vR(-.02,.02)*n,y:q.y-y},vR(.12,.2)*n*(1.15-t*.8),C,{vy:-.6*n,life:.34}))}
  await rlbDelay(70);return true}
// Lights Out: his lantern swells and flashes, and everyone in front of him sees only stars
async function lampFlare(u,e){const T=foeAims(e),a=fxSpot(u.uid),d=fxDir(u),C=lampCol(u),lead=1.02,k0=fxTone(C[0],.85);if(!T.length||!a)return false;const m=a.m;RlFig3d.move(u.uid,1,lead);
  // light streams into the lantern
  for(let t=.3;t<lead-.12;t+=.03)fxLater(t,()=>{const h=fxHand(u.uid,d,true);if(!h)return;const w=vR(0,6.283),r=vR(.6,1)*m,s=vR(.07,.13)*m,o={x:h.x+Math.cos(w)*r,y:h.y+Math.sin(w)*r*.8};fxAdd(.24,0,(c,k)=>{const g=fxHand(u.uid,d,true)||h,x=fxMix(o,g,k*k);c.globalCompositeOperation='lighter';fxPic(c,FX_DOT[k0],x.x,x.y,s,{a:Math.min(1,k*5)*.9})})});
  await rlbDelay(lead*1000);const h=fxHand(u.uid,d,true)||{x:a.x,y:a.y-1.2*m};fxGlow(k0,h,3.4*m,.42);fxGlow(k0,h,1.5*m,.55);rlbShake(false);await rlbDelay(90);
  T.forEach((q,i)=>fxLater(i*.05,()=>{const n=q.m,z={x:q.x,y:q.y-.82*n};fxGlow(k0,z,1.5*n,.3);RlFig3d.knock(q.uid);
    // sparks circle around his head
    for(let j=0;j<5;j++){const w0=j/5*6.283;fxAdd(.95,.06,(c,k)=>{const w=w0+k*5.5;c.globalCompositeOperation='lighter';fxPic(c,FX_DOT[k0],z.x+Math.cos(w)*.4*n,z.y-.16*n+Math.sin(w)*.12*n,(.13+.05*Math.sin(k*30+j))*n,{a:Math.min(1,k*8,(1-k)*3)})})}}));
  await rlbDelay(280);return true}
// Rolling Lamp: he comes in as a ball, bumps the target and bounces off it all the way home
async function lampRoll(u,e){const W=CAP_WAY.lampkeeper,C=lampCol(u),R=await fxRunIn(u,e.t[0],0,{reach:1,own:true,lead:.14,early:.1,after:.03,run:'roll',flow:true,sets:time=>{
    // he bumps the target as he gets there: the blow takes over at 250 degrees of a turn, so the roll (a turn every .5 s) goes just fast enough to be there by then
    const s=time-.1,n=Math.max(0,Math.round(s/.5-.69));RlFig3d.loop(u.uid,'roll',(n+.69)*.5/s);RlFig3d.wayIn(u.uid,W.run[0],rlFoeSkin(u),time)}});if(!R)return false;
  const{q,d}=R,m=q.m,p=fxAt(q,d,-.25,.5);foeBlast(p,8,m,1.6,C[0]);vfxPuff(p,8,m);RlFig3d.knock(q.uid);foeDust({x:p.x,y:q.y},.7*m);foeStones(q,4,m,{size:[.05,.09]});rlbShake(true);R.home();await rlbDelay(110);return true}
// Hearth Glow: his light grows warm and wide, and his friends feel better
async function lampHearth(u,e){const T=foeAims(e),C=lampCol(u),a=await capCast(u,.95,1);if(!a)return false;const m=a.m,h=fxHand(u.uid,fxDir(u),true)||{x:a.x,y:a.y-.8*m},k0=fxTone(C[0],.6);
  fxGlow(k0,h,2.6*m,.8);fxRing(a,2.6,.8,C[0],m);capCheer(T,C[0]);await rlbDelay(420);return true}
Object.assign(RL_ARENA,{'m:lamplighter':[lampToss,lampFlare,foeCata],'m:lampkeeper':[lampRoll,lampHearth,foeCata]});
