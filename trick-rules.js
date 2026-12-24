/* The rules of Trick School: how the student moves, what the tricks do, and the levels. Nothing here draws.
   One tile is 1. x goes right, y goes up, the floor is at y 3 and the ceiling at y 10.65. A student's place is the middle of the feet.
   A level is a floor with holes and a list of things. Every thing has a script: [when, dx, dy, seconds, how, more]. When it is time, it moves by dx, dy.
   when: a number (so many seconds later), [x0, x1] or [x0, x1, y0, y1] (the student is there), {air:[...]} (there and off the floor), {top:1} (stands on it), or 'name' (something else gave that sign). */
export const W=20,H=11,FL=3,CE=10.65,ME={w:.5,h:1.36,run:5.6,jump:10.9,g:27,fall:17,spring:17},TRIES=18,PTS={door:100,first:50,star:25,left:20},PER=5;
const HW=ME.w/2,HAIR=.65,drop=[0,-13,.6,'in'],has=(p,k)=>p&&p.has(k);

/* ---------- things. x is the left edge, y the top of a floor or the bottom of anything else ---------- */
const go=s=>s.map(a=>{const[on,dx=0,dy=0,t=0,e='io',o={}]=a;return{on,dx,dy,t,e,...o}});
const fl=(x,w,...s)=>({k:'floor',x,y:-1.5,w,h:FL+1.5,solid:1,s:go(s)}),                       // a piece of the floor that looks like all the rest
  pl=(x,top,w,...s)=>({k:'plat',x,y:top-.5,w,h:.5,solid:1,s:go(s)}),
  bx=(k,x,y,w,h,...s)=>({k,x,y,w,h,solid:1,s:go(s)}),
  tk=(x,w,...s)=>({k:'pencils',x,y:FL,w,h:.62,hurt:1,s:go(s)}),                                // pencils, points up
  hid=(x,w,...s)=>({...tk(x,w,...s),y:FL-.8,hidden:1}),                                       // the same, waiting in the floor
  tc=(x,w,y,...s)=>({k:'pencils',x,y:y-.62,w,h:.62,hurt:1,down:1,s:go(s)}),                     // points down, y is the ceiling they hang from
  ba=(x,y,r,...s)=>({k:'ball',x:x-r,y:y-r,w:r*2,h:r*2,r,hurt:1,s:go(s)}),
  sp=(x,...s)=>({k:'spring',x,y:FL,w:1.4,h:.42,solid:1,spring:1,s:go(s)}),
  fx=(k,...s)=>({k:'fx',x:0,y:-9,w:0,h:0,fx:k,s:go(s)}),
  fake=(x,y,...s)=>({k:'fake',x:x-.5,y,w:1,h:1.9,s:go(s)}),
  slime=(...s)=>({k:'slime',x:1,y:-9.3,w:W-2,h:9,hurt:1,s:go(s)});
const up=[0,.8,.12],near=(x,d=.8)=>[x-d,19];
// how a level looks, what it is called, and what is in it. v picks one of its tricks
const L=(n,v,f,o={})=>({n,v,f,...o});

