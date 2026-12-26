// Kai, Fern, Crag, Nyx, Arlo, Digby, Chime, Origa, Garrow, Tink, Vexis, Pip, Sage, Thorne, Milo, Brenna, Brontos, Kestran, Ignis, Corvin, Aster, Kael, Kasim, Rowan, Aurelle, Marla, Maren, Bruna and Mirelle: one player for all twenty-nine. Same controls as every other fighter (used by realm-fig3d.js).
// Their models come from Tripo; their skeletons and every move were made for them in code and saved as clips, as in their approved 3D arena pages.
// Files: models/<name>-<stage>.glb (model and all moves). What flies when they strike is in renbattle/fx/<name>.js.
import * as THREE from '../three.module.min.js';
import {GLTFLoader} from '../three-gltf.js';
import {shelf} from './shelf.js';
import {clone as skelClone} from '../three-skel.js';
import {decoder} from './brontos3d.js';

const BASE=new URL('..',import.meta.url).href;
export const VER='?6',OWN={brontos:'?8',crag:'?8',digby:'?8',arlo:'?8',kai:'?8',milo:'?8',brenna:'?8',thorne:'?8',fern:'?8',vexis:'?8',kestran:'?8',nyx:'?10',chime:'?8',origa:'?8',garrow:'?8',tink:'?8',pip:'?8',sage:'?8',ignis:'?8',corvin:'?8'};   // raise it when a model file changes; OWN: for one champion only (the same value in NEW, realm-fig3d.js)
// clips: skill 1, 2, 3 -> [clip, the moment it strikes, where it is over], in seconds. K: how large he is, in metres of the arena pages (one number, or one for each stage)
// a fourth entry slows him down between two blows: [from, until, how slow in the middle (1: not at all)], in seconds of the clip
// more: clips that a skill plays one after another, and how long they are
// grip, for each stage, seen from the right hand: tip and butt of the weapon and its direction (palm: the open hand, seen from the left hand; side: Kai's three prongs, the middle of Origa's pinwheel)
const HERO={
  kai:{K:1.42,clips:[['thrust',.58,1.5],['wave',2.12,3,null,[.45,1.65]],['ward',.6,1.95]],more:{ride:2.4},thrown:2.4,grip:[
    {tip:[.057,.56,-.006],butt:[.036,-.436,.009],dir:[.0211,.9997,-.0151],side:[[.0352,.4989,-.0678],[.057,.56,-.006],[.1001,.5036,.0876]]},
    {tip:[.06,.56,.038],butt:[.06,-.436,.04],dir:[0,1,-.002],side:[[.0598,.501,-.0362],[.06,.56,.038],[.0576,.5015,.1189]]},
    {tip:[.065,.54,.041],butt:[.065,-.456,.043],dir:[0,1,-.002],side:[[.0168,.4853,-.0295],[.065,.54,.041],[.0982,.485,.1132]]}]},
  fern:{K:1.42,clips:[['snare',.62,1.95],['seeds',.6,1.6],['bloom',.6,2.15]],thrown:2.2,grip:[
    {tip:[.085,.585,.064],butt:[.043,-.415,.04],dir:[.042,.9988,.024],palm:[.025,-.057,-.014]},
    {tip:[.077,.59,.084],butt:[.061,-.407,.03],dir:[.016,.9984,.0541],palm:[.03,-.057,-.008]},
    {tip:[.064,.527,.077],butt:[.046,-.425,.035],dir:[.0189,.9989,.0441],palm:[.019,-.07,-.007]}]},
  // ride: his way home on a slab of rock
  crag:{K:1.5,clips:[['quake',.665,1.5],['crystal',.735,1.9],['wall',.7,2]],more:{ride:2.2},thrown:2.2,grip:[
    {tip:[.0467,.179,.243],butt:[.057,-.23,-.377],dir:[-.0139,.5506,.8347],palm:[.0557,-.081,.066]},
    {tip:[.038,.1391,.136],butt:[.108,-.2583,-.4277],dir:[-.101,.5732,.8131],palm:[.0161,-.0407,.0911]},
    {tip:[.0515,.0944,.1122],butt:[.1025,-.2474,-.4616],dir:[-.0761,.5103,.8566],palm:[.0354,-.0595,.0537]}]},
  nyx:{K:1.5,clips:[['dash',.655,1.7],['volley',.58,1.5],['night',1.17,2.2]],thrown:2.2,grip:[
    {tip:[.323,-.152,.262],butt:[-.074,-.015,-.043],dir:[.7649,-.2639,.5876],palm:[.005,-.057,-.005]},
    {tip:[.222,-.155,.284],butt:[-.053,-.015,-.036],dir:[.6186,-.3149,.7198],palm:[.012,-.05,0]},
    {tip:[.202,-.217,.345],butt:[-.028,-.03,-.04],dir:[.4734,-.3849,.7924],palm:[.017,-.05,.006]}]},
  arlo:{K:1.5,clips:[['cleave',.34,1.65],['lances',.41,1.5,[[.42,.64,.15],[.66,.9,.17]]],['ward',.6,2.2]],more:{ride:2.2},thrown:2.2,grip:[
    {tip:[.378,-.301,.252],butt:[-.102,.002,-.052],dir:[.7454,-.4706,.4721],palm:[.007,-.065,-.01]},
    {tip:[.425,-.308,.252],butt:[-.095,-.003,-.058],dir:[.7671,-.4499,.4573],palm:[.015,-.05,0]},
    {tip:[.412,-.365,.285],butt:[-.078,.005,-.0725],dir:[.6897,-.5208,.5032],palm:[.015,-.05,.01]}]},
  digby:{K:1.35,clips:[['jab',.42,1.3],['toss',.68,1.65],['burrow',.52,1.9]],more:{dive:.92,pop:1.35},thrown:2.2,grip:[
    {tip:[-.09,.38,.31],butt:[.088,-.194,-.366],dir:[-.1968,.6346,.7474],palm:[.038,-.048,.085]},
    {tip:[-.1205,.3497,.3248],butt:[.1355,-.2069,-.3418],dir:[-.2828,.6148,.7363],palm:[.0676,-.0542,.0658]},
    {tip:[-.1174,.3921,.359],butt:[.1326,-.2294,-.3511],dir:[-.2561,.6366,.7274],palm:[.0405,-.052,.0609]}]},
  chime:{K:1.45,clips:[['wave',.42,1.5],['shards',.3,1.55],['burst',.53,2.05]],thrown:2.2,grip:[
    {tip:[.039,.263,.132],butt:[.055,-.1,.01],dir:[-.0417,.9471,.3183],palm:[.018,-.067,.003]},
    {tip:[.045,.242,.127],butt:[.078,-.075,0],dir:[-.0962,.924,.3702],palm:[.023,-.065,.002]},
    {tip:[.015,.275,.125],butt:[.08,-.088,-.0025],dir:[-.1666,.9303,.3268],palm:[.022,-.065,.005]}]},
  origa:{K:1.5,clips:[['dash',.36,1.28],['pierce',.5,1.86],['storm',1.32,2.35]],thrown:2.2,grip:[
    {tip:[.032,.0593,.333],butt:[.03,-.1139,-.512],dir:[.0023,.2008,.9796],palm:[.0322,-.0328,-.001],side:[[.067,.0609,.3323]]},
    {tip:[.0032,.0338,.311],butt:[.0585,-.1237,-.514],dir:[-.0657,.1871,.9801],palm:[.0179,-.0441,.001],side:[[.053,.0197,.311]]},
    {tip:[.0048,.0297,.286],butt:[.0789,-.1166,-.464],dir:[-.0965,.1906,.9769],palm:[.0179,-.0391,.004],side:[[.052,.0245,.2845]]}]},
  // no weapon: his fists stand in for it
  garrow:{K:[1.5,1.53,1.58],clips:[['ram',.34,.8],['tuck',.46,.46],['drop',1.4,1.68]],more:{tuck:.46,pop:.55},thrown:2.2,grip:[0,0,0].map(()=>({tip:[.03,-.07,0],butt:[.03,-.05,0],dir:[1,0,0],palm:[.03,-.07,0]}))},
  // his right arm is the cannon: tip is its mouth
  tink:{K:[1.4,1.45,1.5],clips:[['gear',.8,1.64],['volley',.4,1.8],['blast',.58,1.95]],thrown:3.3,grip:[
    {tip:[.1726,-.0107,.1392],butt:[-.1085,.0067,-.0875],dir:[.7776,-.0481,.6269],palm:[.0,.0,.0]},
    {tip:[.2179,.0121,.1389],butt:[-.113,-.0063,-.072],dir:[.8423,.0469,.5369],palm:[.0,.0,.0]},
    {tip:[.2098,.0614,.158],butt:[-.1559,-.0456,-.1174],dir:[.7779,.2277,.5857],palm:[.0,.0,.0]}]},
  // no weapon: his right hand stands in for it. dive and rise: his way home through his own venom
  vexis:{K:[1.5,1.53,1.58],clips:[['fang',.24,.98],['cres',.33,1.35],['mire',.66,1.65]],more:{dive:.64,rise:1.12},thrown:2.6,grip:[0,0,0].map(()=>({tip:[.07,-.11,0],butt:[.02,.1,0],dir:[0,-1,0],palm:[.055,-.075,0]}))},
  // his own cap is his weapon, on a bone of its own; his right hand stands in for it here. glide and hopoff: his ride home on the cap
  pip:{K:[1.42,1.47,1.54],clips:[['wallop',.78,1.84],['puff',.89,2.24],['burst',.72,2.23]],more:{hopoff:1.2},thrown:2.2,grip:[0,0,0].map(()=>({tip:[.05,-.045,0],butt:[-.03,-.045,0],dir:[1,0,0],palm:[.012,-.048,0]}))},
  // both hands always hold her teapot, on a bone of its own; her right hand stands in for it here
  sage:{K:[1.44,1.47,1.6],clips:[['splash',.88,1.38],['pour',1.8,2.12],['draught',1.41,2.02]],thrown:2.2,grip:[0,0,0].map(()=>({tip:[.05,-.045,0],butt:[-.03,-.045,0],dir:[1,0,0],palm:[.012,-.048,0]}))},
  // no weapon: his antlers strike, and his right hand stands in for them here. rush (a gait, so not in `more`) is his charge, turn: the hop with which he turns around
  thorne:{K:[1.9,1.94,2],clips:[['gore',.27,.92],['totem',1.32,2],['tempest',1.44,2.05]],more:{turn:.5,ride:1.9},thrown:2.6,grip:[0,0,0].map(()=>({tip:[.05,-.045,0],butt:[-.03,-.045,0],dir:[1,0,0],palm:[.012,-.048,0]}))},
  // both hands hold his pitchfork: tip is the end of its middle tine. The hay bale on his back has a bone of its own
  milo:{K:[1.5,1.54,1.6],clips:[['thrust',.30,1],['haymaker',.44,1.38],['toss',1.78,3]],more:{ride:1.9},thrown:2.4,grip:[
    {tip:[.1061,.2678,.3513],butt:[-.08528,-.3058,-.5315],dir:[.1789,.5361,.825],palm:[.02197,-.06022,.00615]},
    {tip:[.1178,.273,.3602],butt:[-.0963,-.3007,-.5415],dir:[.1964,.5264,.8273],palm:[.01189,-.06031,.004618]},
    {tip:[.1171,.3172,.338],butt:[-.08718,-.3313,-.5393],dir:[.184,.5843,.7904],palm:[.02722,-.05687,.01051]}]},
  // both hands hold the pole of her lantern: tip is the knob on top of it. At stage 3 each wing has a bone of its own
  brenna:{K:[1.5,1.53,1.73],clips:[['swing',.45,1.4],['rally',1.21,2.16],['dawn',1.22,2.44]],more:{ride:2},thrown:2.4,grip:[
    {tip:[-.007508,.3248,.4354],butt:[.04401,-.2563,-.5066],dir:[-.0465,.5244,.8502],palm:[.04143,-.04826,-.003498]},
    {tip:[.0226,.3233,.399],butt:[.02019,-.2556,-.4733],dir:[.0023,.553,.8332],palm:[.03062,-.05167,-.0006682]},
    {tip:[.09259,.2345,.4133],butt:[.02004,-.2144,-.5164],dir:[.0701,.4337,.8983],palm:[.04274,-.05023,.008797]}]},
  // both hands hold his hammer: tip is the end of its head. charge (a gait, so not in `more`): his way to an enemy, haul: his leap home
  brontos:{K:[1.55,1.56,1.7],clips:[['cleave',.82,1.6],['volley',.61,2.6],['tempest',1.16,2.4]],more:{haul:2},thrown:2.4,grip:[
    {tip:[-.02742,.2756,.2321],butt:[.0713,-.3353,-.378],dir:[-.1136,.703,.702],palm:[.02909,-.02024,.05084]},
    {tip:[-.003172,.2472,.2098],butt:[-.006223,-.3408,-.4342],dir:[.0035,.6743,.7385],palm:[.01779,-.02746,.02769]},
    {tip:[-.002634,.2736,.2124],butt:[-.004812,-.2683,-.3075],dir:[.0029,.7216,.6923],palm:[.02683,-.04313,.06654]}]},
  // no weapon: his tail strikes, and his right hand stands in for it here. charge (a gait, so not in `more`): his way to an enemy, vault and vault3: thrown home by his tail
  kestran:{K:[1.5,1.54,1.62],clips:[['smash',.44,.86],['rain',1.02,1.9],['quake',.73,1.06]],more:{vault:1.526,vault3:1.526},thrown:2.6,grip:[0,0,0].map(()=>({tip:[.05,-.045,0],butt:[-.03,-.045,0],dir:[1,0,0],palm:[.012,-.048,0]}))},
  // his bellows: tip is their mouth. charge (a gait, so not in `more`): his own fire drives him to an enemy, blast and blast3: his last blast throws him home
  ignis:{K:[1.5,1.54,1.62],clips:[['bolt',.59,.74],['arc',1.27,2.06],['burst',.80,.94]],more:{blast:1.46,blast3:1.46},thrown:2.6,grip:[
    {tip:[.2,.085,.085],butt:[.14,.022,-.305],dir:[.1511,.1574,.9759],palm:[.02,-.03,.03]},
    {tip:[.195,.087,.11],butt:[.141,.015,-.28],dir:[.1349,.1799,.9744],palm:[.02,-.03,.03]},
    {tip:[.185,.082,.148],butt:[.166,.008,-.244],dir:[.0483,.1866,.9813],palm:[.02,-.03,.03]}]},
  // both hands hold his quill: tip is the point of its nib. charge (a gait, so not in `more`): the nib trails behind him on his way to an enemy, flock: he breaks up into ravens and stands at home again
  corvin:{K:[1.46,1.5,1.56],clips:[['shot',.385,.64],['script',2.28,2.64],['sigils',1.76,2.94]],more:{flock:1.76},thrown:2.6,grip:[
    {tip:[.0613,-.3111,.1632],butt:[-.039,.5082,-.5177],dir:[.0937,-.7657,.6364],palm:[.0157,.0344,.0656]},
    {tip:[.0651,-.3203,.1521],butt:[-.0449,.5221,-.4984],dir:[.1028,-.7873,.608],palm:[.0171,.0338,.0688]},
    {tip:[.0476,-.3214,.186],butt:[.0578,.5069,-.4913],dir:[-.0095,-.7741,.633],palm:[.0506,.0077,.0716]}]},
  // both hands hold his star ring: tip and butt are its top and its bottom. charge (a gait, so not in `more`): it rolls beside him on his way to an enemy, step: he goes home through the ring
  aster:{K:[1.46,1.5,1.56],clips:[['lance',.43,.72],['volley',1.535,2.1],['sweep',1.645,2.3]],more:{step:2.1},grip:[
    {tip:[.034,.338,-.285],butt:[.034,-.334,-.285],dir:[0,1,0],palm:[.034,.002,-.047]},
    {tip:[.029,.342,-.297],butt:[.029,-.332,-.297],dir:[0,1,0],palm:[.029,.005,-.038]},
    {tip:[.024,.39,-.345],butt:[.024,-.386,-.345],dir:[0,1,0],palm:[.024,.002,-.043]}]},
  // both hands hold his ice saw: tip is the end of its blade. charge (a gait, so not in `more`): the saw raised on his way to an enemy, glide: he glides home on open wings
  kael:{K:[1.46,1.5,1.62],clips:[['talon',.45,.72],['shards',1.57,2.1],['ring',1.16,2.52]],more:{glide:2.05},grip:[
    {tip:[.9075,.1004,-.1486],butt:[-.1503,-.1286,.0477],dir:[.9617,.2082,-.1785],palm:[.042,-.087,-.012]},
    {tip:[.9785,-.0248,.0814],butt:[-.1748,-.071,-.0339],dir:[.9942,.0398,.0994],palm:[.024,-.063,.014]},
    {tip:[1.113,.0494,.0318],butt:[-.1799,-.0799,-.007],dir:[.9946,.0995,.0298],palm:[.019,-.06,.001]}]},
  // both hands hold his hourglass hammer: tip is the end of its head. charge (a gait, so not in `more`): his way to an enemy, surf: he rides home on the hammer
  kasim:{K:[1.46,1.5,1.56],clips:[['shear',.35,.82],['twin',.33,1.24],['devil',1.73,2.4]],more:{surf:2},down:2.6,grip:[
    {tip:[.769,.2011,-.1886],butt:[-.1448,-.0978,.0865],dir:[.9138,.2989,-.2751],palm:[.0197,-.044,-.037]},
    {tip:[.7945,.1562,-.176],butt:[-.1407,-.0831,.085],dir:[.9352,.2392,-.261],palm:[.0276,-.04,-.038]},
    {tip:[.823,.1027,-.1753],butt:[-.1194,-.0469,.1238],dir:[.9424,.1496,-.2992],palm:[.0502,-.02,-.07]}]},
  // both hands hold his banner. vault: he throws himself home over its pole
  rowan:{K:[1.5,1.54,1.6],clips:[['rally',1.7,2.36],['feint',.76,1.06],['sweep',1.34,1.9]],more:{vault:1.9},down:2.6,grip:[
    {tip:[.6384,.0986,-.0817],butt:[-.317,-.1336,.1007],dir:[.9554,.2321,-.1824],palm:[.027,-.05,-.035]},
    {tip:[.638,.0919,-.0643],butt:[-.3247,-.1298,.0909],dir:[.9627,.2217,-.1552],palm:[.0219,-.05,-.035]},
    {tip:[.551,.2044,-.2088],butt:[-.2801,-.1775,.1956],dir:[.8311,.3819,-.4043],palm:[.0191,-.04,-.05]}]},
  // tip is the end of her harp. All her skills are played from her own spot; drift: her way home, should a fight ever ask for one
  aurelle:{K:[1.5,1.54,1.6],clips:[['mend',1.5,2],['dew',1.76,2.34],['bloom',1.76,2.8]],more:{drift:2.2},down:2.6,grip:[
    {tip:[.591,.1933,-.1652],butt:[-.2928,-.1602,.1412],dir:[.8838,.3535,-.3064],palm:[.0077,-.04,-.037]},
    {tip:[.6217,.1739,-.1506],butt:[-.2778,-.1578,.1336],dir:[.8996,.3316,-.2843],palm:[.028,-.045,-.037]},
    {tip:[.5611,.2434,-.2172],butt:[-.2591,-.1784,.1695],dir:[.8201,.4218,-.3866],palm:[.0198,-.035,-.038]}]},
  // tip is the end of her fishing rod. reel: her own line pulls her home
  marla:{K:[1.46,1.5,1.56],clips:[['jab',.7,.98],['snare',1.28,2.06],['bog',1.1,1.94]],more:{reel:2.1},down:2.6,grip:[
    {tip:[.5477,.4522,-.3843],butt:[-.0785,-.1468,.1149],dir:[.6261,.599,-.4992],palm:[.028,-.045,-.03]},
    {tip:[.7593,.2687,-.1915],butt:[-.1261,-.1032,.0874],dir:[.8853,.3719,-.279],palm:[.0244,-.04,-.04]},
    {tip:[.8006,.1552,-.1921],butt:[-.1285,-.08,.0936],dir:[.929,.2352,-.2856],palm:[.0295,-.04,-.045]}]},
  // both hands hold her ship's wheel. wave: a wave carries her home while she steers
  maren:{K:[1.44,1.48,1.54],clips:[['ram',.34,.86],['steady',1.5,2.36],['tidal',1.4,2]],more:{wave:2.05},down:2.6,grip:[
    {tip:[.5634,.2387,-.216],butt:[-.2445,-.1912,.187],dir:[.8079,.4299,-.403],palm:[.0301,-.045,-.05]},
    {tip:[.6443,.124,-.1104],butt:[-.2805,-.1624,.1402],dir:[.9248,.2864,-.2506],palm:[.0339,-.065,-.055]},
    {tip:[.6864,.0365,-.0494],butt:[-.2889,-.1249,.1012],dir:[.9753,.1613,-.1506],palm:[.0427,-.07,-.05]}]},
  // both hands hold her frying pan. flip: she springs off the pan and somersaults home
  bruna:{K:[1.46,1.5,1.56],clips:[['smack',.37,.86],['supper',2,2.36],['flambe',1.47,2.16]],more:{flip:1.95},down:2.6,grip:[
    {tip:[.7359,.3514,-.3711],butt:[-.0399,-.0779,.0912],dir:[.7758,.4294,-.4624],palm:[.0377,-.035,-.045]},
    {tip:[.8592,.2528,-.2168],butt:[-.03,-.1003,.0741],dir:[.8892,.3532,-.2908],palm:[.0589,-.065,-.045]},
    {tip:[.9281,.0626,-.065],butt:[-.0543,-.0736,.0628],dir:[.9824,.1363,-.1278],palm:[.0439,-.06,-.05]}]},
  // both hands hold her brush. slide: she slides home on the arc she has painted
  mirelle:{K:[1.44,1.48,1.54],clips:[['stroke',.47,.84],['wet',1.25,1.96],['master',1.78,2.4]],more:{slide:2},down:2.6,grip:[
    {tip:[.6672,.3346,-.3146],butt:[-.0961,-.1222,.1422],dir:[.7633,.4568,-.4568],palm:[.0413,-.04,-.06]},
    {tip:[.8193,.1891,-.1278],butt:[-.1167,-.0781,.1012],dir:[.9361,.2671,-.229],palm:[.0518,-.03,-.06]},
    {tip:[.8103,.1529,-.1258],butt:[-.1346,-.0945,.0886],dir:[.9449,.2474,-.2144],palm:[.0355,-.05,-.05]}]}};
