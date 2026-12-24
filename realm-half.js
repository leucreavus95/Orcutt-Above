/* Halves a picture away from the page's own thread (used by fitPictures in realm-light.js).
   In: {id, image, dots}: dots are places [u, v] whose color alone paints a whole part of the model. Out: {id, out, small}: the picture at a half and at a quarter of its size, and the stand-in of each (an eighth as wide, see packPictures), or nothing if it is partly see-through.
   A size at which one of the dots changes its color is left out, and so is everything smaller.
   Or in: {id, file}: a picture as it came, only to be unpacked (packPictures); to: the options for a small copy of it. Reading a file takes many small steps, and on the page itself each of them waits for a frame.
   Averages the light of four points, not their stored numbers, exactly as the graphics card does for things far away. */
const LIGHT=new Float32Array(256),BACK=new Uint8Array(4096);
for(let i=0;i<256;i++){const v=i/255;LIGHT[i]=v<=.04045?v/12.92:((v+.055)/1.055)**2.4}
// the way back is steep near black, so the table is in square roots
for(let i=0;i<4096;i++){const v=(i/4095)**2;BACK[i]=Math.round(255*(v<=.0031308?v*12.92:1.055*v**(1/2.4)-.055))}
// where each new point lies between two old ones: right in the middle, unless the old width is odd
const steps=(w,W)=>Array.from({length:W},(_,x)=>{const m=(x+.5)*w/W-.5,i=Math.floor(m);return[i,m-i]});
function half(p,w,h){const W=w>>1,H=h>>1,o=new ImageData(W,H),q=o.data,X=steps(w,W),Y=steps(h,H);let k=0;
  for(const[j,t]of Y)for(const[i,s]of X){const a=(j*w+i)*4,b=a+w*4,A=(1-s)*(1-t),B=s*(1-t),C=(1-s)*t,D=s*t;
    for(let c=0;c<3;c++)q[k+c]=BACK[Math.sqrt(LIGHT[p[a+c]]*A+LIGHT[p[a+4+c]]*B+LIGHT[p[b+c]]*C+LIGHT[p[b+4+c]]*D)*4095+.5|0];q[k+3]=255;k+=4}
  return o}
// the color at a place, mixed from the four points around it as the graphics card does
function color({data,width:w,height:h},u,v){const x=u*w-.5,y=v*h-.5,X=Math.floor(x),Y=Math.floor(y),a=x-X,b=y-Y,at=(i,j,c)=>data[(Math.min(h-1,Math.max(0,Y+j))*w+Math.min(w-1,Math.max(0,X+i)))*4+c];
  return[0,1,2].map(c=>(at(0,0,c)*(1-a)+at(1,0,c)*a)*(1-b)+(at(0,1,c)*(1-a)+at(1,1,c)*a)*b)}
const keeps=(I,o,dots)=>dots.every(([u,v])=>{const a=color(I,u,v),b=color(o,u,v);return a.every((k,i)=>Math.abs(k-b[i])<5)});
onmessage=async e=>{const{id,image,file,to,dots=[]}=e.data;try{if(file){const b=await createImageBitmap(file,to||{premultiplyAlpha:'none',colorSpaceConversion:'none'});return postMessage({id,out:b},[b])}
  const w=image.width,h=image.height,x=new OffscreenCanvas(w,h).getContext('2d',{willReadFrequently:true});x.drawImage(image,0,0);image.close();
  const I=x.getImageData(0,0,w,h),p=I.data;for(let i=3;i<p.length;i+=4)if(p[i]<255)return postMessage({id});
  const a=half(p,w,h),b=half(a.data,a.width,a.height),good=keeps(I,a,dots)?keeps(I,b,dots)?[a,b]:[a]:[],out=await Promise.all(good.map(q=>createImageBitmap(q))),
    small=await Promise.all(good.map(q=>createImageBitmap(q,{premultiplyAlpha:'none',colorSpaceConversion:'none',resizeWidth:Math.max(32,q.width>>3),resizeHeight:Math.max(32,q.height>>3),resizeQuality:'medium'})));postMessage({id,out,small},[...out,...small])}catch(x){postMessage({id})}};