export const PLACES=[
{id:'hall',n:'The Hallway',say:'Just walk to the door. What could go wrong?',levels:[
  L('Nothing strange here',3,v=>({things:v===0?[fl(8.6,2.6,[near(8.6,.7),...drop])]:v===1?[fl(13.4,2.6,[near(13.4,.6),...drop])]:[fl(5,2.4,[near(5),...drop]),fl(12.6,2.4,[near(12.6,.6),...drop])],star:[11.6,4.6],signs:[[4,'This way']]})),
  L('One little hole',3,v=>({pits:[[8,2]],things:v===0?[fl(10,1.6,[{air:[7.6,12]},...drop])]:v===1?[fl(6.3,1.7,[near(6.3,.9),...drop])]:[fl(10,1.5,[{air:[7.6,12]},...drop]),fl(14.2,2,[near(14.2),...drop])],star:[9,5.2],signs:[[5.4,'Easy jump']]})),
  L('The hole is lonely',2,v=>{const q=v===0?[[{air:[7.2,12]},2.3,0,.35]]:[[near(6,0),-3,0,.38],[{air:[1,14]},2.6,0,.4]];return{pits:[[9,2]],things:[fl(-3,12,...q),fl(11,11.5,...q)],free:[[1,18]],star:[v?14.5:14,4.3]}}),
  L('Stepping stones',2,v=>({pits:[[4.5,11]],things:v===0?[pl(5.9,3,1.7),pl(9.2,3,1.6,[{air:[6.4,10.4]},1.3,0,.3]),pl(12.7,3,1.7,[{top:1}],[.35,...drop])]:[pl(5.9,3,1.6,[{top:1}],[.45,...drop]),pl(9.3,3,1.6,[{top:1}],[.45,...drop]),pl(12.7,3,1.6,[{air:[9.4,14]},0,1.5,.35])],star:[10.2,5.3]})),
  L('The door is shy',2,v=>v===0?{things:[fl(8.6,2.5,['door'],[[8,11.8],...drop])],doorS:[[[15.2,19],-14.4,0,.6,'io',{say:'door'}]],star:[17.6,4.2]}:{things:[fl(12.6,2.4,['back'],[near(12.6,.5),...drop])],pits:[[5.6,1.8]],doorS:[[[14.6,19],-13.6,0,.55],[[1,7.6],13.6,0,.7,'io',{say:'back'}]],star:[17.6,4.2]})]},
{id:'lockers',n:'The Locker Room',say:'Mind the pencils. They mind you.',levels:[
  L('Sharp pencils',3,v=>({things:v===0?[tk(7,1.2),hid(8.5,1.1,[{air:[6.2,10]},...up])]:v===1?[tk(7,1.2),hid(5.2,1.5,[near(5.2,.7),...up])]:[tk(7,1.2),hid(8.5,1,[{air:[6.2,10]},...up]),hid(12.6,1.4,[near(12.6,.7),...up])],star:[8.2,5.3]})),
  L('Pencils can walk',2,v=>({things:v===0?[tk(8.6,1.2,[{air:[6.6,12]},2.7,0,.35],[near(12.2,0),-1.2,0,.4])]:[tk(12.4,1.2,[near(6,0),-14.5,0,2,'lin']),hid(13.4,1.3,[near(13.4,.7),...up])],star:[13,4.8]})),
  L('Falling lockers',2,v=>({things:v===0?[bx('locker',8,10.75,1.4,1.7,[near(8,1),0,-7.75,.3,'in']),bx('locker',11,10.75,1.4,1.7,[{air:[8,12.6]},0,-7.75,.45,'in'])]:[bx('locker',7.6,1.15,1.5,1.8,[[7.3,19],0,6.6,.55,'in']),bx('locker',12,10.75,1.4,1.7,[near(12,.4),0,-7.75,.24,'in'])],star:[14.4,4.4]})),
  L('The ceiling is tired',2,v=>({things:[bx('ceil',3,CE,16,6,[near(4.4,0),0,-5.55,v?4.4:3.6,'lin']),tc(3,16,CE,[near(4.4,0),0,-5.55,v?4.4:3.6,'lin']),...(v===0?[]:[bx('locker',10.5,1.85,1.1,1.1,[near(10.5,1.7),0,1,.12])])],pits:v===0?[[9,2.2]]:[],star:[6.4,4.2]})),
  L('Which door?',2,v=>v===0?{things:[fake(17.4,3,[[16.2,19],0,0,.4,'io',{say:'fake'}]),hid(9.6,1.6,['fake'],[[1,12.4],...up])],door:[3.4,1],doorS:[['fake',0,2,.4]],star:[13.4,4.4]}:{things:[fake(10,3,[[9,19],0,0,.4]),fake(17.4,3,[[16.2,19],0,0,.4,'io',{say:'fake'}]),bx('locker',14.6,10.75,1.4,1.7,['fake'],[[14.2,16.4],0,-7.75,.26,'in'])],door:[12.6,10.85],doorS:[['fake',0,-7.85,.5,'in']],star:[5.6,5]})]},
{id:'gym',n:'The Gym',say:'Coach says: catch!',levels:[
  L('Bouncing ball',2,v=>({things:v===0?[ba(21,3.6,.6,[near(5,0),-24,0,3.3,'lin']),ba(23,5.35,.55,[near(5,0),-26,0,3.5,'lin']),ba(25.4,3.6,.6,[near(5,0),-29,0,4,'lin'])]:[ba(-2,3.6,.6,[near(7,0),25,0,3.1,'lin']),ba(23,3.6,.6,[near(9,0),-26,0,3.6,'lin'])],pits:v?[[14,2]]:[],star:[10,5.4]})),
  L('The big eraser',3,v=>({pits:[[6,5.4]],things:v===0?[sp(4.2,[{air:[3,6.4,4.2,9]},1,0,.2]),hid(11.6,1.3,[{air:[8,13]},...up])]:v===1?[sp(4.2,[[3.1,4,2.9,3.2],-1.5,0,.14]),fl(11.4,1.6,[{air:[9.4,13]},...drop])]:[sp(4.2),bx('locker',11.9,10.75,1.4,1.7,[{air:[8.4,13.6]},0,-7.75,.42,'in']),hid(14.6,1.1,[near(14.6,.9),...up])],star:[8.6,8]})),
  L('Raining balls',2,v=>({things:[5.4,8,10.6,13.2].map((x,i)=>ba(x,10.7,.5,[near(x,v?[1.1,2.4,.5,2][i]:[1.5,.6,2.2,1][i]),0,-7.85,.42,'in'],[0,0,3.4,.42,'out'],[0,0,-3.4,.42,'in',{back:1}])),star:[9.3,4.2]})),
  L('The really big one',2,v=>v===0?{pits:[[12.6,1.9]],things:[bx('bench',8.4,3,1.2,.9),ba(-2.4,4.5,1.5,[near(5,0),25,0,4.7,'lin']),fl(14.5,1.2,[{air:[11.6,16]},...drop])],star:[9,5.4]}:{pits:[[8.6,1.9]],things:[pl(8.6,1.1,1.9),ba(22,4.5,1.5,[near(6,0),-26,0,4,'lin'],[2.4,26,0,3.6,'lin'])],star:[9.5,2]}),
  L('Bounce to the top',2,v=>({pits:[[7.4,5.4]],blocks:[[15.2,3,3.8,3.8]],door:[17.6,6.8],things:v===0?[sp(5.4),sp(13,[{air:[8,14.6]},-.2,0,.2],[{air:[13,16,4.4,10]},0,0,0]),hid(15.2,1.2,[{air:[13,17,4.5,10]},0,4.6,.2])]:[sp(5.4),sp(12.9),ba(20.2,7.4,.6,[{air:[13,17,4.6,10]},-24,0,3.2,'lin'])],star:[10,8]}))]},
{id:'library',n:'The Library',say:'Shh. The books are listening.',levels:[
  L('Heavy books',2,v=>({things:[6,9.8,13.6].map((x,i)=>bx('book',x,6.6,1.9,3.3,[v?[.05,1.36,.5][i]:[.55,.25,1.7][i]],[0,0,-3.5,.2,'in'],[.4,0,3.5,.55],[v&&i===1?.25:.7,0,0,0,'io',{back:1}])),star:[8.85,4.2]})),
  L('The bookshelf is coming',2,v=>({pits:v?[[6.6,1.9],[12.8,2]]:[[7,2.2],[12.4,2.2]],things:[bx('shelf',-6.2,3,3.4,7,[near(3.2,0),19,0,v?4.3:4.6,'lin']),...(v?[pl(9.6,4.2,1.4,[near(9.4,1.2),0,-.7,.3])]:[fl(9.2,1.5,[near(9.2,-.6)],[.25,...drop])])],start:2.6,star:[10.4,5.3]})),
  L('Book stairs',2,v=>({pits:[[3.8,9.2]],blocks:[[13,3,6,3.9]],door:[17.6,6.9],things:v===0?[pl(4.8,4.3,1.7),pl(7.7,5.6,1.7,[{air:[5,9]},1.1,0,.25],[{top:1}],[.5,...drop]),pl(10.4,6.9,1.4)]:[pl(4.8,4.3,1.6,[{top:1}],[.5,...drop]),pl(7.6,5.6,1.6,[{top:1}],[.5,...drop]),pl(10.4,7.9,1.5,[{air:[7.6,12]},0,-1.2,.3])],star:[11.1,8.6]})),
  L('No jumping',2,v=>({things:v===0?[tk(6,1.6,[near(6,.9),0,-.9,.15],[{air:[4,9]},0,1.9,.1]),tk(10.4,1.6,[near(10.4,.9),0,-.9,.15],[{air:[9,13]},0,1.9,.1]),bx('book',12.6,10.75,3,2.2,[{air:[12,16]},0,-7.75,.25,'in'])]:[pl(6.4,-.4,2.4,[near(6.4,.8),0,3.4,.13]),pl(11.6,-.4,2.4,[near(11.6,.8),0,3.4,.13]),bx('book',6.4,10.75,2.4,2.2,[{air:[4,10]},0,-5.25,.22,'in']),bx('book',11.6,10.75,2.4,2.2,[{air:[10,15]},0,-5.25,.22,'in'])],pits:v?[[6.4,2.4],[11.6,2.4]]:[],star:[v?15.6:9,3.8],signs:[[3.8,'No jumping. Trust me']]})),
  L('Read the signs',2,v=>v===0?{things:[fl(5.8,2.1,[near(5.8,.7),...drop]),fl(11.8,2.1,[near(11.8,.7)],[1.5]),hid(11.6,2.6,[{air:[9.8,14]},...up],[.9,0,-.8,.2,'io',{back:2}])],star:[9,4.2],signs:[[4,'This floor is fine'],[10.2,'This floor is broken']]}:{pits:[[9,2]],things:[hid(11,2,[{air:[8,13]},...up]),pl(9,2.2,2,[near(8.6,0)]),hid(5.4,1.4,[near(5.4,.7),...up])],star:[10,2.9],signs:[[4,'No pencils here'],[7.9,'Deep hole! Jump!']]})]},
{id:'lab',n:'The Science Lab',say:'Who mixed up the juice?',levels:[
  L('Opposite juice',2,v=>({pits:[[9,1.9]],things:v===0?[fx('rev',[near(6,0)]),tk(14,1.1)]:[fx('rev',[near(6,0)],[near(11.4,0),0,0,0,'io',{off:1}],[near(14,0)]),hid(14.6,1.1,[near(14.6,1.2),...up])],star:[12.4,4.4],signs:[[4,'Free juice']]})),
  L('Moon shoes',2,v=>({pits:[[7,4.4]],things:v===0?[fx('moon',[near(1,0)]),tc(4,12,CE),hid(12,1.2,[{air:[8,14]},...up])]:[fx('moon',[near(1,0)],[near(13,0),0,0,0,'io',{off:1}]),tc(5,7,8.4),tk(14.4,1.3)],star:[9.2,6.2],signs:[[4,'Moon shoes. Jump softly']]})),
  L('Now you see me',2,v=>({pits:[[4.4,11.4]],things:[5.7,8.4,11.1,13.6].map((x,i)=>({...pl(x,3+[0,.5,.3,0][i],1.6,[v?i*.35:i%2*.9],[v?1.3:.9,0,0,0,'io',{gone:1}],[v?.8:.9,0,0,0,'io',{back:v?1:1,here:1}]),blink:1})),star:[9.2,5.6]})),
  L('The glass bridge',2,v=>({pits:[[5,9.6]],things:v===0?[{...pl(5,3,3.4),ghost:1},{...pl(10,3,4.6),ghost:1}]:[{...pl(5.6,3.8,2),ghost:1},{...pl(8.9,4.6,2),ghost:1},{...pl(12.1,3.4,1.6),ghost:1}],star:[v?9.9:9.2,v?5.6:5],signs:[[3.6,'There is a bridge. Honest']]})),
  L('The slime is rising',2,v=>({pits:[[4.6,14.4]],door:[17.3,8],blocks:[[15.8,7.5,3.2,.5]],things:[slime([near(3.4,0),0,7.6,v?9:9.5,'lin']),pl(5.6,4.2,2),pl(8.8,5.4,1.9,...(v?[[{top:1}],[.4,...drop]]:[[{air:[6,9.6,4.3,9]},.9,0,.25]])),...(v?[pl(5.4,6.8,2),pl(9.4,7.6,1.8),pl(12.6,8,1.7,[{air:[9.6,13]},0,-.9,.3])]:[pl(12.7,6.7,1.8,[{top:1}],[.4,...drop])])],star:[v?6.4:13.6,8.2]}))]},
{id:'office',n:"The Principal's Office",say:'You were not supposed to get this far.',levels:[
  L('Domino floor',2,v=>({things:[4.5,6,7.5,9,10.5,12,13.5].map((x,i)=>fl(x,1.5,[(v===1&&i===3)?near(x,2.2):(v===0&&i===4)?near(x,1.6):near(x,-.25)],[(v===1&&i===3)||(v===0&&i===4)?0:.12,...drop])),star:[10.6,5]})),
  L('All at once',2,v=>v===0?{pits:[[12,2]],things:[tk(5.6,1.1),hid(7.4,1,[{air:[5,9]},...up]),bx('locker',9.6,10.75,1.3,1.6,[near(9.6,.9),0,-7.75,.3,'in']),ba(21,3.6,.6,[near(12.6,0),-24,0,3.4,'lin'])],star:[13,5.2]}:{pits:[[6,2]],things:[fl(8,1.4,[{air:[5.6,9.6]},...drop]),ba(-2,3.6,.6,[near(9.6,0),25,0,2.9,'lin']),hid(14,1.2,[near(14,.7),...up]),bx('locker',16,10.75,1.2,1.6,[near(15.2,0),0,-7.75,.5,'in'])],star:[7,5.2]}),
  L('Catch the door',2,v=>v===0?{pits:[[9,2]],things:[hid(5.4,1.2,['a'],[[1,8],...up])],doorS:[[[15.4,19],-14.6,0,.6,'io',{say:'a'}],[[1,5],8.6,0,.5],[[8.6,13.6],6,0,.4]],star:[4.4,4.2]}:{pits:[[7,2]],things:[pl(12.6,5,2.2),fl(9,1.4,['b'],[[8,12.2],...drop])],doorS:[[[15.4,19],-3.9,2,.4,'io',{say:'b'}],[[12.4,15.2,4.2,9],-10.6,-2,.6]],star:[13.7,7.3]}),
  L('Nothing strange here again',3,v=>v===0?{things:[],star:[11.6,4.6],signs:[[4,'This way']]}:v===1?{things:[hid(11.6,1.5,[{air:[6,13.6]},...up]),fl(8.6,2.6,[near(8.6,.7),...drop])],star:[11.6,4.6],signs:[[4,'This way']]}:{things:[bx('locker',4.6,10.75,1.4,1.7,[[5,19]],[.1,0,-7.75,.3,'in']),fl(15.4,1.4,[near(15.4,.6),...drop]),ba(-2,3.6,.6,[near(10,0),25,0,3,'lin'])],star:[11.6,4.6],signs:[[4,'This way']]}),
  L("The principal's door",2,v=>v===0?{pits:[[6.4,1.9],[11.6,1.9]],things:[fx('rev',['door']),hid(9,1.1,['door'],[[1,11],...up]),bx('locker',14.4,10.75,1.3,1.6,['door'],[[13.6,16.2],0,-7.75,.4,'in'])],doorS:[[[15.6,19],-14.6,0,.6,'io',{say:'door'}]],star:[17.6,4.2]}:{pits:[[7.4,2]],things:[bx('shelf',-6.2,3,3.4,7,[near(3.6,0),17,0,4.4,'lin']),fl(9.4,1.4,[{air:[6.6,10.6]},...drop]),bx('locker',12.4,1.5,1.1,1.1,[near(12.4,1.7),0,1.5,.12]),hid(14,1.2,[{air:[11.6,15]},...up]),fake(16,3,[[15.2,19],0,0,.4])],door:[17.9,3],start:2.6,star:[8.6,5.4]})]}
];
export const LEVELS=PLACES.flatMap((p,i)=>p.levels.map((l,j)=>({...l,place:i,n1:j,id:p.id+(j+1)})));