const MOVE=['slash','bolt','ward'],files=shelf();
function load(name,stage){const k=name+'-'+stage;return files[k]||(files[k]=(async()=>{const L=new GLTFLoader();L.setMeshoptDecoder(await decoder());
  const g=await L.loadAsync(BASE+'models/'+k+'.glb'+(OWN[k.split('-')[0]]||VER));g.scene.traverse(m=>{if(m.isMesh)m.material.side=THREE.DoubleSide});return{scene:g.scene,clips:g.animations}})().catch(e=>{delete files[k];throw e}))}

async function make(name,moves,stage){
  const H=HERO[name],F=await load(name,stage),root=new THREE.Group(),o=skelClone(F.scene);root.add(o);o.traverse(m=>{if(m.isMesh)m.frustumCulled=false});
  const G=H.grip[stage-1],hand=o.getObjectByName('Drop')||o.getObjectByName('R_Hand'),tip=new THREE.Vector3(...G.tip),mx=new THREE.AnimationMixer(o),A={};for(const c of F.clips)A[c.name]=mx.clipAction(c);
  let cur=null,curName='idle',onDone=null;
  function start(n,fade){const M=moves[n],a=A[M&&M.clip||n];if(!a)return;
    a.reset();a.setLoop(M?THREE.LoopOnce:THREE.LoopRepeat,Infinity);a.clampWhenFinished=!!M;a.play();
    if(cur&&cur!==a)cur.crossFadeTo(a,fade,false);cur=a;curName=n}
  // tall: a metre of the arena pages is 1/1.3 of a fighter's square in the battle (BH.man), so everyone is exactly as large as on his page
  const api={root,stage,mixer:mx,hand,grip:G,tall:224/240*1.3/(H.K[stage-1]||H.K),open:o.getObjectByName('L_Hand'),
    play(n,{fade=.18,then='idle',done}={}){onDone=moves[n]?()=>{done&&done();if(then)api.play(then,{fade:.25})}:null;start(n,fade)},
    get name(){return curName},get clip(){return cur?cur.getClip().name:''},seek(t){if(cur)cur.time=t},time(){return cur?cur.time:0},
    lookAt(){},   // the moves already face the enemy
    weaponPos(v=new THREE.Vector3()){hand.updateWorldMatrix(true,false);return v.copy(tip).applyMatrix4(hand.matrixWorld)},
    update(dt){const M=moves[curName],w=M&&M.slow&&M.slow.find(([a,b])=>cur.time>=a&&cur.time<b);mx.update(w?dt*(1-(1-w[2])*Math.sin((cur.time-w[0])/(w[1]-w[0])*Math.PI)):dt);if(M&&onDone&&cur.time>=Math.min(M.end,cur.getClip().duration)-.02){const f=onDone;onDone=null;f()}}};
  start('idle',0);mx.update(0);root.updateMatrixWorld(true);
  return api}

// what realm-fig3d.js asks for: how to make him, and the moments of his moves. They play at the speed they were made for (after)
export function champion(name){const H=HERO[name],moves={hit:{end:.85},down:{end:2.6,knees:1}};if(H.thrown)moves.thrown={end:H.thrown};H.clips.forEach(([clip,beat,end,slow,round],i)=>{moves[MOVE[i]]={clip,beat,end,slow,round,after:1}});
  for(const n in H.more||{})moves[n]={clip:n,end:H.more[n]};
  return[stage=>make(name,moves,stage),moves]}
