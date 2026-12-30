const NAME={p:'pawn',b:'bishop',r:'rook',q:'queen',k:'king',n:'rider'};
const $=i=>document.getElementById(i),cv=$('cv');
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const mem={get(k,d){try{return JSON.parse(localStorage.getItem('aotk-'+k))??d}catch{return d}},set(k,v){try{localStorage.setItem('aotk-'+k,JSON.stringify(v))}catch{}}};

// Every section grew to 12 floors, so older saves are read once and carried over to the new numbers. The old entries stay untouched.
const saved=()=>{const w=mem.get('floors',null);if(w)return w;const o=mem.get('best',{}),n={};for(const i in o)if(MOVED[i]!==undefined)n[MOVED[i]]=o[i];mem.set('floors',n);const q=mem.get('room',null);if(q!==null)mem.set('at',MOVED[q]??0);return n};
// ---- State
let lvl=0,lv,s,hist=[],acts=[],anim=null,sel=-1,tip=null,armed=null,look=null,won=saved(),parts=[],dir=0,T=[],D={},gate=0,fx={frz:0,hurt:0,win:0,rip:0,wipe:0,fade:1},mode='menu',land=0,lit=[1,1,1];
let Bx,ox,oy,Ww,Wh,A,M,SA,SM,skey='';                  // world buffer in art pixels
const at=(x,y)=>[ox+(x-y)*24,oy+(x+y)*12];
const has=c=>lv.rows.join('').includes(c);
function start(n,replay=[]){dropCoach();mode='game';if(n>=0||eventOf(n))trial=null;land=trial?trial.d.land:landOf(n);muster(land);document.body.classList.remove('menu','shop','edit');document.body.classList.toggle('trial',!!trial);size();lvl=n;aided=false;[lv,s]=load(trial?trial.def:ROOMS[n]);hist=[];acts=[];anim=armed=look=tip=zap=null;sel=-1;parts=[];dir=0;
  for(const a of replay){hist.push(s);acts.push(a);s=step(lv,s,a)}
  gate=s.key?1:0;if(!trial&&!eventOf(n))mem.set('at',n);world();cam.manual=false;home();if(!calm){cam.z=cam.tz-.22}else snap();
  slots();ui();size();home();if(calm)snap();say('');after=false;intro=performance.now()+(calm?0:950)}
function act(a){finish();if(s.over||mode!=='game'||trip)return;if(coach){const q=coach.steps[coach.i];if(q.move?!q.move().some(c=>same(c,a)):!(q.press&&a==='wait'))return}const p=s;hist.push(s);acts.push(a);s=step(lv,s,a);tip=armed=look=null;sel=-1;
  if(a!=='wait'){const d=(a[0]-p.k[0])-(a[1]-p.k[1]);if(d)dir=d>0?0:1}
  anim=calm?null:{p,t:performance.now(),hop:a==='wait'?700:300,wait:a==='wait'};if(a==='wait'&&!calm)fx.rip=.001;AU.fx(a==='wait'?'time':'hop');
  gain=null;if(s.over==='win'&&trial)finished();else if(s.over==='win'){const b=won[lvl],par=ROOMS[lvl].par;gain={clear:b?0:CLEAR,fast:s.turn<=par&&!(b<=par)?FAST:0};if(!b||s.turn<b){won={...won,[lvl]:s.turn};mem.set('floors',won)}if(!eventOf(lvl)){const n=nextRoom(lvl);mem.set('at',n<0?lvl:n)}}
  if(!trial)tally();after=true;say('');if(s.glass>p.glass)pop('glass');
  else if(s.key&&!p.key)pop('key');
  else if(s.form==='r')pop('rook');else if(s.form==='q')pop('queen');
  if(cam.manual)keepInView();else home();ui()}
function undo(){if(!hist.length)return;aided=true;s=hist.pop();acts.pop();anim=armed=look=tip=null;sel=-1;parts=[];gate=s.key?1:0;say('');if(cam.manual)keepInView();else home();ui()}
let sayTimer=0,gain=null;
function say(m,ms=4500){const e=$('say');clearTimeout(sayTimer);e.textContent=m;e.hidden=!m;if(m&&ms)sayTimer=setTimeout(()=>e.hidden=true,ms)}
function pop(k){const e=$('slot-'+k);if(!e)return;e.classList.remove('pop');void e.offsetWidth;e.classList.add('pop')}

// ---- HUD
const SLOT={glass:['H','Hourglass',GLASS.icon()],key:['K','Key',KEY.icon()],rook:['R','Rook',ROOKP.icon()],queen:['Q','Queen',QUEENP.icon()]};
function slots(){$('bag').innerHTML=Object.entries(SLOT).filter(([,v])=>has(v[0])).map(([k,v])=>`<button class="slot" id="slot-${k}"><img alt="" src="${v[2]}"><span>${v[1]}</span></button>`).join('')}
function slotState(k){return k==='glass'?s.glass>0:k==='key'?s.key:k==='queen'?s.form==='q':s.form==='r'}
function ui(){const r=trial?trial.def:ROOMS[lvl];T=s.over?[]:moves(lv,s).map(q=>({q,bad:step(lv,s,q).over==='dead'}));D=s.over?{}:danger(lv,s);skey='';
  $('home').lastChild.textContent=trial?trial.web?'Floors':'Edit':'Menu';$('name').textContent=trial?trial.d.name:floorName(lvl);galeUi();$('turn').textContent=s.turn;$('par').textContent=trial?trial.web?`/ ${trial.web.turns}`:proven(trial.d)?`/ ${trial.d.proof.turns}`:'':`/ ${r.par}`;
  $('undo').disabled=$('again').disabled=!hist.length;$('hint').disabled=!!s.over;
  for(const k in SLOT){const e=$('slot-'+k);if(!e)continue;const on=slotState(k);e.classList.toggle('on',on);e.classList.toggle('use',k==='glass'&&on&&!s.over);e.setAttribute('aria-label',`${SLOT[k][1]}: ${on?k==='glass'?'ready to use':'active':'not held'}`);
    e.classList.toggle('armed',k==='glass'&&!!armed)}
  $('ask').hidden=!armed;AU.hush(!!armed);
  if(armed){const dead=armed.over==='dead';$('askt').textContent=dead?'Not safe':'Wait?';$('turnit').hidden=dead;$('keep').textContent=dead?'OK':'No';$('say').hidden=true}
  if(!s.over&&!armed&&!s.glass&&!T.some(t=>!t.bad))say('Stuck',0);
  document.body.classList.toggle('over',!!s.over);room();
  if(s.over==='win'){$('end').hidden=true;trial?trialWin():party();return}$('win').hidden=true;
  const e=$('end');e.hidden=!s.over;if(!s.over)return;
  $('eh').textContent=!s.by?'Blown off the board':`Taken by ${'qk'.includes(s.by.t)?'the':'a'} ${NAME[s.by.t]}`;
  e.style.animationDelay=calm?'0s':s.gale?'1.3s':'.75s'}
// Panels push the view up instead of covering the board
function room(){if(s.over)return;const b=$('dock').offsetHeight+18;if(b!==botT){const o=botI;botT=b;botI=b;if(cam.manual)keepInView();else home();botI=o}}
function arm(){if(s.over||anim)return;if(!s.glass)return;
  if(armed){armed=null;ui();return}armed=step(lv,s,'wait');tip=look=null;ui()}
const THUMB=new Map();function floorPic(i){if(!THUMB.has(i))THUMB.set(i,thumb(ROOMS[i],landOf(i)));return THUMB.get(i)}
function thumb(r,ld=landOf(ROOMS.indexOf(r))){const h=r.map.length,w=Math.max(...r.map.map(q=>q.length)),c=canvas((w+h)*6+4,(w+h)*3+12),g=c.getContext('2d');
  r.map.forEach((row,y)=>[...row].forEach((k,x)=>{if(k===' ')return;const X=(x-y+h)*6,Y=(x+y)*3+(k==='#'?1:k==='U'?2:4);const f=(dy,col)=>{g.fillStyle=col;for(let i=0;i<6;i++){const q=(i<3?i+1:6-i)*2;g.fillRect(X-q,Y+i+dy,q*2,1)}};
    f(4,'#241a30');f(2,'#3a2d4b');f(0,k==='S'?'#fff6e0':k==='E'?'#ffc24d':k==='#'?'#9c8aab':k==='P'?'#a86cf0':WIND[k]?'#a9cdff':k==='T'?'#5ff0c0':'Bb'.includes(k)?(k==='B'?'#4fae98':'#2a5c52'):k==='I'?'#8fe6ff':k==='M'?'#ff6a4a':k==='L'?'#ffe14a':k==='Q'?'#ff9af0':'uU'.includes(k)?(k==='U'?'#f2b545':'#b9772c'):'KHR'.includes(k)?'#6cc4f5':LANDS[ld][(x+y)%2?'dark':'lite'])}));
  g.fillStyle='#e0425a';for(const[,p]of r.foes){const[x,y]=p.split(' ')[0].split(',').map(Number);g.fillRect((x-y+h)*6-2,(x+y)*3+2,4,6)}return c.toDataURL()}