/* ---------- a level, ready to play. flip: seen in a mirror ---------- */
export function readLevel(def,v=0,flip=false,fast=1){const d=def.f(v),X=(x,w=0)=>flip?W-x-w:x,reg=a=>flip?[W-a[1],W-a[0],...a.slice(2)]:a,when=o=>Array.isArray(o)?reg(o):o&&o.air?{air:reg(o.air)}:o;
  const th=[...d.things,{k:'door',x:(d.door||[17.6])[0]-.5,y:(d.door||[0,FL])[1],w:1,h:1.9,s:go(d.doorS||[])}].map(q=>({...q,x:X(q.x,q.w),s:q.s.map(s=>({...s,on:when(s.on),dx:flip?-s.dx:s.dx,t:s.t/fast}))}));
  // the floor is whole wherever there is no hole and no loose piece
  let cut=[...(d.pits||[]),...(d.free||[]),...d.things.filter(q=>q.k==='floor').map(q=>[q.x,q.w])].sort((a,b)=>a[0]-b[0]),x=1;const floor=[];for(const[a,w]of cut){if(a>x+.01)floor.push([x,a-x]);x=Math.max(x,a+w)}if(x<19)floor.push([x,19-x]);
  const st=[{k:'wall',x:-9,y:-3,w:10,h:17},{k:'wall',x:19,y:-3,w:10,h:17},{k:'roof',x:1,y:CE,w:18,h:4},...floor.map(([a,w])=>({k:'floor',x:X(a,w),y:-3,w,h:FL+3})),...(d.blocks||[]).map(([a,y,w,h])=>({k:h<1?'plat':'block',x:X(a,w),y,w,h}))];
  return{def,v,flip,th,st,star:d.star?[X(d.star[0]),d.star[1]]:null,signs:(d.signs||[]).map(([a,t])=>[X(a),t]),start:X(d.start||2.2)}}

