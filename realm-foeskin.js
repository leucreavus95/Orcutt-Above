/* The colors of the Realm's 3D monsters, for the 3D world (realm3d.html) and for battles (renbattle/foe3d.js).
   One model per monster; its color follows the region it lives in. */
// tint: his color per region (g, e, t, l, d, s, a); a region left out keeps the texture's own color, `any` covers the regions without one.
// Light and dark parts keep their contrast, and the glowing eyes keep their color. snow: regions where snow lies on top of him.
// pale: how light his texture is, so the tint lands at full strength (the golem's stone is .3). lift: how much of the tint the painted shadows keep, for
// a body whose undersides are black in the texture and come to light when he moves (the golem's raised arms). own: his texture's own color and how much
// of it those shadows get in regions without a tint. gloss: roughness for wet skin
export const FOE_SKIN={golem:{lift:.8,own:['#b3a287',.4],tint:{g:'#3b5722',e:'#7a2113',l:'#28568f',s:'#4a5f78'},snow:{s:1}},
 slime:{pale:.52,gloss:.32,tint:{g:'#2f7010',e:'#8f1f08',t:'#0a5674'}},
 wolf:{pale:.5,tint:{g:'#5a3a1c',e:'#7d1f10',d:'#3d2a78',s:'#4d7396'},snow:{s:1}},
 drake:{pale:.42,tint:{e:'#841c0b',t:'#0a5674',l:'#28568f',s:'#4d7396',a:'#6e4a10'},snow:{s:1}},
 // the specter's cloth is pale in the file and must never show that way
 specter:{pale:.6,tint:{t:'#0a4f5c',l:'#28408f',d:'#5a1f9a',s:'#3a5f86',a:'#5e3a10',any:'#33205c'}},
 // the wisp: tint is his stone, fire is his flame, his core and the light in the cracks
 wisp:{tint:{t:'#123440',l:'#2a3050',s:'#28405a',a:'#35241a',any:'#2a2a34'},fire:{t:'#0a8cf0',l:'#ffb414',s:'#6fd4ff',a:'#ff6200',any:'#ff6a12'}},
 owl:{pale:.6,tint:{g:'#1a7040',l:'#a3680a',d:'#7a28b4',s:'#1f5aa6',any:'#2a4a3a'}},
 // the imp: his hide takes the color, his plates, horns and claws stay charcoal
 imp:{pale:.55,plates:1,tint:{e:'#86120e',d:'#5a1c78',any:'#7a2216'}},
 // the crab: his shell takes the color, his claw tips and feet stay charcoal. horn: how light the parts are that stay pale (his barnacles)
 crab:{pale:.55,plates:1,horn:[.52,.6],tint:{t:'#0a5674',e:'#8a200c',any:'#0a5674'}},
 // the inkling: his ink takes the color and shines wet, his nibs stay charcoal
 inkling:{pale:.62,plates:1,gloss:.28,tint:{a:'#0b4a3a',any:'#261878'}},
 // Dot: only her ink changes, to the color of the ending the student picked. Her clothes, brass, pen and eyes keep their own
 dot:{ink:.043,tint:{light:'#f2b426',water:'#1668cf',wind:'#1f9147'}},
 // the paper golem: golden paper in the Archive, violet when his element is dark, as The Blank is (rlFoeSkin in realm-images.js); page edges stay pale
 papergolem:{pale:.33,plates:1,horn:[.5,.64],page:[.86,.8,.68],tint:{d:'#3a2470',any:'#9c6d1c'}}};

