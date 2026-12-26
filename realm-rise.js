"use strict";
/* ================================================================
   STAGES AND SKILL TOMES ON SCREEN
   The Skill Tomes on a champion's page, and the scene that plays when
   a copy lifts a champion to a new stage: he steps forward, a beam of
   light takes him, and he comes out in his new look. The rules are in
   realm-core.js (rlCopy, rlUseSkt, RL_ADDON).
   Loaded after realm-arenafx.js.
   ================================================================ */

/* ---------- Skill Tomes on a champion's page ---------- */
// the color that the + buttons use: the one the student picked while it lasts, else the champion's own, else the lowest that works
const rlSktNow=(p,id)=>{const L=rlSktFor(p,id),v=rlUI().skt;return L.includes(v)?v:L[0]||0};
// what the grey ones are for: said when one is tapped, and by itself when this champion has nothing to read but ten of a lower color
function rlSktHint(p,id,now){const own=Math.min(5,RL_H[id].r),w=rlUI().sktWhy,t=w&&w.id===id?w.r:0,r=t&&t<own&&rlSktHave(p,t)?t:now||rlSktHave(p,own-1)<RL_BINDN?0:own-1;
  return r?`<p class="rl-skhint" role="status">${RL_SKTN[r]} tomes are for ${RL_SKTFOR[r]} champions. Combine ${RL_BINDN} into 1 ${RL_SKTN[r+1].toLowerCase()} at a workbench.</p>`:''}
function rlSktRow(p,id){const now=rlSktNow(p,id),own=Math.min(5,RL_H[id].r);
  return`<div class="rl-skt" role="group" aria-label="Skill Tomes">${[1,2,3,4,5].map(r=>{const n=rlSktHave(p,r),fit=r>=own;
    return`<button data-a="rlSktPick" data-v="${r}" ${n?'':'disabled'} aria-pressed="${r===now}" ${fit?'':'class="off" '}title="${RL_SKTN[r]} Skill Tomes, for ${RL_SKTFOR[r]} champions">${RL_ICON['sk'+r]}<b class="num">${n}</b></button>`}).join('')}${rlSktHint(p,id,now)}</div>`}
function rlSktStars(p,id,i,fx){const v=p.heroes[id].sk[i]-1,r=rlSktNow(p,id),full=v>=RL_SKT;
  return`<div class="rl-sktl"><span class="rl-stars" role="img" aria-label="${v} of ${RL_SKT} Skill Tomes">${'★'.repeat(v)}<i>${'★'.repeat(RL_SKT-v)}</i></span>${v?`<span class="good num">+${v*10}%</span>`:''}${rlAdOn()?rlAdSkill(id,i,v):full?'':`<button class="btn sm" data-a="rlSkt" data-v="${i}" ${r?'':'disabled'} title="${r?`Use a ${RL_SKTN[r].toLowerCase()} Skill Tome`:`Needs a ${RL_SKTN[Math.min(5,RL_H[id].r)].toLowerCase()} Skill Tome`}">${RL_ICON['sk'+(r||Math.min(5,RL_H[id].r))]} +10%</button>`}${fx||''}</div>`}
// the add-on of a stage, lit once the champion has it
function rlAddLine(id,st,i){const A=i&&RL_ADDON[id]&&RL_ADDON[id][i-1];return A?`<p class="rl-add${st>i?' on':''}"><b>Stage ${i+1}</b> ${esc(A.s)}</p>`:''}
Object.assign(REALM_ACTIONS,{
  rlSktPick(d){const R=rlUI(),r=+d.v;if(r<Math.min(5,RL_H[R.hero].r))R.sktWhy={id:R.hero,r};else{R.skt=r;R.sktWhy=null}render()},
  rlSktSee(){const e=document.querySelector('#rlm-body .panel:has(>.stack>.rl-skill)');if(e)e.scrollIntoView({block:'start'})},
  rlSkt(d){const p=P_(),id=rlUI().hero,i=+d.v,r=rlSktNow(p,id),own=Math.min(5,RL_H[id].r);if(!r)return;
    const go=()=>{const q=P_();if(!rlUseSkt(q,id,i,r))return;rlSave(ui.sId);if(typeof rlSfx==='function')rlSfx('ready');rlUI().flash=`${RL_H[id].sk[i].n} is 10% stronger!`;render()};
    if(r===own)return go();
    confirmBox(`Use ${/^[ou]/i.test(RL_SKTN[r])?'an':'a'} ${RL_SKTN[r].toLowerCase()} tome on ${RL_H[id].n}?`,`This tome is made for ${RL_SKTFOR[r]} champions and is hard to find. ${RL_H[id].n} is ${RL_SKTFOR[own]}, so a ${RL_SKTN[own].toLowerCase()} one does the same. Better keep it.`,'Use it anyway',go)}});

