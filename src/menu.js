// ---- Main menu: a small living diorama, the logo, and the way in and out of rooms
const DIORAMA={par:0,map:[" ..#.  ","#..... "," .S...#",".......","#..... "," ..#.. ","   ..  "],foes:[['r','1,1 3,1 5,1 ~'],['b','0,3 1,2'],['q','6,3 5,3'],['p','1,5 2,5'],['k','3,6 4,6']]};
const TOUR=[[4,3],[2,4],[3,2],[4,4],[2,3],[4,2],[3,4],[2,2]];
let tour=0,nextLeap=0,trip=null,launch=0;
function menu(){again.clear();dropCoach();if(mode==='game'&&!trial)keep=s.over?null:{room:lvl,acts:[...acts],aided};document.body.classList.remove('shop','edit','trial');trial=draft=null;wear={...use};mode='menu';land=landOf(keep?keep.room:lastRoom());muster(land);document.body.classList.add('menu');document.body.classList.remove('over');
  [lv,s]=load(DIORAMA);hist=[];acts=[];anim=armed=look=tip=null;sel=-1;parts=[];T=[];D={};gate=0;tour=0;dir=0;$('end').hidden=$('ask').hidden=$('win').hidden=true;say('');
  menuText();
  size();world();home();snap();nextLeap=performance.now()+2600;greet(launch?3700:300)}
function menuText(){$('mfeats').classList.toggle('new',stat.fresh>0)}
let keep=null;
function menuTick(now){if(KN.fr&&!calm)KN.n=KN.fr[Math.floor(now/KN.pace)%KN.fr.length];if(mode!=='menu'||anim||now<nextLeap||calm)return;nextLeap=now+1900;const p=s;s=copy(s);s.turn++;s.took=s.via=null;s.k=TOUR[tour++%8];const d=(s.k[0]-p.k[0])-(s.k[1]-p.k[1]);if(d)dir=d>0?0:1;
  for(const f of s.e){f.i=(f.i+1)%f.path.length;f.p=f.path[f.i]}anim={p,t:now,hop:380,wait:false};if(shopOpen())home()}
// Checkered wipe between scenes
function go(fn){if(trip)return;if(calm){fn();return}trip={t:performance.now(),fn};document.body.classList.add('trip');AU.fx('tick')}
function travel(now){if(!trip)return;const e=now-trip.t;if(trip.fn){fx.wipe=Math.min(1,e/420);if(e>=470){const f=trip.fn;trip.fn=null;f();trip.t=performance.now();document.body.classList.remove('trip')}}else{fx.wipe=1-Math.min(1,Math.max(0,e-60)/560);if(e>640){fx.wipe=0;trip=null}}}
const backToEdit=()=>{const t=trial;go(()=>{if(!t.web&&!online(t.d)){edit(t.d,true);return}menu();t.web&&t.from!=='mine'?openWeb(true):openMine()})};
function play(){const k=keep||{room:lastRoom(),acts:[]};keep=null;go(()=>{start(ROOMS[k.room]?k.room:0,k.acts);aided=!!k.aided})}
$('play').onclick=play;$('mrooms').onclick=()=>openMap('floors');$('home').onclick=()=>trial?backToEdit():go(menu);$('tomenu').onclick=()=>{$('map').close();if(mode==='game')go(menu)};
$('learn').onclick=()=>{for(const i of['first','enemies','take','b','H','glass','now'])again.add(i);keep=null;go(()=>start(0))};
$('msnd').onclick=()=>$('snd').click();
// Android's back button: closes what is open, then goes to the menu, then leaves
window.gameBack=()=>{const d=[...document.querySelectorAll('dialog[open]')].pop();if(d){if(d.id==='old')return false;d.close();return true}if(trip)return true;if(coach){armed=null;stopCoach();ui();return true}if(armed){armed=null;ui();return true}if(shopOpen()){closeShop();return true}if(mode==='edit'){if(!unpick())leaveEdit();return true}if(trial){backToEdit();return true}if(mode==='game'){go(menu);return true}return false};

