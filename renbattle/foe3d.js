// The Realm's monsters for its battles. Same controls as every other fighter (used by realm-fig3d.js).
// Every monster is one model without stages (models/<name>.glb, the file the 3D world uses too), with all of its moves in it.
// To add one: an entry here, one in RL_MON3D (realm-images.js), its colors in realm-foeskin.js and its skills in realm-foefx.js.
import * as THREE from '../three.module.min.js';
import {GLTFLoader} from '../three-gltf.js';
import {shelf} from './shelf.js';
import {clone as skelClone} from '../three-skel.js';
import {decoder} from './brontos3d.js';
import {foeSkin,lampOwn} from '../realm-foeskin.js';
import {CAPTAINS} from './captains3d.js';

const BASE=new URL('..',import.meta.url).href;
// moves: slash and bolt are skills 1 and 2, ward is Cataclysm (bosses and elites). clip: its name in the file. beat: when it lands (seconds). after: how fast the rest plays.
// body and top: the bones his health bar follows (tops: several, when more than his head stands up there). hand: where his blow lands from. open: a second place light or breath comes from
export const FOES={
  treant:{moves:{slash:{clip:'swat',beat:.62,end:1.92,after:1.15},bolt:{clip:'timber',beat:1.42,end:3.3,after:1.05},ward:{clip:'timber',beat:1.42,end:3.3,after:1.2},hit:{end:.93},down:{end:2.6}},body:'pHip',top:'pTop',hand:'pR_Hand'},
  golem:{moves:{slash:{clip:'slam',beat:.95,end:1.95,after:1.15},bolt:{clip:'harden',beat:1.05,end:1.9,after:1.1},ward:{clip:'slam',beat:.95,end:1.95,after:1},hit:{end:.9},down:{end:2.95},kneel:{end:1.25},jolt:{end:.6},rise:{end:1.2},slump:{end:1}},body:'gWaist',top:'gHead',hand:'gR_Hand',open:'gL_Hand'},
  slime:{moves:{slash:{clip:'gloop',beat:.8,end:1.9,after:1.15},bolt:{clip:'splash',beat:.86,end:2.45,after:1.15},ward:{clip:'splash',beat:.86,end:2.45,after:1.15},hit:{end:.95},down:{end:2.4}},body:'sBody',top:'sHead',hand:'sR_Hand'},
  wolf:{moves:{slash:{clip:'pounce',beat:.72,end:2.4,after:1.1},bolt:{clip:'howl',beat:.9,end:2.65,after:1.1},ward:{clip:'howl',beat:.9,end:2.65,after:1.1},hit:{end:.85},down:{end:2.2}},body:'wChest',top:'wHead',hand:'wR_FPaw',open:'wHead'},
  drake:{moves:{slash:{clip:'whip',beat:.65,end:2.3,after:1.1},bolt:{clip:'breath',beat:.84,end:2.55,after:1},ward:{clip:'breath',beat:.84,end:2.55,after:1},hit:{end:.85},down:{end:2.2}},body:'wChest',top:'wHead',hand:'wTail4',open:'wJaw'},
  specter:{moves:{slash:{clip:'touch',beat:.53,end:2.05,after:1},bolt:{clip:'grasp',beat:.69,end:2.4,after:1},ward:{clip:'grasp',beat:.69,end:2.4,after:1},hit:{end:.9},down:{end:2.1}},body:'pHips',top:'pHead',hand:'pR_Fing',open:'pMaw'},
  wisp:{moves:{slash:{clip:'flicker',beat:.45,end:1.9,after:1},bolt:{clip:'glow',beat:.72,end:2.25,after:1},ward:{clip:'glow',beat:.72,end:2.25,after:1},hit:{end:.9},down:{end:1.8}},body:'qCore',top:'qCore',whole:1,hand:'qCore'},
  owl:{moves:{slash:{clip:'storm',beat:.46,end:2.3,after:1},bolt:{clip:'cyclone',beat:1.5,end:2.55,after:1.05},ward:{clip:'cyclone',beat:1.5,end:2.55,after:1.05},hit:{end:.9},down:{end:1.6}},body:'pBody',top:'pHead',hand:'pR_W4',open:'pL_W4'},
  // the imp's Snatch: its beat is the moment he grabs the target; he hurls it down 1.05 s later (impSnatch in realm-foefx.js)
  imp:{moves:{slash:{clip:'firebolt',beat:.92,end:1.92,after:1},bolt:{clip:'snatch',beat:.45,end:2.55,after:1},ward:{clip:'firebolt',beat:.92,end:1.92,after:1},hit:{end:.9},down:{end:2.4}},body:'pHip',top:'pHead',hand:'pR_Fing',open:'pL_Fing'},
  crab:{moves:{slash:{clip:'pinch',beat:.56,end:2,after:1},bolt:{clip:'shell',beat:.62,end:2.1,after:1},ward:{clip:'shell',beat:.62,end:2.1,after:1},hit:{end:.84},down:{end:2.6}},body:'pBody',top:'pBody',hand:'pR_FU',open:'pL_FU'},
  // the Leviathan: Dive takes him under water, and there he stays (rest: 'under') until Rising Tide. In the group fight he shows his belly afterwards ('belly'), and as long as he does, his moves are those that start from there (in). His water is in levi-water.js
  leviathan:{moves:{slash:{clip:'bite',beat:.56,end:1.95,after:1},bolt:{clip:'dive',beat:.72,end:1.75,after:1},ward:{clip:'rise',beat:1.3,end:2.4,after:1},hit:{end:.84},down:{end:2.4},over:{end:1.7}},body:'pT20',top:'pHead',hand:'pJaw',open:'pHead',water:1,soft:.42,in:{belly:{ward:'called',hit:'flinch',down:'fallen',leave:'over'}}},
  // Frostfang: Ice Claw, Frost Breath (his breath starts at its beat and lasts a second) and Avalanche, where both fists hit the ground. kneel to slump: he chokes on the smoke, doubled over (the group fight)
  frostfang:{moves:{slash:{clip:'claw',beat:.62,end:1.6,after:1},bolt:{clip:'breath',beat:1,end:2.6,after:1},ward:{clip:'avalanche',beat:1,end:2.4,after:1},hit:{end:.94},down:{end:2.5},kneel:{end:1.25},jolt:{end:.6},rise:{end:1.2},leap:{end:2.4},slump:{end:1}},body:'pTrunk',top:'pHead',hand:'R_Claw',open:'Mouth'},
  // the Gilded Arbiter: Sentence is a slam of his palm. With Verdict he only lifts his hands, the scythe swings by itself (bossVerdict in realm-bossfx.js).
  // While his Verdict is coming he waits with raised hands (rest: 'wind'), and after one without a guilty champion he hangs low ('open'); in the group fight he listens ('listen')
  arbiter:{moves:{slash:{clip:'sentence',beat:.62,end:1.65,after:1},bolt:{clip:'order',beat:.6,end:1.5,after:1},ward:{clip:'verdict',beat:.5,end:2.6,after:1},hit:{end:.95},down:{end:2.5}},body:'pTrunk',top:'pHead',hand:'R_Claw',open:'L_Claw'},
  // the Eraser Wraith: Cold Quill is a stab with his beak, Wipe Out two rubs with his right wing. With Blank Page his wings drive the great eraser (bossErase in realm-bossfx.js).
  // While his Blank Page is coming he waits with spread wings (rest: 'wind'); in the mist he hides behind them ('mist'). In the group fight he reads the students' pages ('read'), with one of them in his claws
  wraith:{moves:{slash:{clip:'quill',beat:.62,end:1.5,after:1},bolt:{clip:'wipe',beat:.62,end:1.6,after:1},ward:{clip:'page',beat:1.28,end:3.7,after:1},hit:{end:.95},down:{end:2.5}},body:'pTrunk',top:'Crown',hand:'Beak',open:'R_Claw',sheet:[.375,.36,.3,.24]},
  // the inkling's Ink Spit leaves the point of his beak at its beat; Blot Out's beat is the stab into the floor, the ink closes .84 s later (realm-foefx.js)
  inkling:{moves:{slash:{clip:'spit',beat:.72,end:1.45,after:1},bolt:{clip:'blot',beat:.5,end:2,after:1},ward:{clip:'blot',beat:.5,end:2,after:1},hit:{end:.82},down:{end:2.25}},body:'pHip',top:'pHead',hand:'pTip',open:'pR_Tip'},
  // the Blank reads the students' story in the group fight ('read'), with a page between his fists
  papergolem:{moves:{slash:{clip:'slam',beat:.62,end:1.55,after:1},bolt:{clip:'shuffle',beat:1.66,end:2.15,after:1},ward:{clip:'slam',beat:.62,end:1.55,after:1},hit:{end:.88},down:{end:2.35}},body:'pHip',top:'pHead',hand:'pR_Hand',open:'pL_Hand',sheet:[.36,.33,.42,.3],scroll:1,grip:['pTop','pR_Hand','pL_Hand']},
  // the lantern people (realm-lampfolk.js). lamp: when the light in his head goes out as he falls (seconds)
  lamplighter:{moves:{slash:{clip:'toss',beat:.98,end:1.98,after:1},bolt:{clip:'flare',beat:1.02,end:2.2,after:1},ward:{clip:'flare',beat:1.02,end:2.2,after:1},hit:{end:.94},down:{end:2.5}},body:'pTrunk',top:'Crown',hand:'R_Claw',open:'pHead',lamp:1.35},
  lampkeeper:{moves:{slash:{clip:'bump',beat:.62,end:1.8,after:1},bolt:{clip:'hearth',beat:.95,end:2.15,after:1},ward:{clip:'hearth',beat:.95,end:2.15,after:1},hit:{end:.94},down:{end:2.6}},body:'pTrunk',top:'Crown',hand:'R_Claw',open:'pHead',lamp:1.4},
  // the wooden dummy of Boone's practice fight (realm-drill.js). Its ball knocks a stone at the target; while its big spin is coming it stands wound up (rest: 'wind')
  dummy:{moves:{slash:{clip:'swat',beat:.6,end:1.75,after:1},bolt:{clip:'swat',beat:.6,end:1.75,after:1},ward:{clip:'spin',beat:1.1,end:2.9,after:1},hit:{end:.95},down:{end:1.55}},body:'dBody',top:'dHead',hand:'dBall'},
  ...CAPTAINS};
