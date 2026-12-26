/* Thins out a classmate's body away from the page's own thread, so the picture never stops for it (used by realm-crowd.js), and enemies' (realm-light.js).
   In: {id, index, at, ex, sizes, w}: ex holds as many numbers for each point as w has weights. Out: {id, out}, one list of corners for each size. */
import {MeshoptSimplifier as S} from './three-simplify.js?v=202612261055';
onmessage=async e=>{const{id,index,at,ex,sizes,w=[.25,.25,.25,.6,.6,.6]}=e.data;try{await S.ready;let ix=index;postMessage({id,out:sizes.map(([tris,err])=>ix=S.simplifyWithAttributes(ix,at,3,ex,w.length,w,null,tris*3,err,['Permissive'])[0])})}catch(x){postMessage({id,bad:String(x)})}};
