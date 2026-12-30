// ---- Achievements. Each one gives a knight or a board that no coin can buy.
Object.assign(HORSES,{
donkey:{name:'Donkey',feat:'ten',price:0,w:'#a99c94',mane:['#4a3f42','#6a5c5c','#3a3034'],trim:'#d86a4a',ghost:'225,215,205',dust:['#d8c39a','#b39a70'],shape:'crest',
 pat:(x,y)=>x>23&&y>12?'#f3ebe0':Math.hypot(x-20,y-10.5)<3.3?'#efe5da':null,
 extra:px=>{for(const[o,c]of[[-5,'#7d716c'],[0,'#a99c94']])for(let i=0;i<13;i++)px(Math.round(14+o-i*.28),2-i,i<3?4:i<9?5:i<12?3:1,1,c);for(let i=2;i<10;i++)px(Math.round(15-i*.28),2-i,2,1,'#e8b0a0')}},
pegasus:{name:'Pegasus',feat:'half',price:0,w:'#f2f7ff',mane:['#8fc4ff','#c4e0ff','#6aa4ee'],trim:'#ffd257',ghost:'200,225,255',dust:['#ffffff','#c4e0ff'],shape:'curl',float:3,fx:'feather2',frames:6,pace:120,
 extra:px=>{const f=Math.sin(PH/6*6.283);for(let k=0;k<6;k++){const l=19-k*2.1;for(let i=0;i<l;i++){const t=i/l,x=11-i*.98-k*.2,y=26+k*2.1-i*(.72+f*.3)+t*t*(3+k*1.5);px(Math.round(x),Math.round(y),2,k<2?2:3,t>.72?'#5f8fdc':k%2?'#a9c8f8':'#ffffff',.05)}}for(let i=0;i<5;i++)px(9,25+i*2,4,2,i%2?'#dce9ff':'#ffffff')}},
emperor:{name:'Emperor',feat:'tower',price:0,w:'#5a2a96',mane:['#ffd866','#fff3b8','#e39a2e'],trim:'#ffd866',ghost:'200,140,255',dust:['#ffd866','#b07aff'],eye:'#fff3b8',maneGlow:.4,hat:'crown',shape:'plume',fx:'glint',frames:8,pace:140,
 pat:(x,y)=>{const a=((x+y)%8+8)%8,b=((x-y)%8+8)%8;if(y>19&&(a===0||b===0))return['#ffcf5a',.18+.6*Math.max(0,Math.sin(PH*.785-y*.45))];if(y>19&&a===4&&b===4)return['#ff8ad0',.8];return x>23&&y>13?'#7a46bc':vn(x*.22,y*.2)>.58?'#6c38ac':null}},
blueflame:{name:'Blue flame',feat:'streak',price:0,w:'#1c2448',mane:['#ffffff','#7fd8ff','#2f6fff'],trim:'#7fd8ff',ghost:'110,190,255',dust:['#7fd8ff','#ffffff'],eye:'#ffffff',maneGlow:1,shape:'flame',fire:1,fx:'blue',
 pat:(x,y)=>{const d=Math.abs(vn(x*.24+9,y*.24)-.5);return d<.03?['#8fe4ff',.95]:d<.07?['#2f5fd8',.4]:null}},
ninja:{name:'Ninja',feat:'clean',price:0,w:'#363c52',mane:['#d8344a','#ff6072','#a31f35'],trim:'#d8344a',ghost:'120,130,170',dust:['#5a6078','#363c52'],eye:'#ffffff',shape:'rag',fx:'smoke2',
 pat:(x,y)=>y>5&&y<8&&x>10?'#d8344a':y>7&&y<13&&x>15&&x<26?'#e8c49a':Math.abs(((y+x*.6)%7+7)%7-1)<.55&&y>13?'#262b3e':null,
 extra:px=>{for(let i=0;i<12;i++){px(Math.round(9-i),Math.round(5+i*.35+Math.sin(i*.7)),2,3,i%4===3?'#a31f35':'#d8344a');if(i<9)px(Math.round(9-i),Math.round(9+i*.8+Math.sin(i*.6)),2,2,'#b32a3c')}}},
grandmaster:{name:'Grandmaster',feat:'grand',price:0,w:'#f6f2ff',mane:['#fff6d0','#ffd257','#ffffff'],trim:'#ffd257',ghost:'255,240,190',dust:['#ffffff','#ffd257','#2a2440'],eye:'#ffd257',maneGlow:.85,shape:'flame',fire:1,hat:'crown',float:3,fx:'corona',frames:10,pace:110,
 pat:(x,y)=>{const a=((x%5)+5)%5,b=((y%5)+5)%5,k=(Math.floor(x/5)+Math.floor(y/5))&1,w=((x+y*1.4-PH*6)%60+60)%60;return a===0||b===0?['#ffcf5a',w<14?1:.12]:k?['#1c1730',0]:w<9?['#ffffff',.5]:'#f6f2ff'}},
wolf:{name:'Wolf',feat:'hundred',price:0,w:'#8d95a8',mane:['#5a6076','#aeb6c8','#454a5e'],trim:'#6b4f3a',ghost:'190,205,235',dust:['#cfd6e4','#8d95a8'],eye:'#ffd23a',shape:'rag',
 pat:(x,y)=>x>27&&y>11&&y<15?'#2a2838':x>21&&y>13||x>15&&y>18?'#e6eaf2':vn(x*.3,y*.45)>.58?'#767e92':null,
 extra:px=>{for(const[o,c]of[[-5,'#6a7186'],[1,'#8d95a8']])for(let i=0;i<8;i++)px(Math.round(12+o+i*.35),2-i,Math.max(1,7-i),1,c);for(let i=1;i<5;i++)px(Math.round(15+i*.3),2-i,4-i>0?4-i:1,1,'#3a3f52')}},
redqueen:{name:'Red queen',feat:'queens',price:0,w:'#c41f3e',mane:['#2a1020','#5a1a34','#170812'],trim:'#ffd257',ghost:'255,110,140',dust:['#ff5a78','#ffd257'],eye:'#ffe9a0',hat:'crown',shape:'curl',fx:'petal2',
 pat:(x,y)=>{if(y>21){const a=Math.abs(((x-4)%8+8)%8-4),b=((y-22)%8+8)%8;if(b<2&&a>0&&a<4||b>=2&&b<6&&a<=6-b-1)return'#ffe3e8'}return x>24&&y>13?'#e2546c':Math.abs(((x+y*.4)%10+10)%10)<.8?'#e04460':null}},
raccoon:{name:'Raccoon',feat:'triple',price:0,w:'#a39c98',mane:['#3a3438','#b8b0aa','#3a3438'],trim:'#7fb05a',ghost:'220,215,210',dust:['#8fc45a','#a39c98'],eye:'#ffffff',shape:'spine',
 pat:(x,y)=>y>7&&y<14&&x>14&&x<27?'#2a2530':y>5&&y<17&&x>13?'#f2ece4':x>27?'#2a2530':vn(x*.35,y*.5)>.6?'#8a8380':null,
 extra:px=>{for(const[o,c]of[[-5,'#6e6764'],[2,'#a39c98']]){px(12+o,-2,2,1,c);px(11+o,-1,4,1,c);px(11+o,0,5,3,c);px(12+o,0,2,2,'#2a2530')}}},
zombie:{name:'Zombie',feat:'ouch',price:0,w:'#7fa860',mane:['#4a4438','#6a5f4a','#332e26'],trim:'#8a5a3a',ghost:'170,230,120',dust:['#a6c87a','#5a4a34'],eye:'#ff5a4b',shape:'rag',fx:'toxic',
 pat:(x,y)=>{if(Math.hypot(x-14,y-25)<3.4)return y%2?'#f2ead2':'#8a2f3a';if(Math.abs(x-20-(y-14)*.3)<.7&&y>12&&y<21||y>12&&y<21&&(y%3===0)&&Math.abs(x-20-(y-14)*.3)<2.2)return'#3a3428';return vn(x*.24+4,y*.24)>.6?'#5f8648':x>25&&y>17?'#d8c8a0':null}},
duck:{name:'Rubber duck',feat:'quick',price:0,w:'#ffd42e',mane:['#ffe67a','#ffd42e','#f2b41e'],trim:'#ffe67a',ghost:'255,235,120',dust:['#bfeaff','#ffffff'],shape:'smooth',fx:'bubble',
 pat:(x,y)=>x>23&&y>11?'#ff8a1e':y>24&&x<14?'#f2b41e':null,
 extra:px=>{px(25,12,9,3,'#ff9a2e');px(25,15,8,2,'#e2701a');px(25,12,8,1,'#ffc06a')}},
origami:{name:'Origami',feat:'poke',price:0,w:'#ffffff',mane:['#ff7a8a','#ffb0ba','#e0506a'],trim:'#ff9aa8',ghost:'255,225,230',dust:['#ffffff','#ffb0ba'],shape:'spike',fx:'petal2',
 pat:(x,y)=>{const a=x+y*.8,b=x-y*.9,k=Math.floor((a+2)/9)*3+Math.floor((b+40)/11);return Math.abs(((a+2)%9+9)%9)<.7||Math.abs(((b+40)%11+11)%11)<.7?'#9a90b8':['#ffffff','#cfc6e4','#ffd9de','#b9aed4'][((k%4)+4)%4]}}});