// ---- Logo, drawn pixel by pixel. The I in KNIGHT is a sword.
const GLYPH={K:'####..####|####..####|.##...##..|.##..##...|.##.##....|.####.....|.####.....|.##.##....|.##..##...|.##...##..|####..####|####..####',
N:'###...####|####..####|.###...##.|.####..##.|.##.#..##.|.##.##.##.|.##..#.##.|.##..####.|.##...###.|.##...###.|####...##.|####....#.',
G:'..######..|.########.|###....##.|##......#.|##........|##........|##...#####|##...#####|##.....##.|###....##.|.########.|..######..',
H:'####..####|####..####|.##....##.|.##....##.|.##....##.|.########.|.########.|.##....##.|.##....##.|.##....##.|####..####|####..####',
T:'##########|##########|##..##..##|#...##...#|....##....|....##....|....##....|....##....|....##....|....##....|..######..|..######..',
C:'..######..|.########.|###....##.|##......#.|##........|##........|##........|##........|##......#.|###....##.|.########.|..######..',
E:'##########|##########|.##.....#.|.##.......|.##...#...|.######...|.######...|.##...#...|.##.......|.##.....#.|##########|##########',
S:'.######.#.|#########.|##.....##.|##......#.|###.......|.#######..|..#######.|.......###|#......###|##.....##.|#########.|#.######..'};
const SMALL={A:'.####.|##..##|##..##|######|##..##|##..##|##..##|##..##',D:'#####.|##..##|##..##|##..##|##..##|##..##|##..##|#####.',V:'##..##|##..##|##..##|##..##|##..##|##..##|.####.|..##..',E:'######|##....|##....|#####.|##....|##....|##....|######',N:'##..##|###.##|######|######|##.###|##..##|##..##|##..##',T:'######|..##..|..##..|..##..|..##..|..##..|..##..|..##..',U:'##..##|##..##|##..##|##..##|##..##|##..##|##..##|.####.',R:'#####.|##..##|##..##|#####.|####..|##.##.|##..##|##..##',S:'.#####|##....|##....|.####.|....##|....##|....##|#####.',O:'.####.|##..##|##..##|##..##|##..##|##..##|##..##|.####.',F:'######|##....|##....|#####.|##....|##....|##....|##....',H:'##..##|##..##|##..##|######|##..##|##..##|##..##|##..##'};
function logo(){const W=156,H=88,c=canvas(W,H),g=c.getContext('2d'),key=(x,y)=>y*W+x,DARK='#0d0714';
  // each word gets its own shadow and outline, so nothing touches its neighbour
  const print=(P,ring)=>{const O=new Set;for(const m of P.keys())for(let a=-ring;a<=ring;a++)for(let b=-ring;b<=ring;b++)if(Math.abs(a)+Math.abs(b)<=ring+(ring>1?1:0))O.add(m+a+b*W);g.fillStyle=DARK;for(const m of O)g.fillRect(m%W,Math.floor(m/W),1,1);for(const[m,q]of P){g.fillStyle=q;g.fillRect(m%W,Math.floor(m/W),1,1)}};
  const word=(txt,x,y,k,font,gap,ramp,hi,lo,side,depth,ring)=>{const M=new Set,h=font===SMALL?8:12;for(const ch of txt){if(ch===' '){x+=5;continue}if(ch==='I'){x+=11+gap;continue}const rows=font[ch].split('|');rows.forEach((r,j)=>[...r].forEach((v,i)=>{if(v==='#')for(let a=0;a<k;a++)for(let b=0;b<k;b++)M.add(key(x+i*k+a,y+j*k+b))}));x+=rows[0].length*k+gap}
    const P=new Map;for(let d=depth;d>0;d--)for(const m of M)P.set(m+d*W,side);for(const m of M){const f=(Math.floor(m/W)-y)/(h*k-1)*(ramp.length-1);P.set(m,!M.has(m-W)?hi:!M.has(m+W)?lo:ramp[Math.round(f)])}print(P,ring)};
  word('CHESS',45,3,1,GLYPH,4,['#ffffff','#efe8fa','#d3c6ea','#b9a9da'],'#ffffff','#8d7cb4','#43345f',2,1);
  {const P=new Map;for(const sd of[0,1])for(let i=0;i<28;i++)for(let j=0;j<4;j++)if((Math.floor(i/2)+Math.floor(j/2))%2===0&&i>j)P.set(key(sd?W-10-i:9+i,7+j),i<9?'#6b5a8c':i<18?'#a393c4':'#efe8fa');print(P,1)}
  word('ADVENTURES OF THE',16,24,1,SMALL,2,['#fff8e6','#ffeec4','#f3d49a'],'#ffffff','#d9ae6c','#6a4326',1,1);
  word('KNIGHT',13,49,2,GLYPH,4,['#fff3b8','#ffe07a','#ffc845','#f7a92f','#ec8f2a'],'#fffdf0','#c2641f','#5a1f12',4,2);
  {const P=new Map,sx=13+48+5,S=(x,y,w,h,q)=>{for(let i=0;i<w;i++)for(let j=0;j<h;j++)P.set(key(sx+x+i,y+j),q)};                 // the sword
    S(-1,37,3,2,'#ff6f86');S(-1,37,1,1,'#ffd0d8');S(-1,39,3,4,'#7a4152');S(-1,40,3,1,'#b06a7a');S(-1,42,3,1,'#b06a7a');S(-5,43,11,2,'#ffd866');S(-5,43,11,1,'#fff3b8');S(-5,45,11,1,'#a4521c');S(-6,42,2,3,'#ffd866');S(5,42,2,3,'#e09a30');
    for(let j=0;j<33;j++){const t=j>29?j-29:0;for(let i=-2+Math.ceil(t/2);i<=2-Math.floor(t/2);i++)P.set(key(sx+i,46+j),i<0?'#ffffff':i===0?(j<25?'#8f86b5':'#e6e0fa'):'#bdb3e0')}print(P,2)}
  const u=c.toDataURL();$('logoi').src=u;$('shine').style.webkitMaskImage=$('shine').style.maskImage=`url(${u})`}

