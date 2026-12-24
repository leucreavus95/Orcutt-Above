/* ============================================================
   LESSON PAGE: draws one notebook page, writes on it with the pen,
   and draws questions. lesson.js decides when; this file knows how.
   ============================================================ */
const LessonPage=(()=>{
  const R=LessonRules,calm=()=>matchMedia('(prefers-reduced-motion:reduce)').matches;
  const whoClass={'I DO':'','WE DO':'we','TURN & TALK':'turn','YOU DO':'you'};

  /* ---------- drawing ---------- */
  // Text with its blanks. n counts the blanks of the whole block.
  function text(t,id,n){
    return R.inline(t).replace(/\[\[(.+?)\]\]([.,?!;:]*)/g,(m,w,end)=>{const h=`<span class="blank"><span class="ink" data-at="${id}.${++n.n}">${w}</span></span>`;return end?`<span class="nb">${h}${end}</span>`:h});   // a comma stays with its blank
  }
  function block(b,marked=()=>false){   // marked: whether the voice brings in this spot. What it never brings in shows from the start
    const n={n:0},E=R.esc;let h='';
    if(b.type==='text')h=`<p class="txt">${text(b.text,b.id,n)}</p>`;
    if(b.type==='big')h=`<p class="big">${text(b.text,b.id,n)}</p>`;
    if(b.type==='table')h=`<table class="tb${(b.rows[0]||[]).length>4?' many':''}">${b.head?`<thead><tr>${b.head.map(c=>`<th>${R.inline(c)}</th>`).join('')}</tr></thead>`:''}<tbody>${b.rows.map((r,i)=>`<tr data-spot="${b.id}.r${i+1}">${r.map((c,k)=>`<td${b.head?` data-h="${E(R.plain(b.head[k]).replace(/([^?:])$/,'$1:'))}"`:''}>${text(c,b.id,n)}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
    if(b.type==='list')h=`<ol class="lst">${b.items.map((t,i)=>`<li data-spot="${b.id}.i${i+1}">${text(t,b.id,n)}</li>`).join('')}</ol>`;
    if(b.type==='cards')h=`<div class="cards">${b.cards.map((c,i)=>`<div class="card" data-spot="${b.id}.c${i+1}"><b>${E(c.title)}</b><span>${text(c.body,b.id,n)}</span><small>${E(c.small||'')}</small></div>`).join('')}</div>`;
    if(b.type==='work')h=`<div class="work">${b.title?`<h3>${R.inline(b.title)}</h3>`:''}${b.lines.map((t,i)=>`<p>${/\[\[/.test(t)?`<span class="said" data-at="${b.id}.${i+1}">${text(t,b.id+'.'+(i+1),{n:0})}</span>`:`<span class="ink" data-at="${b.id}.${i+1}">${R.inline(t)}</span>`}</p>`).join('')}</div>`;
    if(b.type==='bar')h=`<div class="pbar"><span class="fl${b.fill/b.max<.4?' start':''}" style="left:${b.fill/b.max<.4?0:b.fill/b.max*100}%">${E(b.fillLabel||'')}</span><div class="rail"><i data-at="${b.id}.fill" data-w="${b.fill/b.max*100}"></i></div>${b.ticks.map((t,i)=>`<span class="tick${i<b.ticks.length-1?' left':t.pct/b.max>.85?' end':''}" style="left:${t.pct/b.max*100}%"><span class="ink" data-at="${b.id}.${i+1}">${E(t.label)}</span></span>`).join('')}</div>`;
    if(b.type==='graph')h=graph(b,marked(b.id+'.d'));
    if(b.type==='bars')h=bars(b,marked);
    if(b.type==='picture')h=picture(b);
    if(b.type==='line')h=numline(b);
    if(b.type==='solid')h=solid(b);
    if(b.type==='ask')h=`<div class="ask later" data-ask="${E(b.id)}"></div>`;
    return`<div class="blk" data-spot="${E(b.id)}">${h}</div>`;
  }
  const f1=n=>+n.toFixed(1);
  // a step of 1, 2 or 5 (times ten) that gives at most `most` steps
  function nice(span,most){let p=10**Math.floor(Math.log10(span/most));for(;;p*=10)for(const k of[1,2,5])if(span/(k*p)<=most+1e-9)return k*p}
  const every=(a,z,st)=>{const o=[];for(let i=Math.ceil(a/st-1e-9);i*st<=z+1e-9;i++)o.push(+(i*st).toFixed(6));return o};
  const num=v=>String(v).replace('-','−');
  function graph(b,late){
    // bare: only the shapes, true to scale, for angles and triangles
    const bare=!!b.bare,W=320,wide=Math.max(...every(...b.y,nice(b.y[1]-b.y[0],7)).map(v=>num(v).length))*7.2+8,l=bare?16:Math.max(b.yl?48:30,wide+(b.yl?20:0)),r=bare?16:14,t=16,m=bare?16:b.xl?44:28,[x0,x1]=b.x,[y0,y1]=b.y,H=bare?t+m+(W-l-r)*(y1-y0)/(x1-x0):300,f=f1,E=R.esc,X=x=>l+(x-x0)/(x1-x0)*(W-l-r),Y=y=>H-m-(y-y0)/(y1-y0)*(H-t-m);
    const side=!!b.dots;   // among dots, the numbers go on the outer edges
    const gx=nice(x1-x0,12),gy=nice(y1-y0,12),ax=Math.min(Math.max(0,x0),x1),ay=Math.min(Math.max(0,y0),y1);   // the axes sit at 0, or at the edge when 0 is off the grid
    const g=every(x0,x1,gx).map(x=>`<path d="M${f(X(x))} ${t}V${H-m}"/>`).join('')+every(y0,y1,gy).map(y=>`<path d="M${l} ${f(Y(y))}H${W-r}"/>`).join('');
    const nx=nice(x1-x0,7),ny=nice(y1-y0,7),nums=every(x0,x1,nx).filter(v=>v||x0===0||side).map(v=>`<text x="${f(X(v))}" y="${f((side?H-m:Y(ay))+15)}" text-anchor="middle">${num(v)}</text>`).join('')+every(y0,y1,ny).filter(v=>v||y0===0&&x0!==0||side&&x0!==0).map(v=>`<text x="${f((side?l:X(ax))-6)}" y="${f(Y(v)+4)}" text-anchor="end">${num(v)}</text>`).join('');
    const names=(b.xl?`<text x="${f((l+W-r)/2)}" y="${H-6}" text-anchor="middle">${E(b.xl)}</text>`:'')+(b.yl?`<text transform="translate(13 ${f((t+H-m)/2)}) rotate(-90)" text-anchor="middle">${E(b.yl)}</text>`:'');
    // a name beside a spot, on the side with more room
    const ink=[],taken=side||bare?[]:[[X(ax)-26,t,X(ax)+2,H-m],[l,Y(ay)-2,W-r,Y(ay)+18]];   // ink: spots a label should stay off. taken: boxes that hold words already
    const draw=(a,z)=>{for(let k=0;k<=1;k+=.02)ink.push([X(a[0]+(z[0]-a[0])*k),Y(a[1]+(z[1]-a[1])*k)])};
    (b.lines||[]).forEach(q=>{for(let k=0;k<=1;k+=.01){const x=x0+(x1-x0)*k,y=q.m*x+q.b;if(y>=y0&&y<=y1)ink.push([X(x),Y(y)])}});
    (b.paths||[]).forEach(k=>k.points.forEach((p,i)=>i&&draw(k.points[i-1],p)));
    (b.points||[]).forEach(p=>{for(const d of[-6,0,6])for(const e of[-6,0,6])ink.push([X(p.x)+d,Y(p.y)+e])});
    (b.dots||[]).forEach(([x,y])=>{for(const d of[-3,3])for(const e of[-3,3])ink.push([X(x)+d,Y(y)+e])});
    const name=(x,y,s,more=[])=>{if(!s)return'';const w=String(s).length*8.6;let best;   // more: other places on its line that would do
      for(const[nth,[qx,qy]]of[[x,y],...more].entries())for(const far of[8,16,26])for(const dy of[-9,5,20,-22,32])for(const side of[1,-1,0]){const px=X(qx),py=Y(qy);if(!side&&Math.abs(dy-5)<16)continue;
        const x=side>0?px+far:side<0?px-far-w:px-w/2,box=[x,py+dy-14,x+w,py+dy+4];
        const out=Math.max(0,l-box[0])+Math.max(0,box[2]-W+2)+Math.max(0,2-box[1])+Math.max(0,box[3]-H+m-2),hit=ink.filter(p=>p[0]>box[0]-2&&p[0]<box[2]+2&&p[1]>box[1]&&p[1]<box[3]).length;
        const over=taken.reduce((n,o)=>n+Math.max(0,Math.min(box[2],o[2])-Math.max(box[0],o[0]))*Math.max(0,Math.min(box[3],o[3])-Math.max(box[1],o[1])),0);
        const cost=out*20+hit*8+over*.5+far*.4+Math.abs(dy)*.15+nth*4;if(!best||cost<best.cost)best={cost,box,x,y:py+dy}}
      taken.push(best.box);return`<text class="lab" x="${f(best.x)}" y="${f(best.y)}" textLength="${String(s).length>14?f(w):''}">${E(s)}</text>`.replace(' textLength=""','')};
    const lines=(b.lines||[]).map((q,i)=>{
      // the part of the line inside the grid, from left to right
      const pts=[[x0,q.m*x0+q.b],[x1,q.m*x1+q.b]];if(q.m)pts.push([(y0-q.b)/q.m,y0],[(y1-q.b)/q.m,y1]);
      const e=pts.filter(p=>p[0]>=x0-1e-9&&p[0]<=x1+1e-9&&p[1]>=y0-1e-9&&p[1]<=y1+1e-9).sort((a,c)=>a[0]-c[0]),a=e[0],z=e[e.length-1];if(!a)return'';
      const at=q.labelAt??(a[0]+(z[0]-a[0])*.96);   // by its right end, where lines from one point are far apart
      return`<g class="hid c${i%3+1}" data-at="${b.id}.l${i+1}"><path class="gl" pathLength="1" d="M${f(X(a[0]))} ${f(Y(a[1]))}L${f(X(z[0]))} ${f(Y(z[1]))}"/>${name(at,q.m*at+q.b,q.label,q.labelAt==null?[.75,.5,.25,.06].map(k=>{const x=a[0]+(z[0]-a[0])*k;return[x,q.m*x+q.b]}):[])}</g>`}).join('');
    const n=(b.lines||[]).length,paths=(b.paths||[]).map((k,i)=>{const p=k.points,z=p[p.length-1];
      return`<g class="hid c${[1,2,3].includes(k.color)?k.color:(i+n)%3+1}" data-at="${b.id}.k${i+1}"><path class="gl" pathLength="1" d="M${p.map(q=>`${f(X(q[0]))} ${f(Y(q[1]))}`).join('L')}"/>${k.center&&k.label?`<text class="lab" x="${f(X(z[0]))}" y="${f(Y(z[1])+6)}" text-anchor="middle">${E(k.label)}</text>`:name(z[0],z[1],k.label)}</g>`}).join('');
    const pts=(b.points||[]).map((p,i)=>`<g class="hid" data-at="${b.id}.p${i+1}"><circle cx="${f(X(p.x))}" cy="${f(Y(p.y))}" r="${p.open?5:6}" ${p.open?'fill="#fff" stroke="#e2571e" stroke-width="3"':'fill="#e2571e"'}/>${name(p.x,p.y,p.label)}</g>`).join('');
    // a cloud of dots comes in all at once, or is there from the start when the voice never brings it in
    const cloud=b.dots?`<g${late?` class="hid" data-at="${b.id}.d"`:''}>${b.dots.map(([x,y])=>`<circle cx="${f(X(x))}" cy="${f(Y(y))}" r="4" fill="#2460ad"/>`).join('')}</g>`:'';
    const all=[...(b.lines||[]),...(b.paths||[]),...(b.points||[])].map(q=>q.label).filter(Boolean).join(', ');
    return`<svg class="gr" viewBox="0 0 ${W} ${f(H)}" role="img" aria-label="${bare?'Drawing':'Graph'}${b.dots?` with ${b.dots.length} dots`:''}${all?': '+E(all):''}">${bare?'':`<g stroke="#dbe5ef">${g}</g><g stroke="#5a6878" stroke-width="2"><path d="M${l} ${f(Y(ay))}H${W-r}M${f(X(ax))} ${t}V${H-m}"/></g>${nums}${names}`}${cloud}${lines}${paths}${pts}</svg>`;
  }
  // A plain drawing in its own units, y down: filled shapes, then lines on top, then labels. It is there from the start.
  const TONE={face:'#eaf1fa',side:'#d3e2f4',top:'#f6fafe',cut:'#fbd9a6',base:'#c3d7ee',red:'#f4b5a8',yellow:'#fbdc7d',green:'#a9dcb4',blue:'#a9ccee',none:'none'};
  function picture(b){
    const E=R.esc,d=ps=>ps.map(p=>`${+p[0]} ${+p[1]}`).join('L');
    const one=q=>`<figure style="flex:1 1 ${Math.round(q.w*.85)}px;max-width:${Math.round(q.w*1.4)}px"><svg class="pic" viewBox="0 0 ${+q.w} ${+q.h}" role="img" aria-label="${E(q.alt)}">${(q.shapes||[]).map(s=>`<path d="M${d(s.points)}Z" fill="${TONE[s.tone]||TONE.face}"/>`).join('')}${(q.strokes||[]).map(s=>`<path d="M${d(s.points)}" fill="none"${s.dash?' stroke-dasharray="5 4"':''}/>`).join('')}${(q.labels||[]).map(t=>`<text x="${+t.x}" y="${+t.y}"${t.blue?' class="blue"':''}>${E(t.text)}</text>`).join('')}</svg>${q.cap?`<figcaption>${R.inline(q.cap)}</figcaption>`:''}</figure>`;
    return`<div class="pics">${(b.items||[b]).map(one).join('')}</div>`;
  }
  // Segmented bars: every bar is a whole (100%), cut into parts that stack from the bottom.
  const PART=[['#2460ad','#fff'],['#ffc638','#1b2733'],['#0b6b67','#fff'],['#f3cdb8','#1b2733']];
  function bars(b,marked){
    const W=320,H=300,l=46,r=10,t=12,m=30,E=R.esc,f=f1,Y=v=>H-m-v/100*(H-t-m),n=b.bars.length,slot=(W-l-r)/n,w=Math.min(74,slot*.74),fs=Math.min(13,...b.bars.map(q=>slot/String(q.label).length*1.65));
    const grid=[0,20,40,60,80,100].map(v=>`<path stroke="${v?'#dbe5ef':'#5a6878'}" stroke-width="${v?1:2}" d="M${l} ${f(Y(v))}H${W-r}"/><text x="${l-6}" y="${f(Y(v)+4)}" text-anchor="end">${v}%</text>`).join('');
    const body=b.bars.map((q,i)=>{const at=`${b.id}.k${i+1}`,x=l+slot*(i+.5),all=q.parts.reduce((a,c)=>a+c,0);let from=0;
      const parts=q.parts.map((v,k)=>{const lo=from/all*100,hi=(from+=v)/all*100,[bg,ink]=PART[k%4];
        return v?`<rect x="${f(x-w/2)}" y="${f(Y(hi))}" width="${f(w)}" height="${f(Y(lo)-Y(hi))}" fill="${bg}" stroke="#fff" stroke-width="1.5"/>${v>=8?`<text x="${f(x)}" y="${f((Y(lo)+Y(hi))/2+5)}" text-anchor="middle" style="fill:${ink};font-size:15px">${num(v)}%</text>`:''}`:''}).join('');
      return`<text x="${f(x)}" y="${H-9}" text-anchor="middle" style="font-size:${f(fs)}px">${E(q.label)}</text><g${marked(at)?' class="hid"':''} data-at="${at}">${parts}</g>`}).join('');
    const said=b.bars.map(q=>`${q.label}: ${q.parts.map((v,k)=>`${v}% ${b.names[k]}`).join(', ')}`).join('. ');
    return`<div class="key">${b.names.map((s,k)=>`<span><i style="background:${PART[k%4][0]}"></i>${E(s)}</span>`).join('')}</div><svg class="gr" viewBox="0 0 ${W} ${H}" role="img" aria-label="Bar graph. ${E(said)}">${grid}${body}</svg>`;
  }
  // Solids with their measurements. One solid is there from the start, and the pen writes each label with its line.
  // A row of them (items) comes one by one, each with its labels.
  function solid(b){
    if(b.items)return`<div class="sols">${b.items.map((q,i)=>{const g=Object.fromEntries(R.SOLIDS[q.shape].filter(k=>q[k]).map(k=>[k,q[k]])),a=solidArt(q.shape,g,q.size,q,(k,d,x,y,at)=>`<path class="dim" d="${d}"/><text class="lab" x="${x}" y="${y}" text-anchor="${at}">${R.esc(g[k])}</text>`);
      return`<figure><svg class="gr sol" style="width:${f1(a.W*1.35)}px" viewBox="0 0 ${f1(a.W)} ${f1(a.H)}" role="img" aria-label="${R.esc([q.shape,...Object.entries(g).map(e=>e.join(' '))].join(', '))}"><g class="hid" data-at="${b.id}.k${i+1}">${a.s}</g></svg>${q.cap?`<figcaption>${R.inline(q.cap)}</figcaption>`:''}</figure>`}).join('')}</div>`;
    const g=b.labels||{},a=solidArt(b.shape,g,b.size,b,(k,d,x,y,at)=>`<g class="hid" data-at="${b.id}.${k}"><path class="gl" pathLength="1" d="${d}"/><text class="lab" x="${x}" y="${y}" text-anchor="${at}">${R.esc(g[k])}</text></g>`);
    return`<svg class="gr sol" viewBox="0 0 ${f1(a.W)} ${f1(a.H)}" role="img" aria-label="${R.esc([b.shape,...Object.entries(g).map(e=>e.join(' '))].join(', '))}">${a.s}</svg>`;
  }
  // w and h are the size of the solid itself. dim draws one measurement: its line, and where its label goes.
  // flip turns a cone point down, like a paper cup. inside puts a cone or a dome of the same width and height in it.
  function solidArt(shape,g,size,{flip,inside},dim){
    const round=shape==='sphere'||shape==='hemisphere',[w,h0]=size||(shape==='box'?[166,134]:round?[190,190]:[170,160]),h=shape==='sphere'?w:shape==='hemisphere'?w/2:h0;
    const rx=w/2,ry=round?rx*.29:Math.max(8,Math.min(w*.15,26)),long=t=>String(t||'').length*9.5,f=f1;
    const L=Math.max(6,shape==='box'&&g.h?long(g.h)+20:0,!round&&shape!=='box'?long(g.r||g.d)/2-rx:0),cx=L+rx,o='stroke="#5a6878" stroke-width="2.5" fill="none" stroke-linejoin="round"',back='stroke="#9aa8b8" stroke-width="2" fill="none" stroke-dasharray="4 5"',wash='fill="#eaf1fb"';
    const mark=(k,d,x,y,at='middle')=>g[k]?dim(k,d,f(x),f(y),at):'',dot=y=>`<circle cx="${f(cx)}" cy="${f(y)}" r="3" fill="#5a6878"/>`,R2=f(L+w),arc=(y,up)=>`M${f(L)} ${f(y)}A${f(rx)} ${f(ry)} 0 0 ${up} ${R2} ${f(y)}`;
    // the line across a circle: a label that fits sits on it, a wide one goes above or below the circle
    const across=(y,low)=>{const fits=g.r?long(g.r)<rx-6:long(g.d)<w-20;return`${dot(y)}${mark('r',`M${f(cx)} ${f(y)}H${R2}`,cx+rx/2,fits&&!low?y-7:low?y+ry+19:y-ry-7)}${mark('d',`M${f(L)} ${f(y)}H${R2}`,cx,g.r?y+17:fits&&!low?y-7:low?y+ry+19:y-ry-7)}`};
    const tall=(y0,y1)=>mark('h',`M${f(L+w+13)} ${f(y0)}V${f(y1)}`,L+w+22,(y0+y1)/2+6,'start'),side=g.h?30+long(g.h):8;
    const fits=e=>{if(!inside)return'';const k='fill="#ffd9a0" fill-opacity=".75" stroke="#c4620f" stroke-width="2.5" stroke-linejoin="round"',base=`A${f(rx)} ${f(ry)} 0 0 1 ${f(L)} ${f(e)}Z`;
      return inside==='cone'?`<path ${k} d="M${f(L)} ${f(e)}L${f(cx)} ${f(e-h)}L${R2} ${f(e)}${base}"/>`:`<path ${k} d="M${f(L)} ${f(e)}A${f(rx)} ${f(h)} 0 0 1 ${R2} ${f(e)}${base}"/>`};
    if(shape==='cylinder'){const t=ry+(g.r||g.d?24:5),e=t+h;return{W:L+w+side,H:e+ry+6,s:`<path ${wash} d="M${f(L)} ${f(t)}V${f(e)}A${f(rx)} ${f(ry)} 0 0 0 ${R2} ${f(e)}V${f(t)}Z"/><path ${back} d="${arc(e,1)}"/><path ${o} d="M${f(L)} ${f(t)}V${f(e)}A${f(rx)} ${f(ry)} 0 0 0 ${R2} ${f(e)}V${f(t)}"/><ellipse cx="${f(cx)}" cy="${f(t)}" rx="${f(rx)}" ry="${f(ry)}" fill="#fff" ${inside?'fill-opacity="0" ':''}stroke="#5a6878" stroke-width="2.5"/>${fits(e)}${across(t)}${tall(t,e)}`}}
    if(shape==='cone'&&flip){const t=ry+(g.r||g.d?24:5),e=t+h;return{W:L+w+side,H:e+8,s:`<path ${wash} d="M${f(L)} ${f(t)}L${f(cx)} ${f(e)}L${R2} ${f(t)}Z"/><path ${o} d="M${f(L)} ${f(t)}L${f(cx)} ${f(e)}L${R2} ${f(t)}"/><ellipse cx="${f(cx)}" cy="${f(t)}" rx="${f(rx)}" ry="${f(ry)}" fill="#fff" stroke="#5a6878" stroke-width="2.5"/>${across(t)}${tall(t,e)}`}}
    if(shape==='cone'){const t=6,e=t+h;return{W:L+w+side,H:e+ry+(g.r||g.d?26:6),s:`<path ${wash} d="M${f(cx)} ${t}L${f(L)} ${f(e)}A${f(rx)} ${f(ry)} 0 0 0 ${R2} ${f(e)}Z"/><path ${back} d="${arc(e,1)}"/><path ${o} d="M${f(L)} ${f(e)}A${f(rx)} ${f(ry)} 0 0 0 ${R2} ${f(e)}L${f(cx)} ${t}Z"/>${across(e,1)}${tall(t,e)}`}}
    if(shape==='sphere'){const y=6+rx;return{W:L+w+8,H:w+12,s:`<circle cx="${f(cx)}" cy="${f(y)}" r="${f(rx)}" ${wash}/><path ${back} d="${arc(y,1)}"/><path ${o} d="${arc(y,0)}"/><circle cx="${f(cx)}" cy="${f(y)}" r="${f(rx)}" ${o}/>${across(y)}`}}
    if(shape==='hemisphere'){const y=6+rx,dome=`M${f(L)} ${f(y)}A${f(rx)} ${f(rx)} 0 0 1 ${R2} ${f(y)}A${f(rx)} ${f(ry)} 0 0 1 ${f(L)} ${f(y)}Z`;return{W:L+w+8,H:y+ry+6,s:`<path ${wash} d="${dome}"/><path ${back} d="${arc(y,1)}"/><path ${o} d="${dome}"/>${fits(y)}${across(y)}`}}
    const dx=Math.min(w,h)*.42,dy=dx*.8,t=6+dy,e=t+h,X=L+w;   // box
    return{W:X+dx+(g.w?22+long(g.w):8),H:e+(g.l?36:8),s:`<path ${wash} d="M${f(L)} ${f(t)}l${f(dx)} ${f(-dy)}h${f(w)}v${f(h)}l${f(-dx)} ${f(dy)}h${f(-w)}Z"/><path ${back} d="M${f(L)} ${f(e)}l${f(dx)} ${f(-dy)}v${f(-h)}m0 ${f(h)}h${f(w)}"/><path ${o} d="M${f(L)} ${f(t)}H${f(X)}V${f(e)}H${f(L)}ZM${f(L)} ${f(t)}l${f(dx)} ${f(-dy)}h${f(w)}l${f(-dx)} ${f(dy)}M${f(X+dx)} ${f(t-dy)}v${f(h)}l${f(-dx)} ${f(dy)}"/>${mark('l',`M${f(L)} ${f(e+11)}H${f(X)}`,L+w/2,e+31)}${mark('w',`M${f(X+10)} ${f(e+6)}l${f(dx)} ${f(-dy)}`,X+dx/2+19,e-dy/2+18,'start')}${mark('h',`M${f(L-12)} ${f(t)}V${f(e)}`,L-19,(t+e)/2+6,'end')}`};
  }
  // A number line. Arrows stack away from it in order: up from a flat line, to the right of a standing one.
  function numline(b){
    const f=f1,E=R.esc,v=!!b.vertical,n=(b.arrows||[]).length,far=(b.points||[]).some(p=>p.label),gap=v?58:34,small=innerWidth<760,len=v?320:small?372:720,pad=v?22:small?24:34;
    const base=v?64:34+n*gap,W=v?Math.max(230,base+30+n*gap+(far?130:0)):len,H=v?len:base+(far?62:36),P=x=>v?H-pad-(x-b.min)/(b.max-b.min)*(H-2*pad):pad+(x-b.min)/(b.max-b.min)*(W-2*pad);
    const xy=(along,off)=>v?`${f(base+off)} ${f(along)}`:`${f(along)} ${f(base-off)}`;
    const room=(len-2*pad)/((b.max-b.min)/b.step),skip=v?Math.ceil(17/room):Math.ceil((14+8*Math.max(String(b.min).length,String(b.max).length))/room);   // too many numbers for the space: name every second or third tick
    const ticks=every(b.min,b.max,b.step).map(t=>`<path d="M${xy(P(t),-6)}L${xy(P(t),6)}"/>`).join(''),nums=every(b.min,b.max,b.step).filter(t=>Math.round(t/b.step)%skip===0).map(t=>v?`<text x="${base-13}" y="${f(P(t)+5)}" text-anchor="end">${num(t)}</text>`:`<text x="${f(P(t))}" y="${base+25}" text-anchor="middle">${num(t)}</text>`).join('');
    const ends=v?`M${base} 4V${H-4}`:`M6 ${base}H${W-6}`;
    const arrows=(b.arrows||[]).map((a,i)=>{const off=20+i*gap,p=P(a.from),q=P(a.to),d=Math.sign(q-p)||1,mid=(p+q)/2;
      return`<g class="hid ${a.to<a.from?'c2':'c1'}" data-at="${b.id}.a${i+1}"><path d="M${xy(p,4)}L${xy(p,off)}" class="dash"/><path class="gl" pathLength="1" d="M${xy(p,off)}L${xy(q,off)}"/><path class="gl" d="M${xy(q-d*9,off+6)}L${xy(q,off)}L${xy(q-d*9,off-6)}"/>${a.label?v?`<text class="lab" x="${base+off+8}" y="${f(mid+5)}">${E(a.label)}</text>`:`<text class="lab" x="${f(mid)}" y="${base-off-7}" text-anchor="middle">${E(a.label)}</text>`:''}</g>`}).join('');
    const pts=(b.points||[]).map((p,i)=>`<g class="hid" data-at="${b.id}.p${i+1}"><circle cx="${v?base:f(P(p.at))}" cy="${v?f(P(p.at)):base}" r="${p.open?6:7}" ${p.open?'fill="#fff" stroke="#e2571e" stroke-width="3"':'fill="#e2571e"'}/>${p.label?v?`${n?`<path class="dash" d="M${base+9} ${f(P(p.at))}H${base+14+n*gap}"/>`:''}<text class="lab" x="${base+18+n*gap}" y="${f(P(p.at)+5)}">${E(p.label)}</text>`:`<text class="lab" x="${f(Math.max(40,Math.min(W-40,P(p.at))))}" y="${base+50}" text-anchor="middle">${E(p.label)}</text>`:''}</g>`).join('');
    return`<svg class="nl${v?' up':''}" viewBox="0 0 ${W} ${H}" role="img" aria-label="Number line from ${num(b.min)} to ${num(b.max)}${b.unit?' '+E(b.unit):''}"><g stroke="#5a6878" stroke-width="2" fill="none"><path d="${ends}"/>${ticks}</g>${nums}${b.unit?`<text x="${v?base-13:W-4}" y="${v?12:base-10}" text-anchor="end">${E(b.unit)}</text>`:''}${arrows}${pts}</svg>`;
  }
  // One tall drawing stands beside the words; two stand next to each other.
  const tall=b=>b.type==='graph'||b.type==='picture'&&!b.items||b.type==='bars'||b.type==='solid'&&!b.items||b.type==='line'&&b.vertical;
  const page=s=>`<div class="ptop"><h2>${R.esc(s.title)}</h2><span class="who ${whoClass[s.who]||''}">${R.esc(s.who)}</span></div><div class="bl${[,' side',' two'][Math.min(2,s.page.filter(tall).length)]||''}">${s.page.map(b=>block(b,to=>(s.cues||[]).some(c=>typeof c==='string'&&c.includes(`{${to}}`))).replace('class="blk"',tall(b)?'class="blk tall"':'class="blk"')).join('')}</div>`;

  /* ---------- the pen ---------- */
  const PEN='<svg id="pen" viewBox="0 0 34 34" aria-hidden="true"><path d="M2 32l3-10L24 3a3 3 0 0 1 4 0l3 3a3 3 0 0 1 0 4L12 29z" fill="#1b3fc4"/><path d="M2 32l3-10 7 7z" fill="#f3d3b0"/><path d="M2 32l1.2-4 2.8 2.8z" fill="#17233a"/></svg>';
  let going=[];
  const at=(root,to)=>root.querySelector(`[data-at="${CSS.escape(to)}"]`)||root.querySelector(`[data-spot="${CSS.escape(to)}"]`);
  function stop(){going.forEach(g=>g.end());going=[]}
  // Runs step(0..1) for ms, then end. fast skips to the end, for rewinding and finished notes.
  function run(ms,fast,step,end){
    if(fast||calm()||ms<=0){step(1);end&&end();return}
    const t0=performance.now(),me={end(){cancelAnimationFrame(id);step(1);end&&end();going=going.filter(g=>g!==me)}};let id;
    const f=t=>{const k=Math.min(1,(t-t0)/ms);step(k);k<1?id=requestAnimationFrame(f):me.end()};id=requestAnimationFrame(f);going.push(me);
  }
  function penTo(root,el,k,down){
    const pen=root.querySelector('#pen');if(!pen)return;const a=root.getBoundingClientRect(),b=el.getBoundingClientRect(),z=a.width/root.offsetWidth||1;
    pen.style.transform=`translate(${(b.left-a.left+b.width*k)/z-2}px,${(b.top-a.top+b.height*(down??(.62+.12*Math.sin(k*40))))/z-32}px)`;pen.classList.add('on');
    clearTimeout(penTo.t);penTo.t=setTimeout(()=>pen.classList.remove('on'),900);
  }
  function show(root,el){const d=root.closest('.desk');if(!d)return;const a=d.getBoundingClientRect(),b=el.getBoundingClientRect();
    if(b.bottom>a.bottom-30||b.top<a.top+10)d.scrollTo({top:d.scrollTop+(b.top-a.top-a.height*.4)/(a.width/d.offsetWidth||1),behavior:calm()?'auto':'smooth'})}
  function mark(root,m,fast,mine){
    const el=at(root,m.to);if(!el)return;if(!fast)show(root,el);
    if(m.act==='write'){
      // a typed line with blanks: the pen fills them one after the other
      if(el.classList.contains('said')){el.querySelectorAll('.ink').forEach((x,i)=>{const fill=()=>x.isConnected&&mark(root,{act:'write',to:x.dataset.at},fast,mine);fast||!i?fill():setTimeout(fill,i*900)});return}
      if(el.tagName==='I'){el.style.width=el.dataset.w+'%';el.closest('.pbar').querySelector('.fl').classList.add('on');return}
      if(el.tagName==='g'){el.classList.remove('hid');const p=el.querySelector('.gl');if(p&&!fast){p.style.strokeDasharray=1;run(1100,fast,k=>p.style.strokeDashoffset=1-k,()=>p.style.strokeDasharray='')}return}
      if(el.classList.contains('on'))return;
      el.classList.add('on');if(mine)el.classList.add('mine');const tick=el.closest('.tick');if(tick)tick.classList.add('on');
      run(Math.min(2600,220+el.textContent.length*75),fast,k=>{el.style.clipPath=k<1?`inset(-10% ${100-k*100}% -10% 0)`:'';if(k<1)penTo(root,el,k)});
    }else if(m.act==='point'){
      if(fast)return;el.classList.add('point');setTimeout(()=>el.classList.remove('point'),2600);
    }else{
      if(el.querySelector(`.scrib.${m.act}`))return;
      if(getComputedStyle(el).display==='inline')el.classList.add('rel');
      const d={circle:'M3 54C0 20 36 2 60 3c28 1 41 22 39 47C97 86 62 98 38 96 12 94-1 74 1 44 4 20 28 6 50 5',underline:'M2 98C30 92 66 102 98 95',box:'M2 4L98 2 99 97 1 98 2 3'}[m.act];
      el.insertAdjacentHTML('beforeend',`<svg class="scrib ${m.act}" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path pathLength="1" d="${d}"/></svg>`);
      const p=el.lastElementChild.firstChild;if(!fast){p.style.strokeDasharray='1';run(700,fast,k=>{p.style.strokeDashoffset=1-k;if(k<1)penTo(root,el,k,.9)},()=>p.style.strokeDasharray='')}
    }
  }

  /* ---------- questions ---------- */
  // The place to answer. Every control carries data-v, so readQ can find it again.
  function drawQ(q,v,lock){
    const d=lock?' disabled':'',E=R.esc;
    if(q.type==='choice')return`<div class="opts" role="group">${q.choices.map((c,i)=>`<button type="button" data-pick="${i}" aria-pressed="${v!=null&&v!==''&&+v===i}"${d}>${R.inline(c)}</button>`).join('')}</div>`;
    if(q.type==='number')return`<span class="num">${q.unit==='$'?'$':''}<input type="text" autocomplete="off" aria-label="Your answer" data-num="0" value="${E(v??'')}"${d}>${q.unit&&q.unit!=='$'?E(q.unit):''}</span>`;
    if(q.type==='pair')return`<span class="num pair">( <input type="text" autocomplete="off" aria-label="x" data-num="0" value="${E((v||[])[0]??'')}"${d}> , <input type="text" autocomplete="off" aria-label="y" data-num="1" value="${E((v||[])[1]??'')}"${d}> )</span>`;
    if(q.type==='sort')return`<div class="sort">${q.items.map((t,i)=>`<div><b>${R.inline(t)}</b>${q.bins.map((b,k)=>`<button type="button" data-bin="${i}:${k}" aria-pressed="${(v||[])[i]===k}"${d}>${R.inline(b)}</button>`).join('')}</div>`).join('')}</div>`;
    return`<textarea class="open" aria-label="Your answer" maxlength="600"${d}>${E(v??'')}</textarea>`;
  }
  // Keeps the answer current while the student works: calls changed(value).
  function wireQ(box,q,v,changed){
    let val=q.type==='pair'||q.type==='sort'?[...(v||[])]:v;
    box.addEventListener('click',e=>{const p=e.target.closest('[data-pick]'),b=e.target.closest('[data-bin]');
      if(p){val=+p.dataset.pick;box.querySelectorAll('[data-pick]').forEach(x=>x.setAttribute('aria-pressed',x===p));changed(val)}
      if(b){const[i,k]=b.dataset.bin.split(':').map(Number);val[i]=k;box.querySelectorAll(`[data-bin^="${i}:"]`).forEach(x=>x.setAttribute('aria-pressed',x===b));
        for(let j=0;j<q.items.length;j++)val[j]??=null;changed([...val])}});
    box.addEventListener('input',e=>{const t=e.target;if(t.dataset.num!=null){if(q.type==='pair'){val[+t.dataset.num]=t.value.trim();val[0]??='';val[1]??='';changed([...val])}else changed(t.value.trim())}
      else if(t.matches('.open'))changed(t.value)});
  }
  return{page,PEN,mark,stop,drawQ,wireQ,at,show};
})();