Object.assign(BOARDS,{
chalk:{name:'Chalkboard',feat:'section',price:0,shine:.08,lite:'#4f8068',dark:'#2c5444',sl:['#a87542','#8a5a34'],sr:['#7e5330','#66401f'],under:['#4e2f1e','#372015'],deep:'#120c08',pil:['#d9a866','#b0804a','#7a5530'],fx:'dust',
 tex:(u,v,X,Y,l,s,top)=>{const e=big(u,v),W='#eef6ee',k=Math.floor(rnd(s*1.7)*7),r=Math.hypot(u,v),rough=rnd(X*5.1+Y*3.7+s)>.2;if(e>.43)return['#9a6a3c',0,0];
  if(rough&&!(l&&k>3)){if(k===0&&Math.abs(r-.2)<.022||k===1&&Math.abs(Math.abs(u)-Math.abs(v))<.03&&e<.2||k===2&&(Math.abs(v-.17)<.02&&Math.abs(u)<.2||Math.abs(Math.abs(u)*1.75+v-.19-.0)<.03&&v>-.2&&v<.17)||k===3&&(Math.abs(u)<.02&&Math.abs(v)<.2||Math.abs(v)<.02&&Math.abs(u)<.2)||k===4&&Math.abs(v-Math.sin(u*16)*.09)<.025&&Math.abs(u)<.3||k===5&&(Math.abs(v-.07)<.02||Math.abs(v+.07)<.02)&&Math.abs(u)<.17||k===6&&r<.22&&Math.abs(Math.sin(Math.atan2(v,u)*2.5))<.24)return[pick([W,W,'#ffe08a','#9fd8ff'],rnd(s*4.1)),0,0]}
  return[vn(u*4+s,v*2)>.6?mix(top,'#dfeee4',.14):top,0,0]}},
mirror:{name:'Black mirror',feat:'flawless',price:0,shine:.85,lite:'#6a7290',dark:'#14141f',sl:['#4a5068','#1a1a28'],sr:['#363b50','#101019'],under:['#1a1a28','#111119'],deep:'#040408',pil:['#ffe9b0','#d9a84a','#8f6420'],fx:'royal',
 tex:(u,v,X,Y,l,s,top)=>{const e=big(u,v);if(e>.44&&e<.468)return['#f0c25a',.15,0];const d=u+v+(rnd(s)-.5)*.5;return[Math.abs(d)<.05||Math.abs(d-.12)<.018?mix(top,'#ffffff',l?.4:.16):mix(top,l?'#a8b2d0':'#2a2a44',Math.max(0,-u-v)*.6),0,0]}},
solar:{name:'Solar',feat:'burner',price:0,shine:.5,lite:'#33406e',dark:'#141a38',sl:['#26305a','#10152c'],sr:['#1a2244','#0b0f20'],under:['#161c38','#0e1226'],deep:'#04050c',pil:['#ffe27a','#f0a82e','#a86a14'],fx:'corona',
 tex:(u,v,X,Y,l,s,top)=>{const e=big(u,v),r=Math.hypot(u,v),a=Math.atan2(v,u);if(l){if(r<.13)return[r<.08?'#ffffff':'#ffe27a',.95,0];if(r>.17&&r<.24+.09*(.5+.5*Math.cos(a*8))&&Math.cos(a*8)>-.1)return['#ffbe2e',.7,0];return[top,0,0]}const R=.14+Math.floor(rnd(s)*3)*.07;if(Math.abs(r-R)<.012)return['#6f84d8',.25,0];const pa=rnd(s*3.3)*6.28;if(Math.hypot(u-Math.cos(pa)*R,v-Math.sin(pa)*R)<.05)return[pick(['#7fe0ff','#b48bff','#8ff0b0','#ffd98a'],rnd(s*7)),.7,0];if(e>.43&&e<.45)return['#3a4a8a',0,0];return[rnd(X*7.7+Y*3.1+s)>.98?'#ffffff':top,0,0]}},
disco:{name:'Dance floor',feat:'drummer',price:0,shine:.6,lite:'#2a2140',dark:'#1a142c',sl:['#231a3a','#171026'],sr:['#191230','#0f0a1c'],under:['#160f28','#0e0a1a'],deep:'#05030a',pil:['#e6e8f5','#a4a8c4','#666a88'],fx:'disco',
 tex:(u,v,X,Y,l,s,top)=>{const e=big(u,v),c=pick(l?['#4fe8ff','#8f7bff','#5affb0']:['#5a4ae0','#1f8fd0','#1fae8a','#8a3fd8'],rnd(s*2.3));if(e>.42)return['#0d0918',0,0];const q=Math.max(0,1-Math.hypot(u,v)*2.2),d=mix(c,'#0d0918',l?.38:.45);return[e>.37?mix(d,'#ffffff',.25):mix(d,'#ffffff',q*.35),q>.25?.06+q*.12:0,0]}}});
