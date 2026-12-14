// Face features for the 3D avatar, drawn on a 512x512 canvas that is painted onto the front
// of the head. 5 eyes, 5 brows, 5 noses, 5 mouths. Colours: eye colour, skin (for shading), hair (brows).
const INK='#3a2620';
function shade(hex,k){const n=parseInt(hex.slice(1),16);let r=n>>16,g=n>>8&255,b=n&255;const f=c=>Math.max(0,Math.min(255,Math.round(k<0?c*(1+k):c+(255-c)*k)));return'#'+((1<<24)|(f(r)<<16)|(f(g)<<8)|f(b)).toString(16).slice(1)}

// each eye drawn centred at (0,0), right eye is mirrored. s = size unit
const EYES=[
  // 0 big round anime eyes
  (x,c)=>{x.beginPath();x.ellipse(0,0,34,42,0,0,7);x.fillStyle='#fff';x.fill();
    x.beginPath();x.ellipse(2,6,26,34,0,0,7);x.fillStyle=c;x.fill();
    x.beginPath();x.ellipse(2,10,14,20,0,0,7);x.fillStyle=shade(c,-.55);x.fill();
    x.beginPath();x.ellipse(-8,-8,9,11,0,0,7);x.fillStyle='#fff';x.fill();x.beginPath();x.arc(12,20,5,0,7);x.fill();
    x.lineWidth=8;x.strokeStyle=INK;x.beginPath();x.ellipse(0,0,34,42,0,Math.PI*1.08,Math.PI*1.92);x.stroke();
    x.lineWidth=4;x.beginPath();x.ellipse(0,0,34,42,0,Math.PI*.15,Math.PI*.85);x.stroke()},
  // 1 almond eyes with a lash flick
  (x,c)=>{x.save();x.beginPath();x.moveTo(-38,6);x.quadraticCurveTo(-4,-36,38,0);x.quadraticCurveTo(4,32,-38,6);x.closePath();x.fillStyle='#fff';x.fill();x.clip();
    x.beginPath();x.arc(0,4,22,0,7);x.fillStyle=c;x.fill();x.beginPath();x.arc(0,6,11,0,7);x.fillStyle=shade(c,-.6);x.fill();
    x.beginPath();x.arc(-7,-4,6,0,7);x.fillStyle='#fff';x.fill();x.restore();
    x.lineWidth=8;x.strokeStyle=INK;x.lineCap='round';x.beginPath();x.moveTo(-40,8);x.quadraticCurveTo(-4,-38,40,0);x.lineTo(50,-8);x.stroke()},
  // 2 sleepy half-lidded eyes
  (x,c)=>{x.save();x.beginPath();x.ellipse(0,6,32,26,0,0,7);x.clip();x.fillStyle='#fff';x.fillRect(-40,-4,80,40);
    x.beginPath();x.arc(0,10,20,0,7);x.fillStyle=c;x.fill();x.beginPath();x.arc(0,12,10,0,7);x.fillStyle=shade(c,-.6);x.fill();
    x.beginPath();x.arc(-6,4,5,0,7);x.fillStyle='#fff';x.fill();x.restore();
    x.lineWidth=9;x.strokeStyle=INK;x.lineCap='round';x.beginPath();x.moveTo(-36,-2);x.lineTo(36,-6);x.stroke();
    x.lineWidth=4;x.beginPath();x.ellipse(0,6,32,26,0,Math.PI*.2,Math.PI*.8);x.stroke()},
  // 3 happy closed eyes ^ ^
  (x,c)=>{x.lineWidth=10;x.strokeStyle=INK;x.lineCap='round';x.beginPath();x.moveTo(-30,10);x.quadraticCurveTo(0,-30,30,10);x.stroke()},
  // 4 bold determined eyes
  (x,c)=>{x.beginPath();x.moveTo(-34,-10);x.lineTo(34,-2);x.quadraticCurveTo(32,30,0,30);x.quadraticCurveTo(-34,28,-34,-10);x.closePath();x.fillStyle='#fff';x.fill();
    x.save();x.clip();x.beginPath();x.arc(4,10,20,0,7);x.fillStyle=c;x.fill();x.beginPath();x.arc(4,12,10,0,7);x.fillStyle=shade(c,-.6);x.fill();
    x.beginPath();x.arc(-4,4,5,0,7);x.fillStyle='#fff';x.fill();x.restore();
    x.lineWidth=9;x.strokeStyle=INK;x.lineCap='round';x.beginPath();x.moveTo(-38,-12);x.lineTo(38,-2);x.stroke()},
];
const BROWS=[
  (x,c)=>{x.beginPath();x.moveTo(-30,6);x.quadraticCurveTo(0,-14,30,2);x.lineWidth=9;x.strokeStyle=c;x.lineCap='round';x.stroke()},           // soft arch
  (x,c)=>{x.beginPath();x.moveTo(-30,0);x.lineTo(30,-2);x.lineWidth=9;x.strokeStyle=c;x.lineCap='round';x.stroke()},                        // straight
  (x,c)=>{x.beginPath();x.moveTo(-32,6);x.quadraticCurveTo(-4,-12,32,0);x.lineTo(30,10);x.quadraticCurveTo(-4,0,-32,14);x.closePath();x.fillStyle=c;x.fill()}, // thick
  (x,c)=>{x.beginPath();x.moveTo(-30,-8);x.lineTo(30,8);x.lineWidth=10;x.strokeStyle=c;x.lineCap='round';x.stroke()},                       // angled (serious)
  (x,c)=>{x.beginPath();x.moveTo(-26,8);x.quadraticCurveTo(0,-18,26,4);x.lineWidth=6;x.strokeStyle=c;x.lineCap='round';x.stroke()},          // thin raised
];
const NOSES=[
  (x,k)=>{x.beginPath();x.ellipse(0,0,7,5,0,0,7);x.fillStyle=k;x.fill()},                                                         // dot
  (x,k)=>{x.beginPath();x.ellipse(0,0,14,10,0,0,7);x.fillStyle=shade(k,.25);x.fill();x.beginPath();x.ellipse(-5,4,3,2,0,0,7);x.ellipse(5,4,3,2,0,0,7);x.fillStyle=k;x.fill()}, // button
  (x,k)=>{x.beginPath();x.moveTo(2,-14);x.lineTo(-6,6);x.lineTo(6,6);x.lineWidth=5;x.strokeStyle=k;x.lineCap='round';x.lineJoin='round';x.stroke()}, // L line
  (x,k)=>{x.beginPath();x.moveTo(0,-4);x.lineTo(-8,6);x.lineTo(8,6);x.closePath();x.fillStyle=k;x.fill()},                          // little triangle
  (x,k)=>{x.beginPath();x.moveTo(-8,2);x.quadraticCurveTo(0,10,8,2);x.lineWidth=5;x.strokeStyle=k;x.lineCap='round';x.stroke()},    // soft curve
];
const MOUTHS=[
  (x)=>{x.beginPath();x.moveTo(-26,-4);x.quadraticCurveTo(0,22,26,-4);x.lineWidth=8;x.strokeStyle=INK;x.lineCap='round';x.stroke()},  // smile
  (x)=>{x.beginPath();x.moveTo(-30,-8);x.lineTo(30,-8);x.quadraticCurveTo(28,30,0,30);x.quadraticCurveTo(-28,30,-30,-8);x.closePath();x.fillStyle='#7a2a32';x.fill();
    x.save();x.clip();x.fillStyle='#fff';x.fillRect(-30,-10,60,12);x.beginPath();x.ellipse(0,30,16,10,0,0,7);x.fillStyle='#e26b7a';x.fill();x.restore();
    // outline the mouth shape again (the last path drawn was the tongue)
    x.beginPath();x.moveTo(-30,-8);x.lineTo(30,-8);x.quadraticCurveTo(28,30,0,30);x.quadraticCurveTo(-28,30,-30,-8);x.closePath();
    x.lineWidth=6;x.strokeStyle=INK;x.lineJoin='round';x.stroke()},                                                                   // big grin
  (x)=>{x.beginPath();x.ellipse(0,4,10,13,0,0,7);x.fillStyle='#7a2a32';x.fill();x.lineWidth=6;x.strokeStyle=INK;x.stroke()},            // small o
  (x)=>{x.beginPath();x.moveTo(-22,4);x.quadraticCurveTo(6,12,26,-8);x.lineWidth=8;x.strokeStyle=INK;x.lineCap='round';x.stroke()},     // smirk
  (x)=>{x.beginPath();x.moveTo(-22,0);x.quadraticCurveTo(-11,12,0,0);x.quadraticCurveTo(11,12,22,0);x.lineWidth=7;x.strokeStyle=INK;x.lineCap='round';x.lineJoin='round';x.stroke()}, // cat :3
];
export const FACE_COUNTS={eyes:EYES.length,brows:BROWS.length,nose:NOSES.length,mouth:MOUTHS.length};

