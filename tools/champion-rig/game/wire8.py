# puts the second seven into the game, on top of the first (wire7.py). ROOT: the repo. The effects come from conv.mjs
import os,shutil,json,struct,re
os.chdir(os.environ.get('ROOT','/home/user/s7'))
L=[('varek','chain'),('bram','boar'),('sable','sab'),('thalos','ray'),('rio','drum'),('wren','bow'),('tavi','panda')]
IDS=[i for _,i in L]
def stages(n):s=open(f'/tmp/arena-{n}/index.html').read();return json.loads('{'+s.split('ST={',1)[1].split('};let TIP')[0]+'}')
S={n:stages(n) for n,_ in L}
f4=lambda x:('%.4g'%(x+0)).replace('0.','.',1) if 0<abs(x)<1 else '%.4g'%(abs(x) if x==0 else x)
num=lambda v:'['+','.join(map(f4,v))+']'
def grip(n):return ',\n    '.join('{'+','.join(f"{k}:{num(S[n][s]['TIP'][k])}" for k in('tip','butt','dir','palm'))+'}' for s in'123')
def glb(f):b=open(f,'rb').read();l=struct.unpack('<I',b[12:16])[0];return json.loads(b[20:20+l])
LEN={n:{a['name']:max(g['accessors'][s['input']]['max'][0] for s in a['samplers']) for g in[glb(f'/tmp/c/{n}1/new.glb')] for a in g['animations']} for n,_ in L}
SPD={n:json.load(open(f'/tmp/c/{n}1/clips-speeds.json')) for n,_ in L}
def sub(f,prs):
    s=open(f).read()
    for a,b in prs:
        assert s.count(a)==1,(f,s.count(a),a[:100]);s=s.replace(a,b)
    open(f,'w').write(s)
for n,_ in L:
    for k in'123':shutil.copyfile(f'/tmp/c/{n}{k}/new.glb',f'models/{n}-{k}.glb')