const G4=['Progress','Skill','Fighting','Secret'];
const inSec=l=>ROOMS.map((_,i)=>i).filter(i=>landOf(i)===l),wins=()=>ROOMS.filter((_,i)=>won[i]).length,flaw=i=>won[i]&&won[i]<=ROOMS[i].par,bestSec=f=>Math.max(...LANDS.map((_,l)=>inSec(l).filter(f).length));
const FEATS=[
{id:'ten',g:0,name:'Warm-up',text:'Clear 10 floors',n:()=>[wins(),10]},
{id:'section',g:0,name:'Full house',text:'Clear every floor of a section',n:()=>[bestSec(i=>won[i]),12]},
{id:'half',g:0,name:'Climber',text:'Clear 60 floors',n:()=>[wins(),60]},
{id:'tower',g:0,name:'High climber',text:'Clear 120 floors',n:()=>[wins(),120]},
{id:'streak',g:1,name:'On fire',text:'Clear 10 floors in a row, each in the fewest turns',n:()=>[stat.row.length,10]},
{id:'clean',g:1,name:'No help',text:'Clear 20 floors without undo or hint',n:()=>[stat.clean.length,20]},
{id:'flawless',g:1,name:'Flawless',text:'Fewest turns on every floor of a section',n:()=>[bestSec(flaw),12]},
{id:'grand',g:1,name:'Checkmate',text:'Fewest turns on 120 floors',n:()=>[ROOMS.filter((_,i)=>flaw(i)).length,120]},
{id:'triple',g:2,name:'Triple',text:'Take 3 enemies on one floor',n:()=>[stat.most,3]},
{id:'burner',g:2,name:'Sunburn',text:'Burn 10 enemies with sun plates',n:()=>[stat.burn,10]},
{id:'queens',g:2,name:'Queen hunter',text:'Take 10 queens',n:()=>[stat.queens,10]},
{id:'hundred',g:2,name:'One hundred',text:'Take 100 enemies',n:()=>[stat.takes,100]},
{id:'quick',g:3,name:'That was quick',text:'Get taken on turn 1',n:()=>[stat.quick,1]},
{id:'ouch',g:3,name:'Ouch',text:'Get taken 50 times',n:()=>[stat.dead,50]},
{id:'drummer',g:3,name:'Drummer',text:'Jump on 25 drums',n:()=>[stat.drums,25]},
{id:'poke',g:3,name:'Stop that',text:'Poke the knight on the main menu 10 times',n:()=>[stat.poke,10]}];
const PRIZE={};for(const k of['knight','board'])for(const id in KINDS[k]){const f=KINDS[k][id].feat;if(f)PRIZE[f]=[k,id]}
let stat={takes:0,queens:0,burn:0,most:0,dead:0,quick:0,drums:0,poke:0,row:[],clean:[],got:{},fresh:0,...mem.get('stat',{})},aided=false;
for(const id in stat.got)if(PRIZE[id]){const[k,q]=PRIZE[id];if(!own[k].includes(q))own[k].push(q)}
for(const k of EACH){own[k]=own[k].filter(q=>!KINDS[k][q]||!KINDS[k][q].feat||stat.got[KINDS[k][q].feat]);if(!own[k].includes(use[k])){use[k]=BASE[k];if(wear[k]!==use[k])dress(k,use[k])}}
const keepStat=()=>mem.set('stat',stat);
// Called after every move on a real floor. Takes only count once the floor is won, so undo can't be used to collect them.
function tally(){if(s.over==='dead'){stat.dead++;if(s.turn===1)stat.quick=1}
  else if(s.over==='win'){const run=[...hist,s],t=run.filter(q=>q.took);stat.takes+=t.length;stat.queens+=t.filter(q=>q.took.t==='q').length;stat.most=Math.max(stat.most,t.length);stat.drums+=run.filter(q=>q.boing).length;stat.burn+=run.reduce((n,q)=>n+(q.burn?q.fell.length:0),0);
    if(eventOf(lvl))prizes(eventOf(lvl));else if(s.turn<=ROOMS[lvl].par){if(!stat.row.includes(lvl))stat.row=[...stat.row,lvl].slice(-10)}else stat.row=[];if(!eventOf(lvl)&&!aided&&!stat.clean.includes(lvl))stat.clean=[...stat.clean,lvl].slice(-20)}
  else return;keepStat();award(s.over==='win'?2600:900)}