// Draw a whole face. f={eyes,brows,nose,mouth,eyeColor,browColor,skin}. Layout in 512 units.
export function drawFace(cv,f,L={eyeY:236,eyeDX:100,browY:158,noseY:312,mouthY:368,scale:1.3}){
  const x=cv.getContext('2d');x.clearRect(0,0,cv.width,cv.height);const k=cv.width/512;
  x.save();x.scale(k,k);
  const S=L.scale||1;
  const at=(px,py,mir,fn)=>{x.save();x.translate(px,py);x.scale(S*(mir?-1:1),S);fn();x.restore()};
  // a little blush
  x.fillStyle='rgba(240,120,120,.22)';[-1,1].forEach(s=>{x.beginPath();x.ellipse(256+s*(L.eyeDX+18),L.noseY+20,30,16,0,0,7);x.fill()});
  const E=EYES[f.eyes|0]||EYES[0],B=BROWS[f.brows|0]||BROWS[0],N=NOSES[f.nose|0]||NOSES[0],M=MOUTHS[f.mouth|0]||MOUTHS[0];
  [-1,1].forEach(s=>{at(256+s*L.eyeDX,L.eyeY,s<0,()=>E(x,f.eyeColor||'#5a3a22'));at(256+s*L.eyeDX,L.browY,s<0,()=>B(x,f.browColor||'#3a2620'))});
  at(256,L.noseY,false,()=>N(x,shade(f.skin||'#f0c8a8',-.35)));
  at(256,L.mouthY,false,()=>M(x));
  x.restore();
}
