/* ================================================================
   ORCUTT ABOVE · THE REALM · the arena picture with its depth
   Every arena picture (art/bh-<kind>.webp, -p for an upright phone) has a small second picture, art/bh-<kind>-d.png, that says how far
   away each place in it is. Here the picture is stretched over that shape, so when the camera in realm-view.js moves, the wall, the
   trees and the floor shift against each other. Without WebGL the plain picture behind it stays.
   A new arena picture needs its depth picture; both come from one tool (behind-camera/tools/bgd.js).
   Loaded after realm-view.js; bhCamera calls bhDepth once per frame.
   ================================================================ */
const BHD={cv:null,gl:null,key:'',ready:false,off:false,seen:''};
const BHD_FAR=160;   // the distance that a full white depth picture means
function bhDepthGL(){const cv=document.createElement('canvas');cv.className='rl-depth';const gl=cv.getContext('webgl',{antialias:true,alpha:true,depth:true,powerPreference:'low-power'});if(!gl){BHD.off=true;return false}
  const sh=(t,s)=>{const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);return o},P=gl.createProgram();
  // p: a point as the resting camera sees it: across, up and away. C: its height and turn at rest; E: the same now, and how far it moved
  gl.attachShader(P,sh(gl.VERTEX_SHADER,`attribute vec3 p;attribute vec2 u;uniform vec4 C,E;uniform vec3 M;varying vec2 v;
void main(){float y=C.x+p.y*C.z-p.z*C.w,z=p.z*C.z+p.y*C.w;vec2 d=vec2(y-E.x,z+E.y);float a=d.y*E.z-d.x*E.w,h=d.x*E.z+d.y*E.w;v=u;gl_Position=vec4((p.x-M.z)*M.x,h*M.y,(a-200.)/200.*a,a);}`));
  gl.attachShader(P,sh(gl.FRAGMENT_SHADER,`precision mediump float;varying vec2 v;uniform sampler2D t;void main(){gl_FragColor=vec4(texture2D(t,v).rgb,1.);}`));
  gl.linkProgram(P);if(!gl.getProgramParameter(P,gl.LINK_STATUS)){BHD.off=true;return false}gl.useProgram(P);gl.enable(gl.DEPTH_TEST);
  cv.addEventListener('webglcontextlost',e=>{e.preventDefault();cv.remove();BHD.off=true});
  Object.assign(BHD,{cv,gl,P,loc:n=>gl.getUniformLocation(P,n),pos:gl.createBuffer(),idx:gl.createBuffer()});return true}
// the picture and its shape, once both are here
function bhDepthLoad(key,C){BHD.key=key;BHD.ready=false;const im=new Image(),dp=new Image(),all=[im,dp].map(i=>new Promise((a,b)=>{i.onload=a;i.onerror=b}));im.src=`art/${key}.webp?2`;dp.src=`art/${key}-d.png?2`;
  Promise.all(all).then(()=>{if(BHD.key!==key)return;const gl=BHD.gl,W=dp.naturalWidth,H=dp.naturalHeight,c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d',{willReadFrequently:true});g.drawImage(dp,0,0);const D=g.getImageData(0,0,W,H).data,
    t=Math.tan(C.fov*Math.PI/360),V=new Float32Array(W*H*5),I=new Uint16Array((W-1)*(H-1)*6);let n=0;
   // what lies far behind the wall is moved closer together: treetops in front of the sky would tear at their edges
   for(let y=0;y<H;y++)for(let x=0;x<W;x++){const i=y*W+x,u=x/(W-1),v=y/(H-1),far=(D[i*4]*256+D[i*4+1])/65535*BHD_FAR,d=far>46?46+(far-46)*.12:Math.max(2,far);V.set([(u*2-1)*t*C.asp*d,(1-v*2)*t*d,d,u,v],i*5);if(x<W-1&&y<H-1){I.set([i,i+W,i+1,i+1,i+W,i+W+1],n);n+=6}}
   gl.bindBuffer(gl.ARRAY_BUFFER,BHD.pos);gl.bufferData(gl.ARRAY_BUFFER,V,gl.STATIC_DRAW);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,BHD.idx);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,I,gl.STATIC_DRAW);BHD.n=n;
   const p=gl.getAttribLocation(BHD.P,'p'),u=gl.getAttribLocation(BHD.P,'u');gl.enableVertexAttribArray(p);gl.vertexAttribPointer(p,3,gl.FLOAT,false,20,0);gl.enableVertexAttribArray(u);gl.vertexAttribPointer(u,2,gl.FLOAT,false,20,12);
   if(!BHD.tex)BHD.tex=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,BHD.tex);for(const[a,b]of[[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE],[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR]])gl.texParameteri(gl.TEXTURE_2D,a,b);
   gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,im);BHD.ready=true;BHD.seen=''}).catch(()=>{})}
function bhDepth(now){if(BHD.off||now-(BHD.at||0)<30)return;const box=document.querySelector('#rlb-stage .rl-bgart');if(!box)return;BHD.at=now;if(!BHD.gl&&!bhDepthGL())return;
  const tall=bhTall(),C=tall?BH.tall:BH.wide,key='bh-'+box.dataset.kind+(tall?'-p':'');if(BHD.key!==key){BHD.cv.remove();bhDepthLoad(key,C)}if(!BHD.ready)return;
  const gl=BHD.gl,cv=BHD.cv,S=bhStage(),bw=box.offsetWidth,bh=box.offsetHeight,dpr=Math.min(1.5,window.devicePixelRatio||1),w=Math.round(bw*dpr),h=Math.round(bh*dpr);if(!w||!h)return;
  const E=BH_EYE,seen=[E.x,E.y,E.z,E.a].map(n=>n.toFixed(3)).join()+w+'x'+h;if(cv.parentNode!==box)box.appendChild(cv);else if(seen===BHD.seen)return;BHD.seen=seen;
  if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h}
  const cy=C.pos[1],cz=C.pos[2],p0=Math.atan2(cy-C.at[1],cz-C.at[2]),y1=cy+E.y,p1=Math.atan2(y1-C.at[1],cz+E.z-C.at[2]-E.a),f=1/Math.tan(C.fov*Math.PI/360),H=Math.max(S.height*1.04,S.width*1.04/C.asp);
  gl.viewport(0,0,w,h);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
  gl.uniform4f(BHD.loc('C'),cy,0,Math.cos(p0),Math.sin(p0));gl.uniform4f(BHD.loc('E'),y1,E.z,Math.cos(p1),Math.sin(p1));gl.uniform3f(BHD.loc('M'),f*H/bw,f*H/bh,E.x);
  gl.drawElements(gl.TRIANGLES,BHD.n,gl.UNSIGNED_SHORT,0)}