let queue=[],showing=0;
// What an event gives: one for finishing every floor, one for doing them all in the fewest turns. Yours for good, also after the event.
function prizes(e){const n=e.floors.length,got=[[e.all,doneIn(e)],[e.fast,e.floors.filter((_,i)=>won[e.id+i]<=ROOMS[e.id+i].par).length]].filter(([p,k])=>k>=n&&!own[p[0]].includes(p[1]));if(!got.length)return;
  for(const[[k,q]]of got){own={...own,[k]:[...own[k],q]};queue.push({name:`${e.name} event`,prize:[k,q]})}mem.set('own',own);if(!showing){showing=1;setTimeout(nextToast,2600)}}
function award(wait=0){const now=FEATS.filter(f=>!stat.got[f.id]&&f.n()[0]>=f.n()[1]);if(!now.length)return;for(const f of now){stat.got[f.id]=1;stat.fresh++;const[k,q]=PRIZE[f.id];if(!own[k].includes(q))own={...own,[k]:[...own[k],q]}}mem.set('own',own);keepStat();queue.push(...now);menuText();if(!showing){showing=1;setTimeout(nextToast,wait)}}
function nextToast(){const f=queue.shift(),e=$('toast');if(!f){showing=0;return}const[k,q]=f.prize||PRIZE[f.id];e.querySelector('img').src=picture(k,q);e.querySelector('b').textContent=f.name;e.querySelector('span').textContent=`New ${k}: ${KINDS[k][q].name}`;e.hidden=false;e.classList.remove('in');void e.offsetWidth;e.classList.add('in');AU.fx('buy');setTimeout(()=>{e.hidden=true;setTimeout(nextToast,250)},3600)}
function openFeats(){stat.fresh=0;keepStat();menuText();$('fcount').textContent=`${FEATS.filter(f=>stat.got[f.id]).length} / ${FEATS.length}`;
  $('flist').innerHTML=G4.map((g,i)=>`<h3>${g}</h3>`+FEATS.filter(f=>f.g===i).map(f=>{const got=stat.got[f.id],hide=i===3&&!got,[k,q]=PRIZE[f.id],[a,b]=f.n(),have=Math.min(a,b),what=k==='knight'?'Knight':'Board';
    return`<button data-f="${f.id}" class="${got?'got':''}" ${got?'':'disabled'}><i class="pic">${hide?'?':`<img alt="" src="${picture(k,q)}">`}</i><div><b>${hide?'Secret':f.name}</b><span>${hide?'Find it yourself':f.text}</span>${hide?'':got?`<em>${what}: ${KINDS[k][q].name}</em>`:`<u><s style="width:${have/b*100}%"></s></u><small>${have} / ${b}</small>`}</div></button>`}).join('')).join('');
  if(!$('feats').open)$('feats').showModal();$('flist').scrollTop=0}