pairs=','.join(f"{i}:'{n}'" for n,i in L);ALL='Bruna, Mirelle, Varek, Bram, Sable, Thalos, Rio, Wren and Tavi'
sub('realm-fig3d.js',[("cham:'mirelle'};","cham:'mirelle',"+pairs+"};"),("Bruna and Mirelle too)",ALL+" too)"),("'bruna','mirelle'].map(","'bruna','mirelle',"+','.join(f"'{n}'" for n,_ in L)+"].map("),("mirelle:[.5,1.4]};","mirelle:[.5,1.4],"+','.join(f"{n}:[.5,1.4]" for n,_ in L)+"};"),("mirelle:'?6',wick","mirelle:'?6',"+','.join(f"{n}:'?6'" for n,_ in L)+",wick")])
sub('realm-arenafx.js',[("cham:fxLives([0,0,0].map(()=>()=>false))","cham:fxLives([0,0,0].map(()=>()=>false)),"+','.join(f"{i}:fxLives([0,0,0].map(()=>()=>false))" for i in IDS)),("Bruna and Mirelle have only",ALL+" have only")])
K0={n:S[n]['1']['K'] for n,_ in L}
r2=lambda x:('%.2f'%x).rstrip('0').rstrip('.')
s=open('realm-view.js').read();m=re.search(r"'cham:charge':\[5,[\d.]+\],",s).group(0);s=s.replace(m,m+''.join(f"'{i}:charge':[5,{r2(SPD[n]['charge']*K0[n])}]," for n,i in L if n!='wren')+"'sab:hide':[6],",1)
m=re.search(r"cham:\[3,[\d.]+\],",s).group(0);s=s.replace(m,m+''.join(f"{i}:[3,{r2(SPD[n]['run']*K0[n])}]," for n,i in L),1);open('realm-view.js','w').write(s)
sub('realm-elemfx.js',[("cham:'gold'}","cham:'gold',chain:'fire',boar:'dust',sab:'dusk',ray:'water',drum:'sound',bow:'gust',panda:'gold'}")])
sub('realm-icons.js',[("badger cham'.split","badger cham "+' '.join(IDS)+"'.split")])
sub('realm-battlesound.js',[("light:'star deer flag med cham'","light:'star deer flag med cham panda'"),
 ("    // Kael: one beat of two broad wings","""    // Varek: the furnace drops, its blast throws him home, and his boots brake in the cinders
    'blast-drop':(p,t,l,g)=>{thud(p,t,.7*g,92);knock(p,t+.02,180,.6*g);for(let i=0;i<4;i++)knock(p,t+.04+i*.05,1500+i*170,.10*g)},
    'blast-off':(p,t,l,g)=>{thud(p,t,1.1*g,70);puff(p,1,'lowpass',900,160,.8,t,l,.9*g,.01);puff(p,0,'bandpass',1500,420,.8,t,l*.8,.13*g,.01);bits(p,9,t+.05,l*.8,900,2600,.04*g,.03)},
    'blast-skid':(p,t,l,g)=>{thud(p,t,.7*g,96);puff(p,0,'bandpass',1500,520,.8,t,l,.12*g,.03);bits(p,10,t+.02,l*.8,1200,3000,.035*g,.025)},
    // Bram: he tucks in behind the shield, it rolls home over the ground, and stands
    'gate-tuck':(p,t,l,g)=>{knock(p,t,160,.8*g);thud(p,t+.04,.6*g,96)},
    'gate-roll':(p,t,l,g)=>{ride(p,1,'lowpass',240,360,.8,t,l,.6*g,7,.4);for(let i=0;i<6;i++)knock(p,t+i*l/6,130+12*(i%2),.35*g)},
    'gate-stand':(p,t,l,g)=>{thud(p,t,1*g,84);knock(p,t+.03,150,.7*g);bits(p,5,t+.04,l*.7,700,1800,.04*g,.03)},
    // Sable: cloth and shade close round him, the tips of the scissors draw a seam, and he stands there again
    'shade-in':(p,t,l,g)=>{puff(p,0,'bandpass',1500,380,.8,t,l,.11*g,l*.3);puff(p,1,'lowpass',420,180,.8,t,l,.4*g,l*.3)},
    'shade-glide':(p,t,l,g)=>{ride(p,0,'bandpass',620,900,.8,t,l,.09*g,4,.3);for(let i=0,n=Math.round(l*12);i<n;i++)bits(p,1,t+i*l/n,.01,3200,4200,.035*g,.012)},
    'shade-out':(p,t,l,g)=>{puff(p,0,'bandpass',420,1500,.8,t,l,.10*g,l*.5);tone(p,'triangle',1760,1740,t+.08,.18,.025*g,.004);tone(p,'triangle',1175,1170,t+.13,.16,.02*g,.004)},
    // Thalos: he dives into the ground as into the sea, swims, and leaps out
    'deep-in':(p,t,l,g)=>{splash(p,t,1*g);puff(p,1,'lowpass',500,130,.8,t+.03,l,.7*g,.03)},
    'deep-swim':(p,t,l,g)=>{ride(p,1,'lowpass',200,300,.8,t,l,.55*g,3,.3);ride(p,0,'lowpass',620,900,.8,t,l,.08*g,3,.3);drip(p,5,t+l*.1,l*.8,.5*g)},
    'deep-out':(p,t,l,g)=>{splash(p,t,.9*g);thud(p,t+.38,.9*g,84);drip(p,4,t+.2,l*.7,.5*g)},
    // Rio: a spinning leap, and his cymbals clash as he lands
    'step-leap':(p,t,l,g)=>{thud(p,t,.4*g,118);puff(p,0,'bandpass',620,1700,1,t,l,.11*g,l*.5)},
    'step-clash':(p,t,l,g)=>{thud(p,t,.6*g,104);puff(p,0,'highpass',5200,3600,.7,t,l,.07*g,.003);for(const[f,k]of[[587,.03],[1484,.022],[2217,.018],[3136,.012]])tone(p,'triangle',f,f*.995,t,l,k*g,.003)},
    // Tavi: the spyglass stands on the floor, its tubes shoot open and throw him home
    'tube-set':(p,t,l,g)=>{knock(p,t,420,.6*g);knock(p,t+.05,640,.35*g)},
    'tube-spring':(p,t,l,g)=>{for(let i=0;i<3;i++)knock(p,t+i*.035,520+i*230,.6*g);puff(p,0,'bandpass',480,1700,1,t+.03,l,.12*g,l*.4);for(const[i,f]of[1175,1760,2349].entries())tone(p,'sine',f,f,t+.10+i*.09,.35,.03*g,.01)},
    'tube-land':(p,t,l,g)=>{thud(p,t,.8*g,100);puff(p,1,'lowpass',420,160,.8,t,l*.8,.4*g,.02);tone(p,'sine',1175,1175,t+.05,.3,.025*g,.01)},
    // Kael: one beat of two broad wings"""),
 ("'paint-end':1}","'paint-end':1,"+','.join(f"'{k}':1" for k in'blast-drop blast-off blast-skid gate-tuck gate-roll gate-stand shade-in shade-glide shade-out deep-in deep-swim deep-out step-leap step-clash tube-set tube-spring tube-land'.split())+"}")])