const SND=['Music','Effects','Muted'];function sound(m){AU.set(m);mem.set('sound',m);$('snd').lastChild.textContent=SND[m];$('snd').dataset.m=m;$('msnd').lastChild.textContent=SND[m];$('msnd').dataset.m=m;$('snd').setAttribute('aria-label','Sound: '+['music and effects','effects only','muted'][m])}
// Always open: every floor you have done, and the two after the furthest one. Stuck on a floor? Do the one after it.
const far=()=>Object.keys(won).reduce((m,i)=>ROOMS[i]&&+i>=0?Math.max(m,+i):m,-1);
const front=()=>{const f=far()+1;if(f<ROOMS.length)return f;for(let i=0;i<ROOMS.length;i++)if(!won[i])return i;return ROOMS.length-1};
const unlocked=i=>!!won[i]||i<=far()+2;
const doneIn=e=>e.floors.filter((_,i)=>won[e.id+i]).length,openIn=(e,i)=>BETA||!!won[e.id+i]||i<=Math.max(-1,...e.floors.map((_,k)=>won[e.id+k]?k:-1))+2;
const nextRoom=l=>{const e=eventOf(l);if(e){const n=e.floors.length,a=nth(l);for(let k=1;k<n;k++){const i=(a+k)%n;if(!won[e.id+i]&&openIn(e,i))return e.id+i}return a+1<n?e.id+(a+1):-1}for(let i=l+1;i<ROOMS.length;i++)if(!won[i]&&unlocked(i))return i;const f=front();return won[f]?(l+1<ROOMS.length?l+1:-1):f};
const lastRoom=()=>{const r=mem.get('at',0);return ROOMS[r]&&unlocked(r)?r:front()};
const LOCK='<svg viewBox="0 0 12 12"><path d="M4 1h4v1h1v3h1v6H2V5h1V2h1zM5 3v2h2V3z"/></svg>';
let mtab='floors';
const pay=i=>`<em><i class="coin ${won[i]?'':'off'}"></i><i class="coin ${won[i]<=ROOMS[i].par?'':'off'}"></i></em>`;
function openMap(t){if(trial)return;mtab=typeof t==='string'?t:mode==='game'&&eventOf(lvl)?'events':'floors';fillMap();if(!$('map').open)$('map').showModal();const cur=$('list').querySelector('[aria-current]')||$('list').querySelector('.now');$('list').scrollTop=0;if(cur&&mtab==='floors')cur.scrollIntoView({block:'center'})}
function fillMap(){const f=front();$('tomenu').hidden=mode==='menu';for(const b of $('mtabs').children)b.setAttribute('aria-selected',b.dataset.t===mtab);
  if(mtab==='events'){$('list').innerHTML=EVENTS.filter(live).map(eventCard).join('')||'<p class="none">No event right now</p>';return}
  $('list').innerHTML=ROOMS.map((r,i)=>{const ld=landOf(i),head=i&&landOf(i-1)===ld?'':`<h3>${LANDS[ld].name}</h3>`;
    if(!unlocked(i))return head+`<button disabled class="shut" aria-label="Floor ${i+1}, locked">${LOCK}<b>${i+1}</b></button>`;
    return head+`<button data-i="${i}" aria-label="Floor ${i+1}" class="${i===f&&!won[i]?'now':''}" ${i===(mode==='menu'?f:lvl)?'aria-current="true" autofocus':''}><img alt="" src="${floorPic(i)}"><b>${i+1}</b>${pay(i)}</button>`}).join('')}
const timeLeft=e=>{const h=Math.max(0,e.to-Date.now())/36e5;return h>=48?`${Math.floor(h/24)} days left`:h>=2?`${Math.floor(h)} hours left`:'Ends soon'};
function eventCard(e){const n=e.floors.length,d=doneIn(e),q=e.floors.filter((_,i)=>won[e.id+i]<=ROOMS[e.id+i].par).length;
  // One stamp per floor, so you can see which ones are still missing
  const row=([k,id],have,ok,txt)=>{const mine=own[k].includes(id);return`<div class="prize ${mine?'got':''}"><button type="button" data-p="${k},${id}" aria-label="${KINDS[k][id].name}"><img alt="" src="${picture(k,id)}"></button><div><b>${KINDS[k][id].name}</b><span>${mine?'Yours. Tap to use it':txt}</span><ol>${e.floors.map((_,i)=>`<li class="${ok(e.id+i)?'on':''}">${i+1}</li>`).join('')}</ol></div></div>`};
  return`<section class="event" style="--a:${LANDS[e.land].dark};--b:${LANDS[e.land].deep}"><h3>${e.name}<small>${timeLeft(e)}</small></h3>${row(e.all,d,i=>won[i],'Clear every floor')}${row(e.fast,q,i=>won[i]<=ROOMS[i].par,'Clear every floor in the fewest turns')}</section>`+
    e.floors.map((_,i)=>{const id=e.id+i,cur=mode==='game'&&id===lvl;return openIn(e,i)?`<button data-i="${id}" aria-label="${floorName(id)}" ${cur?'aria-current="true"':''}><img alt="" src="${floorPic(id)}"><b>${i+1}</b>${pay(id)}</button>`:`<button disabled class="shut" aria-label="${floorName(id)}, locked">${LOCK}<b>${i+1}</b></button>`}).join('')}
$('mtabs').onclick=e=>{const b=e.target.closest('button');if(!b||b.dataset.t===mtab)return;mtab=b.dataset.t;fillMap();$('list').scrollTop=0;AU.fx('tick')};
// The blizzard's clock: which way it blows and how many turns are left
function galeUi(){const o=lv.storm,e=$('gale');e.hidden=!o;if(!o)return;const n=galeIn(lv,s),d=galeAt(lv,s.turn+1),a=Math.atan2((d[0]+d[1])*12,(d[0]-d[1])*24)*180/Math.PI;$('galea').style.transform=`rotate(${a.toFixed(1)}deg)`;e.classList.toggle('now',n===1&&!s.over);$('galen').textContent=n;e.setAttribute('aria-label',`Blizzard in ${n}`)}

// ---- Camera. Zoom is stored as a logarithm so springs feel even in both directions.
const cam={x:0,y:0,z:0,tx:0,ty:0,tz:0,vx:0,vy:0,vz:0,manual:false},Z=()=>Math.exp(cam.z);
let vw=1,vh=1,dpr=1,topI=100,botI=140,botT=140;
const wide=()=>mode==='menu'&&vw>vh*1.25;
const mid=()=>wide()?[vw*.7,vh*(shopOpen()?.54:.49)]:[vw/2,topI+(vh-topI-botI)/2];
function fit(){return Math.min((vw-20)/(Bx.x1-Bx.x0),(vh-topI-botI)/(Bx.y1-Bx.y0))}
const zMin=()=>Math.min(fit(),1.2)*.9,zMax=()=>Math.max(3.6,fit()*1.5);
const close=()=>tab==='knight';
const zHome=()=>mode==='edit'?Math.min(fit(),2.4):mode==='menu'&&shopOpen()&&close()?Math.min(wide()?3:2.7,(vh-topI-botI)/84):mode==='menu'?(wide()?Math.min(vw*.52/(Bx.x1-Bx.x0),vh*.9/(Bx.y1-Bx.y0)):cl(fit(),.7,2.6)):Math.min(fit()<.8?1.1:fit(),2.5);           // whole board while tiles stay tappable, else closer and following the knight
const cl=(v,a,b)=>Math.max(a,Math.min(b,v));
function hold(x,y,z){const hw=(vw/2-10)/z,hh=(vh-topI-botI)/2/z,ax=(Bx.x0+Bx.x1)/2,ay=(Bx.y0+Bx.y1)/2;
  return[(Bx.x1-Bx.x0)/2<=hw?ax:cl(x,Bx.x0+hw,Bx.x1-hw),(Bx.y1-Bx.y0)/2<=hh?ay:cl(y,Bx.y0+hh,Bx.y1-hh)]}
function home(){const keep=botI;botI=botT;const z=zHome(),[x,y]=at(...s.k);[cam.tx,cam.ty]=mode==='menu'&&shopOpen()&&close()?[x,y-20]:hold(x,y,z);cam.tz=Math.log(z);cam.manual=false;$('centre').hidden=true;botI=keep}
function snap(){cam.x=cam.tx;cam.y=cam.ty;cam.z=cam.tz;cam.vx=cam.vy=cam.vz=0}
function keepInView(){const z=Math.exp(cam.tz),[x,y]=at(...s.k),hw=Math.max(20,(vw/2-80)/z),hh=Math.max(20,((vh-topI-botI)/2-60)/z);
  [cam.tx,cam.ty]=hold(cl(cam.tx,x-hw,x+hw),cl(cam.ty,y-hh,y+hh),z)}
function spring(dt){if(ptr.size)return;for(const k of['x','y','z']){const t=cam['t'+k];if(calm){cam[k]=t;continue}for(let i=0;i<2;i++){cam['v'+k]+=((t-cam[k])*150-cam['v'+k]*20)*dt/2;cam[k]+=cam['v'+k]*dt/2}}}
const toWorld=(X,Y,z=Z())=>{const[a,b]=mid();return[(X-a)/z+cam.x,(Y-b)/z+cam.y]};
function zoomAt(X,Y,z){z=cl(z,zMin(),zMax());const[a,b]=mid(),[wx,wy]=toWorld(X,Y);cam.tz=Math.log(z);[cam.tx,cam.ty]=hold(wx-(X-a)/z,wy-(Y-b)/z,z);cam.manual=true;$('centre').hidden=false}

// ---- Gestures: tap to act, drag to pan, pinch or wheel to zoom, double tap to switch between close and whole board
const ptr=new Map();let ges=null,lastTap=0;
const mids=()=>{const p=[...ptr.values()];return p.length>1?[(p[0][0]+p[1][0])/2,(p[0][1]+p[1][1])/2,Math.hypot(p[0][0]-p[1][0],p[0][1]-p[1][1])]:[p[0][0],p[0][1],0]};
function grab(){const[X,Y,d]=mids(),z=Z();ges={...ges,X,Y,d,z,w:toWorld(X,Y,z)}}
cv.onpointerdown=e=>{if(launch){launch=Math.min(launch,performance.now()-3200);document.body.classList.remove('launch')}if(mode==='menu'&&!trip)poke(e.offsetX,e.offsetY);if(mode==='menu'||trip)return;try{cv.setPointerCapture(e.pointerId)}catch{}if(!ptr.size)ges={moved:false,t:performance.now(),sx:e.offsetX,sy:e.offsetY,fx:0,fy:0};ptr.set(e.pointerId,[e.offsetX,e.offsetY]);if(ptr.size>1){if(ges.paint){editEnd(true);ges.paint=false}ges.moved=true}grab();cam.vx=cam.vy=cam.vz=0};
cv.onpointermove=e=>{if(!ptr.has(e.pointerId)||!ges)return;ptr.set(e.pointerId,[e.offsetX,e.offsetY]);
  if(mode==='edit'&&ptr.size===1&&(!ges.moved||ges.paint)&&editDrag(e.offsetX,e.offsetY)){if(ges.paint)ges.moved=true;return}
  if(!ges.moved){if(Math.hypot(e.offsetX-ges.sx,e.offsetY-ges.sy)<9)return;ges.moved=true;grab()}
  const[X,Y,d]=mids(),[a,b]=mid();let z=ges.z*(ges.d?d/ges.d:1);const zc=cl(z,zMin(),zMax());z=zc*Math.pow(z/zc,.35);
  const rx=ges.w[0]-(X-a)/z,ry=ges.w[1]-(Y-b)/z,[hx,hy]=hold(rx,ry,z),nx=hx+(rx-hx)*.4,ny=hy+(ry-hy)*.4;
  ges.fx=ges.fx*.6+(nx-cam.x)*.4;ges.fy=ges.fy*.6+(ny-cam.y)*.4;ges.last=performance.now();cam.x=nx;cam.y=ny;cam.z=Math.log(z);cam.manual=true;$('centre').hidden=false};
const up=e=>{if(!ptr.delete(e.pointerId))return;if(ptr.size){grab();return}const g=ges;ges=null;if(!g)return;if(g.paint){editEnd();return}
  if(g.moved){const z=cl(Z(),zMin(),zMax()),fl=performance.now()-(g.last||0)<60?9:0;cam.tz=Math.log(z);[cam.tx,cam.ty]=hold(cam.x+g.fx*fl,cam.y+g.fy*fl,z)}
  else if(e.type==='pointerup')tap(g.sx,g.sy)};