$('flist').onclick=e=>{const b=e.target.closest('button');if(!b)return;const[k,q]=PRIZE[b.dataset.f];$('feats').close();openShop(k);dress(k,q);trying=q;stock();const o=$('shelf').querySelector('[aria-pressed="true"]');o&&o.scrollIntoView({block:'center'});AU.fx('tick')};
$('mfeats').onclick=openFeats;
// A tap on the menu knight
function poke(X,Y){if(anim||launch||shopOpen())return;const[wx,wy]=toWorld(X,Y),[a,b]=at(...s.k);if(Math.abs(wx-a)>18||wy>b+8||wy<b-50)return;stat.poke++;keepStat();AU.fx('tick');dir=1-dir;for(let i=0;i<8;i++)spark(a+(F()-.5)*18,b-20,(F()-.5)*2,-F()*1.6,18,'#ffffff',1);const p=s;s=copy(s);s.took=s.via=null;anim={p,t:performance.now(),hop:260,wait:false};nextLeap=performance.now()+1500;award(300)}

// ---- Once per update: a word from the maker, for everyone who has opened the game before. And a stop sign when this version is too old.
const NEWS='2.8.1',APP=0,veteran=!!mem.get('device',null);   // APP: the version number inside the Android app, 0 on the web
let greeted=false;
function greet(wait){if(greeted||mem.get('news','')===NEWS||tooOld()){award(wait+600);return}greeted=true;if(!veteran){mem.set('news',NEWS);award(wait+600);return}
  setTimeout(()=>{if(mode!=='menu'||trip||document.querySelector('dialog[open]')){greeted=false;return}openNews()},wait)}