/* ---------- the scene ---------- */
const RLRISE={el:null,q:[],raf:0};
// out: what rlSummon returned. Every copy that brought a new stage gets its scene, one after another
function rlRise(out){if(typeof rlSfxNeed==='function'&&out.some(o=>o.note==='stage'))rlSfxNeed('summon');for(const o of out)if(o.note==='stage')RLRISE.q.push({id:o.id,st:o.st});if(!RLRISE.el)rlRiseNext()}
function rlRiseHush(len){if(RLRISE.snd)rlSfxFade(RLRISE.snd,len);RLRISE.snd=null}
function rlRiseEnd(){cancelAnimationFrame(RLRISE.raf);rlRiseHush();if(RLRISE.el)RLRISE.el.remove();RLRISE.el=null;for(const k of['riseA','riseB'])delete BH_AZ[k]}
function rlRiseNext(){rlRiseEnd();const o=RLRISE.q.shift();if(!o)return;const{id,st}=o,H=RL_H[id],E=RL_EL[H.el],A=RL_ADDON[id]&&RL_ADDON[id][st-2],el=RLRISE.el=document.createElement('div');
  el.className='rl-rise';el.setAttribute('role','dialog');el.setAttribute('aria-modal','true');el.setAttribute('aria-label',`${crName(id,st)}, stage ${st}`);
  // the two figures stand here unseen; the canvas shows them. They look straight at the viewer, whose eye is level with them (el)
  const ROOM=1.35,unit=(k,s)=>{BH_AZ[k]={side:true,turn:Math.PI+.3,want:Math.PI,x:0,z:0,el:0,t:performance.now()};return`<div class="rlb-u hero e" id="rlu-${k}" data-room="${ROOM}"><div class="rlb-spr">${rlHeroBody(id,s)}</div></div>`};
  el.innerHTML=`<div class="rs-hide" aria-hidden="true">${unit('riseA',st-1)}${unit('riseB',st)}</div><canvas aria-hidden="true"></canvas>
   <div class="rs-say"><p class="rl-kicker">Stage ${st}</p><h2>${esc(crName(id,st))}</h2><p>+10% health, attack and defense</p>${A?`<p><b>${esc(H.sk[st-1].n)}</b> ${esc(A.s)}</p>`:''}<div class="row"><button class="btn pri" data-space data-rs="next">Continue</button></div></div>
   <button class="btn sm rs-skip" data-space data-rs="skip">Skip${rlSpaceKey()}</button>`;
  document.body.appendChild(el);const cv=el.querySelector(':scope>canvas'),c=cv.getContext('2d'),box=el.querySelectorAll('.rl-artcv'),END=3.6,P=[];
  let t=-1,last=performance.now(),born=last,burst=false,cast=false;const said=()=>{if(!el.classList.contains('done')){el.classList.add('done');if(!RLRISE.q.length)el.querySelector('.rs-skip').remove();el.querySelector('[data-rs=next]').focus({preventScroll:true})}};
  el.onclick=e=>{const b=e.target.closest('[data-rs]'),k=b&&b.dataset.rs;if(k==='next')return rlRiseNext();if(k==='skip'){RLRISE.q=[];if(t>=END)return rlRiseEnd();t=END;burst=cast=true;P.length=0;rlRiseHush();said()}};
  el.onkeydown=e=>{e.stopPropagation();if(e.key==='Escape'){RLRISE.q=[];rlRiseEnd()}};
  const ease=(a,b)=>{const x=Math.max(0,Math.min(1,(t-a)/(b-a)));return x*x*(3-2*x)},on=k=>window.RlFig3d&&RlFig3d.has(k),W=document.createElement('canvas'),w=W.getContext('2d');
  // a figure with its feet at x, y, h high; white: how far it has turned into light
  const figure=(i,x,y,h,white,alpha)=>{if(alpha<=0)return;let src=box[i],ax=260/560,ay=308/420,k=h/224;const flat=!on(i?'riseB':'riseA'),im=flat&&artImg(rlPic3d(id,crStage(st-1+i)));if(flat&&!im)return;
    let sw,sh,dw;if(flat){src=im;sw=im.naturalWidth;sh=im.naturalHeight;dw=h/402*420;ax=210/420;ay=438/462}else{sw=src.width;sh=src.height;if(!sw||!sh)return;dw=560*k*ROOM}
    const dh=dw*sh/sw;const put=(a,im)=>{if(a>0){c.globalAlpha=a;c.drawImage(im,x-dw*ax,y-dh*ay,dw,dh)}};put(alpha*(white>.98?0:1-white*white),src);
    // the shape of light: his outline without the shadow on the floor, which is see-through and drops out when the picture is cut by itself
    if(white>0){if(W.width!==sw||W.height!==sh){W.width=sw;W.height=sh}w.globalCompositeOperation='source-over';w.clearRect(0,0,sw,sh);w.drawImage(src,0,0);w.globalCompositeOperation='destination-in';w.drawImage(src,0,0);w.drawImage(src,0,0);w.drawImage(src,0,0);
      w.globalCompositeOperation='source-atop';w.fillStyle='#fffdf4';w.fillRect(0,0,sw,sh);c.shadowColor=E.l;c.shadowBlur=h*.09*white;put(alpha*white,W);c.shadowBlur=0}c.globalAlpha=1};
  // how far he reaches above his feet and to the sides, wings and weapon included, as parts of h: the biggest are drawn smaller, so they stay on the screen
  const reach=()=>{const m=[1,.5];W.width=140;for(const i of[0,1]){const b=box[i],k=560/140*ROOM/224*(i&&st===3?238/224:1);if(!on(i?'riseB':'riseA')||!b.width)continue;W.height=Math.round(140*b.height/b.width);w.drawImage(b,0,0,W.width,W.height);
      const d=w.getImageData(0,0,140,W.height).data;for(let q=0;q<d.length/4;q++)if(d[q*4+3]>150){m[0]=Math.max(m[0],(308/420*W.height-(q/140|0))*k);m[1]=Math.max(m[1],Math.abs(q%140-65)*k)}}return m};let far=[1,.5];
  const step=now=>{if(RLRISE.el!==el)return;RLRISE.raf=requestAnimationFrame(step);const dt=Math.min(.05,(now-last)/1000);last=now;
    // both looks have to be there before it starts; after a few seconds pictures of them do
    if(t<0){const pic=i=>artImg(rlPic3d(id,crStage(st-1+i)));const up=on('riseA')&&on('riseB'),pics=pic(0)&&pic(1);if(!(up||pics&&now-born>4500))return;t=STILL?END:0;far=reach();if(STILL){burst=cast=true;said()}else if(typeof rlSfx==='function')RLRISE.snd=rlSfx('rise')}
    t+=dt;const r=Math.min(1.5,devicePixelRatio||1),cw=el.clientWidth,ch=el.clientHeight;if(cv.width!==Math.round(cw*r)||cv.height!==Math.round(ch*r)){cv.width=Math.round(cw*r);cv.height=Math.round(ch*r)}
    c.setTransform(r,0,0,r,0,0);c.clearRect(0,0,cw,ch);const x=cw/2,[top,side]=far,near=ease(1,3.5),
      // the camera: first all of him, then it moves in until he fills the screen from the head down, with the words over his legs
      h0=Math.min(ch*.62,ch*.8*.94/(top*1.06+.09),cw*.46/side),h1=Math.max(h0,Math.min(ch*.95,ch*(ch<=480&&top>1.45?.8:1.1)/top,cw*.62/side)),h=h0+(h1-h0)*near,y1=Math.max(ch*.06+top*h1,ch*.7),y0=ch*.8+(y1-ch*.8)*near,lift=h*.09*(ease(1.2,2.3)-ease(3,3.45)),y=y0-lift*(1-near);
    const beam=ease(.7,1.4)*(1-.72*ease(3.1,4)),wide=h*(.3+.14*ease(2.2,3)+.05*Math.sin(t*7))*beam,white=ease(1.4,2.3)*(1-ease(3,3.5));
    // the beam: soft at its edges, brightest in the middle, and its light on the floor
    c.globalCompositeOperation='lighter';if(beam>0){for(const[k,a,col]of[[1.7,.5,E.c],[1.05,.34,E.l],[.42,.5,'#fffdf4']]){const g=c.createLinearGradient(x-wide*k,0,x+wide*k,0);g.addColorStop(0,'transparent');g.addColorStop(.5,col);g.addColorStop(1,'transparent');c.globalAlpha=a*beam;c.fillStyle=g;c.beginPath();c.moveTo(x-wide*k,0);c.lineTo(x-wide*k,y0);c.ellipse(x,y0,wide*k,wide*k*.1,0,Math.PI,0,true);c.lineTo(x+wide*k,0);c.fill()}
      c.save();c.translate(x,y0);c.scale(1,.1);const g=c.createRadialGradient(0,0,0,0,0,h*.75);g.addColorStop(0,'#fffdf4');g.addColorStop(.3,E.l);g.addColorStop(1,'transparent');c.globalAlpha=.55*beam;c.fillStyle=g;c.fillRect(-h,-h,h*2,h*2);c.restore();
      if(P.length<90&&Math.random()<dt*70*beam)P.push({x:x+(Math.random()-.5)*wide*2.4,y:y0,u:(Math.random()-.5)*12,v:-h*(.35+Math.random()*.6),l:1.3,m:1.3,s:1.5+Math.random()*2.5})}
    c.globalCompositeOperation='source-over';c.globalAlpha=1;
    const come=ease(0,.7),turn=ease(2.2,2.95);figure(0,x,y+h*.05*(1-come),h*(.84+.16*come)*(1+.05*turn),white,come*(1-ease(2.45,2.95)));figure(1,x,y,h*(.94+.06*turn)*(1+.05*(turn-ease(3,3.5)))*(st===3?238/224:1),white,ease(2.35,2.8));
    if(!burst&&t>=3){burst=true;rlRiseHush(.1);if(typeof rlSfx==='function')rlSfx('great');for(let i=0;i<70;i++){const a=Math.random()*6.283,v=h*(.5+Math.random()*1.3);P.push({x,y:y-h*.45,u:Math.cos(a)*v,v:Math.sin(a)*v*.8,l:.9+Math.random()*.7,m:1.6,s:2+Math.random()*3.5,g:h*.5})}}
    if(!cast&&t>=3.35){cast=true;if(on('riseB'))RlFig3d.cast(box[1],0,.6)}
    c.globalCompositeOperation='lighter';const f=t>=3?Math.max(0,1-(t-3)/.55):0;if(f>0){const g=c.createRadialGradient(x,y-h*.45,0,x,y-h*.45,h*1.5);g.addColorStop(0,'#ffffff');g.addColorStop(.35,E.l);g.addColorStop(1,'transparent');c.globalAlpha=f*f;c.fillStyle=g;c.fillRect(0,0,cw,ch)}
    for(let i=P.length;i--;){const p=P[i];p.l-=dt;if(p.l<=0){P.splice(i,1);continue}p.x+=p.u*dt;p.y+=p.v*dt;if(p.g){p.v+=p.g*dt;p.u*=1-dt}c.globalAlpha=Math.min(1,p.l/p.m*1.6);const g=c.createRadialGradient(p.x,p.y,0,p.x,p.y,p.s*2.6);g.addColorStop(0,'#fffdf4');g.addColorStop(.35,E.l);g.addColorStop(1,'transparent');c.fillStyle=g;c.fillRect(p.x-p.s*3,p.y-p.s*3,p.s*6,p.s*6)}
    c.globalCompositeOperation='source-over';c.globalAlpha=1;const veil=ease(3,3.8);if(veil>0){const a=ch*(ch<=480?.38:.5),g=c.createLinearGradient(0,a,0,ch*(ch<=480?.68:.8));g.addColorStop(0,'#07060c00');g.addColorStop(1,'#07060cf0');c.globalAlpha=veil;c.fillStyle=g;c.fillRect(0,a,cw,ch-a);c.globalAlpha=1}
    // the old look is gone: only the new one still has to be drawn
    if(t>3&&box[0].isConnected)box[0].closest('.rlb-u').remove();if(t>=END)said()};
  RLRISE.raf=requestAnimationFrame(step)}