cv.onpointerup=up;cv.onpointercancel=up;
cv.addEventListener('wheel',e=>{e.preventDefault();if(mode==='menu')return;zoomAt(e.offsetX,e.offsetY,Math.exp(cam.tz)*Math.exp(-e.deltaY*(e.ctrlKey?.01:.0016)))},{passive:false});
function finish(){if(!anim)return;anim.t=-1e6;info=drawWorld(performance.now())}
function tap(X,Y){if(mode==='menu'||trip)return;if(mode==='edit'){editTap(X,Y);return}finish();const now=performance.now(),dbl=now-lastTap<320;lastTap=now;if(anim||s.over)return;const[wx,wy]=toWorld(X,Y);
  if(armed){armed=null;ui();return}
  const dist=q=>{const[a,b]=at(...q);return Math.min(Math.hypot(wx-a,(wy-b)*1.8),foeAt(s,...q)?Math.hypot(wx-a,(wy-b+14)*1.1):99)};
  let best=null,bd=25;for(const t of T){const d=dist(t.q);if(d<bd){bd=d;best=t}}
  const f=s.e.find(f=>!f.dead&&dist(f.p)<Math.min(bd,18));
  if(f&&!(best&&same(best.q,f.p))){look=look===f?null:f;skey='';say(NAME[f.t][0].toUpperCase()+NAME[f.t].slice(1),1600);return}
  if(best){act(best.q);return}
  look=null;skey='';if(dbl){if(cam.manual||zHome()<=fit()*1.02){if(cam.manual)home();else zoomAt(X,Y,Z()*1.7)}else{const[a,b]=mid();zoomAt(a,b,fit())}lastTap=0}}

// ---- Keyboard and buttons
addEventListener('keydown',e=>{if(e.key==='Escape'&&coach){armed=null;stopCoach();ui();return}if(mode==='menu'||trip||coach&&!coach.steps[coach.i].move||document.querySelector('dialog[open]')||e.ctrlKey||e.metaKey||e.altKey)return;if(mode==='edit'){editKey(e);return}const k=e.key.toLowerCase();
  if(k==='u')undo();else if(k==='r')start(lvl);else if(k==='h')hint();else if(k==='w')armed&&armed.over!=='dead'?act('wait'):arm();else if(k==='escape'&&armed){armed=null;ui()}
  else if(k==='+'||k==='='||k==='-'){const[a,b]=mid();zoomAt(a,b,Math.exp(cam.tz)*(k==='-'?.8:1.25))}
  else if(T.length&&!anim&&!armed&&k.startsWith('arrow')){e.preventDefault();const o=T.map((t,i)=>{const[a,b]=at(...t.q),[c,d]=at(...s.k);return[Math.atan2(b-d,a-c),i]}).sort((a,b)=>a[0]-b[0]).map(q=>q[1]),n=o.indexOf(sel),st=k==='arrowright'||k==='arrowdown'?1:-1;tip=null;sel=o[n<0?0:(n+st+o.length)%o.length]}
  else if(k==='enter'&&sel>=0&&!armed&&e.target.tagName!=='BUTTON'&&!anim)act(T[sel].q)});
function hint(){if(s.over||anim||trial)return;aided=true;armed=null;const r=solve(lv,s,40000);ui();
  if(!r){say('Undo first',0);return}
  sel=-1;if(r.first==='wait'){tip=null;pop('glass');return}tip=r.first}
$('snd').onclick=()=>{sound((AU.mode+1)%3);AU.fx('tick')};$('undo').onclick=undo;$('again').onclick=()=>start(lvl);$('hint').onclick=hint;$('plaque').onclick=()=>openMap();
$('centre').onclick=()=>{home()};$('turnit').onclick=()=>{if(!anim)act('wait')};$('keep').onclick=()=>{armed=null;ui()};
$('bag').onclick=e=>{const b=e.target.closest('button');if(!b)return;const k=b.id.slice(5);if(k==='glass')arm();};
$('list').onclick=e=>{const b=e.target.closest('button');if(b&&b.dataset.p){const[k,q]=b.dataset.p.split(','),show=()=>{openShop(k);dress(k,q);trying=q;stock();$('shelf').scrollTop=0};$('map').close();AU.fx('tick');mode==='menu'?show():go(()=>{menu();show()});return}if(b){$('map').close();keep=null;go(()=>start(ROOMS[b.dataset.i]&&eventOf(b.dataset.i)?b.dataset.i:+b.dataset.i))}};
$('e1').onclick=undo;$('e2').onclick=()=>start(lvl);

// ---- World art
const UP=enc(0,.866,0),glow=v=>enc(0,.866,Math.round(128+v*127));
// Art is painted once into pixel buffers, then stamped. Repainting it during a move is what made the game stutter.
const CC=new Map(),rgb=c=>{let v=CC.get(c);if(!v){v=c[0]==='#'?hex(c):c.match(/\d+/g).map(Number);if(CC.size>4000)CC.clear();CC.set(c,v)}return v};
class Buf{constructor(x,y,w,h){Object.assign(this,{x,y,w,h,al:255,ca:new Uint8ClampedArray(w*h*4),cm:new Uint8ClampedArray(w*h*4)})}
  rect(c,m,x,y,w,h){const C=rgb(c),K=rgb(m),x0=Math.max(0,x-this.x),y0=Math.max(0,y-this.y),x1=Math.min(this.w,x-this.x+w),y1=Math.min(this.h,y-this.y+h);
    for(let j=y0;j<y1;j++)for(let i=x0;i<x1;i++){const p=(j*this.w+i)*4;this.ca[p]=C[0];this.ca[p+1]=C[1];this.ca[p+2]=C[2];this.ca[p+3]=this.al;if(this.al===255){this.cm[p]=K[0];this.cm[p+1]=K[1];this.cm[p+2]=K[2];this.cm[p+3]=255}}}
  done(){for(const[k,d]of[['a',this.ca],['m',this.cm]]){this[k]=canvas(this.w,this.h);this[k].getContext('2d').putImageData(new ImageData(d,this.w,this.h),0,0)}this.ca=this.cm=null;return this}}
