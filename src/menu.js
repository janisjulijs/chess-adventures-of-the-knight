// ---- Main menu: a small living diorama, the logo, and the way in and out of rooms
const DIORAMA={par:0,map:[" ..#.  ","#..... "," .S...#",".......","#..... "," ..#.. ","   ..  "],foes:[['r','1,1 3,1 5,1 ~'],['b','0,3 1,2'],['q','6,3 5,3'],['p','1,5 2,5'],['k','3,6 4,6']]};
const TOUR=[[4,3],[2,4],[3,2],[4,4],[2,3],[4,2],[3,4],[2,2]];
let tour=0,nextLeap=0,trip=null,launch=0;
function menu(){again.clear();dropCoach();if(mode==='game')keep=s.over?null:{room:lvl,acts:[...acts]};document.body.classList.remove('shop');wear={...use};mode='menu';land=landOf(keep?keep.room:lastRoom());document.body.classList.add('menu');document.body.classList.remove('over');
  [lv,s]=load(DIORAMA);hist=[];acts=[];anim=armed=look=tip=null;sel=-1;parts=[];T=[];D={};gate=0;tour=0;dir=0;$('end').hidden=$('ask').hidden=$('win').hidden=true;say('');
  menuText();
  size();world();home();snap();nextLeap=performance.now()+2600}
function menuText(){}
let keep=null;
function menuTick(now){if(mode!=='menu'||anim||now<nextLeap||calm)return;nextLeap=now+1900;const p=s;s=copy(s);s.turn++;s.took=s.via=null;s.k=TOUR[tour++%8];const d=(s.k[0]-p.k[0])-(s.k[1]-p.k[1]);if(d)dir=d>0?0:1;
  for(const f of s.e){f.i=(f.i+1)%f.path.length;f.p=f.path[f.i]}anim={p,t:now,hop:380,wait:false};if(shopOpen())home()}
// Checkered wipe between scenes
function go(fn){if(trip)return;if(calm){fn();return}trip={t:performance.now(),fn};document.body.classList.add('trip');AU.fx('tick')}
function travel(now){if(!trip)return;const e=now-trip.t;if(trip.fn){fx.wipe=Math.min(1,e/420);if(e>=470){const f=trip.fn;trip.fn=null;f();trip.t=performance.now();document.body.classList.remove('trip')}}else{fx.wipe=1-Math.min(1,Math.max(0,e-60)/560);if(e>640){fx.wipe=0;trip=null}}}
function play(){const k=keep||{room:lastRoom(),acts:[]};keep=null;go(()=>start(ROOMS[k.room]?k.room:0,k.acts))}
$('play').onclick=play;$('mrooms').onclick=openMap;$('home').onclick=()=>go(menu);$('tomenu').onclick=()=>{$('map').close();if(mode==='game')go(menu)};
$('learn').onclick=()=>{for(const i of['first','enemies','take','b','H','glass','now'])again.add(i);keep=null;go(()=>start(0))};
$('msnd').onclick=()=>$('snd').click();
// Android's back button: closes what is open, then goes to the menu, then leaves
window.gameBack=()=>{const d=document.querySelector('dialog[open]');if(d){d.close();return true}if(trip)return true;if(coach){armed=null;stopCoach();ui();return true}if(armed){armed=null;ui();return true}if(shopOpen()){closeShop();return true}if(mode==='game'){go(menu);return true}return false};

