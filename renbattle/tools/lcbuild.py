# lcbuild.py id: play every move of every stage, export the limb corrections to models/<id>-<stage>.lc.json
import asyncio,sys,json
from playwright.async_api import async_playwright
ID=sys.argv[1]
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader'])
    pg=await b.new_page();pg.on('pageerror',lambda e:print('E',e));await pg.goto('http://localhost:8790/renbattle/index.html?nolc');await pg.wait_for_function('window.__ready',timeout=90000)
    for st in (1,2,3):
      r=await pg.evaluate("""(async([id,st])=>{const M=await import('./ren3d.js?'+Date.now());const R=await M.makeRen(st,id);R.__skipPre=true;
        const U=M.CLIPS[id].use;for(const c of Object.keys(U)){if(c==='down')continue;R.play(c,{then:null,fade:0});const n=Math.ceil((U[c][1]-U[c][0])*20)+3;for(let i=0;i<n;i++)R.update(1/20)}
        return R.lcExport()})([%s,%d])"""%(json.dumps(ID),st))
      open('/home/claude/orcutt-above/models/%s-%d.lc.json'%(ID,st),'w').write(json.dumps(r,separators=(',',':')))
      print(ID,st,'keys with a correction:',len(r['c']))
    await b.close()
asyncio.run(main())
