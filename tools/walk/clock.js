// clock.js: a page that is stuck while it loads still ends up with the server's time (rlLvTime in realm-live.js). 0 ms is right
// 1st question, page stuck 1.5 s, 2nd question goes out, only then the 1st answer is read
const src=require('fs').readFileSync(process.argv[2]||require('path').join(__dirname,'../../realm-live.js'),'utf8'),a=src.indexOf('function rlLvTime(w)'),b=src.indexOf('function rlLvMe(');let t=10;const q=[];
const performance={now:()=>t},Date_={now:()=>t},w={readyState:1,send(){q.push(t+30+5000)}},RLLV={ws:w};let tick;
new Function('RLLV','performance','Date','setInterval','clearInterval',src.slice(a,b)+';globalThis.T=rlLvTime;globalThis.G=rlLvTimeGot')(RLLV,performance,Date_,f=>{tick=f;return 1},()=>{});
T(w);t=1500;tick();G(q.shift());t=1560;if(q.length)G(q.shift());t=3000;tick();t=3060;if(q.length)G(q.shift());console.log('clock off by',RLLV.skew-5000,'ms');
process.exit(Math.abs(RLLV.skew-5000)>5?1:0)