// the lantern people (realm-lampfolk.js): their coats keep their own colors, only the light in their heads follows the land. [its color, its bright middle]
const LAMP={g:['#ff9a1e','#ffe9ae'],e:['#ff4a10','#ffcf8a'],t:['#10a8d0','#d2fbff'],l:['#ffbe2e','#fff6d2'],d:['#8a3cf0','#ecd8ff'],s:['#3f9fe8','#eefaff'],a:['#ff8420','#ffe2ac']};
FOE_SKIN.lamplighter=FOE_SKIN.lampkeeper={lamp:LAMP,tint:{any:'#ffffff'}};
// the glass (white in his glow picture) burns in color c, whitest in its middle; when the light is out it is dark. (While a fight closes, his pictures are already gone)
function lampSkin(m,c,mid){m.userData.lamp=[c,mid];m.customProgramCacheKey=()=>'lamp';m.onBeforeCompile=sh=>{sh.uniforms.uLamp={value:c};sh.uniforms.uMid={value:mid};
  sh.vertexShader='varying float vTall;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvTall=position.y;');   // only his head holds glass: from afar the small pictures of the glass bleed into a seam of his coat
  sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nuniform vec3 uLamp,uMid;varying float vTall;float pane;').replace('#include <map_fragment>','#include <map_fragment>\n#ifdef USE_EMISSIVEMAP\npane=dot(texture2D(emissiveMap,vEmissiveMapUv).rgb,vec3(.3,.59,.11))*step(.2,vTall);diffuseColor.rgb*=1.-.8*smoothstep(.02,.3,pane);\n#endif')
   .replace('#include <emissivemap_fragment>','totalEmissiveRadiance*=mix(uLamp,uMid,smoothstep(.3,.8,pane))*smoothstep(.0,.35,pane);')}}
// one of them with a light of his own: gives f(seconds, how much of it burns), which lets it flicker a little and go out
export function lampOwn(o){const L=[];o.traverse(q=>{const w=q.isMesh&&q.material.userData.lamp;if(!w)return;q.material=q.material.clone();lampSkin(q.material,...w);L.push(q.material)});const f0=Math.random()*9;
  return(t,on)=>{const k=on*(1+.06*Math.sin(t*7.3+f0)+.05*Math.sin(t*11.9+f0*2));for(const m of L)m.emissiveIntensity=k}}

