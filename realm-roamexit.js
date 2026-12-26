/* ================================================================
   HOW A ROAMING BOSS LEAVES when the fight is over. Those with wings fly off; the others, and everyone who is
   beaten, go back into what they are made of: embers, water, light, ink, snow, pages, stones.
     makeExit(A)  A: scene, heightAt, add, glow, puff, stones, tall, reg, camera (from realm-roam.js)
       ready(o)   the model o gets the paint that can come apart, long before it is needed
       step(o,k,x,z,low)  k: 0..1, how far he is gone. low: he lies on the ground
       come(k,x,z,dt)     the other way round, when he appears: k: 0..1, how far he is there
   ================================================================ */
import * as THREE from './three.module.min.js';
const {sin,cos,random,min,max}=Math;
// edge: the color along the line where he comes apart, from the top down. lit: how much it glows
const WAY={g:{edge:'#8a8a72'},e:{edge:'#ff7a1c',lit:1},t:{edge:'#bff0ff',lit:.5},l:{edge:'#ffe58a',lit:1},d:{edge:'#5b46d8',lit:.4},s:{edge:'#f2faff',lit:.5},a:{edge:'#fff1c4',lit:.35}};
export function makeExit({scene,heightAt,add,glow,puff,stones,tall,reg}){
  const W=WAY[reg]||WAY.g,U={gone:{value:0},base:{value:0},high:{value:1},rim:{value:new THREE.Color(W.edge)}};let page=null;
  function ready(o){o.traverse(q=>{const m=q.isMesh&&q.material;if(!m||m.userData.comesApart)return;m.userData.comesApart=true;const was=m.onBeforeCompile,key=m.customProgramCacheKey();
    m.onBeforeCompile=(sh,r)=>{if(was)was.call(m,sh,r);Object.assign(sh.uniforms,{uGone:U.gone,uBase:U.base,uHigh:U.high,uRim:U.rim});
      sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vAt;').replace('#include <project_vertex>','#include <project_vertex>\nvAt=(modelMatrix*vec4(transformed,1.)).xyz;');
      sh.fragmentShader=sh.fragmentShader.replace('#include <common>',`#include <common>
        uniform float uGone,uBase,uHigh;uniform vec3 uRim;varying vec3 vAt;
        float gh(vec3 p){return fract(sin(dot(p,vec3(127.1,311.7,74.7)))*43758.5453);}
        float gn(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(gh(i),gh(i+vec3(1,0,0)),f.x),mix(gh(i+vec3(0,1,0)),gh(i+vec3(1,1,0)),f.x),f.y),mix(mix(gh(i+vec3(0,0,1)),gh(i+vec3(1,0,1)),f.x),mix(gh(i+vec3(0,1,1)),gh(i+vec3(1,1,1)),f.x),f.y),f.z);}`)
      .replace('#include <opaque_fragment>',`#include <opaque_fragment>
        if(uGone>0.){float h=clamp((vAt.y-uBase)/uHigh,0.,1.);h=1.-h;float n=(gn(vAt*1.7)*.65+gn(vAt*4.3)*.35)*.45+h*.75,q=uGone*1.36-.08-n;if(q>0.)discard;gl_FragColor.rgb=mix(gl_FragColor.rgb,uRim*${(1+(W.lit||0)).toFixed(2)},smoothstep(-.09,-.015,q));}`)};
    m.customProgramCacheKey=()=>key+'-apart-'+reg;m.needsUpdate=true})}
  // small things that he turns into: from where he comes apart right now
  function bits(k,x,z,low,dt){const y0=heightAt(x,z),H=U.high.value,y=y0+H*(1-k),R=tall*(low?.42:.26),n=dt*(reg==='g'?16:46);for(let i=0;i<n||i===0&&random()<n;i++){if(i+1>n&&random()>n%1)break;
      const a=random()*6.283,r=R*Math.sqrt(random()),px=x+cos(a)*r,pz=z+sin(a)*r,py=y+(random()-.5)*H*.22;
      if(reg==='g'){stones(px,py,pz,1,.34+random()*.3,2.4);if(random()<.5)puff(px,py,pz,1.7)}
      else if(reg==='a'){page||(page=new THREE.PlaneGeometry(.62,.84));const o=new THREE.Mesh(page,new THREE.MeshLambertMaterial({color:random()<.7?'#f4e7c3':'#c9a86a',side:THREE.DoubleSide,emissive:'#5a4a28'})),sp=random()*6;o.position.set(px,py,pz);add(o,2,(q,d)=>{o.position.x+=(cos(a)*1.6+sin(q*9+sp)*1.4)*d;o.position.z+=(sin(a)*1.6+cos(q*8+sp)*1.4)*d;o.position.y+=(2.6-4.2*q)*d;o.rotation.set(sp+q*7,q*5,sp+q*4);o.scale.setScalar(min(1,q*9)*min(1,(1-q)*4))},()=>o.material.dispose())}
      else if(reg==='t'||reg==='s'){puff(px,py,pz,reg==='s'?1.5:1.25,reg==='s'?random()<.4?'#b9d2e8':'#e9f3fb':random()<.5?'#d8f6ff':'#7fcfe6',reg==='s'?.5:.8);if(reg==='t'){const o=glow('#9fe6ff',.28);let vy=3+random()*3;o.position.set(px,py,pz);add(o,.8,(q,d)=>{vy-=13*d;o.position.y+=vy*d;o.position.x+=cos(a)*2.4*d;o.position.z+=sin(a)*2.4*d;o.material.opacity=1-q})}}
      else{const c=reg==='e'?random()<.5?'#ff9a3c':'#ff5a1c':reg==='l'?random()<.5?'#ffe27a':'#fff6d0':'#7a62f0',o=glow(c,.3+random()*.5),sp=random()*6;o.position.set(px,py,pz);add(o,1.5+random()*.7,(q,d)=>{o.position.y+=(1.4+2.4*q)*d;o.position.x+=sin(q*6+sp)*1.1*d;o.position.z+=cos(q*5+sp)*1.1*d;o.material.opacity=1-q});if(reg==='e'&&random()<.35)puff(px,py,pz,1.5,'#4a423e')}}}
  let last=0;
  function step(o,k,x,z,low,dt){U.base.value=heightAt(x,z);U.high.value=tall*(low?.62:1.05);U.gone.value=min(1,k);if(k>.45&&last<=.45)o.traverse(q=>{if(q.isMesh)q.castShadow=false});last=k;if(k<.94)bits(k,x,z,low,dt)}
  function come(k,x,z,dt){U.base.value=heightAt(x,z);U.high.value=tall*1.05;U.gone.value=max(0,1-k);if(k>.06)bits(1-k,x,z,false,dt)}
  return{ready,step,come,reset(){U.gone.value=0;last=0}}}
