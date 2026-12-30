// ---- Coach: dims the screen, lights up the thing being explained, and waits for you to do it.
// A step has holes to light (cells or HUD elements) and either waits for a tap on Next, a move, or a button press.
const taught=new Set(mem.get('taught',[]));
let coach=null,after=false,intro=0,veilA=0,nudge=0;
// A lesson counts as seen the moment it appears, so leaving halfway never brings it back.
// The Tutorial button replays the basics once, without forgetting anything.
const learn=id=>{again.delete(id);if(!taught.has(id)){taught.add(id);mem.set('taught',[...taught])}},again=new Set(),known=id=>taught.has(id)&&!again.has(id);
for(const i in won)if(ROOMS[i]){const m=ROOMS[i].map.join(''),f=ROOMS[i].foes.map(q=>q[0]),L=[...'brnqk'].filter(t=>f.includes(t)); // floors already cleared need no lessons
  if(+i===0)L.push('first');else if(+i>0)L.push('enemies','take');for(const[c,ids]of[['H',['H','glass','now']],['K',['K','gates']],['c',['c']],['R',['R','stride']],['P',['P']],['T',['T']],['I',['I']],['M',['M']],['L',['L']],['Q',['Q','stride2']]])if(m.includes(c))L.push(...ids);if(ROOMS[i].storm)L.push('gale','gale1');if(/[<>v^]/.test(m))L.push('W');if(/[uU]/.test(m))L.push('U');L.forEach(id=>taught.has(id)||learn(id))}
