"use strict";
/* ================================================================
   REALM ART: the elements' signs and the stars.
   ================================================================ */
function rlGlyph(el,col,s){const k=s||1;return`<g transform="scale(${k})">${{
  fire:`<path d="M0 -9 C5 -4 7 0 5 4 C4 7 1 9 0 9 C-1 9 -4 7 -5 4 C-7 0 -3 -2 -2 -6 C-1 -3 0 -2 1 -2 C2 -4 1 -7 0 -9Z" fill="${col}"/>`,
  water:`<path d="M0 -9 C4 -3 7 1 7 4 C7 7.5 4 9.5 0 9.5 C-4 9.5 -7 7.5 -7 4 C-7 1 -4 -3 0 -9Z" fill="${col}"/>`,
  wind:`<path d="M-8 -2 Q2 -2 4 -6 Q6 -10 1 -9 M-8 3 Q6 3 7 0 M-6 7 Q3 7 4 10" stroke="${col}" stroke-width="2.4" fill="none" stroke-linecap="round"/>`,
  light:`<circle r="4.2" fill="${col}"/>${[0,1,2,3,4,5,6,7].map(i=>{const a=i*Math.PI/4;return`<path d="M${(6*Math.cos(a)).toFixed(1)} ${(6*Math.sin(a)).toFixed(1)} L${(9*Math.cos(a)).toFixed(1)} ${(9*Math.sin(a)).toFixed(1)}" stroke="${col}" stroke-width="2" stroke-linecap="round"/>`}).join('')}`,
  dark:`<path d="M3 -9 A9 9 0 1 0 8 5 A7 7 0 1 1 3 -9Z" fill="${col}"/>`
 }[el]||''}</g>`}
function rlElChip(el){const E=RL_EL[el];return`<span class="rl-elc" style="--ec:${E.c}" title="${E.n}"><svg viewBox="-11 -11 22 22" width="14" height="14">${rlGlyph(el,'#fff',.9)}</svg></span>`}
function rlStars(n,cls){return`<span class="rl-stars ${cls||''}">${'★'.repeat(n)}</span>`}