const STAMP=new Map(),stamp=(k,w,h,cx,cy,paint)=>{let b=STAMP.get(k);if(!b){b=new Buf(-cx,-cy,w,h);paint(b);b.done();STAMP.set(k,b)}return b};
const lay=(L,b,x=0,y=0)=>{if(rec)rec.push([b.a,b.x+x,b.y+y]);L.a.drawImage(b.a,b.x+x,b.y+y);L.m.drawImage(b.m,b.x+x,b.y+y)};
const R=(L,c,m,x,y,w=1,h=1)=>{if(L.ca){L.rect(c,m,x,y,w,h);return}L.a.fillStyle=c;L.a.fillRect(x,y,w,h);L.m.fillStyle=m;L.m.fillRect(x,y,w,h)};
const half=i=>(i<12?i+1:24-i)*2;
function dia(L,x,y,c,m,n=0){for(let i=n;i<24-n;i++){const w=half(i)-n*2;if(w>0)R(L,c,m,x-w,y-12+i,w*2,1)}}
function ring(L,x,y,c,m,n=0,th=2){for(let i=n;i<24-n;i++){const w=half(i)-n*2;if(w>0){const q=Math.min(w,th);R(L,c,m,x-w,y-12+i,q,1);R(L,c,m,x+w-q,y-12+i,q,1)}}}
const uv=(X,Y,a,b)=>{const q=(X-a+.5)/24,r=(Y-b+.5)/12;return[(q+r)/2,(r-q)/2]}; // art pixel to tile space, -0.5 to 0.5
const inside=(a,b,n,f)=>{for(let i=n;i<24-n;i++){const w=half(i)-n*2;for(let k=-w;k<w;k++){const X=a+k,Y=b-12+i,[u,v]=uv(X,Y,a,b);f(X,Y,u,v)}}};
function tileArt(L,a,b,x,y,c,seed,front){const P=look3(),tex=BOARDS[wear.board].tex,lite=(x+y)%2===0,top=lite?P.lite:P.dark,L1=P.sl[lite?0:1],R1=P.sr[lite?0:1],broke=c==='c';
  for(let i=0;i<24;i++)for(const sd of[0,1]){const X=sd?a+23-i:a-24+i,Y=b+Math.floor(i/2),deep=front?(broke?11:20)+Math.floor(rnd(Math.round(X/3)*7.3+sd*3)*(broke?8:13)+rnd(X*1.7)*4):12,m=enc(sd?.707:-.707,-.354,0);
    for(let j=0;j<deep;j++){const lip=j<2,seam=j===8||(j>8&&(j-8)%7===0)||(j>8&&(i+Math.floor((j-8)/7)*5)%11===0);let col=j<8?(sd?R1:L1):P.under[sd];if(lip)col=mix(col,'#ffffff',.12);if(seam||broke&&(i===7+(j>>2)||i===16-(j>>1)))col=mix(col,P.deep,.6);
      const art=BOARDS[wear.board].side,q=art&&!broke&&art(i,j,sd,seed+sd*5.3,lite);if(q){const f=cl((j-14)/20,0,.8);R(L,mix(q[0],P.deep,sd?f:f*.9),q[1]?enc(sd?.707:-.707,-.354,Math.round(q[1]*127*(1-f))):m,X,Y+j);continue}
      if(j>8)col=mix(col,P.deep,cl((j-10)/22,0,.85));if(!lip&&rnd(X*3.1+j*17+seed)>.93)col=mix(col,P.deep,.25);R(L,col,m,X,Y+j)}}
  if(broke){ // a slab that has already split: loose shards, each at its own tilt, with real gaps between them
    const S=[];for(let i=0;i<7;i++){const an=i/6*6.283+rnd(seed)*3,d=i<6?.33+rnd(seed+i*4.1)*.1:0;S.push([Math.cos(an)*d+(rnd(seed+i)-.5)*.1,Math.sin(an)*d+(rnd(seed+i*2.7)-.5)*.1,(rnd(seed+i*5.3)-.5)*.7,rnd(seed+i*8.9)])}
    const near=(u,v)=>{let d1=9,d2=9,k=0;S.forEach((q,i)=>{const d=Math.hypot(u-q[0],v-q[1]);if(d<d1){d2=d1;d1=d;k=i}else if(d<d2)d2=d});return[k,d2-d1]};
    inside(a,b,0,(X,Y,u,v)=>{const[k,g]=near(u,v),[k2,g2]=near(...uv(X,Y-2,a,b)),ed=Math.max(Math.abs(u),Math.abs(v)),chip=ed>.44&&rnd(Math.round(X/3)*3.3+Math.round(Y/2)*7.7+seed)>.5;
      if(g<.05||chip){R(L,mix(P.deep,P.under[0],chip?.45:.2),enc(0,.3,0),X,Y);return}
      const lit=g2<.05||k2!==k,q=S[k];const tx=tex?tex(u,v,X-a,Y-b,lite,seed,top):[top,0];if(tx[1]>.3&&!lit){R(L,tx[0],enc(0,.866,Math.round(128+tx[1]*127)),X,Y);return}let col=mix(tx[0],q[3]>.5?'#ffffff':P.deep,.05+q[3]*.13);if(lit)col=mix(col,'#ffffff',.28);R(L,col,enc(q[2],.8,0),X,Y)});return}
  const plain=!'ERP<>v^TBbIuUQML'.includes(c);
  inside(a,b,0,(X,Y,u,v)=>{const n=rnd(Math.floor(X/2)*1.31+Math.floor(Y)*9.7+seed),mu=Math.min(u+.5,v+.5),mw=Math.min(.5-u,.5-v);let col=top,nx=0,ny=.866;if(tex&&plain){const[tc,tg,tn]=tex(u,v,X-a,Y-b,lite,seed,top);if(tg>.05){R(L,tc,enc(0,.866,Math.round(128+tg*127)),X,Y);return}if(mu<.045){col=mix(tc,'#ffffff',.22);ny=.94}else if(mw<.045){col=mix(tc,P.deep,.3);nx=u>v?.4:-.4;ny=.45}else{col=tc;nx=tn||0}R(L,col,enc(nx,ny,0),X,Y);return}
    if(mu<.045){col=mix(top,'#ffffff',.2);ny=.94}else if(mw<.045){col=mix(top,P.deep,.28);nx=u>v?.4:-.4;ny=.45}
    else if(plain&&n>.93)col=mix(top,P.deep,.13);else if(plain&&n<.05)col=mix(top,'#ffffff',.1);
    if(plain&&!lite&&Math.abs(Math.max(Math.abs(u),Math.abs(v))-.36)<.02)col=mix(top,P.deep,.16);      // carved border on dark squares
    if(plain&&land===1&&rnd(seed*3.1)>.6&&mu+mw<.98&&Math.hypot(u-.3,v+.3)<.2+n*.12)col=mix(top,'#3f8f5c',.45); // moss in the flooded halls
    R(L,col,enc(nx,ny,0),X,Y)});
  if(plain&&!tex&&rnd(seed*2.3)>.7){const w=rnd(seed)>.5?1:-1;for(let i=0;i<4;i++)R(L,mix(top,P.deep,.42),enc(0,.4,0),a+w*(21-i*2)-(w>0?6-i:0),b-2+i,6-i,1)} // chipped corner
  if(c==='R'){dia(L,a,b,'#24548f',UP,3);ring(L,a,b,'#9fe2ff',glow(.8),4,2);const f=(x,y,w,h)=>R(L,'#d8f5ff',glow(1),a+x,b+y,w,h);f(-7,-6,3,3);f(-2,-6,4,3);f(4,-6,3,3);f(-7,-3,14,2);f(-4,-1,8,4);f(-7,3,14,2)}
  if(c==='P'){dia(L,a,b,'#2b1246',UP,2);ring(L,a,b,'#c58bff',glow(.85),3,2);inside(a,b,5,(X,Y,u,v)=>{const d=Math.hypot(u,v),an=Math.atan2(v,u),q=(an/6.283*2+d*5+9)%1;R(L,q<.32?'#e7c6ff':q<.55?'#9a55e8':'#4a1f7e',glow(q<.32?1:.55),X,Y)})}
  if(c==='B'||c==='b')inside(a,b,1,(X,Y,u,v)=>{const e=Math.max(Math.abs(u),Math.abs(v)),p=(u+.5)*5%1;R(L,e>.4?(e>.45?'#2a5c52':'#5ff0c0'):p<.14?'#1d3f3a':p<.28?'#7fc4b2':'#4f9484',e>.4&&e<=.45?glow(.6):enc(0,.866,0),X,Y)});
  if(c==='T'){ring(L,a,b,'#5ff0c0',glow(.7),3,2);inside(a,b,6,(X,Y,u,v)=>{const r=Math.hypot(u,v);R(L,r<.2?'#2f7f6c':r<.25?'#9ff5dc':mix(top,P.deep,.35),r<.25&&r>=.2?glow(.6):UP,X,Y)})}
  if(c==='I')inside(a,b,1,(X,Y,u,v)=>{const e=Math.max(Math.abs(u),Math.abs(v)),k=(u-v)*2.1+rnd(seed)*.9+vn(u*5+seed,v*5)*.16,f=((k%1)+1)%1,cr=line(u,v,seed,1);
    if(e>.45){R(L,u+v<0?'#ffffff':'#8fd9f2',glow(.35),X,Y);return}if(cr<.012&&u>-.2){R(L,'#e9fbff',glow(.3),X,Y);return}
    R(L,f<.13?'#f4feff':f<.2?'#a5e8fa':f>.55&&f<.6?'#c9f3fd':mix('#58c6ea','#2f97cf',vn(u*3+seed,v*3)),glow(f<.13?.55:f<.2?.35:.16),X,Y)});
  if(c==='u'||c==='U')blockTop(L,a,b,0);
  if(c==='M')inside(a,b,1,(X,Y,u,v)=>{const r=Math.hypot(u,v),n=vn(u*7+seed,v*7);R(L,r>.36&&n>.5?(n>.66?'#8fd05a':'#5fa53f'):r<.36?mix(top,P.deep,.4):top,UP,X,Y)});
  if(c==='L')sunArt(L,a,b,false);
  if(c==='Q'){dia(L,a,b,'#5a1f6e',UP,3);ring(L,a,b,'#ffb8f6',glow(.85),4,2);const f=(x,y,w,h)=>R(L,'#ffe3fb',glow(1),a+x,b+y,w,h);for(const[x,y]of[[-8,-4],[-1,-7],[6,-4]])f(x,y,2,2);f(-7,-2,2,4);f(-4,0,2,2);f(-1,-4,2,6);f(2,0,2,2);f(5,-2,2,4);f(-7,2,14,2);f(-6,5,12,2)}
  if(WIND[c]){const[dx,dy]=WIND[c];ring(L,a,b,'#9fc8ff',glow(.45),2,2);inside(a,b,4,(X,Y,u,v)=>{const p=u*dx+v*dy,q=Math.abs(u*dy-v*dx),k=((p+q*.9+.5)*3.1)%1;R(L,k<.36&&q<.3?(p>.06?'#ffffff':'#cfe6ff'):'#33508f',k<.36&&q<.3?glow(.7+p*.6):UP,X,Y)})}
  if(c==='E'){ring(L,a,b,'#e3b04b',UP,1,2);inside(a,b,3,(X,Y,u,v)=>{ // stairs going down into the light
      const k=Math.floor((u+.4)/.16),f=((u+.4)/.16)%1,far=v+.4<.05+k*.035;if(far)R(L,mix('#8a5a3a','#3a2030',k/5),glow(.25+k*.08),X,Y);else R(L,f<.2?'#4a2a2c':['#7a4a35','#b06a35','#e39a3f','#ffcb62','#fff0b4'][cl(k,0,4)],glow(f<.2?.3:.5+k*.12),X,Y)})}}
// A brass block, level with the floor or pushed up out of it
const BLOCK=11;
function sunArt(L,a,b,on){inside(a,b,on?2:1,(X,Y,u,v)=>{const r=Math.hypot(u,v),e=Math.max(Math.abs(u),Math.abs(v)),an=Math.atan2(v,u),ray=r>.2&&r<.36&&Math.cos(an*8)>.35-(.36-r)*2,ring=e>.39&&e<.44;
  if(r<.165)R(L,on?(r<.09?'#ffffff':'#ffe98a'):'#6e4a2a',on?glow(1):enc(0,.7,0),X,Y);else if(ray||ring)R(L,on?(ring?'#ffb52e':'#ffd23a'):'#7f5833',on?glow(ring?.6:.9):enc(0,.7,0),X,Y);else R(L,on?'#8a3f14':'#9a7046',on?glow(.12):enc(0,.866,0),X,Y)})}
function blockTop(L,a,b,h){inside(a,b,h?0:1,(X,Y,u,v)=>{const e=Math.max(Math.abs(u),Math.abs(v)),r=Math.hypot(u,v),an=Math.atan2(v,u),m=(x,y)=>enc(x,y,Math.min(126,h*2)),g=r<.23+(Math.cos(an*8)>.1?.05:0)&&r>.1;
  if(!h&&e>.455){R(L,'#1d110d',m(0,.5),X,Y);return}
  if(e>.4){const up=u+v<0;R(L,up?'#ffe6a0':'#a8691f',m(up?0:.3,up?.94:.5),X,Y);return}
  if(Math.abs(Math.abs(u)-.32)<.035&&Math.abs(Math.abs(v)-.32)<.035){R(L,'#fff0b8',m(0,.94),X,Y);return}
  R(L,g?(r>.21?'#7a4418':'#93561f'):r<.05?'#93561f':h?'#eeb043':'#c98a34',m(0,g?.7:.866),X,Y)})}
const block=h=>stamp('blk'+h,48,48,24,30,L=>{for(let i=0;i<24;i++)for(const sd of[0,1]){const X=sd?23-i:-24+i,Y=Math.floor(i/2)-h;for(let j=0;j<h;j++)R(L,j===0?'#ffd98a':i%6===2&&j%5===3?'#ffe6a0':(j%5===4)?(sd?'#5f3413':'#8a5220'):sd?'#8f5a22':'#c0812f',enc(sd?.707:-.707,-.354,(h-j)*2),X,Y+j)}blockTop(L,0,-h,h)});
function pillar(){const[p0,p1,p2]=look3().pil||['#9a88ac','#7a6890','#594a6d'],pd=look3().deep,S={a:null,m:null,c:canvas(48,48),d:canvas(48,48)};S.a=S.c.getContext('2d');S.m=S.d.getContext('2d');const a=24,b=32,h=11,E=(x,y,v)=>enc(x,y,Math.max(0,Math.round(v*2)));
  for(let i=0;i<24;i++)for(const sd of[0,1]){const X=sd?a+23-i:a-24+i,Y=b+Math.floor(i/2)-h;for(let j=0;j<h;j++){const seam=j===5||(i+(j>5?6:0))%12===0;let c=sd?p2:p1;if(seam)c=mix(c,pd,.55);else if(j===0||j===6)c=mix(c,'#ffffff',.14);R(S,c,E(sd?.707:-.707,-.354,h-j),X,Y+j)}}
  for(let i=0;i<24;i++){const w=half(i);R(S,p0,E(0,.866,h),a-w,b-h-12+i,w*2,1);const l=i<12;R(S,l?mix(p0,'#ffffff',.4):mix(p0,p2,.5),E(-.4,l?.85:.2,h),a-w,b-h-12+i,2,1);R(S,l?mix(p0,'#ffffff',.28):mix(p0,p2,.62),E(.4,l?.85:.2,h),a+w-2,b-h-12+i,2,1)}
  for(let i=5;i<19;i++){const w=half(i)-10;if(w>1){R(S,mix(p0,p2,.4),E(0,.7,h),a-w,b-h-12+i,1,1);R(S,mix(p0,p2,.4),E(0,.7,h),a+w-1,b-h-12+i,1,1)}}return S}