const cells=ch=>{const o=[];for(let y=0;y<lv.h;y++)for(let x=0;x<lv.w;x++)if(ch.includes(tile(lv,x,y))&&!s.gone[x+','+y])o.push({c:[x,y],tall:{H:.95,K:.62,G:s.key?0:.6,u:s.beat?.4:0,U:s.beat?0:.4,M:.4}[tile(lv,x,y)]||0});return o};
const foes=t=>s.e.filter(f=>!f.dead&&(!t||f.t===t)),me=()=>({c:s.k,tall:1});
const reach=f=>[{c:f.p,tall:1},...attacks(lv,s,f).filter(q=>!'#'.includes(tile(lv,...q))).map(c=>({c}))];
const safe=()=>T.filter(t=>!t.bad).map(t=>t.q),asHoles=a=>a.map(c=>({c,sq:1,tall:foeAt(s,...c)?1:0}));
const FOE={b:'Bishop',r:'Rook',q:'Queen hunts you',k:'Take the king',n:'Rider leaps like you'};
const LESSON={
first:()=>[
 {h:'You',on:()=>[me()]},
 {h:'Leap in an L',on:()=>[me(),...asHoles(safe())],move:safe,trail:1},
 {h:'Jump over anything',on:()=>[me(),...asHoles(safe())],move:safe},
 {h:'Reach the stairs',on:()=>cells('E')},
 {h:'Fewer turns, more coins',on:()=>[{el:'count'}]}],
enemies:()=>[
 {h:'They move after you',on:()=>foes().map(f=>({c:f.p,tall:1}))},
 {h:'Avoid red',on:()=>reach(s.e[1])},
 {h:'Its next step',on:()=>[{c:s.e[1].p,tall:1},{c:s.e[1].path[(s.e[1].i+1)%s.e[1].path.length]}]},
 {h:'Your turn',on:()=>[me(),...asHoles(safe())],move:safe},
 {h:'Red moved too',on:()=>reach(foes()[0])}],
H:()=>[{h:'Hourglass',on:()=>cells('H')}],
K:()=>[{h:'Key',on:()=>cells('K')},{h:'Gates',on:()=>cells('G')}],
c:()=>[{h:'Breaks behind you',on:()=>cells('c')}],
R:()=>[{h:'Rook shrine',on:()=>cells('R')}],
P:()=>[{h:'Portals',on:()=>cells('P')}],
W:()=>[{h:'Wind',on:()=>cells('<>v^')}],
M:()=>[{h:'Bouncy',on:()=>cells('M')}],
L:()=>[{h:'Sun plate',on:()=>cells('L')},{h:'Burns straight lines',on:()=>{const c=cells('L')[0].c,o=[{c}];for(const[a,b]of ORT)for(let i=1;i<20;i++){const q=[c[0]+a*i,c[1]+b*i];if(solid(lv,s,...q))break;o.push({c:q,tall:foeAt(s,...q)?1:0})}return o}}],
Q:()=>[{h:'Queen shrine',on:()=>cells('Q')}],
stride2:()=>[{h:'Move like a queen',on:()=>[me(),...asHoles(safe())],move:safe,skip:()=>!safe().length}],
I:()=>[{h:'Slippery',on:()=>cells('I')}],
U:()=>[{h:'Blocks go up and down',on:()=>cells('uU')},{h:'Safe on top',on:()=>cells('U')}],
T:()=>[{h:'Lever',on:()=>cells('T')},{h:'Moves the bridges',on:()=>cells('Bb')}],
glass:()=>[
 {h:'Tap to look ahead',on:()=>[{el:'slot-glass'}],press:['slot-glass'],done:()=>!!armed},
 {h:'Not safe here',on:()=>[me()],skip:()=>!armed||armed.over!=='dead',end:()=>{armed=null;ui()}},
 {h:'Where they go next',on:()=>[me(),...armed.e.filter((f,i)=>!f.dead&&!same(f.p,s.e[i].p)).map(f=>({c:f.p,tall:1,gh:1}))],skip:()=>!armed||armed.over==='dead'},
 {h:'Wait or not',on:()=>[{el:'ask'}],press:['turnit','keep'],done:()=>!armed,skip:()=>!armed}],
now:()=>[
 {h:'Use it now',on:()=>[me(),{el:'slot-glass'}],press:['slot-glass'],done:()=>!!armed},
 {h:'Where they go next',on:()=>[me(),...armed.e.filter((f,i)=>!f.dead&&!same(f.p,s.e[i].p)).map(f=>({c:f.p,tall:1,gh:1}))],skip:()=>!armed||armed.over==='dead'},
 {h:'Wait a turn',on:()=>[{el:'turnit'}],press:['turnit'],done:()=>!armed}],
gates:()=>[{h:'Gates open',on:()=>cells('G')}],
stride:()=>[{h:'Move like a rook',on:()=>[me(),...asHoles(safe())],move:safe,skip:()=>!safe().length}],
gale:()=>[
 {h:'Blizzard',on:()=>[{el:'gale'}]},
 {h:`Every ${lv.storm.every} turns it pushes everyone`,on:()=>[me(),...foes().map(f=>({c:f.p,tall:1}))]},
 {h:'Walls stop you. Open edges do not!',on:()=>{const d=galeAt(lv,s.turn+1),o=[];for(let y=0;y<lv.h;y++)for(let x=0;x<lv.w;x++)if(!solid(lv,s,x,y)&&tile(lv,x+d[0],y+d[1])===' ')o.push({c:[x,y]});return o.length?o:[me()]}}],
gale1:()=>[{h:'The wind blows after this move',on:()=>[me(),{el:'gale'}]}],
take:()=>{const t=T.find(t=>!t.bad&&foeAt(s,...t.q));return[{h:'Take it',on:()=>[me(),{c:t.q,tall:1,sq:1}]}]}};
function lessons(ids,then){ids=ids.filter(i=>!known(i));if(!ids.length){then&&then();return}
  ids.forEach(learn);coach={ids,then,i:-1,steps:ids.flatMap(i=>FOE[i]?[{h:FOE[i],on:()=>reach(foes(i)[0]),id:i}]:LESSON[i]().map(q=>({...q,id:i})))};step1()}
function step1(){const c=coach,p=c.steps[c.i];p&&p.end&&p.end();do c.i++;while(c.steps[c.i]&&c.steps[c.i].skip&&c.steps[c.i].skip());
  const q=c.steps[c.i];if(!q||s.over){stopCoach();return}
  c.turn=s.turn;c.t0=performance.now();c.ready=false;say('');const act=q.move||q.press;$('ch').textContent=q.h;$('cnext').hidden=!!act;
  $('cnext').textContent=c.i===c.steps.length-1?'OK':'Next';$('cdots').innerHTML=c.steps.length>1?c.steps.map((_,i)=>`<i class="${i<=c.i?'on':''}"></i>`).join(''):'';
  $('coach').hidden=false;$('veil').hidden=false;$('coach').classList.remove('in');void $('coach').offsetWidth;$('coach').classList.add('in');frameCells(q);AU.fx('tick');if(!act)$('cnext').focus({preventScroll:true})}