CG="charge (a gait, so not in `more`): his way to an enemy, "
HERO={'varek':("both hands hold the pole of his furnace on its chain; every link has a bone of its own. "+CG+"blast: the furnace drops, and its blast throws him home",[['hook',.50],['cinder',1.52],['furnace',.63]],'blast'),
'bram':("his shield is as wide as he is; tip is its rim. "+CG+"roll: tucked in behind it he rolls home",[['bash',.35],['brace',.62],['line',1.55]],'roll'),
'sable':("both hands hold his scissors, and each blade has a bone of its own. "+CG+"hide (a gait too): he runs as shade, shade: he glides home",[['cut',.37],['twin',.70],['veil',.44]],'shade'),
'thalos':("both hands hold his anchor: tip is its crown. "+CG+"dive: he dives into the ground and swims home",[['lance',.38],['blades',.65],['current',1.24]],'dive'),
'rio':("a cymbal in each hand, each with a bone of its own. "+CG+"step: two spinning leaps home",[['lunge',.24],['notes',.68],['burst',1.26]],'step'),
'wren':("both hands hold her slingshot; its pouch and the stone have bones of their own. She plays everything from her own spot",[['shot',1.29],['triple',1.04],['rain',1.87]],None),
'tavi':("both hands hold his spyglass: three tubes, each with a bone of its own. "+CG+"spring: the tubes shoot open and throw him home",[['jab',.37],['chart',1.74],['fall',1.67]],'spring')}
def hero(n):
    t,c,h=HERO[n];K=[S[n][s]['K'] for s in'123']
    return f"  // {t}\n  {n}:{{K:[{','.join(map(f4,K))}],clips:["+','.join(f"['{a}',{r2(b).lstrip('0')},{r2(LEN[n][a]).lstrip('0')}]" for a,b in c)+"],"+(f"more:{{{h}:{r2(LEN[n][h])}}}," if h else '')+f"down:2.6,grip:[\n    {grip(n)}]}}"
s=open('renbattle/rebuilt3d.js').read();a=s.index('\n  mirelle:{');e=s.index(']}};',a)
s=s[:e]+']},\n'+',\n'.join(hero(n) for n,_ in L)+'};'+s[e+4:]
a="Bruna and Mirelle: one player for all twenty-nine.";assert a in s;s=s.replace(a,ALL+": one player for all thirty-six.")
open('renbattle/rebuilt3d.js','w').write(s)
GROW=json.load(open('/tmp/gm/grow8.json')) if os.path.exists('/tmp/gm/grow8.json') else {}
s=open('realm3d.html').read();k=re.search(r"  mirelle:\{.*?\n",s).group(0)
s=s.replace(k,k+''.join(f"  {n}:{{yaw:-Math.PI/2,feet:1,grow:[{','.join(map(str,GROW.get(n,[1,1,1])))}],names:[{','.join(repr('pose' if a=='idle' else a) for a in LEN[n])}],ready:1}},\n" for n,_ in L),1).replace("the seven that came together","the fourteen that came together")
assert s.count("cham:'mirelle'}))")==1;s=s.replace("cham:'mirelle'}))","cham:'mirelle',"+pairs+"}))");open('realm3d.html','w').write(s)
sub('realm-core.js',[("{s:'Next turn comes sooner',fx:[['self','atb',20]]}]};","""{s:'Next turn comes sooner',fx:[['self','atb',20]]}],
  chain:[{s:'ATK Up, 2 turns',fx:[['self','atkUp',2]]},{s:'40% DEF Break, 2 turns',fx:[['defBreak',2,40]]}],
  boar:[{s:'Shields the team, 2 turns',fx:[['team','shield',10,2]]},{s:'DEF Up for the team, 2 turns',fx:[['team','defUp',2]]}],
  sab:[{s:'Next turn comes sooner',fx:[['self','atb',25]]},{s:'Crit Up, 2 turns',fx:[['self','critUp',2]]}],
  ray:[{s:'30% DEF Break, 2 turns',fx:[['defBreak',2,30]]},{s:'Heals the team 8%',fx:[['team','healT',8]]}],
  drum:[{s:'Next turn comes sooner',fx:[['self','atb',20]]},{s:'ATK Up for the team, 2 turns',fx:[['team','atkUp',2]]}],
  bow:[{s:'Crit Up, 2 turns',fx:[['self','critUp',2]]},{s:'40% chance: enemies take 25% more damage, 1 turn',fx:[['mark',1,40]]}],
  panda:[{s:'Next turn comes sooner for the team',fx:[['team','atb',12]]},{s:'40% DEF Break, 1 turn',fx:[['defBreak',1,40]]}]};""")])