// ---- The win screen: the knight takes a bow and the coins are counted out
function party(){const r=ROOMS[lvl],mine=s,w=$('win'),g=gain||{clear:0,fast:0},best=won[lvl]<=r.par,cash=purse(),d=calm?0:.55,n=nextRoom(lvl);
  const title=s.turn<=r.par?'Perfect!':'Floor cleared!';$('wt').innerHTML=[...title].map((c,i)=>`<i style="animation-delay:${(d+i*.045).toFixed(2)}s">${c===' '?'&nbsp;':c}</i>`).join('');$('wt').setAttribute('aria-label',title);$('wk').src=picture('knight',wear.knight);
  const card=(on,neu,amt,txt,del)=>`<li class="${on?'on':'off'} ${neu?'neu':''}" style="animation-delay:${d+del}s"><i class="coin"></i>${neu||!on?`<b>+${amt}</b>`:''}<span>${txt}</span></li>`;
  $('wc').innerHTML=card(true,g.clear,CLEAR,'Cleared',.55)+card(best,g.fast,FAST,`${r.par} turns`,.85);
  $('purse').hidden=false;$('wn').disabled=false;$('ww').textContent='Main menu';$('wn').textContent=n<0?'Floors':eventOf(n)?nth(n)<nth(lvl)?floorName(n):'Next floor':n<lvl?`Floor ${n+1}`:'Next floor';
  $('conf').innerHTML=calm?'':Array.from({length:g.clear||g.fast?46:18},(_,i)=>`<i style="left:${(F()*100).toFixed(1)}%;background:${pick(['#ffcf5a','#ff6f86','#7fe0ff','#b48bff','#8ce08a','#fff3d0'],F())};width:${6+Math.floor(F()*3)*3}px;height:${6+Math.floor(F()*2)*3}px;animation-delay:${(d+F()*1.3).toFixed(2)}s;animation-duration:${(2.2+F()*1.8).toFixed(2)}s;--x:${((F()-.5)*160).toFixed(0)}px"></i>`).join('');
  w.style.animationDelay=(calm?0:.35)+'s';w.hidden=true;void w.offsetWidth;w.hidden=false;
  const sum=g.clear+g.fast,at0=cash-sum;$('wp').textContent=at0;const later=(f,t)=>setTimeout(()=>{if(s===mine&&!w.hidden)f()},calm?0:t*1000);
  if(g.clear)later(()=>AU.fx('coin'),d+.75);if(g.fast)later(()=>AU.fx('coin'),d+1.05);
  if(sum)for(let i=1;i<=10;i++)later(()=>{$('wp').textContent=Math.round(at0+sum*i/10);if(i%3===1)AU.fx('tick')},d+1.35+i*.06)}
$('wn').onclick=()=>{if(trial&&trial.web){backToEdit();return}if(trial){const d=trial.d;submit(d,()=>{if(trial&&trial.d===d)endText();say2('Published!')});return}const n=nextRoom(lvl);n<0?openMap():go(()=>start(n))};$('wr').onclick=()=>go(()=>start(lvl));$('ww').onclick=()=>trial&&!trial.web?backToEdit():go(menu);