function stopCoach(){if(!coach)return;const c=coach;coach=null;$('coach').hidden=true;if(c.then)c.then()}
function dropCoach(){coach=null;$('coach').hidden=true;$('veil').hidden=true;veilA=0;dimHud(null)}
function frameCells(q){const h=q.on().filter(o=>o.c);if(!h.length)return;const[a,b]=mid(),z=Math.exp(cam.tz),P=h.map(o=>at(...o.c)),off=P.some(([x,y])=>Math.abs(x-cam.tx)*z>vw/2-20||(y-cam.ty)*z+b<topI||(y-cam.ty)*z+b>vh-botT);
  if(off){const xs=P.map(p=>p[0]),ys=P.map(p=>p[1]);[cam.tx,cam.ty]=hold((Math.min(...xs)+Math.max(...xs))/2,(Math.min(...ys)+Math.max(...ys))/2,z)}}
const toScreen=(x,y)=>{const[a,b]=mid(),z=Z();return[(x-cam.x)*z+a,(y-cam.y)*z+b]};
// Runs when a turn has fully played out
function afterTurn(){if(s.over||coach||trial)return;const q=[];
  if(s.glass&&!known('glass'))q.push('glass');
  else if(s.glass&&lvl===2&&!known('now')){const r=solve(lv,s,8000);if(r&&r.first==='wait')q.push('now')}
  if(lv.storm&&galeIn(lv,s)===1&&!known('gale1')){lessons(['gale1']);return}
  if(s.key&&has('G'))q.push('gates');if(s.form==='r')q.push('stride');if(s.form==='q')q.push('stride2');
  if(!q.some(i=>!known(i))&&lvl>0&&known('enemies')&&T.some(t=>!t.bad&&foeAt(s,...t.q)))q.push('take');
  lessons(q)}
function welcome(){if(trial)return;const q=[];if(lvl===0)q.push('first');else{if(!known('enemies')&&lvl===1)q.push('enemies');
    for(const t of'brnqk')if(foes(t).length)q.push(t);for(const c of'KHcRPTIMQL')if(has(c))q.push(c);if('<>v^'.split('').some(has))q.push('W');if(lv.blocks)q.push('U');if(lv.storm)q.push('gale')}
  lessons(q)}
function box(h){if(h.el){const e=$(h.el);if(!e||e.hidden)return null;const r=e.getBoundingClientRect();return[r.left-8,r.top-8,r.right+8,r.bottom+8]}
  const[x,y]=toScreen(...at(...h.c)),z=Z();return[x-26*z,y-(h.tall?46*z*h.tall:13*z),x+26*z,y+(h.tall&&!h.sq?8:14)*z]}
