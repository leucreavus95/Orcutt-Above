"use strict";
/* ================================================================
   REALM FIGURES: a capsule shape the creatures are drawn with, and
   sterner eyes for the painted monsters. Loaded after realm-battle.js.
   ================================================================ */
function rlfCap(x1,y1,w1,x2,y2,w2){const dx=x2-x1,dy=y2-y1,l=Math.hypot(dx,dy)||1,nx=-dy/l,ny=dx/l,r1=w1/2,r2=w2/2,f=v=>v.toFixed(1);
  return`M${f(x1+nx*r1)} ${f(y1+ny*r1)} L${f(x2+nx*r2)} ${f(y2+ny*r2)} A${f(r2)} ${f(r2)} 0 0 0 ${f(x2-nx*r2)} ${f(y2-ny*r2)} L${f(x1-nx*r1)} ${f(y1-ny*r1)} A${f(r1)} ${f(r1)} 0 0 0 ${f(x1+nx*r1)} ${f(y1+ny*r1)}Z`}
for(const k in RL_PC)delete RL_PC[k];

/* ---------- monsters: glowing eyes instead of cartoon eyes ---------- */
const _rlMon=rlMonSVG;
rlMonSVG=function(type,el,boss,opt){
  let s=_rlMon(type,el,boss,opt);
  // swap round white eyes + pupils for glowing almond eyes
  s=s.replace(/<ellipse cx="([\d.]+)" cy="([\d.]+)" rx="([\d.]+)" ry="([\d.]+)" fill="([^"]+)" filter="url\(#(\w+)\)"\/><ellipse cx="([\d.]+)" cy="([\d.]+)" rx="[\d.]+" ry="[\d.]+" fill="[^"]+" filter="url\(#\w+\)"\/><circle cx="[\d.]+" cy="[\d.]+" r="[\d.]+" fill="#141218"\/><circle cx="[\d.]+" cy="[\d.]+" r="[\d.]+" fill="#141218"\/>/g,(m,x1,y1,rx,ry,col,f,x2,y2)=>{const r=+rx,eye=(x,y,sd)=>`<path d="M${x-r*1.2} ${+y+r*.2} Q${x} ${y-r*.9} ${+x+r*1.2} ${y-r*.5*sd} Q${x} ${+y+r*.7} ${x-r*1.2} ${+y+r*.2}Z" fill="${col}" filter="url(#${f})"/><path d="M${x-r*.15} ${y-r*.5} L${+x+r*.15} ${+y+r*.5}" stroke="#141218" stroke-width="${(r*.35).toFixed(1)}" stroke-linecap="round"/>`;
    return`<path d="M${x1-r*1.6} ${y1-r*1.2} L${+x1+r*1.1} ${y1-r*.5}" stroke="#141218" stroke-width="${(r*.5).toFixed(1)}" stroke-linecap="round"/><path d="M${+x2+r*1.6} ${y2-r*1.2} L${x2-r*1.1} ${y2-r*.5}" stroke="#141218" stroke-width="${(r*.5).toFixed(1)}" stroke-linecap="round"/>`+eye(+x1,+y1,1)+eye(+x2,+y2,-1)});
  // slime smile and owl sclera discs -> sterner shapes
  s=s.replace('<path d="M88 172 Q100 180 112 172" stroke="#141218" stroke-width="3" fill="none" stroke-linecap="round"/>','<path d="M86 174 L92 170 L98 175 L104 170 L110 175 L114 171" stroke="#141218" stroke-width="3" fill="none" stroke-linejoin="round"/>');
  s=s.replace('<circle cx="80" cy="124" r="17" fill="#f4efe7"/><circle cx="120" cy="124" r="17" fill="#f4efe7"/>','<path d="M62 114 Q80 104 98 118 Q80 134 62 114Z M138 114 Q120 104 102 118 Q120 134 138 114Z" fill="#141218" opacity=".55"/>');
  s=s.replace('<circle cx="94" cy="136" r="3" fill="#fff"/>','');
  return s;
};

/* ---------- battle sprite sizing for the taller figures ---------- */
(function(){const st=document.createElement('style');st.textContent=`
.rlb-u.hero{aspect-ratio:200/446;height:calc(40% * var(--s))}
.rlb-u.hero.e .rlb-spr svg{transform:scaleX(-1)}
.rl-body .fg-up{animation:fgBreath 3.2s ease-in-out infinite;transform-origin:108px 200px;transform-box:view-box}
.rl-body .fg-head{animation:fgHead 4.6s ease-in-out infinite;transform-origin:110px 80px;transform-box:view-box}
.rl-port .fg-head{animation:fgHead 4.6s ease-in-out infinite;transform-origin:110px 80px;transform-box:view-box}
.fg-item{animation:rlFloat 2.6s ease-in-out infinite}
@keyframes fgBreath{50%{transform:rotate(-1.2deg) translateY(1.5px)}}
@keyframes fgHead{0%,100%{transform:rotate(0)}50%{transform:rotate(2.5deg)}}
.rlb-u.hero .rlb-tag{bottom:92%}
@media(prefers-reduced-motion:reduce){.fg-up,.fg-head,.fg-item{animation:none!important}}
`;document.head.appendChild(st)})();