const files=shelf();
function load(name){return files[name]||(files[name]=(async()=>{const L=new GLTFLoader();L.setMeshoptDecoder(await decoder());
  const g=await L.loadAsync(BASE+'models/'+name+'.glb');return{scene:g.scene,clips:g.animations}})().catch(e=>{delete files[name];throw e}))}

// the model in the colors of a region, made once; everyone of that kind shares it. The battle's lights are stronger than the world's, so the tint is darker
const DIM={golem:.85,papergolem:1.25,inkling:1.15,imp:1.3,owl:1.15,specter:1.35};
const skin=(name,F,reg)=>{const S=F.skins||(F.skins={});if(!S[reg])foeSkin(THREE.Color,S[reg]=skelClone(F.scene),name,reg,DIM[name]||.9);return S[reg]};

// old paper with torn edges and the story on it, in the colors of the students who wrote it: [his side, the back, where the ink only shines through]
function scrollPic(wide){const c=document.createElement('canvas'),H=c.height=384,W=c.width=Math.round(H*wide),n=c.getContext('2d'),rnd=(a,b)=>a+Math.random()*(b-a),d=document.querySelector('[data-inks]'),ink=d&&d.dataset.inks?d.dataset.inks.split(','):['#6b4a1c'];
  n.beginPath();n.moveTo(0,8);for(let x=0;x<=W;x+=14)n.lineTo(x,rnd(3,13));for(let x=W;x>=0;x-=14)n.lineTo(x,H-rnd(3,13));n.closePath();n.fillStyle='#f0d9a4';n.fill();n.globalCompositeOperation='source-atop';
  for(let i=0;i<26;i++){const x=rnd(0,W),y=rnd(0,H),r=rnd(20,90),g=n.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,i%3?'rgba(178,128,62,.16)':'rgba(255,244,212,.4)');g.addColorStop(1,'rgba(178,128,62,0)');n.fillStyle=g;n.fillRect(0,0,W,H)}
  n.strokeStyle='rgba(140,88,34,.55)';n.lineWidth=16;n.filter='blur(6px)';n.strokeRect(0,4,W,H-8);n.filter='none';
  const back=document.createElement('canvas'),q=back.getContext('2d'),words=document.createElement('canvas'),k=words.getContext('2d');back.width=words.width=W;back.height=words.height=H;k.lineCap=k.lineJoin='round';k.lineWidth=10;
  for(let i=0;i<6;i++){k.strokeStyle=ink[(i/6*ink.length)|0];let x=rnd(44,60);const y=68+i*54,end=W-rnd(48,i%2?150:80);while(x<end-30){k.beginPath();k.moveTo(x,y);for(let j=0,l=rnd(4,9)|0;j<l&&x<end;j++){const u=j%2?rnd(-2,3):Math.random()<.25?34:rnd(17,23);k.quadraticCurveTo(x+3,y-u-5,x+11,y-u);x+=13}k.stroke();x+=20}}
  // the back: the same sheet the other way round, darker, with creases
  q.translate(W,0);q.scale(-1,1);q.drawImage(c,0,0);q.globalCompositeOperation='source-atop';q.fillStyle='rgba(186,112,36,.3)';q.fillRect(0,0,W,H);q.globalAlpha=.24;q.filter='blur(2px)';q.drawImage(words,0,0);q.filter='none';q.globalAlpha=1;
  for(let i=0;i<9;i++){let x=rnd(0,W),y=rnd(0,H),a=rnd(0,6.3);const L=[[x,y]];for(let j=0;j<7;j++){a+=rnd(-.45,.45);L.push([x+=Math.cos(a)*rnd(14,34),y+=Math.sin(a)*rnd(14,34)])}for(const[d,col]of[[0,'rgba(110,62,18,.6)'],[2.5,'rgba(255,240,204,.45)']]){q.strokeStyle=col;q.lineWidth=2;q.beginPath();L.forEach(([u,v])=>q.lineTo(u+d,v+d));q.stroke()}}
  n.drawImage(words,0,0);return[c,back].map(o=>{const t=new THREE.CanvasTexture(o);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;return t})}