// ---- Logo, drawn pixel by pixel. The I in KNIGHT is a sword.
const GLYPH={K:'####..####|####..####|.##...##..|.##..##...|.##.##....|.####.....|.####.....|.##.##....|.##..##...|.##...##..|####..####|####..####',
N:'###...####|####..####|.###...##.|.####..##.|.##.#..##.|.##.##.##.|.##..#.##.|.##..####.|.##...###.|.##...###.|####...##.|####....#.',
G:'..######..|.########.|###....##.|##......#.|##........|##........|##...#####|##...#####|##.....##.|###....##.|.########.|..######..',
H:'####..####|####..####|.##....##.|.##....##.|.##....##.|.########.|.########.|.##....##.|.##....##.|.##....##.|####..####|####..####',
T:'##########|##########|##..##..##|#...##...#|....##....|....##....|....##....|....##....|....##....|....##....|..######..|..######..',
C:'..######..|.########.|###....##.|##......#.|##........|##........|##........|##........|##......#.|###....##.|.########.|..######..',
E:'##########|##########|.##.....#.|.##.......|.##...#...|.######...|.######...|.##...#...|.##.......|.##.....#.|##########|##########',
S:'.######.#.|#########.|##.....##.|##......#.|###.......|.#######..|..#######.|.......###|#......###|##.....##.|#########.|#.######..'};
function logo(){const W=150,H=76,c=canvas(W,H),g=c.getContext('2d'),P=new Map(),key=(x,y)=>y*W+x,set=(x,y,q)=>P.set(key(x,y),q);
  const word=(txt,x,y,k,ramp,hi,lo,side,depth)=>{const M=new Set;for(const ch of txt){if(ch==='I'){x+=13;continue}GLYPH[ch].split('|').forEach((r,j)=>[...r].forEach((v,i)=>{if(v==='#')for(let a=0;a<k;a++)for(let b=0;b<k;b++)M.add(key(x+i*k+a,y+j*k+b))}));x+=10*k+(k>1?2:3)}
    for(let d=depth;d>0;d--)for(const m of M)P.set(m+d*W,d===depth?'#2b1420':side);
    for(const m of M){const yy=Math.floor(m/W)-y,xx=m%W,f=yy/(12*k-1)*(ramp.length-1),i=Math.floor(f),t=f-i>((xx+yy)%2?.35:.75)?1:0;P.set(m,!M.has(m-W)?hi:!M.has(m+W)?lo:!M.has(m-1)?mix(ramp[i],'#ffffff',.35):!M.has(m+1)?mix(ramp[i],lo,.5):ramp[Math.min(ramp.length-1,i+t)])}};
  word('CHESS',44,3,1,['#ffffff','#e6dcf2','#b9a9d2','#9484b4'],'#ffffff','#6b5a8c','#4a3a66',2);
  for(const sd of[0,1])for(let i=0;i<30;i++)for(let j=0;j<4;j++){const X=sd?W-9-i:8+i;if((Math.floor(i/2)+Math.floor(j/2))%2===0&&i>j)set(X,7+j,i<8?'#6b5a8c':i<18?'#a393c4':'#e6dcf2')}
  g.font='20px "Jersey 10"';g.textAlign='center';g.textBaseline='alphabetic';g.fillStyle='#fff';g.fillText('Adventures of the',W/2,32);const d=g.getImageData(0,0,W,H).data;g.clearRect(0,0,W,H);
  for(let y=18;y<40;y++)for(let x=0;x<W;x++)if(d[(y*W+x)*4+3]>120)set(x,y,y<24?'#fff6e0':'#e9cfa4');
  const x0=15;word('KNIGHT',x0,43,2,['#fff0b0','#ffd866','#f5ac38','#d17a24','#a4521c'],'#fffbe4','#7a3514','#6b2f1c',4);
  const sx=x0+44+5; // sword between N and G
  const S=(x,y,w,h,col)=>{for(let i=0;i<w;i++)for(let j=0;j<h;j++)set(sx+x,y+j,col),set(sx+x+i,y+j,col)};
  S(-1,37,3,3,'#ff6f86');S(-1,37,1,1,'#ffd0d8');S(-1,40,3,5,'#6b3a4a');S(-1,41,3,1,'#9c5a68');S(-1,43,3,1,'#9c5a68');S(-5,45,11,2,'#ffd866');S(-5,47,11,1,'#a4521c');S(-6,44,2,3,'#ffd866');S(5,44,2,3,'#d17a24');
  for(let j=0;j<24;j++){const w=j>20?j-20:0;for(let i=-2+Math.ceil(w/2);i<=2-Math.floor(w/2);i++)set(sx+i,48+j,i<0?'#f4f1ff':i===0?(j<17?'#8f86b5':'#dcd6f2'):'#b4abd6')}
  const out=new Map(P);for(const m of P.keys())for(const o of[-1,1,-W,W,W-1,W+1,-W-1,-W+1])if(!P.has(m+o))out.set(m+o,'#120a18');
  for(const[m,q]of out){const x=m%W,y=Math.floor(m/W);if(y>=0&&y<H){g.fillStyle=q;g.fillRect(x,y,1,1)}}
  const u=c.toDataURL();$('logoi').src=u;$('shine').style.webkitMaskImage=$('shine').style.maskImage=`url(${u})`}

// ---- The win screen: the knight takes a bow and the coins are counted out
function party(){const r=ROOMS[lvl],mine=s,w=$('win'),g=gain||{clear:0,fast:0},best=won[lvl]<=r.par,cash=purse(),d=calm?0:.55,n=nextRoom(lvl);
  const title=s.turn<=r.par?'Perfect!':'Floor cleared!';$('wt').innerHTML=[...title].map((c,i)=>`<i style="animation-delay:${(d+i*.045).toFixed(2)}s">${c===' '?'&nbsp;':c}</i>`).join('');$('wt').setAttribute('aria-label',title);$('wk').src=picture('knight',wear.knight);
  const card=(on,neu,amt,txt,del)=>`<li class="${on?'on':'off'} ${neu?'neu':''}" style="animation-delay:${d+del}s"><i class="coin"></i>${neu||!on?`<b>+${amt}</b>`:''}<span>${txt}</span></li>`;
  $('wc').innerHTML=card(true,g.clear,CLEAR,'Cleared',.55)+card(best,g.fast,FAST,`${r.par} turns`,.85);
  $('wn').textContent=n<0?'Floors':n<lvl?`Floor ${n+1}`:'Next floor';
  $('conf').innerHTML=calm?'':Array.from({length:g.clear||g.fast?46:18},(_,i)=>`<i style="left:${(F()*100).toFixed(1)}%;background:${pick(['#ffcf5a','#ff6f86','#7fe0ff','#b48bff','#8ce08a','#fff3d0'],F())};width:${6+Math.floor(F()*3)*3}px;height:${6+Math.floor(F()*2)*3}px;animation-delay:${(d+F()*1.3).toFixed(2)}s;animation-duration:${(2.2+F()*1.8).toFixed(2)}s;--x:${((F()-.5)*160).toFixed(0)}px"></i>`).join('');
  w.style.animationDelay=(calm?0:.35)+'s';w.hidden=true;void w.offsetWidth;w.hidden=false;
  const sum=g.clear+g.fast,at0=cash-sum;$('wp').textContent=at0;const later=(f,t)=>setTimeout(()=>{if(s===mine&&!w.hidden)f()},calm?0:t*1000);
  if(g.clear)later(()=>AU.fx('coin'),d+.75);if(g.fast)later(()=>AU.fx('coin'),d+1.05);
  if(sum)for(let i=1;i<=10;i++)later(()=>{$('wp').textContent=Math.round(at0+sum*i/10);if(i%3===1)AU.fx('tick')},d+1.35+i*.06)}
$('wn').onclick=()=>{const n=nextRoom(lvl);n<0?openMap():go(()=>start(n))};$('wr').onclick=()=>go(()=>start(lvl));$('ww').onclick=()=>go(menu);