let PIL=null,pilk='';
let fires=[],obst=[],doors=[],lamps=[];
function world(){const P=[];for(let y=0;y<lv.h;y++)for(let x=0;x<lv.w;x++)if(mode==='edit'||tile(lv,x,y)!==' ')P.push([(x-y)*24,(x+y)*12]);
  const X=P.map(p=>p[0]),Y=P.map(p=>p[1]),x0=Math.min(...X)-24,x1=Math.max(...X)+24,y0=Math.min(...Y)-12,y1=Math.max(...Y)+12;
  const mx=70;ox=mx-x0;oy=90-y0;Ww=x1-x0+mx*2;Wh=y1-y0+90+80;Bx={x0:mx,x1:Ww-mx,y0:90-34,y1:Wh-80+26};
  const mk1=(w=Ww,h=Wh)=>{const c=canvas(w,h);return{c,g:c.getContext('2d')}};const mk=()=>{const L={c:canvas(Ww,Wh),d:canvas(Ww,Wh)};L.a=L.c.getContext('2d');L.m=L.d.getContext('2d');return L};A=mk();SA=mk();base=mk();FT=mk1();HL=mk1();RF=RF||mk1(50,72);const pk=wear.board==='dungeon'?'d':wear.board;if(pk!==pilk||!PIL){pilk=pk;PIL=pillar()}slabs=new Map();bkey=skey='';
  things();if(mode==='menu'){Bx.y0=Math.min(Bx.y0+12,...fires.map(f=>at(...f)[1]-40));Bx.y1=Math.max(Bx.y1,...lamps.map((l,i)=>at(...l)[1]+58+i*5))} // the lamps below count too, so the menu board sits in the middle of what you see
  if(glx)glx.resize()}
// What stands on the board and gives light
function things(){const W=[];for(let y=0;y<lv.h;y++)for(let x=0;x<lv.w;x++)if(tile(lv,x,y)==='#')W.push([x,y]);
  fires=[];for(const w of W)if(fires.length<3&&fires.every(f=>Math.hypot(f[0]-w[0],f[1]-w[1])>2.4))fires.push(w);
  doors=[];for(let y=0;y<lv.h;y++)for(let x=0;x<lv.w;x++)if(tile(lv,x,y)==='P')doors.push([x,y]);
  lamps=[];for(let y=lv.h-1;y>=0;y--)for(let x=lv.w-1;x>=0;x--)if(lamps.length<3&&!' cE'.includes(tile(lv,x,y))&&tile(lv,x+1,y)===' '&&tile(lv,x,y+1)===' '&&[1,2,3,4].every(k=>tile(lv,x+k,y+k)===' '&&tile(lv,x+k+1,y+k)===' '&&tile(lv,x+k,y+k+1)===' ')&&lamps.every(l=>Math.abs(l[0]-l[1]-x+y)>1))lamps.push([x,y])}
let slabs=new Map(),base=null,bkey='',FT=null,RF=null,HL=null,rec=null;
function slab(x,y,c,front){const k=x+','+y+front+c;let b=slabs.get(k);if(!b){const[a,d]=at(x,y);b=new Buf(a-24,d-12,48,64);tileArt(b,a,d,x,y,c,x*7.7+y*31.3+nth(lvl)*5,front);b.done();slabs.set(k,b)}return b}
function ground(st){const k=lvl+Object.keys(st.gone).join()+st.flip;if(k===bkey)return;bkey=k;const L=base;L.a.clearRect(0,0,Ww,Wh);L.m.fillStyle=UP;L.m.fillRect(0,0,Ww,Wh);
  const hole=(x,y)=>{const c=tile(lv,x,y);return c===' '||c==='c'&&st.gone[x+','+y]||c==='B'&&st.flip||c==='b'&&!st.flip};
  for(let y=0;y<lv.h;y++)for(let x=0;x<lv.w;x++)if(!hole(x,y))lay(L,slab(x,y,tile(lv,x,y),hole(x+1,y)||hole(x,y+1)));
  const g=FT.g;g.clearRect(0,0,Ww,Wh);g.fillStyle='#fff';for(let y=0;y<lv.h;y++)for(let x=0;x<lv.w;x++)if(!hole(x,y)){const[a,b]=at(x,y);for(let i=0;i<24;i++)g.fillRect(a-half(i),b-12+i,half(i)*2,1)}}
function floor(st,live){ground(st);const L=SA;L.a.clearRect(0,0,Ww,Wh);L.a.drawImage(base.c,0,0);L.m.drawImage(base.d,0,0);
  for(let y=0;y<lv.h;y++)for(let x=0;x<lv.w;x++){const c=tile(lv,x,y);if(c==='B'&&st.flip||c==='b'&&!st.flip)lay(L,stamp('gap',48,24,24,12,b=>{for(let i=1;i<23;i++)if(i%4<2){const w=half(i);b.rect('#3fbfa2',glow(.5),-w,i-12,3,1);b.rect('#3fbfa2',glow(.5),w-3,i-12,3,1)}}),...at(x,y))}
  for(let y=0;y<lv.h;y++)for(let x=0;x<lv.w;x++)if(tile(lv,x,y)==='L'&&!st.gone[x+','+y])lay(L,stamp('sun',48,24,24,12,b=>sunArt(b,0,0,true)),...at(x,y));
  if(live&&lv.storm&&galeIn(lv,s)===1){const d=galeAt(lv,s.turn+1),st2=stamp('gale'+d,48,24,24,12,b=>{b.al=150;inside(0,0,3,(X,Y,u,v)=>{const p=u*d[0]+v*d[1],q=Math.abs(u*d[1]-v*d[0]),k=p+q*.8;if(q<.26&&(k>.02&&k<.12||k>.2&&k<.3))b.rect('#dff6ff',glow(.7),X,Y,1,1)})});
    for(let y=0;y<lv.h;y++)for(let x=0;x<lv.w;x++)if(!solid(lv,st,x,y)&&tile(lv,x,y)!=='E')lay(L,st2,...at(x,y))}
  if(live){const dz=armed?armed.over==='dead'?D:danger(lv,armed):D,red=stamp('red',48,24,24,12,b=>{b.al=153;dia(b,0,0,'#e8304f',UP,2);b.al=255;ring(b,0,0,'#ff5a70',glow(.8),2,2)});
    for(const k in dz){const[x,y]=k.split(',').map(Number);if(!'E#'.includes(tile(lv,x,y)))lay(L,red,...at(x,y))}}
  const ed=mode==='edit';if(!live&&!ed)return;
  const trail=(p,n,big)=>{const[a,b]=at(...p),[c,d]=at(...n),N=Math.max(2,Math.round(Math.hypot(c-a,d-b)/6));for(let i=2;i<=N;i++){const X=Math.round(a+(c-a)*i/N),Y=Math.round(b+(d-b)*i/N);if(i===N&&big){R(L,INK,UP,X-5,Y-1,10,3);R(L,INK,UP,X-3,Y-2,6,5);R(L,'#ffd9d2',glow(.9),X-4,Y,8,1);R(L,'#ffd9d2',glow(.9),X-2,Y-1,4,3)}else{R(L,INK,UP,X-2,Y-1,4,3);R(L,'#ffc4bd',glow(.7),X-1,Y,2,1)}}};
  if(ed){editMarks(L,trail);return}
  if(!armed)for(const f of s.e){if(f.dead||f.path.length<2)continue;if(f===look)f.path.forEach((p,i)=>trail(p,f.path[(i+1)%f.path.length],true));else trail(f.p,f.path[(f.i+1)%f.path.length],true)}
  if(!armed)T.forEach(t=>mark(L,t))}
function mark(L,t){lay(L,stamp(t.bad?'no':'yes',48,24,24,12,b=>markArt(b,t.bad)),...at(...t.q))}
function markArt(L,bad){const a=0,b=0;if(bad){for(let k=-5;k<=5;k++)for(const q of[1,-1]){R(L,INK,UP,a+k*2*q-2,b+k-1,4,3)}for(let k=-5;k<=5;k++)for(const q of[1,-1])R(L,'#fff0ea',glow(.8),a+k*2*q-1,b+k,3,1);return}
  ring(L,a,b,INK,UP,0,2);ring(L,a,b,'#ffd35c',glow(.75),1,3);dia(L,a,b,INK,UP,8);dia(L,a,b,'#ffe08a',glow(.95),9)}
function put(L,S,x,y,al=1){const X=Math.round(x)-S.cx,Y=Math.round(y)-S.by;if(rec)rec.push([S.a,X,Y]);if(al<1){L.a.globalAlpha=al;L.a.drawImage(S.a,X,Y);L.a.globalAlpha=1;L.m.drawImage(S.m,X,Y);return}L.a.drawImage(S.a,X,Y);L.m.drawImage(S.m,X,Y)}
// Red = the piece itself, green = its dark outline, thickened by a pixel all round
const HALO=new WeakMap();function halo(c){let o=HALO.get(c);if(o)return o;const w=c.width,h=c.height,d=c.getContext('2d').getImageData(0,0,w,h).data,W=w+4,H=h+4,on=(x,y)=>x>=0&&y>=0&&x<w&&y<h&&d[(y*w+x)*4+3]>90,I=new ImageData(W,H);
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){const a=x-2,b=y-2,i=(y*W+x)*4,me=on(a,b);let near=false,open=false;for(const[p,q]of[[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]]){if(on(a+p,b+q))near=true}for(const[p,q]of[[1,0],[-1,0],[0,1],[0,-1]])if(!on(a+p,b+q))open=true;
    if(me&&!open){I.data[i]=255;I.data[i+3]=255}else if(me||near){I.data[i+1]=255;I.data[i+3]=255}}
  o=canvas(W,H);o.getContext('2d').putImageData(I,0,0);HALO.set(c,o);return o}