sub('realm-roster.js',[("'badger','cham']);","'badger','cham',"+','.join(f"'{i}'" for i in IDS)+"]);"),
 ("""  // Varek, the ashen chain warden (chibi art). LEGENDARY bruiser. Chainhook Strike hooks one enemy and
  // drags their turn back, Cinder Sweep whips a burning chain across every enemy (Burn), and Furnace Break
  // slams the hook down on one enemy""","""  // Varek, the ashen chain warden. LEGENDARY bruiser. A burning iron furnace hangs on his chain: Chainhook Strike sends it at one enemy and
  // drags their turn back, Cinder Sweep swings it once round and fire runs out to every enemy (Burn), and Furnace Break
  // brings it down on one enemy"""),
 ("""  // Bram, the boar shieldbearer (chibi art).""","""  // Bram, the boar shieldbearer."""),
 ("""  // Sable, the hooded wraith (chibi art). LEGENDARY. An assassin with twin sickles who slips out of reach:""","""  // Sable, the hooded wraith. LEGENDARY. An assassin with scissors as tall as he is, who slips out of reach:"""),
 ("""  // Thalos, the manta knight (chibi art). LEGENDARY. Master of the tide: his water lance pierces armor and""","""  // Thalos, the manta knight. LEGENDARY. Master of the tide, with a ship's anchor: its thrust pierces armor and"""),
 ("""  // Rio, the drummer duelist (chibi art). Epic.""","""  // Rio, the duelist with two cymbals. EPIC."""),
 ("""  // Wren, the ranger (chibi art). Rare. A marksman: her charged arrow is a sure critical on Marked foes,
  // her triple-shot fans across three random enemies and Marks them, her arrow rain pins the whole line.""","""  // Wren, the ranger. RARE. She fights with a great slingshot: her charged shot is a sure critical on Marked foes,
  // her triple-shot fans across three random enemies and Marks them, her rain of stones pins the whole line."""),
 ("rlSk('Charged Arrow',","rlSk('Charged Shot',"),("rlSk('Arrow Rain',","rlSk('Stone Rain',"),
 ("  // Bram, the boar shieldbearer","""  // Tavi, the red panda star watcher. EPIC support. He fights with a spyglass as long as he is tall: Spyglass Jab Marks one enemy,
  // Chart the Stars guides the whole team (Crit Rate and speed), and Falling Stars rains on every enemy and may Blind them.
  {id:'panda',col:{c:'#3a62b8',l:'#fff3d4',d:'#141d3a'},vp:['#ffffff','#fff3d4','#8aaef0','#2c4a94'],
   hero:{n:'Tavi',r:4,role:'sup',spd:109,it:'staff',o:'cloak',hg:'',lk:[4,9,1,4,1,2,1,1,3,4],ld:{s:'cr',v:15},
     ev:['Tavi','Tavi Farsight','Tavi, the Star Watcher'],
     sk:[rlSk('Spyglass Jab',{m:3.4,fx:[['mark',2,45]]}),
         rlSk('Chart the Stars',{cd:4,tg:'aA',fx:[['critUp',2],['spdUp',2]]}),
         rlSk('Falling Stars',{cd:4,tg:'eA',m:1.7,fx:[['blind',2,40]]})]}},
  // Bram, the boar shieldbearer""")])