function openNews(){$('nwk').src=picture('knight',use.knight);$('news').showModal();AU.fx('item')}
$('mnew').onclick=()=>{if(!trip&&!document.querySelector('dialog[open]'))openNews()};
$('news').addEventListener('close',()=>{mem.set('news',NEWS);award(300)});
const tooOld=()=>APP>0&&mem.get('least',0)>APP;
function stopOld(){if(!tooOld()||$('old').open)return;for(const d of document.querySelectorAll('dialog[open]'))d.close();$('owk').src=picture('knight',use.knight);$('old').showModal()}
$('old').addEventListener('cancel',e=>e.preventDefault());$('old').addEventListener('close',()=>setTimeout(stopOld,50));
$('oget').onclick=()=>{location.href='https://play.google.com/store/apps/details?id=com.studiopleiades.chessknight'};
// The oldest version that may still be played is written on the website, so it can be raised once an update is out. No connection: play on.
async function askLeast(){if(!APP)return;try{const q=await(await fetch('https://janisjulijs.github.io/chess-adventures-of-the-knight/version.json',{cache:'no-store'})).json();if(Number.isInteger(q.least))mem.set('least',q.least)}catch{}stopOld()}
setTimeout(askLeast,1200);document.addEventListener('visibilitychange',()=>{if(!document.hidden)askLeast()});
