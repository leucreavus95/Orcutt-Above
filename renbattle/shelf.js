/* The fighters' model files that have been loaded, so that the next fight has them at hand.
   Every fighter's file keeps its models on a shelf of its own. After each fight realm-fig3d.js clears away whoever wasn't in it: a model
   and its pictures take about 40 MB, and a student meets many monsters in a lesson. Whoever comes back is loaded again. */
const shelves=[];
// key -> promise of {scene, clips, ...}
export const shelf=()=>{const s={};shelves.push(s);return s};
// used: the shapes (geometries) of whoever stays. sure(): is it still a good moment, once everything has loaded? letGo(picture): see realm-light.js
export async function clear(used,sure,letGo){const all=[];for(const s of shelves)for(const k in s){const p=s[k],M=await p.catch(()=>null);if(M)all.push([s,k,p,M.scene])}
  if(!sure())return;   // from here on nothing waits, so no fight can ask for a model halfway
  for(const[s,k,p,scene]of all){let on=s[k]!==p;scene.traverse(o=>{if(o.geometry&&used.has(o.geometry))on=true});if(on)continue;
    delete s[k];scene.traverse(o=>{if(o.geometry)o.geometry.dispose();for(const m of o.material?[].concat(o.material):[])for(const n in m)if(m[n]&&m[n].isTexture)letGo(m[n])})}}