const EASE={lin:t=>t,in:t=>t*t,out:t=>t*(2-t),io:t=>t*t*(3-2*t)};
export const fresh=R=>({t:0,me:{x:R.start,y:FL,vx:0,vy:0,gr:1,co:0,buf:0,held:0,hop:0,face:R.flip?-1:1,on:-1,air:0,two:0,out:0,saved:0},th:R.th.map(()=>({i:0,p:-1,x:0,y:0,ox:0,oy:0,gone:0,seen:0,moved:0})),fx:{rev:0,moon:0},sign:{},star:0,win:0});
export const copy=s=>({...s,me:{...s.me},th:s.th.map(q=>({...q})),fx:{...s.fx},sign:{...s.sign}});
/* one moment. say(event) is told what happens. P: the powers. grow: makes everything that hurts a bit bigger, for the tests */
export function step(R,s,I,dt,say,P,grow=0){const m=s.me;s.t+=dt;if(m.out||s.win)return s;
  // ---- the things follow their scripts
  const inside=(a)=>m.x>a[0]&&m.x<a[1]&&(a.length<4||m.y>a[2]&&m.y<a[3]);
  for(let i=0;i<R.th.length;i++){const T=R.th[i],q=s.th[i];let left=dt,mx=0,my=0;
    for(let n=0;n<6;n++){const a=T.s[q.i];if(!a)break;
      if(q.p<0){const o=a.on;if(typeof o==='number'){if(q.w===undefined)q.w=0;q.w+=left;left=0;if(q.w<o-1e-6)break;q.w=undefined}else if(typeof o==='string'){if(!s.sign[o])break}else if(Array.isArray(o)){if(!inside(o))break}else if(o.air){if(m.gr||!inside(o.air))break}else if(o.top&&!(m.gr&&m.on===i))break;
        q.p=0;q.ox=q.x;q.oy=q.y;if(!q.seen&&(a.dx||a.dy||a.gone||T.fx||T.k==='fake')){q.seen=1;if(say)say({k:'trick',i,T})}else if(say&&(a.dx||a.dy))say({k:'move',i,T});
        if(T.fx){s.fx[T.fx]=a.off?0:1;if(say)say({k:'fx',fx:T.fx,on:!a.off})}if(a.gone)q.gone=1;if(a.here)q.gone=0}
      if(a.t>0){q.p=Math.min(1,q.p+dt/a.t);const e=EASE[a.e](q.p),x=q.ox+a.dx*e,y=q.oy+a.dy*e;mx+=x-q.x;my+=y-q.y;q.x=x;q.y=y}else q.p=1;
      if(q.p<1)break;if(say&&(a.dx||a.dy))say({k:'stop',i,T,a});if(a.say)s.sign[a.say]=1;q.i=a.back!==undefined?a.back:q.i+1;q.p=-1;if(a.t>0)break}
    q.moved=mx||my?1:0;
    if(T.solid&&!q.gone&&(mx||my))shove(R,s,i,mx,my,dt,say,P);if(m.out)return s}
  // ---- walking and jumping
  const has2=has(P,'double'),moon=s.fx.moon,g=ME.g*(moon?.4:1),dir=(I.x||0)*(s.fx.rev?-1:1),acc=(m.gr?52:34)*dt;m.vx+=Math.max(-acc,Math.min(acc,dir*ME.run-m.vx));if(dir)m.face=dir>0?1:-1;
  m.buf=I.jump&&!m.held?.12:Math.max(0,m.buf-dt);const pressed=I.jump&&!m.held;m.held=I.jump?1:0;m.co=m.gr?.09:Math.max(0,m.co-dt);if(m.gr)m.two=has2?1:0;
  if(m.buf>0&&m.co>0){m.vy=ME.jump;m.buf=m.co=0;m.gr=0;m.on=-1;m.hop=1;if(say)say({k:'jump'})}else if(pressed&&!m.gr&&m.two){m.two=0;m.vy=ME.jump*.88;m.hop=1;m.buf=0;if(say)say({k:'jump',two:1})}
  if(m.hop&&m.vy>0&&!m.held){m.vy*=.5;m.hop=0}if(m.vy<=0)m.hop=0;
  m.glide=has(P,'glider')&&I.jump&&m.vy<-1&&!m.gr?1:0;m.vy=Math.max(m.glide?-2.6:-ME.fall,m.vy-g*dt);
  let nx=m.x+m.vx*dt,h=hit(R,s,nx,m.y);if(h){const t=h.top;if(m.gr&&t-m.y<=.3&&!hit(R,s,nx,t+.001))m.y=t;else{const d=Math.sign(m.vx);nx=d>0?h.x-HW-1e-4:h.x+h.w+HW+1e-4;if(Math.abs(nx-m.x)>Math.abs(m.vx*dt)+.02||hit(R,s,nx,m.y))nx=m.x;m.vx=0}}m.x=nx;
  const was=m.gr,vy=m.vy,ny=m.y+m.vy*dt;h=hit(R,s,m.x,ny);m.gr=0;m.on=-1;
  if(!h)m.y=ny;else if(vy<=0){m.y=h.top;m.vy=0;m.gr=1;m.on=h.i;if(h.i>=0&&R.th[h.i].spring){m.vy=ME.spring;m.gr=0;m.on=-1;m.hop=0;m.two=has2?1:0;if(say)say({k:'spring',i:h.i})}else if(!was&&vy<-4&&say)say({k:'land',v:-vy})}
  else{m.y=Math.max(m.y,h.y-ME.h-1e-4);m.vy=0;m.hop=0}
  m.air=m.gr?0:m.air+dt;
  // ---- what ends it, and what is good
  if(m.y<-1.9)return out(s,'fall',say);
  for(let i=0;i<R.th.length;i++){const T=R.th[i],q=s.th[i];if(!T.hurt||q.gone)continue;const x=T.x+q.x,y=T.y+q.y,b=grow;
    if(T.r){const cx=x+T.r,cy=y+T.r,dx=cx-Math.max(m.x-HW+.06,Math.min(m.x+HW-.06,cx)),dy=cy-Math.max(m.y+.05,Math.min(m.y+ME.h-.1,cy)),r=T.r-.07+b;if(dx*dx+dy*dy<r*r&&hurt(s,T,say,P,i))return s}
    else{const e=T.k==='pencils'?.1:0;if(m.x+HW>x+e-b&&m.x-HW<x+T.w-e+b&&m.y<y+T.h-(T.down?0:.12)+b&&m.y+ME.h>y+(T.down?.12:0)-b&&(T.down||T.k==='slime'||m.y>=y-1.2)&&hurt(s,T,say,P,i))return s}}
  if(R.star&&!s.star&&Math.abs(R.star[0]-m.x)<.6&&Math.abs(R.star[1]-m.y-.7)<.95){s.star=1;if(say)say({k:'star'})}
  const d=R.th.length-1,T=R.th[d],q=s.th[d];if(Math.abs(T.x+q.x+.5-m.x)<.42&&Math.abs(T.y+q.y-m.y)<.7&&!(q.p>=0&&q.p<1)){s.win=1;if(say)say({k:'win'})}
  return s}