// a burning core in a stone shell: the "fire" piece glows, hottest where it faces you; the stone piece keeps its light and dark, and its pale cracks glow too
function fireShell(m,stone,fire){const F=m.name==='fire';m.customProgramCacheKey=()=>'fireshell'+(F?1:0);m.onBeforeCompile=sh=>{sh.uniforms.uTint={value:stone};sh.uniforms.uFire={value:fire};
  sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nuniform vec3 uTint,uFire;vec3 hot;').replace('#include <map_fragment>','#include <map_fragment>\nfloat lum=dot(diffuseColor.rgb,vec3(.3,.59,.11));'+(F?'hot=uFire*(.55+lum);diffuseColor.rgb=uFire*.12;':'float crack=smoothstep(.12,.3,lum);hot=uFire*crack*.85;diffuseColor.rgb=mix(uTint*min(pow(lum/.05,1.2),2.2),uFire*.2,crack);'))
   .replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\n'+(F?'float face=abs(dot(normalize(vViewPosition),normal));totalEmissiveRadiance+=hot*(.32+.75*face*face)+(uFire*.3+pow(uFire,vec3(.35))*.32)*pow(face,5.);':'totalEmissiveRadiance+=hot;'))}}
const SNOW='diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.8,.88,.97),smoothstep(.4,.62,vUp+(lum-uPale)*.5)*(1.-eye));';

// the paper golem's book has the right third of his picture: its leather takes the color, gold lines, pages and iron keep their own
const BOOK='if(vMapUv.x>.6667){vec3 own=diffuseColor.rgb;eye=0.;hide=mix(uTint*min(pow(lum/.2,1.25),1.9),own*vec3(1.05,.95,.72),smoothstep(.15,.3,own.r-own.b));if(vMapUv.y>.648&&!(vMapUv.x>.88&&vMapUv.y>.782&&vMapUv.y<.883)&&!(vMapUv.x>.944&&vMapUv.y>.88))hide=own*vec3(.9,.84,.74);}';
// ink is everything in the picture that is far bluer than red or green; its light and dark stay
function inkSkin(m,tint,pale){m.customProgramCacheKey=()=>'inkskin';m.onBeforeCompile=sh=>{sh.uniforms.uTint={value:tint};sh.uniforms.uPale={value:pale};
  sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nuniform vec3 uTint;uniform float uPale;').replace('#include <map_fragment>',`#include <map_fragment>
      float ink=smoothstep(.25,.55,(diffuseColor.b-max(diffuseColor.r,diffuseColor.g))/max(diffuseColor.b,.004)),lum=dot(diffuseColor.rgb,vec3(.3,.59,.11));diffuseColor.rgb=mix(diffuseColor.rgb,uTint*min(lum/uPale,1.6),ink);`)}}
// no tint: he keeps his texture, only its painted shadows are lifted, as they are in every other region
function ownSkin(Color,o,E){const own=new Color(E.own[0]).multiplyScalar(E.own[1]);o.traverse(q=>{if(!q.isMesh||q.material.name==='keep')return;q.material=q.material.clone();q.material.customProgramCacheKey=()=>'enemy-own';q.material.onBeforeCompile=sh=>{sh.uniforms.uOwn={value:own};
  sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nuniform vec3 uOwn;').replace('#include <map_fragment>',`#include <map_fragment>
      float eye=smoothstep(.72,.88,(diffuseColor.r-diffuseColor.b)/max(diffuseColor.r,.02))*smoothstep(.12,.3,diffuseColor.r);
      float lum=dot(diffuseColor.rgb,vec3(.3,.59,.11));diffuseColor.rgb+=(1.-eye)*uOwn*exp(-3.*min(pow(lum/${(E.pale||.3).toFixed(2)},1.5),2.2))*smoothstep(.0,.008,lum);`)}})}
// give the model `o` the colors of region r. Color: three.js's own. dim: darkens the tint where the lights are strong
export function foeSkin(Color,o,name,r,dim=1){const E=FOE_SKIN[name],c=E&&(E.tint[r]||E.tint.any);if(!c)return E&&E.own&&ownSkin(Color,o,E);
  const snow=E.snow&&E.snow[r],tint=new Color(c).multiplyScalar(dim);
  o.traverse(q=>{if(!q.isMesh||q.material.name==='keep')return;q.material=q.material.clone();const book=q.material.name==='bookgolem';if(E.lamp)return lampSkin(q.material,...(E.lamp[r]||E.lamp.g).map(v=>new Color(v)));if(E.ink)return inkSkin(q.material,tint,E.ink);if(E.fire)return fireShell(q.material,tint,new Color(E.fire[r]||E.fire.any));
    if(E.gloss)q.material.roughness=E.gloss;q.material.customProgramCacheKey=()=>'enemy'+(snow?'-snow':'')+(E.plates?'-plates':'')+(E.horn?'-horn':'')+(book?'-book':'')+(E.lift?'-lift':'');q.material.onBeforeCompile=sh=>{sh.uniforms.uTint={value:tint};sh.uniforms.uPale={value:E.pale||.3};if(E.horn){sh.uniforms.uHorn={value:E.horn};sh.uniforms.uPage={value:E.page||[.62,.64,.62]}}
    if(snow)sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nvarying float vUp;').replace('#include <begin_vertex>','#include <begin_vertex>\nvUp=normal.y;');
    sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nuniform vec3 uTint;uniform float uPale;'+(E.horn?'uniform vec2 uHorn;uniform vec3 uPage;':'')+(snow?'varying float vUp;':'')).replace('#include <map_fragment>',`#include <map_fragment>
      float eye=smoothstep(.72,.88,(diffuseColor.r-diffuseColor.b)/max(diffuseColor.r,.02))*smoothstep(.12,.3,diffuseColor.r);
      float lum=dot(diffuseColor.rgb,vec3(.3,.59,.11));float lit=min(pow(lum/uPale,1.5),2.2);${E.lift?`lit+=${E.lift.toFixed(2)}*exp(-3.*lit)*smoothstep(.0,.008,lum);`:''}vec3 hide=uTint*lit;${E.plates?'hide=mix(diffuseColor.rgb*.8+uTint*.05,hide+uTint*.06,smoothstep(.05,.16,lum));':''}${E.horn?'hide=mix(hide,diffuseColor.rgb*uPage+uTint*.12,smoothstep(uHorn.x,uHorn.y,lum));':''}${book?BOOK:''}diffuseColor.rgb=mix(hide,diffuseColor.rgb,eye);${snow?SNOW:''}`)}})}