let zap=null;
function drawWorld(now){
  let p=s,q=s,hop=1,run=1,gal=1;let G0=s.gale&&anim?s.pre:s.k;
  if(anim){const e=now-anim.t;hop=Math.min(1,e/anim.hop);run=cl((e-anim.hop)/230,0,1);if(s.gale){gal=cl((e-anim.hop-330)/460,0,1);if(run===1&&!anim.blew){anim.blew=true;AU.fx('wind');fx.rip=0;snowGust(s.gale)}}if(hop<1)q=anim.p;p=anim.p;
    if(hop===1&&!anim.done){anim.done=true;const[X,Y]=at(...(s.via||G0));if(!anim.wait)AU.fx('land');if(lv.blocks)AU.fx('block');if(s.burn){AU.fx('zap');zap={t:now,c:s.burn};fx.win=Math.max(fx.win,.45);cam.vy+=40;for(const p of s.fell)burst(p,FOEC);for(const q of s.burn){const[a,b]=at(...q);for(let i=0;i<4;i++)mote({x:a+(F()-.5)*34,y:b+(F()-.5)*12,b:-.7-F()*1.2,l:20+F()*22,w:F()>.5?2:1,c:pick(['#ffffff','#ffe98a','#ffb52e'],F())})}}if(anim.p.flip!==s.flip){AU.fx('lever');fx.rip=.001;for(let y=0;y<lv.h;y++)for(let x=0;x<lv.w;x++)if('Bb'.includes(tile(lv,x,y))){const[a,b]=at(x,y);for(let i=0;i<5;i++)mote({x:a+(F()-.5)*34,y:b+(F()-.5)*14,b:-.5-F()*.6,l:20+F()*18,w:2,c:'#5ff0c0'})}for(const p of s.fell){AU.fx('fall');burst(p,FOEC,-1)}}if(s.wind){AU.fx(s.boing?'boing':s.slid?'slide':'wind');const[p,q]=at(...s.via),[m,n]=at(...G0);for(let i=0;i<14;i++)mote({x:p+(F()-.5)*26,y:q-F()*26,a:(m-p)*.05,b:(n-q)*.05,l:16+F()*14,w:F()>.6?2:1,c:s.boing?pick(['#ffd873','#fff0cf','#ff7a5a'],F()):s.slid?'#ffffff':'#dcecff'})}else if(s.via){AU.fx('portal');fx.rip=.001;for(const p of[s.via,G0])burst(p,['#e7c6ff','#9a55e8','#c58bff'],1,1)}if(s.key&&!anim.p.key)AU.fx('gate');if(s.glass>anim.p.glass||s.form!=='n'||s.key&&!anim.p.key)AU.fx('item');if(!anim.wait)for(let i=0;i<9;i++)spark(X+(rnd(i+now)-.5)*20,Y+2,(rnd(i*3+now)-.5)*1.4,-.3-rnd(i)*.5,16,pick(HORSES[wear.knight].dust,rnd(i*5)),HORSES[wear.knight].fx?1:0);
      if(s.took){AU.fx('take');burst(s.took.p,FOEC);cam.vy+=30}if(tile(lv,...anim.p.k)==='c'&&!anim.wait){AU.fx('fall');burst(anim.p.k,['#7d6b98','#d8c7a4','#43364f'],-1)}}
    if(run===1&&gal===1){if(s.gale&&s.blown.length)AU.fx('fall');if(s.over==='dead'){AU.fx('dead');if(!s.off)burst(s.k,['#f6ead2','#3d6fc4','#e3b04b']);fx.hurt=1;cam.vx+=60;cam.vy-=50}if(s.over==='win'){fx.win=1;AU.fx('win')}else if(s.over!=='dead'&&s.e.length)AU.fx('foe');anim=null;p=q=s;G0=s.k}}
  if(q.key)gate=Math.min(1,gate+(calm?1:.03));
  const live=!anim&&!s.over&&mode==='game',k=[mode,q.turn,q===s,live,!!armed,look&&look.p,lvl].join();if(k!==skey){floor(q,live);skey=k}
  const L=A;L.a.clearRect(0,0,Ww,Wh);L.a.drawImage(SA.c,0,0);L.m.drawImage(SA.d,0,0);
  const cur=live&&(tip||sel>=0&&T[sel]&&T[sel].q);if(cur){const[a,b]=at(...cur),c=tip?'#7fe0ff':'#ffffff';ring(L,a,b,c,glow(1),0,3);dia(L,a,b,c,glow(1),8-Math.floor(now/260)%2)}
  if(L.a)lamps.forEach(([x,y],i)=>{const[a,b]=at(x,y),n=20+i*5,sw=calm?0:Math.sin(now/1100+i*2)*3;let X=a;for(let j=0;j<n;j++){X=Math.round(a+sw*(j/n)**2);R(L,j%3===2?'#1a1222':'#75658a',enc(-.4,.2,0),X-(j%3===1?1:0),b+25+j,j%3===1?3:1,1)}
    const Y=b+25+n,G=['#ffb84a','#ffd98a'];R(L,INK,UP,X-4,Y-1,9,12);R(L,'#5a4a62',UP,X-3,Y,7,2);R(L,G[0],glow(1),X-3,Y+2,7,6);R(L,G[1],glow(1),X-1,Y+3,3,4);R(L,'#5a4a62',UP,X-3,Y+8,7,2)});
  if(zap){const e=(now-zap.t)/520;if(e>=1)zap=null;else for(const q of zap.c){const[a,b]=at(...q),n=Math.floor(e*11);dia(L,a,b,e<.3?'#ffffff':'#ffe27a',glow(1),n)}}
  const up=[];obst=[];
  const rise=(st,x,y)=>{const c=tile(lv,x,y);return c==='u'?+st.beat:c==='U'?+!st.beat:0},er=run*run*(3-2*run),hz=(x,y)=>tile(lv,x,y)==='M'?13:lv.blocks?BLOCK*(rise(p,x,y)*(1-er)+rise(s,x,y)*er):0;
  const mirror=(S,x,y,lift=0)=>{const X=Math.round(x)-S.cx,Y=Math.round(y+lift)-3,g=RF.g;g.globalCompositeOperation='copy';g.save();g.scale(1,-1);g.drawImage(S.a,0,-S.by-5);g.restore();g.globalCompositeOperation='destination-in';g.drawImage(FT.c,-X,-Y);g.globalCompositeOperation='source-over';L.a.globalAlpha=shine();L.a.drawImage(RF.c,X,Y);L.a.globalAlpha=1};
  const still=[];
  for(let y=0;y<lv.h;y++)for(let x=0;x<lv.w;x++){const c=tile(lv,x,y),id=x+','+y,[a,b]=at(x,y),z=Math.sin(now/380)*2;
    if(c==='#'){obst.push([x,y,.5,.38]);const fi=fires.findIndex(f=>f[0]===x&&f[1]===y);up.push([x+y,()=>{if(rec)rec.push([PIL.c,a-24,b-32]);L.a.drawImage(PIL.c,a-24,b-32);L.m.drawImage(PIL.d,a-24,b-32);if(fi>=0){put(L,BOWL,a,b-11);if(lit[fi]>.05)flame(L,a,b-22,now,fi,lit[fi])}}])}
    if(c==='G'&&gate<1){if(gate<.5)obst.push([x,y,.36,.9]);up.push([x+y,()=>{const gh=Math.round(27*(1-gate));lay(L,stamp('gate'+gh,44,44,22,33,L=>{const a=0,b=0;for(const[i,j]of[[0,-9],[-9,-4],[9,-4],[-17,0],[0,0],[17,0],[-9,5],[9,5],[0,9]]){const h=gh;for(let m=0;m<h;m++){const H=Math.min(126,(h-m)*2),Y=b+j-h+m;R(L,INK,enc(-.9,0,H),a+i-2,Y);R(L,m<3?'#ffe2a0':'#c9c2d6',enc(-.5,.2,H),a+i-1,Y);R(L,m<3?'#e3b04b':'#8d85a0',enc(.5,.2,H),a+i,Y);R(L,INK,enc(.9,0,H),a+i+1,Y)}if(h>8)R(L,'#a39bb5',enc(0,.8,30),a+i-2,b+j-h+6,4,2)}}),a,b)},id])}
    if(c==='u'||c==='U'){const h=Math.round(hz(x,y));if(h>0){obst.push([x,y,.5,h/29]);up.push([x+y,()=>lay(L,block(h),a,b),id])}}
    if(c==='M'){obst.push([x,y,.4,.3]);const dip=anim&&hop===1&&s.boing&&s.via[0]===x&&s.via[1]===y&&run<.4?1:0;up.push([x+y,()=>put(L,DRUM[dip],a,b),id])}
    if(c==='T')up.push([x+y-.3,()=>put(L,LEVER[q.flip?1:0],a,b-3)]);
    if(c==='K'&&!q.key)up.push([x+y,()=>{blob(L,a,b,8);put(L,KEY,a,b-3+z)},id]);
    if(c==='H'&&!q.gone[id])up.push([x+y,()=>{blob(L,a,b,8);put(L,GLASS,a,b-3+z)},id])}
  const ge=gal<1?gal*gal*(3-2*gal):1,drop=gal<1?Math.max(0,gal-.45)**2*420:0;
  q.e.forEach((f,i)=>{const lost=s.gale&&anim&&s.blown.includes(i);if(f.dead&&!lost)return;const a=p.e[i].p,killer=s.over==='dead'&&s.by&&same(s.e[i].p,s.by.p),w=s.gale&&anim,b=killer?s.k:w?s.preE[i]:s.e[i].p,e=run*run*(3-2*run);let x=a[0]+(b[0]-a[0])*e,y=a[1]+(b[1]-a[1])*e;if(w&&gal>0){x=b[0]+(s.e[i].p[0]-b[0])*ge;y=b[1]+(s.e[i].p[1]-b[1])*ge}
    if(lost&&gal>.45){if(gal<.98)up.push([x+y-.6,()=>{const[X,Y]=at(x,y);put(L,SPR[f.t],X,Y+drop,1-Math.max(0,gal-.75)*4)}]);return}
    obst.push([x,y,.24,'qk'.includes(f.t)?1.35:1]);const lift=(anim&&run>0&&run<1?Math.sin(run*Math.PI)*3:0)+hz(...a)*(1-e)+hz(...b)*e;{const[X,Y]=at(x,y);still.push([SPR[f.t],X,Y,lift])}up.push([x+y+.1,()=>{const[X,Y]=at(x,y);const bob=!anim&&!s.over&&!calm&&Math.sin(now/420+i*2)>.3?1:0;blob(L,X,Y-hz(...a)*(1-e)-hz(...b)*e,11);put(L,SPR[f.t],X,Y-bob-lift);if(f.t==='k'&&mode==='game'&&!rec){const y=Math.round(Y)-66-lift+(calm?0:Math.round(Math.sin(now/260)*2)),x=Math.round(X);for(let i=0;i<6;i++)R(L,INK,UP,x-6+i,y+i-1,13-i*2,3);for(let i=0;i<5;i++)R(L,i?'#ffcf5a':'#fff3c0',glow(1),x-4+i,y+i,9-i*2,1)}},f.p+''])});
  const to=anim&&hop<1&&s.via||G0,gust=anim&&hop===1&&s.wind?cl(run*1.5,0,1):1,kx0=gust<1?s.via[0]+(G0[0]-s.via[0])*gust:anim?anim.p.k[0]+(to[0]-anim.p.k[0])*hop:G0[0],ky0=gust<1?s.via[1]+(G0[1]-s.via[1])*gust:anim?anim.p.k[1]+(to[1]-anim.p.k[1])*hop:G0[1],kh=gust<1?hz(...s.via)*(1-gust)+hz(...G0)*gust:anim&&hop<1?hz(...anim.p.k)*(1-hop)+hz(...to)*hop:hz(...G0),jump=(anim&&!anim.wait?Math.sin(hop*Math.PI)*30:0)+(gust<1&&s.boing?Math.sin(gust*Math.PI)*34:0)+kh,blow=s.gale&&anim&&gal>0,kx=blow?G0[0]+(s.k[0]-G0[0])*ge:kx0,ky=blow?G0[1]+(s.k[1]-G0[1])*ge:ky0;
  if(blow&&s.off&&gal>.45){if(gal<.98)up.push([kx+ky-.6,()=>{const[X,Y]=at(kx,ky);put(L,KN[q.form][dir],X,Y+drop,1-Math.max(0,gal-.75)*4)}])}
  else if(!(s.over==='dead'&&!anim)){obst.push([kx,ky,.24,1.1]);const sk=HORSES[wear.knight],fl=sk.float?sk.float+Math.sin(now/500)*2:0;{const[X,Y]=at(kx,ky);still.push([KN[q.form][dir],X,Y,jump+fl]);aura(X,Y-jump-fl,now,jump>kh)}up.push([kx+ky+.2,()=>{const[X,Y]=at(kx,ky);blob(L,X,Y-kh,11);if(anim&&!anim.wait&&hop<1)for(let j=3;j>0;j--){const h=hop-j*.1;if(h<=0)continue;const[x2,y2]=at(anim.p.k[0]+(to[0]-anim.p.k[0])*h,anim.p.k[1]+(to[1]-anim.p.k[1])*h);L.a.globalAlpha=.34-j*.08;L.a.drawImage(KG[q.form][dir],Math.round(x2)-25,Math.round(y2-Math.sin(h*Math.PI)*30)-58);L.a.globalAlpha=1}put(L,KN[q.form][dir],X,Y-jump-fl,sk.fade||1);
    if(anim&&anim.wait&&hop<1){const f=Math.cos(hop*Math.PI),h=Math.max(2,Math.abs(Math.round(38*f)));L.a.save();L.m.save();for(const[g,c]of[[L.a,GLASS.a],[L.m,GLASS.m]]){g.translate(Math.round(X)-14,Math.round(Y)-66);g.scale(1,f<0?-1:1);g.drawImage(c,0,-h/2,28,h)}L.a.restore();L.m.restore()}},s.k+''])}
  if(armed&&armed.over!=='dead')armed.e.forEach((f,i)=>{if(f.dead||same(f.p,s.e[i].p))return;const[X,Y]=at(...f.p);up.push([f.p[0]+f.p[1]+.15,()=>{L.a.globalAlpha=.78+.12*Math.sin(now/250);L.a.drawImage(GH[f.t],Math.round(X)-SPR[f.t].cx,Math.round(Y)-SPR[f.t].by);L.a.globalAlpha=1;if(rec)rec.push([GH[f.t],Math.round(X)-SPR[f.t].cx,Math.round(Y)-SPR[f.t].by])},'g'+f.p])});
  if(has('K')&&!q.key){const[a,b]=at(...find('K'));still.push([KEY,a,b,8])}if(has('H')){const p=find('H');if(!q.gone[p]){const[a,b]=at(...p);still.push([GLASS,a,b,4])}}
  still.forEach(m=>mirror(...m));up.sort((a,b)=>a[0]-b[0]);
  const lights=coach&&!anim?coach.steps[coach.i].on():null;
  if(!lights)up.forEach(u=>u[1]());
  else{ // the coach's light: a mask of what stays bright, with its own outline in gold
    const g=HL.g,W=new Set(lights.filter(h=>h.c&&h.tall).map(h=>(h.gh?'g':'')+h.c)),keys=new Set(up.map(u=>u[2]));g.globalCompositeOperation='source-over';g.clearRect(0,0,Ww,Wh);
    const ringm=stamp('focus',56,30,28,15,b=>{for(let i=-2;i<26;i++){const w=(i<12?i+1:24-i)*2;for(let X=-w-4;X<w+4;X++){const inn=X>=-w+4&&X<w-4&&i>1&&i<22;b.rect(inn?'#ff0000':'#00ff00',UP,X,i-12,1,1)}}});
    for(const h of lights)if(h.c&&(!h.tall||h.sq||!keys.has((h.gh?'g':'')+h.c))){const[a,b]=at(...h.c);g.drawImage(ringm.a,a-28,b-15)}
    up.forEach(u=>{rec=[];u[1]();const on=W.has(u[2]);for(const[c,x,y]of rec){if(on)g.drawImage(halo(c),x-2,y-2);else{g.globalCompositeOperation='destination-out';g.drawImage(c,x,y);g.globalCompositeOperation='source-over'}}rec=null})}
  if(cur){const[a,b]=at(...cur),y=b-(foeAt(s,...cur)?58:26)-Math.floor(now/250)%2*2,c=tip?'#7fe0ff':'#ffffff';for(let i=0;i<7;i++)R(L,INK,UP,a-8+i,y+i-1,16-i*2,3);for(let i=0;i<6;i++)R(L,c,glow(1),a-6+i,y+i,12-i*2,1)}
  if(!calm&&has('E')&&F()>.8){const e=at(...exit());mote({x:e[0]+(F()-.5)*28,y:e[1]+(F()-.5)*8,b:-.35,l:50,c:'#ffd97a'})}
  ambient(now);gusts();moths(L,now);moveParts();for(const o of parts)drawPart(L,o);
  return[kx,ky,jump,q]}