// The board is dimmed by the renderer; the buttons around it are dimmed here
const HUD=['plaque','count','ask','bar','slot-glass','slot-key','slot-rook','slot-queen','centre','say','turnit','keep'];let hudk='';
function dimHud(els){const k=els?els.join()+'|':'';if(k===hudk)return;hudk=k;for(const id of HUD){const e=$(id);if(!e)continue;const lit=els&&els.includes(id);e.classList.toggle('lit',!!lit);e.classList.toggle('dim',!!els&&!lit&&!els.some(i=>$(i)&&(e.contains($(i))||$(i).contains(e))))}}
function drawVeil(now){const v=$('veil');
  if(coach&&!anim){const q=coach.steps[coach.i];if(q.move&&s.turn>coach.turn||q.press&&q.done()){step1()}}
  const on=coach&&!anim;veilA+=((on?1:0)-veilA)*(calm?1:.16);if(veilA<.02&&!coach){veilA=0;dimHud(null);if(!v.hidden)v.hidden=true;return}
  const d=Math.min(2,devicePixelRatio||1);if(v.width!==Math.round(vw*d)||v.height!==Math.round(vh*d)){v.width=Math.round(vw*d);v.height=Math.round(vh*d)}
  const g=v.getContext('2d');g.setTransform(d,0,0,d,0,0);g.clearRect(0,0,vw,vh);
  if(!on){$('coach').style.opacity=0;return}
  const q=coach.steps[coach.i],H=q.on(),k=calm?1:Math.min(1,(now-coach.t0)/380),e=1-(1-k)**3;nudge*=.9;dimHud(H.filter(h=>h.el).map(h=>h.el));
  // Keep clear of everything that is lit on the board, and point at one thing: the lit thing nearest the note
  const P=H.map(box).filter(Boolean),B=P.reduce((m,b)=>[Math.min(m[0],b[0]),Math.min(m[1],b[1]),Math.max(m[2],b[2]),Math.max(m[3],b[3])],[1e9,1e9,-1e9,-1e9]);
  if(q.trail){const t=safe()[0];if(t){const[x0,y0]=s.k,dx=t[0]-x0,dy=t[1]-y0,L=Math.abs(dx)>1?[[x0,y0],[x0+dx,y0],[t[0],t[1]]]:[[x0,y0],[x0,y0+dy],[t[0],t[1]]],P=L.map(c=>toScreen(...at(...c)));
      g.globalAlpha=e;for(const[w,c]of[[11,'#160d1c'],[5,'#ffe9a8']]){g.lineWidth=w;g.strokeStyle=c;g.setLineDash(w>8?[]:[12,8]);g.lineDashOffset=-now/28;g.beginPath();P.forEach((p,i)=>i?g.lineTo(...p):g.moveTo(...p));g.stroke()}g.setLineDash([]);
      const lab=(a,b,n,k)=>{const x=(a[0]+b[0])/2+k*20,y=(a[1]+b[1])/2-(n==='2'?18:-12);g.fillStyle='#160d1c';g.fillRect(x-13,y-14,26,28);g.fillStyle='#ffcf5a';g.fillRect(x-10,y-11,20,22);g.fillStyle='#2a1804';g.font='26px "Jersey 10",sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(n,x+.5,y+1)};const k=Math.sign(P[1][0]-P[0][0])||1;lab(P[0],P[1],'2',k);lab(P[1],P[2],'1',k)}}
  // the note hangs off whatever is lit
  const n=$('coach'),w=n.offsetWidth,h=n.offsetHeight,below=vh-B[3]>h+26,above=B[1]>h+26,side=below&&(!above||B[1]<vh*.5)?1:above?-1:0;
  let tg=P[0];for(const b of P)if(side>=0?b[3]>tg[3]+6:b[1]<tg[1]-6)tg=b;const cx=cl((tg[0]+tg[2])/2,30,vw-30);
  const x=cl(cx-w/2,12,vw-w-12),y=side>0?B[3]+13:side<0?B[1]-h-13:vh-h-14;n.style.transform=`translate(${Math.round(x)}px,${Math.round(y)}px)`;n.style.opacity=e;n.style.setProperty('--ax',cl(cx-x,18,w-18)+'px');n.dataset.side=side;coach.ready=true}
$('veil').onpointerup=e=>{if(!coach||anim||!coach.ready||performance.now()-coach.t0<220)return;const q=coach.steps[coach.i],X=e.clientX,Y=e.clientY;
  if(q.move){let best=null,bd=32*Z();for(const c of q.move()){const[a,b]=toScreen(...at(...c)),d=Math.hypot(X-a,(Y-b)*1.6);if(d<bd){bd=d;best=c}}if(best)act(best);else nudge=1}
  else if(q.press){const id=q.press.find(i=>{const r=$(i).getBoundingClientRect();return X>r.left-8&&X<r.right+8&&Y>r.top-8&&Y<r.bottom+8});if(id)$(id).click();else nudge=1}
  else step1()};
$('cnext').onclick=()=>coach&&step1();$('cskip').onclick=()=>{if(!coach)return;armed=null;stopCoach();ui()};