(function(){const e=document.createElement('style');e.textContent=`
.rl-rise{position:fixed;inset:0;z-index:9500;background:radial-gradient(ellipse at 50% 60%,#1d1930f2,#07060cfa 70%);animation:rsIn .35s both;overflow:hidden}
@keyframes rsIn{from{opacity:0}}
.rl-rise>canvas{position:absolute;inset:0;width:100%;height:100%}
.rl-rise .rs-hide{position:absolute;inset:0;visibility:hidden}.rl-rise .rs-hide .rlb-u{left:50%;top:64%;height:min(130vh,150vw)}.rl-rise .rs-hide .rlb-spr{animation:none!important}
.rs-say{position:absolute;left:0;right:0;top:73%;padding:0 20px;text-align:center;color:#fff;opacity:0;transform:translateY(12px);transition:opacity .4s,transform .4s;pointer-events:none}
.rl-rise.done .rs-say{opacity:1;transform:none;pointer-events:auto}.rs-say h2{margin:2px 0 6px;font-size:clamp(24px,4vw,38px)}.rs-say p{margin:3px 0;font-size:17px}.rs-say .row{justify-content:center;margin-top:14px}
.rs-skip{position:absolute;right:18px;top:18px}.rs-skip kbd{margin-left:6px;padding:1px 6px;border:1px solid;border-radius:5px;font:600 12px var(--body);opacity:.75}
.rl-skt{display:flex;gap:6px;flex-wrap:wrap}.rl-skt button{display:inline-flex;gap:5px;align-items:center;min-height:36px;padding:4px 9px;border-radius:9px;border:2px solid transparent;background:rgba(255,255,255,.07);color:inherit;font:inherit;cursor:pointer}
.rl-skt button[aria-pressed=true]{border-color:#ffd76a}.rl-skt button.off{opacity:.55}.rl-skt button:disabled{opacity:.4;cursor:default}.rl-skhint{flex-basis:100%;margin:2px 0 0;font-size:14px;line-height:1.35;color:#ffe08a}
.rl-sktl{display:flex;gap:10px;align-items:center;flex-wrap:wrap;margin:3px 0}.rl-sktl .rl-stars i{font-style:normal;opacity:.25}.rl-sktl .btn{padding:3px 10px}
.rl-add{margin:4px 0 0;opacity:.5}.rl-add.on{opacity:1}.rl-add b{color:#ffd76a;margin-right:4px}
.rl-ritem :is(.rl-tome,.rl-gold,.rl-en,.rl-sts){width:34px;height:34px;margin:0}
.rl-skill.ic>.rl-skic{grid-row:1 / span 5}
@media(max-height:700px){.rs-say{top:65%}.rs-say h2{font-size:28px}.rs-say p{font-size:16px;margin:2px 0}.rs-say .row{margin-top:10px}}
@media(max-height:480px){.rs-say{top:53%}.rs-say h2{margin:0;font-size:24px}.rs-say p{margin:1px 0;font-size:15px}.rs-say .row{margin-top:8px}}`;document.head.appendChild(e)})();