const exit=()=>{for(let y=0;y<lv.h;y++){const x=(lv.rows[y]||'').indexOf('E');if(x>=0)return[x,y]}};
const find=c=>{for(let y=0;y<lv.h;y++){const x=(lv.rows[y]||'').indexOf(c);if(x>=0)return[x,y]}};
function blob(L,x,y,r){x=Math.round(x);y=Math.round(y);L.a.globalAlpha=.3;L.a.fillStyle=INK;L.a.fillRect(x-r-2,y-2,r*2+4,5);L.a.fillRect(x-r+1,y-4,r*2-2,9);L.a.fillRect(x-r+5,y-6,r*2-10,13);L.a.globalAlpha=1}
function flame(L,x,y,now,k,pw=1){const t=calm?0:now/90;for(let i=-5;i<=5;i++){const h=pw*(12-Math.abs(i)*1.9)*(.72+.38*Math.sin(t*.8+i*1.7+k*4)+.18*Math.sin(t*1.9+i*3));for(let j=0;j<h;j++){const f=j/h+Math.abs(i)/9;R(L,f<.35?'#fff6cf':f<.65?'#ffd257':f<.95?'#ff9a2e':'#ec5a26',glow(1),x+i,Math.round(y+1-j))}}
  if(!calm&&rnd(now+k)>.9)spark(x+(rnd(now*7+k)-.5)*8,y-8,(rnd(now*3)-.5)*.5,-.5-rnd(now*5)*.5,40,'#ffb347',1)}
function spark(x,y,a,b,l,c,e,g=0,w=1){if(!calm)parts.push({x,y,a,b,l,c,e,g,w})}
function burst(c,cols,v=1,e=0){const[X,Y]=at(...c);for(let i=0;i<34;i++)spark(X+(Math.random()-.5)*16,Y-(v>0?14:0),(Math.random()-.5)*(v>0?3.4:1.4),v>0?-Math.random()*3.2:Math.random(),24+Math.random()*24,cols[i%cols.length],e,e?.02:.15,i%3?2:3)}