export async function makeFoe(name,reg=''){
  const D=FOES[name],M=D.moves,F=await load(name),root=new THREE.Group(),o=skelClone(skin(name,F,reg));root.add(o);o.traverse(m=>{if(m.isMesh)m.frustumCulled=false});
  const bone=n=>o.getObjectByName(n),hand=bone(D.hand),mx=new THREE.AnimationMixer(o),A={};for(const c of F.clips)A[c.name]=mx.clipAction(c);
  let cur=null,curName='idle',onDone=null,rest='pose',water=null,sheet=null,held=null,ease=null;
  // the page he reads, bent like paper, its back to us: [forward, up, wide, high]
  function hold(){const[x,y,w,h]=D.sheet,m=D.scroll?scrollPic(w/h):null,g=new THREE.PlaneGeometry(w,h,16,1),p=g.attributes.position,bend=v=>.5*v*v;for(let i=0;i<p.count;i++)p.setZ(i,bend(p.getX(i)));g.computeVertexNormals();
    const paper=(t,side)=>new THREE.MeshStandardMaterial({map:t,emissive:'#fff',emissiveMap:t,emissiveIntensity:.42,alphaTest:.5,roughness:.9,side}),mat=m?paper(m[1],THREE.FrontSide):new THREE.MeshStandardMaterial({color:'#f3dfae',emissive:'#c79a4e',emissiveIntensity:.55,roughness:.9,side:THREE.DoubleSide});
    sheet=new THREE.Group();sheet.rotation.set(0,Math.PI/2,-.62,'ZYX');sheet.position.set(x,y,0);sheet.add(new THREE.Mesh(g,mat));if(m){m[0].wrapS=THREE.RepeatWrapping;m[0].repeat.x=-1;sheet.add(new THREE.Mesh(g,paper(m[0],THREE.BackSide)))}   // seen from his side the picture would be mirrored
    // a scroll: both ends are rolled up around a wooden rod
    if(m)for(const s of[-1,1]){const at=(r,l,c,e)=>{const o=new THREE.Mesh(new THREE.CylinderGeometry(r,r,l,12),new THREE.MeshStandardMaterial({color:c,emissive:e,emissiveIntensity:.4,roughness:.8}));o.position.set(s*w/2,0,bend(w/2)+.008);sheet.add(o)};at(.026,h*1.02,'#e8cd92','#a87c3a');at(.014,h*1.26,'#7a4a22','#4a2a10');at(.021,h*1.3,'#7a4a22','#4a2a10');sheet.children.at(-1).scale.y=.04;sheet.children.at(-1).position.y=h*.63;const k=sheet.children.at(-1).clone();k.position.y=-h*.63;sheet.add(k)}
    sheet.traverse(q=>{if(q.isMesh){q.castShadow=true;q.renderOrder=5}});(bone('pRoot')||o).add(sheet);
    if(D.grip){const T=F.clips.find(c=>c.name==='read').tracks,at=n=>T.find(t=>t.name===n).values,[top,a,b]=D.grip,mid=new THREE.Vector3().fromArray(at(a+'.position')).add(new THREE.Vector3().fromArray(at(b+'.position'))).multiplyScalar(.5);
      held={b:D.grip.map(bone),un:new THREE.Quaternion().fromArray(at(top+'.quaternion')).invert(),off:sheet.position.clone().sub(mid),q:sheet.quaternion.clone(),t:new THREE.Quaternion()};follow()}}
  // the page stays in his fists: it goes where they go and leans and turns with his chest
  function follow(){const[top,a,b]=held.b,t=held.t.copy(top.quaternion).multiply(held.un);sheet.position.copy(held.off).applyQuaternion(t).addScaledVector(a.position,.5).addScaledVector(b.position,.5);sheet.quaternion.copy(t).multiply(held.q)}
  function start(name,fade){const m=M[name],I=D.in&&D.in[rest],a=A[name==='idle'?rest:I&&I[name]||m&&m.clip||name];if(!a)return;if(name==='idle'&&cur===a&&curName==='idle')return;   // he already stands
    // soft: whose run looks nothing like his other moves (a coil that stretches out) takes that long from one to the other, and gently
    const slow=D.soft&&cur&&cur!==a&&(name==='run'||curName==='run'),had=ease||a===cur?a.getEffectiveWeight():0,was=D.soft?Object.values(A).filter(x=>x!==a&&(x===cur||x.isRunning())).map(x=>[x,x.getEffectiveWeight()]):null;
    a.reset();a.setLoop(m?THREE.LoopOnce:THREE.LoopRepeat,Infinity);a.clampWhenFinished=!!m;a.play();
    if(was)easeTo(a,was,slow?D.soft:fade,had);else if(cur&&cur!==a)cur.crossFadeTo(a,fade,false);cur=a;curName=name}
  // from whatever he is doing to `a`, without a jolt at the beginning or the end
  function easeTo(a,was,time,had){ease=was.length&&time>0?{a,was,time,had,t:0}:null;if(ease)a.setEffectiveWeight(had);else for(const[x]of was)x.stop()}
  function easeOn(dt){const e=ease,k=Math.min(1,(e.t+=dt)/e.time),w=k*k*(3-2*k);e.a.setEffectiveWeight(e.had+(1-e.had)*w);for(const[x,v]of e.was)x.setEffectiveWeight(v*(1-w));if(k===1){for(const[x]of e.was)x.stop();ease=null}}
  const api={root,stage:1,mixer:mx,hand,body:bone(D.body),top:bone(D.top),tops:(D.tops||[D.top]).map(bone),whole:!!D.whole,open:D.open?bone(D.open):null,
    play(name,{fade=.18,then='idle',done}={}){onDone=M[name]?()=>{done&&done();if(then)api.play(then,{fade:.3})}:null;start(name,fade)},
    // what he does while he waits: another clip than his idle. Gives the one he has
    // later: only once the move that comes now is over
    rest(n,later){if(n&&n!==rest){const I=D.in&&D.in[rest];rest=n;if(curName==='idle'&&!later){if(I&&I.leave)api.play(I.leave,{fade:.2});else start('idle',.35)}if(D.sheet&&n==='read'&&!sheet)hold()}return rest},
    get name(){return curName},seek(t){if(cur)cur.time=t},time(){return cur?cur.time:0},
    lookAt(){},   // his moves already face the team
    // his pool of water, if he has one: as wide as this at once
    pool(w){if(water)water.wide(w)},
    weaponPos(v=new THREE.Vector3()){return hand.getWorldPosition(v)},
    update(dt){if(ease)easeOn(dt);mx.update(dt);if(sheet)sheet.visible=curName==='idle'&&rest==='read'||curName==='hit'&&rest==='read';if(held&&sheet.visible)follow();if(water)water.step(dt,cur.getClip().name,cur.time);if(light)light(lit+=dt,curName==='down'?1-Math.min(1,Math.max(0,(cur.time-D.lamp)/.7)):1);const m=M[curName];
      if(m&&onDone&&cur.time>=Math.min(m.end,cur.getClip().duration)-.02){const f=onDone;onDone=null;f()}}};
  const light=D.lamp?lampOwn(o):null;let lit=0;
  if(D.water)water=(await import('./levi-water.js')).makePool(root);
  start('idle',0);mx.update(0);root.updateMatrixWorld(true);
  return api}