function out(s,by,say,T){s.me.out=by;if(say)say({k:'out',by,T});return s}
function hurt(s,T,say,P){const m=s.me;if(m.safe>s.t)return false;if(has(P,'helmet')&&!m.saved){m.saved=1;m.safe=s.t+1.2;m.vy=8;m.gr=0;m.on=-1;if(say)say({k:'saved'});return false}out(s,T.k,say,T);return true}
// HAIR: a jump stops this much below the ceiling, because the body to bump with is shorter than the student with hair and a hat
/* what a body at x, y would be stuck in: the highest top wins. skip: a thing that doesn't count */
const HIT={i:-1,x:0,y:0,w:0,top:0};
export function hit(R,s,x,y,skip=-1){const e=1e-4;let r=null;for(const b of R.st){const Y=b.k==='roof'?b.y-HAIR:b.y;if(x-HW<b.x+b.w-e&&x+HW>b.x+e&&y<b.y+b.h-e&&y+ME.h>Y+e&&(!r||b.y+b.h>r.top)){r=HIT;r.i=-1;r.x=b.x;r.y=Y;r.w=b.w;r.top=b.y+b.h}}
  for(let i=0;i<R.th.length;i++){const T=R.th[i],q=s.th[i];if(!T.solid||q.gone||i===skip)continue;const X=T.x+q.x,Y=T.y+q.y;if(x-HW<X+T.w-e&&x+HW>X+e&&y<Y+T.h-e&&y+ME.h>Y+e&&(!r||Y+T.h>r.top)){r=HIT;r.i=i;r.x=X;r.y=Y;r.w=T.w;r.top=Y+T.h}}return r}
