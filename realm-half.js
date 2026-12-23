/* Halves a picture away from the page's own thread (used by fitPictures in realm-light.js).
   In: {id, image}. Out: {id, out}: the picture at a half and at a quarter of its size, or nothing if it is partly see-through.
   Averages the light of four points, not their stored numbers, exactly as the graphics card does for things far away. */
const LIGHT=new Float32Array(256),BACK=new Uint8Array(4096);
for(let i=0;i<256;i++){const v=i/255;LIGHT[i]=v<=.04045?v/12.92:((v+.055)/1.055)**2.4}
// the way back is steep near black, so the table is in square roots
for(let i=0;i<4096;i++){const v=(i/4095)**2;BACK[i]=Math.round(255*(v<=.0031308?v*12.92:1.055*v**(1/2.4)-.055))}
function half(p,w,h){const W=w>>1,H=h>>1,o=new ImageData(W,H),q=o.data;let k=0;
  for(let y=0;y<H;y++){let a=y*2*w*4,b=a+w*4;for(let x=0;x<W;x++,a+=8,b+=8,k+=4){for(let c=0;c<3;c++)q[k+c]=BACK[Math.sqrt((LIGHT[p[a+c]]+LIGHT[p[a+4+c]]+LIGHT[p[b+c]]+LIGHT[p[b+4+c]])/4)*4095+.5|0];q[k+3]=255}}
  return o}
onmessage=async e=>{const{id,image}=e.data;try{const w=image.width,h=image.height,x=new OffscreenCanvas(w,h).getContext('2d',{willReadFrequently:true});x.drawImage(image,0,0);image.close();
  const p=x.getImageData(0,0,w,h).data;for(let i=3;i<p.length;i+=4)if(p[i]<255)return postMessage({id});
  const a=half(p,w,h),b=half(a.data,a.width,a.height),out=await Promise.all([a,b].map(q=>createImageBitmap(q)));postMessage({id,out},out)}catch(x){postMessage({id})}};
