/* Orcutt Above Chess: rules and computer player.
   Works three ways: as a plain <script> (window.OAChess), as a Web Worker
   (the computer thinks here so the board never freezes), and in Node (tests).

   Board: 0x88 layout, square = rank*16 + file, rank 0 is White's back rank.
   Pieces: 1 pawn, 2 knight, 3 bishop, 4 rook, 5 queen, 6 king; +8 for Black.
   Moves inside the engine are numbers: from | to<<7 | promo<<14 | flags<<18.
   Moves outside the engine are UCI strings: "e2e4", "e7e8q". */
(function(root){
'use strict';
const PAWN=1,KNIGHT=2,BISHOP=3,ROOK=4,QUEEN=5,KING=6,BLACK=8;
const F_CAP=1,F_DBL=2,F_EP=4,F_CASTLE=8;
const NDIR=[33,31,18,14,-33,-31,-18,-14],BDIR=[17,15,-17,-15],RDIR=[16,1,-16,-1],KDIR=[17,15,-17,-15,16,1,-16,-1];
const START='rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';
const LET=' pnbrqk',VAL=[0,100,320,330,500,900,0];

const mFrom=m=>m&127,mTo=m=>(m>>7)&127,mPro=m=>(m>>14)&7,mFl=m=>(m>>18)&15;
const mk=(f,t,p,fl)=>f|(t<<7)|(p<<14)|(fl<<18);
const sqName=s=>'abcdefgh'[s&7]+((s>>4)+1);
const sqOf=n=>(n.charCodeAt(1)-49)*16+(n.charCodeAt(0)-97);

/* ---------- hashing (two 32-bit halves, so repeats are recognised exactly) ---------- */
let seed=0x9e3779b9;
const rnd=()=>{seed|=0;seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return(t^t>>>14)|0};
const ZL=new Int32Array(16*128),ZH=new Int32Array(16*128);for(let i=0;i<ZL.length;i++){ZL[i]=rnd();ZH[i]=rnd()}
const ZCL=new Int32Array(16),ZCH=new Int32Array(16);for(let i=0;i<16;i++){ZCL[i]=rnd();ZCH[i]=rnd()}
const ZEL=new Int32Array(8),ZEH=new Int32Array(8);for(let i=0;i<8;i++){ZEL[i]=rnd();ZEH[i]=rnd()}
const ZSL=rnd(),ZSH=rnd();
// castling rights kept after a move touches a square: 1 white short, 2 white long, 4 black short, 8 black long
const CMASK=new Uint8Array(128).fill(15);CMASK[0]=13;CMASK[4]=12;CMASK[7]=14;CMASK[112]=7;CMASK[116]=3;CMASK[119]=11;

function Pos(fen){
  this.b=new Int8Array(128);this.turn=0;this.castle=0;this.ep=-1;this.half=0;this.full=1;this.king=[4,116];
  this.hl=0;this.hh=0;this.stack=[];this.hist=[];// hist: hash pairs of earlier positions, for repeats
  this.load(fen||START);
}
const PP=Pos.prototype;
PP.load=function(fen){
  const b=this.b;b.fill(0);const f=fen.trim().split(/\s+/);let r=7,c=0;
  for(const ch of f[0]){if(ch==='/'){r--;c=0;continue}if(ch>='1'&&ch<='8'){c+=+ch;continue}
    const lo=ch.toLowerCase(),p=LET.indexOf(lo)+(ch===lo?BLACK:0);b[r*16+c]=p;if((p&7)===KING)this.king[p>>3]=r*16+c;c++}
  this.turn=f[1]==='b'?BLACK:0;this.castle=0;const cs=f[2]||'-';
  if(cs.includes('K'))this.castle|=1;if(cs.includes('Q'))this.castle|=2;if(cs.includes('k'))this.castle|=4;if(cs.includes('q'))this.castle|=8;
  this.ep=f[3]&&f[3]!=='-'?sqOf(f[3]):-1;this.half=+(f[4]||0);this.full=+(f[5]||1);
  this.stack=[];this.hist=[];this.fixEp();this.rehash();
};
// The en-passant square only counts (for repeats too) when a pawn can actually take there.
PP.fixEp=function(){if(this.ep<0)return;const e=this.ep,us=this.turn,pw=PAWN|us,from=us?e+16:e-16,a=from-1,c=from+1;
  if(!(((a&0x88)===0&&this.b[a]===pw)||((c&0x88)===0&&this.b[c]===pw)))this.ep=-1};
PP.rehash=function(){let l=0,h=0;for(let s=0;s<128;s++){if(s&0x88){s+=7;continue}const p=this.b[s];if(p){l^=ZL[p*128+s];h^=ZH[p*128+s]}}
  l^=ZCL[this.castle];h^=ZCH[this.castle];if(this.ep>=0){l^=ZEL[this.ep&7];h^=ZEH[this.ep&7]}if(this.turn){l^=ZSL;h^=ZSH}this.hl=l;this.hh=h};
PP.fen=function(){let s='';for(let r=7;r>=0;r--){let e=0;for(let c=0;c<8;c++){const p=this.b[r*16+c];if(!p){e++;continue}if(e){s+=e;e=0}const l=LET[p&7];s+=p&BLACK?l:l.toUpperCase()}if(e)s+=e;if(r)s+='/'}
  const cs=(this.castle&1?'K':'')+(this.castle&2?'Q':'')+(this.castle&4?'k':'')+(this.castle&8?'q':'');
  return`${s} ${this.turn?'b':'w'} ${cs||'-'} ${this.ep>=0?sqName(this.ep):'-'} ${this.half} ${this.full}`};

PP.attacked=function(sq,by){
  const b=this.b;let s;
  if(by===0){s=sq-15;if(!(s&0x88)&&b[s]===PAWN)return true;s=sq-17;if(!(s&0x88)&&b[s]===PAWN)return true}
  else{s=sq+15;if(!(s&0x88)&&b[s]===(PAWN|BLACK))return true;s=sq+17;if(!(s&0x88)&&b[s]===(PAWN|BLACK))return true}
  const kn=KNIGHT|by,kg=KING|by,bi=BISHOP|by,ro=ROOK|by,qu=QUEEN|by;
  for(let i=0;i<8;i++){s=sq+NDIR[i];if(!(s&0x88)&&b[s]===kn)return true;s=sq+KDIR[i];if(!(s&0x88)&&b[s]===kg)return true}
  for(let i=0;i<4;i++){const d=BDIR[i];s=sq+d;while(!(s&0x88)){const p=b[s];if(p){if(p===bi||p===qu)return true;break}s+=d}}
  for(let i=0;i<4;i++){const d=RDIR[i];s=sq+d;while(!(s&0x88)){const p=b[s];if(p){if(p===ro||p===qu)return true;break}s+=d}}
  return false;
};
PP.inCheck=function(){return this.attacked(this.king[this.turn>>3],this.turn^BLACK)};

// Pseudo-legal moves (may leave the king in check; make() refuses those).
PP.gen=function(out,capsOnly){
  const b=this.b,us=this.turn,them=us^BLACK;let n=0;
  for(let s=0;s<128;s++){
    if(s&0x88){s+=7;continue}
    const p=b[s];if(!p||(p&BLACK)!==us)continue;const t=p&7;
    if(t===PAWN){
      const d=us?-16:16,last=us?0:7,r=s>>4,start=us?6:1;
      const one=s+d;
      if(!(one&0x88)&&!b[one]){
        if((one>>4)===last){for(const pr of[QUEEN,KNIGHT,ROOK,BISHOP])out[n++]=mk(s,one,pr,0)}
        else if(!capsOnly){out[n++]=mk(s,one,0,0);const two=one+d;if(r===start&&!b[two])out[n++]=mk(s,two,0,F_DBL)}
      }
      for(const dc of[d-1,d+1]){const c=s+dc;if(c&0x88)continue;const q=b[c];
        if(q&&(q&BLACK)===them){if((c>>4)===last){for(const pr of[QUEEN,KNIGHT,ROOK,BISHOP])out[n++]=mk(s,c,pr,F_CAP)}else out[n++]=mk(s,c,0,F_CAP)}
        else if(c===this.ep)out[n++]=mk(s,c,0,F_CAP|F_EP)}
      continue;
    }
    if(t===KNIGHT||t===KING){const D=t===KNIGHT?NDIR:KDIR;
      for(let i=0;i<8;i++){const c=s+D[i];if(c&0x88)continue;const q=b[c];if(!q){if(!capsOnly)out[n++]=mk(s,c,0,0)}else if((q&BLACK)===them)out[n++]=mk(s,c,0,F_CAP)}
      if(t===KING&&!capsOnly){
        if(us===0&&s===4){
          if(this.castle&1&&!b[5]&&!b[6]&&b[7]===ROOK&&!this.attacked(4,BLACK)&&!this.attacked(5,BLACK)&&!this.attacked(6,BLACK))out[n++]=mk(4,6,0,F_CASTLE);
          if(this.castle&2&&!b[3]&&!b[2]&&!b[1]&&b[0]===ROOK&&!this.attacked(4,BLACK)&&!this.attacked(3,BLACK)&&!this.attacked(2,BLACK))out[n++]=mk(4,2,0,F_CASTLE);
        }else if(us===BLACK&&s===116){
          if(this.castle&4&&!b[117]&&!b[118]&&b[119]===(ROOK|BLACK)&&!this.attacked(116,0)&&!this.attacked(117,0)&&!this.attacked(118,0))out[n++]=mk(116,118,0,F_CASTLE);
          if(this.castle&8&&!b[115]&&!b[114]&&!b[113]&&b[112]===(ROOK|BLACK)&&!this.attacked(116,0)&&!this.attacked(115,0)&&!this.attacked(114,0))out[n++]=mk(116,114,0,F_CASTLE);
        }
      }
      continue;
    }
    const D=t===BISHOP?BDIR:t===ROOK?RDIR:KDIR,nd=D.length;
    for(let i=0;i<nd;i++){const d=D[i];let c=s+d;while(!(c&0x88)){const q=b[c];if(!q){if(!capsOnly)out[n++]=mk(s,c,0,0)}else{if((q&BLACK)===them)out[n++]=mk(s,c,0,F_CAP);break}c+=d}}
  }
  return n;
};

const zx=(o,p,s)=>{o.hl^=ZL[p*128+s];o.hh^=ZH[p*128+s]};
PP.make=function(m){
  const b=this.b,f=mFrom(m),t=mTo(m),fl=mFl(m),p=b[f],us=this.turn;
  let cap=b[t],capSq=t;
  if(fl&F_EP){capSq=us?t+16:t-16;cap=b[capSq]}
  this.stack.push({m,cap,castle:this.castle,ep:this.ep,half:this.half,hl:this.hl,hh:this.hh});
  this.hist.push(this.hl,this.hh);
  if(this.ep>=0){this.hl^=ZEL[this.ep&7];this.hh^=ZEH[this.ep&7]}
  this.hl^=ZCL[this.castle];this.hh^=ZCH[this.castle];
  if(cap){zx(this,cap,capSq);b[capSq]=0}
  zx(this,p,f);b[f]=0;
  const np=mPro(m)?mPro(m)|us:p;b[t]=np;zx(this,np,t);
  if((p&7)===KING){this.king[us>>3]=t;
    if(fl&F_CASTLE){const rf=t>f?f+3:f-4,rt=t>f?f+1:f-1,rk=ROOK|us;b[rf]=0;b[rt]=rk;zx(this,rk,rf);zx(this,rk,rt)}}
  this.castle&=CMASK[f]&CMASK[t];this.hl^=ZCL[this.castle];this.hh^=ZCH[this.castle];
  this.half=((p&7)===PAWN||cap)?0:this.half+1;
  if(us===BLACK)this.full++;
  this.turn^=BLACK;this.hl^=ZSL;this.hh^=ZSH;
  this.ep=-1;if(fl&F_DBL){this.ep=(f+t)>>1;this.fixEp();if(this.ep>=0){this.hl^=ZEL[this.ep&7];this.hh^=ZEH[this.ep&7]}}
  if(this.attacked(this.king[us>>3],this.turn)){this.unmake();return false}
  return true;
};
PP.unmake=function(){
  const u=this.stack.pop(),m=u.m,b=this.b,f=mFrom(m),t=mTo(m),fl=mFl(m);
  this.turn^=BLACK;const us=this.turn;if(us===BLACK)this.full--;
  let p=b[t];if(mPro(m))p=PAWN|us;b[f]=p;b[t]=0;
  if(fl&F_EP)b[us?t+16:t-16]=u.cap;else if(u.cap)b[t]=u.cap;
  if((p&7)===KING){this.king[us>>3]=f;if(fl&F_CASTLE){const rf=t>f?f+3:f-4,rt=t>f?f+1:f-1;b[rf]=ROOK|us;b[rt]=0}}
  this.castle=u.castle;this.ep=u.ep;this.half=u.half;this.hl=u.hl;this.hh=u.hh;this.hist.length-=2;
};
PP.makeNull=function(){this.stack.push({m:0,cap:0,castle:this.castle,ep:this.ep,half:this.half,hl:this.hl,hh:this.hh});this.hist.push(this.hl,this.hh);
  if(this.ep>=0){this.hl^=ZEL[this.ep&7];this.hh^=ZEH[this.ep&7];this.ep=-1}this.turn^=BLACK;this.hl^=ZSL;this.hh^=ZSH;this.half++};
PP.unmakeNull=function(){const u=this.stack.pop();this.turn^=BLACK;this.ep=u.ep;this.half=u.half;this.hl=u.hl;this.hh=u.hh;this.hist.length-=2};
PP.legal=function(){const a=new Array(256),n=this.gen(a,false),out=[];for(let i=0;i<n;i++)if(this.make(a[i])){this.unmake();out.push(a[i])}return out};
// how many times this exact position has stood (this one included)
PP.reps=function(){let c=1;const h=this.hist,lim=Math.max(0,h.length-2*this.half);for(let i=h.length-4;i>=lim;i-=4)if(h[i]===this.hl&&h[i+1]===this.hh)c++;return c};
PP.uci=m=>sqName(mFrom(m))+sqName(mTo(m))+(mPro(m)?LET[mPro(m)]:'');
PP.find=function(u){u=String(u).toLowerCase();return this.legal().find(m=>this.uci(m)===u)||0};
PP.san=function(m,legal){
  const b=this.b,f=mFrom(m),t=mTo(m),p=b[f]&7,fl=mFl(m);let s;
  if(fl&F_CASTLE)s=t>f?'O-O':'O-O-O';
  else{
    if(p===PAWN)s=(fl&F_CAP?sqName(f)[0]+'x':'')+sqName(t)+(mPro(m)?'='+LET[mPro(m)].toUpperCase():'');
    else{
      let dis='';const L=(legal||this.legal()).filter(o=>o!==m&&mTo(o)===t&&(b[mFrom(o)]&7)===p);
      if(L.length){const sf=L.some(o=>(mFrom(o)&7)===(f&7)),sr=L.some(o=>(mFrom(o)>>4)===(f>>4));dis=!sf?sqName(f)[0]:!sr?sqName(f)[1]:sqName(f)}
      s=LET[p].toUpperCase()+dis+(fl&F_CAP?'x':'')+sqName(t);
    }
  }
  if(this.make(m)){const chk=this.inCheck();if(chk)s+=this.legal().length?'+':'#';this.unmake()}
  return s;
};
// Material left on the board, per side.
PP.material=function(){const M=[[0,0,0,0,0,0,0],[0,0,0,0,0,0,0]],bc=[[0,0],[0,0]];
  for(let s=0;s<128;s++){if(s&0x88){s+=7;continue}const p=this.b[s];if(!p)continue;const c=p>>3;M[c][p&7]++;if((p&7)===BISHOP)bc[c][((s>>4)+(s&7))&1]++}return{M,bc}};
// Could this side ever give mate by any series of legal moves? (only the clear cases say no)
PP.canMate=function(side){const{M}=this.material(),me=M[side>>3],op=M[(side^BLACK)>>3];
  const mine=me[PAWN]+me[KNIGHT]+me[BISHOP]+me[ROOK]+me[QUEEN];
  if(!mine)return false;                                         // a lone king can never mate
  const theirs=op[PAWN]+op[KNIGHT]+op[BISHOP]+op[ROOK]+op[QUEEN];
  if(mine===1&&(me[KNIGHT]||me[BISHOP])&&!theirs)return false;   // king and one minor piece against a bare king
  return true};
// Neither side can ever mate: a draw on the spot.
PP.dead=function(){const{M,bc}=this.material(),w=M[0],k=M[1];
  if(w[PAWN]||k[PAWN]||w[ROOK]||k[ROOK]||w[QUEEN]||k[QUEEN])return false;
  const wm=w[KNIGHT]+w[BISHOP],km=k[KNIGHT]+k[BISHOP];
  if(wm+km<=1)return true;
  // only bishops left, all on the same colour of square
  if(!w[KNIGHT]&&!k[KNIGHT]){const light=bc[0][1]+bc[1][1],dark=bc[0][0]+bc[1][0];if(!light||!dark)return true}
  return false};

/* ---------- a game: the move list, and how it ended ---------- */
function Game(fen){this.pos=new Pos(fen);this.start=fen||START;this.moves=[];this.sans=[];this.caps=[]}
const GP=Game.prototype;
GP.legal=function(){const p=this.pos,L=p.legal();return L.map(m=>({m,from:sqName(mFrom(m)),to:sqName(mTo(m)),promo:mPro(m)?LET[mPro(m)]:'',uci:p.uci(m),cap:!!(mFl(m)&F_CAP),castle:!!(mFl(m)&F_CASTLE),ep:!!(mFl(m)&F_EP)}))};
GP.move=function(u){const p=this.pos,L=p.legal(),m=L.find(x=>p.uci(x)===String(u).toLowerCase());if(!m)return null;
  const san=p.san(m,L),fl=mFl(m),f=mFrom(m),t=mTo(m),capSq=fl&F_EP?(p.turn?t+16:t-16):t,cap=fl&F_CAP?p.b[capSq]:0,piece=p.b[f];
  p.make(m);const uci=p.uci(m);this.moves.push(uci);this.sans.push(san);this.caps.push(cap);
  return{uci,san,from:sqName(f),to:sqName(t),piece,cap,capSq:sqName(capSq),castle:!!(fl&F_CASTLE),ep:!!(fl&F_EP),promo:mPro(m)?LET[mPro(m)]:'',
    rook:fl&F_CASTLE?(t>f?[sqName(f+3),sqName(f+1)]:[sqName(f-4),sqName(f-1)]):null,check:p.inCheck()}};
GP.undo=function(){if(!this.moves.length)return false;this.pos.unmake();this.moves.pop();this.sans.pop();this.caps.pop();return true};
GP.turn=function(){return this.pos.turn?'b':'w'};
GP.at=function(name){const p=this.pos.b[sqOf(name)];return p?{c:p&BLACK?'b':'w',t:LET[p&7]}:null};
GP.inCheck=function(){return this.pos.inCheck()};
GP.kingSq=function(c){return sqName(this.pos.king[c==='b'?1:0])};
GP.fen=function(){return this.pos.fen()};
// The game's state right now. Checkmate and stalemate come first: a move that
// mates on the 100th quiet half-move is still a win.
GP.status=function(){const p=this.pos,n=p.legal().length,chk=p.inCheck();
  if(!n)return chk?{over:true,result:p.turn?'1-0':'0-1',winner:p.turn?'w':'b',reason:'checkmate'}:{over:true,result:'1/2-1/2',reason:'stalemate'};
  if(p.dead())return{over:true,result:'1/2-1/2',reason:'material'};
  if(p.half>=100)return{over:true,result:'1/2-1/2',reason:'fifty'};
  if(p.reps()>=3)return{over:true,result:'1/2-1/2',reason:'repetition'};
  return{over:false,check:chk}};
// A clock ran out for side c ('w' or 'b'). The other side wins only if they
// could still have mated; otherwise it's a draw.
GP.flag=function(c){const other=c==='w'?BLACK:0;return this.pos.canMate(other)?{over:true,result:c==='w'?'0-1':'1-0',winner:c==='w'?'b':'w',reason:'time'}:{over:true,result:'1/2-1/2',reason:'timeMaterial'}};
GP.materialDiff=function(){const{M}=this.pos.material();let d=0;for(let t=1;t<6;t++)d+=(M[0][t]-M[1][t])*[0,1,3,3,5,9][t];return d};

/* ============================================================
   The computer player
   ============================================================ */
const T=(a)=>Int16Array.from(a);
// piece-square tables, written as the board looks from White's side (a8 first)
const PST={
1:T([0,0,0,0,0,0,0,0,50,50,50,50,50,50,50,50,10,10,20,30,30,20,10,10,5,5,10,25,25,10,5,5,0,0,0,20,20,0,0,0,5,-5,-10,0,0,-10,-5,5,5,10,10,-20,-20,10,10,5,0,0,0,0,0,0,0,0]),
2:T([-50,-40,-30,-30,-30,-30,-40,-50,-40,-20,0,0,0,0,-20,-40,-30,0,10,15,15,10,0,-30,-30,5,15,20,20,15,5,-30,-30,0,15,20,20,15,0,-30,-30,5,10,15,15,10,5,-30,-40,-20,0,5,5,0,-20,-40,-50,-40,-30,-30,-30,-30,-40,-50]),
3:T([-20,-10,-10,-10,-10,-10,-10,-20,-10,0,0,0,0,0,0,-10,-10,0,5,10,10,5,0,-10,-10,5,5,10,10,5,5,-10,-10,0,10,10,10,10,0,-10,-10,10,10,10,10,10,10,-10,-10,5,0,0,0,0,5,-10,-20,-10,-10,-10,-10,-10,-10,-20]),
4:T([0,0,0,0,0,0,0,0,5,10,10,10,10,10,10,5,-5,0,0,0,0,0,0,-5,-5,0,0,0,0,0,0,-5,-5,0,0,0,0,0,0,-5,-5,0,0,0,0,0,0,-5,-5,0,0,0,0,0,0,-5,0,0,0,5,5,0,0,0]),
5:T([-20,-10,-10,-5,-5,-10,-10,-20,-10,0,0,0,0,0,0,-10,-10,0,5,5,5,5,0,-10,-5,0,5,5,5,5,0,-5,0,0,5,5,5,5,0,-5,-10,5,5,5,5,5,0,-10,-10,0,5,0,0,0,0,-10,-20,-10,-10,-5,-5,-10,-10,-20]),
6:T([-30,-40,-40,-50,-50,-40,-40,-30,-30,-40,-40,-50,-50,-40,-40,-30,-30,-40,-40,-50,-50,-40,-40,-30,-30,-40,-40,-50,-50,-40,-40,-30,-20,-30,-30,-40,-40,-30,-30,-20,-10,-20,-20,-20,-20,-20,-20,-10,20,20,0,0,0,0,20,20,20,30,10,0,0,10,30,20]),
7:T([-50,-40,-30,-20,-20,-30,-40,-50,-30,-20,-10,0,0,-10,-20,-30,-30,-10,20,30,30,20,-10,-30,-30,-10,30,40,40,30,-10,-30,-30,-10,30,40,40,30,-10,-30,-30,-10,20,30,30,20,-10,-30,-30,-30,0,0,0,0,-30,-30,-50,-30,-30,-30,-30,-30,-30,-50])};
const PASSED=[0,5,10,20,35,60,100,0];
const idxW=s=>(7-(s>>4))*8+(s&7),idxB=s=>(s>>4)*8+(s&7);
// Score from the side to move's point of view, in hundredths of a pawn.
function evaluate(p){
  const b=p.b;let mg=0,kw=0,kb=0,phase=0,wb=0,bb=0,matW=0,matB=0,pawnsW=0,pawnsB=0;
  const fileW=new Int8Array(8),fileB=new Int8Array(8),maxW=new Int8Array(8).fill(-1),minB=new Int8Array(8).fill(8),minW=new Int8Array(8).fill(8),maxB=new Int8Array(8).fill(-1);
  for(let s=0;s<128;s++){if(s&0x88){s+=7;continue}const q=b[s];if(!q)continue;const t=q&7,f=s&7,r=s>>4;
    if(q&BLACK){if(t===KING){kb=s;continue}mg-=VAL[t]+PST[t][idxB(s)];matB+=VAL[t];if(t===PAWN){pawnsB++;fileB[f]++;if(r<minB[f])minB[f]=r;if(r>maxB[f])maxB[f]=r}else phase+=t===QUEEN?4:t===ROOK?2:1;if(t===BISHOP)bb++}
    else{if(t===KING){kw=s;continue}mg+=VAL[t]+PST[t][idxW(s)];matW+=VAL[t];if(t===PAWN){pawnsW++;fileW[f]++;if(r>maxW[f])maxW[f]=r;if(r<minW[f])minW[f]=r}else phase+=t===QUEEN?4:t===ROOK?2:1;if(t===BISHOP)wb++}}
  if(phase>24)phase=24;const eg=24-phase;
  let sc=mg;
  // kings: hide in the middlegame, walk to the centre in the endgame
  sc+=((PST[6][idxW(kw)]*phase+PST[7][idxW(kw)]*eg)/24)|0;sc-=((PST[6][idxB(kb)]*phase+PST[7][idxB(kb)]*eg)/24)|0;
  if(wb>=2)sc+=30;if(bb>=2)sc-=30;
  // pawns: passed pawns grow in value as the board empties; doubled and isolated pawns cost a little
  for(let f=0;f<8;f++){
    if(fileW[f]){if(fileW[f]>1)sc-=12*(fileW[f]-1);if(!(f>0&&fileW[f-1])&&!(f<7&&fileW[f+1]))sc-=10;
      const r=maxW[f];let free=true;for(let d=-1;d<=1&&free;d++){const g=f+d;if(g<0||g>7)continue;if(fileB[g]&&maxB[g]>r)free=false}
      if(free)sc+=(PASSED[r]*(8+eg))/16|0}
    if(fileB[f]){if(fileB[f]>1)sc+=12*(fileB[f]-1);if(!(f>0&&fileB[f-1])&&!(f<7&&fileB[f+1]))sc+=10;
      const r=minB[f];let free=true;for(let d=-1;d<=1&&free;d++){const g=f+d;if(g<0||g>7)continue;if(fileW[g]&&minW[g]<r)free=false}
      if(free)sc-=(PASSED[7-r]*(8+eg))/16|0}
  }
  // mop-up: when one side is well ahead with no pawns left to push, drive the lone king to the edge
  const cd=s=>Math.max(3-(s>>4),(s>>4)-4)+Math.max(3-(s&7),(s&7)-4),kd=Math.max(Math.abs((kw>>4)-(kb>>4)),Math.abs((kw&7)-(kb&7)));
  if(matW-matB>=400&&!pawnsB&&eg>12)sc+=cd(kb)*12+(7-kd)*6;
  if(matB-matW>=400&&!pawnsW&&eg>12)sc-=cd(kw)*12+(7-kd)*6;
  return p.turn?-sc:sc;
}

const MATE=30000,INF=32000;
const TTB=19,TTN=1<<TTB,TTM=TTN-1;
const ttK=new Int32Array(TTN),ttM=new Int32Array(TTN),ttS=new Int16Array(TTN),ttD=new Int8Array(TTN),ttF=new Uint8Array(TTN);
function Searcher(pos){this.p=pos;this.killers=new Int32Array(128*2);this.histT=new Int32Array(16*128);this.nodes=0;this.stop=false;this.deadline=0;this.buf=[];for(let i=0;i<64;i++)this.buf.push(new Array(256))}
const SP=Searcher.prototype;
SP.ordered=function(ply,ttMove,caps){
  const p=this.p,a=this.buf[ply],n=p.gen(a,caps),sc=new Int32Array(n);
  for(let i=0;i<n;i++){const m=a[i];
    if(m===ttMove)sc[i]=1e8;
    else if(mFl(m)&F_CAP){const v=mFl(m)&F_EP?PAWN:p.b[mTo(m)]&7;sc[i]=1e7+VAL[v]*10-(p.b[mFrom(m)]&7)}
    else if(mPro(m))sc[i]=9e6+mPro(m);
    else if(m===this.killers[ply*2])sc[i]=8e6;else if(m===this.killers[ply*2+1])sc[i]=7e6;
    else sc[i]=this.histT[(p.b[mFrom(m)])*128+mTo(m)]}
  return{a,n,sc};
};
const pick=(o,i)=>{let bi=i;for(let j=i+1;j<o.n;j++)if(o.sc[j]>o.sc[bi])bi=j;if(bi!==i){const t=o.a[i];o.a[i]=o.a[bi];o.a[bi]=t;const u=o.sc[i];o.sc[i]=o.sc[bi];o.sc[bi]=u}return o.a[i]};
SP.tick=function(){if((++this.nodes&2047)===0&&Date.now()>this.deadline)this.stop=true};
SP.repeat=function(){const p=this.p,h=p.hist,lim=Math.max(0,h.length-2*p.half);for(let i=h.length-4;i>=lim;i-=4)if(h[i]===p.hl&&h[i+1]===p.hh)return true;return false};
SP.qs=function(alpha,beta,ply){
  this.tick();if(this.stop)return 0;
  const stand=evaluate(this.p);if(stand>=beta)return stand;if(stand>alpha)alpha=stand;if(ply>=63)return stand;
  const o=this.ordered(ply,0,true);
  for(let i=0;i<o.n;i++){const m=pick(o,i);
    if(!mPro(m)){const v=mFl(m)&F_EP?PAWN:this.p.b[mTo(m)]&7;if(stand+VAL[v]+200<alpha)continue}// can't possibly help
    if(!this.p.make(m))continue;const s=-this.qs(-beta,-alpha,ply+1);this.p.unmake();if(this.stop)return 0;
    if(s>=beta)return s;if(s>alpha)alpha=s}
  return alpha;
};
SP.search=function(depth,alpha,beta,ply,allowNull){
  const p=this.p;
  if(ply>0){this.tick();if(this.stop)return 0;if(p.half>=100||this.repeat())return 0;
    // mate-distance pruning
    const ma=-MATE+ply,mb=MATE-ply-1;if(ma>alpha)alpha=ma;if(mb<beta)beta=mb;if(alpha>=beta)return alpha}
  const chk=p.inCheck();if(chk)depth++;
  if(depth<=0)return this.qs(alpha,beta,ply);
  if(ply>=63)return evaluate(p);
  const ti=p.hl&TTM;let ttMove=0;
  if(ttK[ti]===p.hh){ttMove=ttM[ti];if(ply>0&&ttD[ti]>=depth){let s=ttS[ti];if(s>MATE-200)s-=ply;else if(s<-MATE+200)s+=ply;const f=ttF[ti];
    if(f===0||(f===1&&s>=beta)||(f===2&&s<=alpha))return s}}
  const pv=beta-alpha>1;
  if(allowNull&&!chk&&!pv&&depth>=3&&ply>0){
    let big=0;for(let s=0;s<128;s++){if(s&0x88){s+=7;continue}const q=p.b[s];if(q&&(q&BLACK)===p.turn&&(q&7)>PAWN&&(q&7)<KING){big=1;break}}
    if(big&&evaluate(p)>=beta){p.makeNull();const s=-this.search(depth-3,-beta,-beta+1,ply+1,false);p.unmakeNull();if(this.stop)return 0;if(s>=beta)return beta}}
  const o=this.ordered(ply,ttMove,false),a0=alpha;let best=-INF,bm=0,legal=0;
  for(let i=0;i<o.n;i++){const m=pick(o,i);if(!p.make(m))continue;legal++;
    let s;const quiet=!(mFl(m)&F_CAP)&&!mPro(m);
    if(legal===1)s=-this.search(depth-1,-beta,-alpha,ply+1,true);
    else{let r=0;if(depth>=3&&legal>3&&quiet&&!chk&&!p.inCheck())r=legal>8?2:1;
      s=-this.search(depth-1-r,-alpha-1,-alpha,ply+1,true);
      if(s>alpha&&(r||s<beta))s=-this.search(depth-1,-beta,-alpha,ply+1,true)}
    p.unmake();if(this.stop)return 0;
    if(s>best){best=s;bm=m}
    if(s>alpha){alpha=s;if(s>=beta){if(quiet){if(this.killers[ply*2]!==m){this.killers[ply*2+1]=this.killers[ply*2];this.killers[ply*2]=m}this.histT[p.b[mFrom(m)]*128+mTo(m)]+=depth*depth}break}}}
  if(!legal)return chk?-MATE+ply:0;
  let st=best;if(st>MATE-200)st+=ply;else if(st<-MATE+200)st-=ply;
  ttK[ti]=p.hh;ttM[ti]=bm;ttS[ti]=st;ttD[ti]=depth;ttF[ti]=best>=beta?1:best<=a0?2:0;
  return best;
};
// Best move by iterative deepening within the time (ms) and depth given.
SP.think=function(ms,maxDepth){
  this.deadline=Date.now()+ms;this.stop=false;this.nodes=0;this.killers.fill(0);this.histT.fill(0);
  const root=this.p.legal();if(!root.length)return{move:0,score:0,depth:0};
  let best=root[0],score=0,depth=0;
  for(let d=1;d<=(maxDepth||60);d++){
    const s=this.search(d,-INF,INF,0,false);if(this.stop&&d>1)break;
    const ti=this.p.hl&TTM;if(ttK[ti]===this.p.hh&&root.includes(ttM[ti]))best=ttM[ti];score=s;depth=d;
    if(Math.abs(s)>MATE-100)break;            // found a forced mate: no need to look further
    if(Date.now()>this.deadline-ms*0.45)break; // the next depth would not finish in time
  }
  return{move:best,score,depth,nodes:this.nodes};
};
// Every root move with a score from a shallow search (for the gentler levels).
SP.rootScores=function(depth){
  this.deadline=Date.now()+4000;this.stop=false;const p=this.p,out=[];
  for(const m of p.legal()){p.make(m);const s=-this.search(depth-1,-INF,INF,1,false);p.unmake();out.push({m,s})}
  return out;
};

/* The levels students play. Ratings are this site's own scale (roughly
   where each one would sit among school players), and are what a win or
   loss against that level counts as for Elo. */
const BOTS=[
  {id:0,name:'Pip',title:'Just learned the moves',elo:400,  depth:1,noise:200,blunder:.25},
  {id:1,name:'Scout',title:'Knows the basics',elo:700,     depth:2,noise:70, blunder:.10},
  {id:2,name:'Sage',title:'A solid club player',elo:1000,  depth:3,noise:28, blunder:.04},
  {id:3,name:'Vex',title:'Sees your tricks coming',elo:1300,depth:4,noise:10,blunder:0},
  {id:4,name:'Nova',title:'Plays like a champion',elo:1600,time:900},
  {id:5,name:'Titan',title:'The final boss',elo:1900,      time:2200},
];
const randn=()=>{let u=0,v=0;while(!u)u=Math.random();while(!v)v=Math.random();return Math.sqrt(-2*Math.log(u))*Math.cos(2*Math.PI*v)};
function botMove(pos,lvl){
  const L=BOTS[Math.max(0,Math.min(BOTS.length-1,lvl|0))],S=new Searcher(pos);
  if(L.time)return S.think(L.time,64);
  const sc=S.rootScores(L.depth);if(!sc.length)return{move:0};
  // a forced mate in one is always taken, even by the gentle levels: missing it feels broken
  const mate=sc.find(x=>x.s>MATE-10);if(mate)return{move:mate.m,score:mate.s};
  if(Math.random()<L.blunder){
    // a "human" slip: some reasonable-looking move, but never one that drops the king into mate
    const ok=sc.filter(x=>x.s>-MATE+100);const r=ok[(Math.random()*ok.length)|0]||sc[0];return{move:r.m,score:r.s}}
  let best=null,bv=-1e9;for(const x of sc){const v=x.s+randn()*L.noise;if(v>bv){bv=v;best=x}}
  return{move:best.m,score:best.s};
}

const API={Pos,Game,START,BOTS,sqName,sqOf,evaluate,Searcher,botMove,
  // the computer's move for a game given as a start position and UCI moves
  think(start,moves,lvl,ms){const p=new Pos(start||START);for(const u of moves||[]){const m=p.find(u);if(!m)break;p.make(m)}
    const r=ms?new Searcher(p).think(ms,64):botMove(p,lvl);return{move:r.move?p.uci(r.move):'',score:r.score||0,depth:r.depth||0}},
  perft(p,d){if(!d)return 1;const a=new Array(256),n=p.gen(a,false);let c=0;for(let i=0;i<n;i++){if(!p.make(a[i]))continue;c+=d===1?1:API.perft(p,d-1);p.unmake()}return c}};

if(typeof module!=='undefined'&&module.exports)module.exports=API;
else if(typeof window==='undefined'&&typeof self!=='undefined'&&typeof importScripts!=='undefined'){
  // running as the computer's worker
  self.onmessage=e=>{const d=e.data||{};try{const r=API.think(d.start,d.moves,d.lvl,d.ms);self.postMessage({id:d.id,...r})}catch(err){self.postMessage({id:d.id,move:'',err:String(err)})}};
}else root.OAChess=API;
})(typeof self!=='undefined'?self:this);