// something solid moved by mx, my: it carries whoever stands on it, and pushes whoever is in its way
function shove(R,s,i,mx,my,dt,say,P){const m=s.me,T=R.th[i],q=s.th[i],X=T.x+q.x,Y=T.y+q.y,top=Y+T.h,flat=()=>{if(!(m.safe>s.t))hurt(s,{k:'squash'},say,P)};
  if(m.gr&&m.on===i&&my>-.09){m.x+=mx;m.y=top;if(hit(R,s,m.x,m.y,i)){m.x-=mx;if(hit(R,s,m.x,m.y,i)){m.y-=my;flat()}}return}
  const e=1e-3;if(!(m.x-HW<X+T.w-e&&m.x+HW>X+e&&m.y<top-e&&m.y+ME.h>Y+e))return;
  if(my>0&&m.y>=top-my-.35){m.y=top;m.vy=Math.max(m.vy,0);m.gr=1;m.on=i;if(hit(R,s,m.x,m.y,i))flat();return}
  if(my<0&&m.y+ME.h<=Y-my+.3){m.y=Y-ME.h-e;m.vy=Math.min(m.vy,my/dt);if(m.y<FL-.02&&hit(R,s,m.x,m.y,i)||hit(R,s,m.x,m.y,i))flat();return}
  const d=mx?Math.sign(mx):m.x<X+T.w/2?-1:1,x=d>0?X+T.w+HW+e:X-HW-e;if(!mx&&Math.abs(x-m.x)>.5)return flat();m.x=x;if(mx)m.vx=d*Math.max(d*m.vx,0);if(hit(R,s,m.x,m.y,i))flat()}