// ---- WebGL pipeline, with a plain 2D fallback
let glx=null;
function makeGL(){const gl=cv.getContext('webgl',{antialias:false,alpha:false});if(!gl)return null;
  const prog=f=>{const p=gl.createProgram();for(const[t,c]of[[gl.VERTEX_SHADER,VS],[gl.FRAGMENT_SHADER,f]]){const h=gl.createShader(t);gl.shaderSource(h,c);gl.compileShader(h);if(!gl.getShaderParameter(h,gl.COMPILE_STATUS)&&!gl.isContextLost())throw Error(gl.getShaderInfoLog(h));gl.attachShader(p,h)}gl.bindAttribLocation(p,0,'p');gl.linkProgram(p);const u={};return{p,u:n=>u[n]??(u[n]=gl.getUniformLocation(p,n))}};
  const pl=prog(FL),pb=prog(FB),ps=prog(FS),pg=prog(FG);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);
  gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL,gl.NONE);
  const tex=f=>{const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);for(const[k,v]of[[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE],[gl.TEXTURE_MIN_FILTER,f],[gl.TEXTURE_MAG_FILTER,f]])gl.texParameteri(gl.TEXTURE_2D,k,v);return t};
  const ta=tex(gl.NEAREST),tm=tex(gl.NEAREST),th=tex(gl.NEAREST),fb=[0,1,2,3,4,5].map(()=>({t:tex(gl.LINEAR),f:gl.createFramebuffer(),w:1,h:1}));
  const bind=(n,t)=>{gl.activeTexture(gl.TEXTURE0+n);gl.bindTexture(gl.TEXTURE_2D,t)},go=()=>gl.drawArrays(gl.TRIANGLES,0,3);
  const target=o=>{gl.bindFramebuffer(gl.FRAMEBUFFER,o?o.f:null);gl.viewport(0,0,o?o.w:cv.width,o?o.h:cv.height)};
  return{resize(){bind(0,ta);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,Ww,Wh,0,gl.RGBA,gl.UNSIGNED_BYTE,null);bind(1,tm);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,Ww,Wh,0,gl.RGBA,gl.UNSIGNED_BYTE,null);bind(0,th);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,Ww,Wh,0,gl.RGBA,gl.UNSIGNED_BYTE,null);bind(0,ta);this.back()},
    back(){fb.forEach((o,i)=>{o.w=i===3?Math.ceil(vw/2):i>3?Math.ceil(Ww/8):i?Math.ceil(Ww/2):Ww;o.h=i===3?Math.ceil(vh/2):i>3?Math.ceil(Wh/8):i?Math.ceil(Wh/2):Wh;gl.bindTexture(gl.TEXTURE_2D,o.t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,o.w,o.h,0,gl.RGBA,gl.UNSIGNED_BYTE,null);gl.bindFramebuffer(gl.FRAMEBUFFER,o.f);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,o.t,0)})},
    light(now,[kx,ky,jump,q]){bind(0,ta);gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,gl.RGBA,gl.UNSIGNED_BYTE,A.c);bind(1,tm);gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,gl.RGBA,gl.UNSIGNED_BYTE,A.d);
      const Ls=[],Cs=[],add=(x,y,h,r,c)=>{Ls.push(x,y,h,r);Cs.push(...c)};
      fires.forEach(([x,y],i)=>{const f=lit[i]*(calm?1:.92+.1*Math.sin(now/90+i*2)+.05*Math.sin(now/37+i));add(x,y,1.15,5,LANDS[land].fire.map(v=>v*f))});
      add(kx+.45,ky+.45,1.1+jump/29,3.4,q.form==='r'?[.3,.8,1.4]:q.form==='q'?[1.3,.4,1.2]:[.34,.33,.32]);const e=exit(),r=find('R'),h=find('H'),k=find('K');if(e)add(e[0],e[1],.5,3.2,[.9,.6,.2]);if(r)add(r[0],r[1],.4,2.6,[.2,.65,1.2]);{const w=find('L');if(w&&!q.gone[w])add(w[0],w[1],.4,2.8,[1.2,.85,.25])}{const w=find('Q');if(w)add(w[0],w[1],.4,2.6,[1.1,.35,1])}if(h&&!q.gone[h])add(h[0],h[1],.7,2.4,[.25,.6,.9]);{const T0=find('T');if(T0)add(T0[0],T0[1],.6,2.2,[.15,.75,.55])}for(const w of doors)add(w[0],w[1],.4,2.4,[.6,.25,1.1]);if(k&&!q.key)add(k[0],k[1],.7,2.2,[.9,.6,.2]);
      const n=Math.min(10,Ls.length/4),O=obst.slice(-30);if(coach&&!anim){bind(2,th);gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,gl.RGBA,gl.UNSIGNED_BYTE,HL.c)}target(fb[0]);gl.useProgram(pl.p);gl.uniform1i(pl.u('A'),0);gl.uniform1i(pl.u('M'),1);gl.uniform2f(pl.u('size'),Ww,Wh);gl.uniform2f(pl.u('org'),ox,oy);gl.uniform1i(pl.u('nL'),n);gl.uniform1i(pl.u('nO'),O.length);
      gl.uniform4fv(pl.u('L'),new Float32Array(Ls.slice(0,40)));gl.uniform3fv(pl.u('C'),new Float32Array(Cs.slice(0,30)));if(O.length)gl.uniform4fv(pl.u('O'),new Float32Array(O.flat()));gl.uniform1f(pl.u('t'),calm?0:now/1000);gl.uniform1f(pl.u('land'),land);gl.uniform1f(pl.u('amb'),fx.fade);{const S=SUN[land],m=Math.hypot(...S.d);gl.uniform3fv(pl.u('amC'),S.a);gl.uniform3fv(pl.u('kyC'),S.k);gl.uniform3fv(pl.u('rmC'),S.r);gl.uniform3f(pl.u('kyD'),S.d[0]/m,S.d[1]/m,S.d[2]/m)}const E=e&&at(...e);gl.uniform4f(pl.u('beam'),E?E[0]:0,E?E[1]:0,0,E?1:0);go();
      gl.useProgram(pb.p);gl.uniform1i(pb.u('A'),0);for(const[src,dst,x,y,f]of[[0,1,0,0,1],[1,2,1,0,0],[2,1,0,1,0],[1,4,1,0,0],[4,5,0,1,0]]){bind(0,fb[src].t);target(fb[dst]);gl.uniform2f(pb.u('d'),x/fb[dst].w,y/fb[dst].h);gl.uniform1f(pb.u('first'),f);go()}},
    screen(now,kw){const[a,b]=mid();target(fb[3]);gl.useProgram(pg.p);{const u=pg.u;gl.uniform2f(u('view'),vw,vh);gl.uniform2f(u('cam'),cam.x,cam.y);gl.uniform2f(u('mid'),a,b);gl.uniform1f(u('z'),Z());gl.uniform1f(u('t'),calm?0:now/1000);gl.uniform1f(u('land'),land);go()}
      target(null);gl.useProgram(ps.p);bind(0,fb[0].t);bind(1,fb[1].t);bind(2,fb[3].t);bind(3,fb[5].t);bind(4,th);const u=ps.u;gl.uniform1i(u('K'),2);gl.uniform1i(u('W'),3);gl.uniform1i(u('Q'),4);gl.uniform1f(u('dim'),veilA);gl.uniform1f(u('nud'),nudge);gl.uniform1i(u('A'),0);gl.uniform1i(u('G'),1);gl.uniform2f(u('res'),cv.width,cv.height);gl.uniform2f(u('size'),Ww,Wh);gl.uniform2f(u('cam'),cam.x,cam.y);gl.uniform2f(u('mid'),a,b);gl.uniform2f(u('kn'),kw[0],kw[1]);
      gl.uniform1f(u('z'),Z());gl.uniform1f(u('dpr'),dpr);gl.uniform1f(u('t'),calm?0:now/1000);for(const k of['frz','hurt','win','rip','wipe','fade'])gl.uniform1f(u(k),fx[k]);gl.uniform1f(u('land'),land);const F=[];for(let i=0;i<3;i++){const f=fires[i];if(f){const[x,y]=at(...f);F.push(x,y-26)}else F.push(-9999,-9999)}gl.uniform2fv(u('F'),new Float32Array(F));go()}}}
function flat(){const c=cv.getContext('2d');if(!c)return;const z=Z()*dpr,[a,b]=mid();c.imageSmoothingEnabled=false;c.fillStyle='#120d1c';c.fillRect(0,0,cv.width,cv.height);c.drawImage(A.c,a*dpr-cam.x*z,b*dpr-cam.y*z,Ww*z,Wh*z)}
let before=0,tick=0,info=null,slow=0,avg=16;
function prep(){let n=0;for(let y=0;y<lv.h;y++)for(let x=0;x<lv.w;x++){const c=tile(lv,x,y);if(c===' '||slabs.has(x+','+y+true+c)||tile(lv,x+1,y)!=='c'&&tile(lv,x,y+1)!=='c')continue;slab(x,y,c,true);if(++n>1)return}}
// If a phone still can't keep up, lower the sharpness a step rather than drop frames.
function pace(ms){if(ms>100||document.hidden)return;avg+=(ms-avg)*.04;if(avg>25&&slow<2&&tick>90){slow++;avg=16;tick=0;size()}}
function frame(now){const was=before,dt=Math.min(.033,(now-before)/1000);before=now;requestAnimationFrame(frame);pace(now-was);travel(now);menuTick(now);editTick(now);ignite(now);
  if(mode==='game'&&!anim&&!trip){if(intro&&now>intro){intro=0;welcome()}else if(after&&!intro){after=false;afterTurn()}}if(!anim)prep();spring(dt);botI+=(botT-botI)*(calm?1:Math.min(1,dt*11));
  fx.frz+=((armed?1:0)-fx.frz)*Math.min(1,dt*9);fx.hurt=Math.max(0,fx.hurt-dt*(s.over==='dead'?.35:4));fx.win=Math.max(0,fx.win-dt*.9);if(fx.rip>0){fx.rip+=dt*1.15;if(fx.rip>=1)fx.rip=0}
  if(anim||!info||tick++%(slow>1?3:2)===0){info=drawWorld(now);glx&&glx.light(now,info)}
  if(glx)glx.screen(now,at(info[0],info[1]));else flat();
  drawVeil(now)}
// Launch: darkness, then the torches catch one by one and the rest of the scene follows
function ignite(now){if(!launch)return;const t=(now-launch)/1000;lit=[0,1,2].map(i=>cl((t-.7-i*.5)/.45,0,1));lit.forEach((v,i)=>{if(v>0&&!ignite['f'+i]){ignite['f'+i]=1;const f=fires[i];if(f){const[a,b]=at(...f);for(let k=0;k<16;k++)spark(a+(Math.random()-.5)*10,b-26,(Math.random()-.5)*1.8,-Math.random()*2.2,30+Math.random()*20,'#ffc24d',1,.05)}AU.fx('ignite')}});
  const e=cl((t-1)/2.2,0,1);fx.fade=e*e*(3-2*e);if(t>3.4){launch=0;fx.fade=1;lit=[1,1,1];document.body.classList.remove('launch')}}
function size(){const st=$('stage');vw=st.clientWidth;vh=st.clientHeight;dpr=Math.min([2,1.5,1][slow],devicePixelRatio||1);cv.width=Math.round(vw*dpr);cv.height=Math.round(vh*dpr);if(glx&&Ww)glx.back();if(mode==='menu'&&shopOpen()){topI=$('shead').offsetTop+54;botI=botT=wide()?20:$('shop').offsetHeight+16;return}if(mode==='menu'){topI=$('brand').offsetHeight+$('brand').offsetTop-10;botI=botT=$('mbtn').offsetHeight+(wide()?26:48);return}if(mode==='edit'){topI=$('ehead').offsetTop+$('ehead').offsetHeight+30;botI=botT=$('epan').offsetHeight+22;return}topI=$('top').offsetTop+$('top').offsetHeight+84;botI=botT=$('dock').offsetHeight+18}
cv.addEventListener('webglcontextlost',e=>e.preventDefault());cv.addEventListener('webglcontextrestored',()=>{glx=makeGL();glx&&glx.resize()});
const ro=new ResizeObserver(()=>{if(!lv)return;size();if(cam.manual)keepInView();else home();snap()});
for(const k of['gesturestart','gesturechange'])document.addEventListener(k,e=>e.preventDefault(),{passive:false}); // iPhones ignore the no-zoom viewport
const hot=window.claude?.hot;hot?.snapshot?.(()=>({room:mode==='game'?lvl:keep?keep.room:lvl,acts:mode==='game'?acts:keep?keep.acts:[],game:mode==='game'&&!trial,v:120}));
function boot(d){d=d&&d.v===120?d:{};try{glx=makeGL()}catch(e){console.error(e)}sound(mem.get('sound',0));lvl=lastRoom();
  if(d.game&&ROOMS[d.room]){start(d.room,d.acts||[]);snap()}
  else{if(d.acts&&d.acts.length&&ROOMS[d.room])keep={room:d.room,acts:d.acts};document.body.classList.add('menu');if(!calm){document.body.classList.add('launch');launch=performance.now();fx.fade=0;lit=[0,0,0]}menu()}
  if(location.protocol==='file:')AU.wake();ro.observe($('stage'));requestAnimationFrame(frame)}
const begin=()=>{logo();if(hot?.ready)hot.ready(boot);else boot(hot?.data)};
Promise.race([document.fonts?document.fonts.load('20px "Jersey 10"'):0,new Promise(r=>setTimeout(r,1500))]).then(begin,begin);