/* ---------- the whole game: places, tries, points, powers ---------- */
export const POWERS={double:{n:'Double jump',d:'Press Jump again in the air'},glider:{n:'Paper glider',d:'Hold Jump while you fall to float'},helmet:{n:'Bike helmet',d:'The first hit in every level only bumps you'},glasses:{n:'Trick glasses',d:'Tricks give themselves away with a sparkle'},tries:{n:'Hall passes',d:'6 more tries',again:1},skip:{n:'Shortcut',d:'Skip the first level of the next place',again:1}};
export function newGame(rnd=Math.random,o={}){
  const G={phase:'intro',events:[],score:0,tries:o.tries??TRIES,n:o.n||0,day:o.day||0,powers:new Set(o.powers||[]),stats:{doors:0,stars:0,firsts:0,outs:0},t:0,used:0,offer:[],R:null,s:null},say=e=>G.events.push(e);
  function load(again){const d=LEVELS[G.n];if(!again){let v=o.v??Math.floor(rnd()*d.v);if(G.day&&o.v===undefined&&G.seen&&G.seen[G.n]!==undefined&&d.v>1)v=(G.seen[G.n]+1)%d.v;(G.seen??={})[G.n]=v;G.R=readLevel(d,v,o.flip??rnd()<.5,1+G.day*.12);G.used=0}G.s=fresh(G.R);G.def=d;G.place=PLACES[d.place];G.phase='play';G.wait=0;say({k:again?'again':'level',def:d,first:!d.n1&&!again})}
  G.start=()=>load();
  G.step=(dt,I)=>{G.t+=dt;if(G.phase==='play'){step(G.R,G.s,I,dt,say,G.powers);
      if(G.s.me.out){G.phase='out';G.wait=.95;G.used++;G.tries--;G.stats.outs++;G.held=I.jump}
      else if(G.s.win){const e=G.events.find(e=>e.k==='win'),first=!G.used;G.stats.doors++;if(G.s.star)G.stats.stars++;if(first)G.stats.firsts++;const p=PTS.door+(first?PTS.first:0)+(G.s.star?PTS.star:0);G.score+=p;Object.assign(e,{p,first,star:G.s.star});G.phase='won';G.wait=1.15}
      return}
    if(G.phase==='out'){G.wait-=dt;if(I.jump&&!G.held&&G.wait<.55)G.wait=0;G.held=I.jump;if(G.wait<=0){if(G.tries<=0){G.phase='over';say({k:'over'})}else load(true)}return}
    if(G.phase==='won'){G.wait-=dt;if(G.wait>0)return;G.n++;if(G.n>=LEVELS.length){const p=G.tries*PTS.left;G.score+=p;G.n=0;G.day++;say({k:'free',p});}
      if(G.n%PER===0){const l=Object.keys(POWERS).filter(k=>!G.powers.has(k));for(let i=l.length;i-->1;){const j=Math.floor(rnd()*(i+1));[l[i],l[j]]=[l[j],l[i]]}G.offer=l.slice(0,3);G.phase='pick';say({k:'pick',place:PLACES[LEVELS[G.n].place]})}else load()}};
  G.choose=k=>{if(G.phase!=='pick'||!POWERS[k])return;G.tries+=3;if(k==='tries')G.tries+=6;else if(k==='skip')G.n++;else G.powers.add(k);say({k:'power',p:k});load()};
  return G}
