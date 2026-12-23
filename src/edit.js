// ---- Level editor. A draft is {id,name,w,h,land,map,foes,proof}; drafts live on the device.
// proof is the list of moves that finished exactly this board, so whoever receives a level can replay it.
const SIDE=[3,12],SIZE0=7,MOST=14;
let mine=mem.get('mine',[]),draft=null,trial=null,past=[],tool={kind:'tile',c:'.'},pickd=-1,ecur=null,stroke=null,eicons='';
if(!Array.isArray(mine))mine=[];
const FAM=['.',' ','#','S','E','c','K','G','H','R','Q','P','>v<^','T','Bb','I','M','L','uU'],LABEL={'.':'Floor',' ':'Gap','#':'Wall',S:'Start',E:'Exit',c:'Cracked',K:'Key',G:'Gate',H:'Hourglass',R:'Rook shrine',Q:'Queen shrine',P:'Portal','>v<^':'Wind',T:'Lever',Bb:'Bridge',I:'Ice',M:'Drum',L:'Sun plate',uU:'Block'};
const FOES={p:'Pawn',r:'Rook',b:'Bishop',n:'Rider',q:'Queen',k:'King'};
let turnd={'>v<^':0,Bb:0,uU:0};
const famOf=c=>FAM.find(f=>f.includes(c)),clone=o=>JSON.parse(JSON.stringify(o));
const defOf=d=>({map:d.map,foes:d.foes.map(f=>[f.t,f.p.map(q=>q.join()).join(' ')+(f.p.length>2&&!f.loop?' ~':'')])});
const sigOf=d=>JSON.stringify(defOf(d));
const proven=d=>!!d.proof&&d.proof.sig===sigOf(d);
const ready=d=>proven(d)&&d.ready===d.proof.sig;
const store=()=>{mem.set('mine',mine);if(JSON.stringify(mem.get('mine',null))!==JSON.stringify(mine))say('Storage is full',0)};
const cell=(d,x,y)=>(d.map[y]||'')[x]||' ';
const put1=(d,x,y,c)=>{d.map[y]=d.map[y].slice(0,x)+c+d.map[y].slice(x+1)};
const seek=(d,c)=>{const o=[];d.map.forEach((r,y)=>[...r].forEach((q,x)=>{if(q===c)o.push([x,y])}));return o};
const shut=c=>' #GbUS'.includes(c);           // no enemy can begin here
// Can this enemy walk from a to b in one turn?
function walks(d,t,a,b){const dx=b[0]-a[0],dy=b[1]-a[1],X=Math.abs(dx),Y=Math.abs(dy),n=Math.max(X,Y),no=(x,y)=>x<0||y<0||x>=d.w||y>=d.h||' #'.includes(cell(d,x,y));
  if(!n||t==='q'||no(...b))return false;if(t==='n')return X*Y===2;if(t==='p')return X+Y===1;if(t==='k')return n===1;
  if(t==='r'?X&&Y:X!==Y)return false;for(let i=1;i<n;i++)if(no(a[0]+Math.sign(dx)*i,a[1]+Math.sign(dy)*i))return false;return true}
// After any change: enemies without ground go, and routes end where the way is blocked
function tidy(d){d.foes=d.foes.filter(f=>f.p[0][0]<d.w&&f.p[0][1]<d.h&&!shut(cell(d,...f.p[0])));
  for(const f of d.foes){for(let i=1;i<f.p.length;i++)if(!walks(d,f.t,f.p[i-1],f.p[i])){f.p.length=i;f.loop=false;break}if(f.loop&&!walks(d,f.t,f.p[f.p.length-1],f.p[0]))f.loop=false}}
function lay1(d,x,y,c){const old=cell(d,x,y);if(old===c)return false;if(old==='S'){say('The knight starts here',1500);return false}
  if('SEK'.includes(c))for(const q of seek(d,c))put1(d,...q,'.');
  if(c==='P'){const o=seek(d,'P');if(o.length>1)put1(d,...o[0],'.')}
  put1(d,x,y,c);tidy(d);return true}
function resize(d,w,h){const k=seek(d,'S')[0],e=seek(d,'E')[0],m=[],corner=e&&e[0]===d.w-1&&e[1]===d.h-1;for(let y=0;y<h;y++){let r='';for(let x=0;x<w;x++)r+=x<d.w&&y<d.h?cell(d,x,y):'.';m.push(r)}
  d.map=m;d.w=w;d.h=h;if(corner&&cell(d,w-1,h-1)==='.'){for(const q of seek(d,'E'))put1(d,...q,'.');put1(d,w-1,h-1,'E')}if(k&&!seek(d,'S').length)put1(d,Math.min(k[0],w-1),Math.min(k[1],h-1),'S');
  if(e&&!seek(d,'E').length){let q=[Math.min(e[0],w-1),Math.min(e[1],h-1)];if(cell(d,...q)==='S')q=q[0]?[q[0]-1,q[1]]:[q[0]+1,q[1]];put1(d,...q,'E')}tidy(d)}
function fresh(name,w,h,land){const m=[];for(let y=0;y<h;y++)m.push('.'.repeat(w));const d={id:Date.now().toString(36)+Math.floor(F()*1e4).toString(36),name,w,h,land,map:m,foes:[]};put1(d,0,0,'S');put1(d,w-1,h-1,'E');return d}

// ---- Editing screen
function edit(d,again){dropCoach();draft=d;trial=null;if(!again){past=[];tool={kind:'tile',c:'.'}}pickd=-1;ecur=stroke=null;mode='edit';lvl=-1;land=d.land;muster(land);hist=[];acts=[];anim=armed=look=tip=zap=null;sel=-1;parts=[];T=[];D={};dir=0;gate=0;
  document.body.classList.remove('menu','shop','over','trial');document.body.classList.add('edit');$('win').hidden=$('end').hidden=$('ask').hidden=true;say('');AU.hush(false);[lv,s]=load(defOf(d));palette();panel();size();world();home();snap()}
function redraw(whole){[lv,s]=load(defOf(draft));if(whole){world();home()}else{things();bkey=''}skey='';panel()}
function keepPast(o){past.push(o);if(past.length>80)past.shift()}
function change(f,whole){const o=clone({w:draft.w,h:draft.h,map:draft.map,foes:draft.foes});if(f(draft)===false)return false;if(!stroke)keepPast(o);else if(!stroke.old)stroke.old=o;draft.edited=Date.now();store();redraw(whole);return true}
function unedit(){if(!past.length)return;const o=past.pop(),whole=o.w!==draft.w||o.h!==draft.h;Object.assign(draft,clone(o));pickd=-1;store();redraw(whole);AU.fx('tick')}
const cellAt=(X,Y)=>{const[a,b]=toWorld(X,Y),p=(a-ox)/24,q=(b-oy)/12,x=Math.round((p+q)/2),y=Math.round((q-p)/2);return x>=0&&y>=0&&x<draft.w&&y<draft.h?[x,y]:null};
function editTap(X,Y){const c=cellAt(X,Y);if(!c){if(pickd>=0){pickd=-1;skey='';panel()}return}useTool(c)}
function useTool(c){
  if(tool.kind==='tile'){let t=tool.c;const old=cell(draft,...c),f=famOf(t);if(f.length>1&&f.includes(old)&&(old===t)){t=f[(f.indexOf(old)+1)%f.length];turnd[f]=f.indexOf(t);tool.c=t;palette()}   // tap again to turn it
    if(change(d=>lay1(d,...c,t)))AU.fx('tick');return}
  const at0=draft.foes.findIndex(f=>same(f.p[0],c)),f=draft.foes[pickd];
  if(f){const end=f.p[f.p.length-1];
    if(f.p.length>2&&!f.loop&&same(c,f.p[0])&&walks(draft,f.t,end,c)){change(d=>{d.foes[pickd].loop=true});pickd=-1;skey='';panel();AU.fx('item');return}
    if(!f.loop&&at0<0&&f.p.length<MOST&&walks(draft,f.t,end,c)){change(d=>{d.foes[pickd].p.push(c)});AU.fx('tick');return}
    if(at0===pickd){pickd=-1;skey='';panel();return}}
  if(at0>=0){pickd=at0;skey='';panel();AU.fx('tick');return}
  if(f){pickd=-1;skey='';panel();return}
  if(shut(cell(draft,...c))){say(cell(draft,...c)==='S'?'The knight starts here':'No room here',1500);return}
  if(draft.foes.length>=MOST&&tool.c!=='k'){say(`${MOST} enemies at most`,1800);return}
  change(d=>{if(tool.c==='k')d.foes=d.foes.filter(q=>q.t!=='k');d.foes.push({t:tool.c,p:[c]})});pickd=tool.c==='q'?-1:draft.foes.length-1;skey='';panel();AU.fx('land')}
// Drag with one finger paints tiles; two fingers move and zoom the board
function editDrag(X,Y){if(tool.kind!=='tile'||'SEK'.includes(tool.c))return false;if(!ges.paint){if(Math.hypot(X-ges.sx,Y-ges.sy)<8)return true;ges.paint=true;stroke={old:null,X:ges.sx,Y:ges.sy}}
  const n=Math.max(1,Math.ceil(Math.hypot(X-stroke.X,Y-stroke.Y)/10));for(let i=0;i<=n;i++){const c=cellAt(stroke.X+(X-stroke.X)*i/n,stroke.Y+(Y-stroke.Y)*i/n);if(c&&cell(draft,...c)!=='S'&&change(d=>lay1(d,...c,tool.c)))AU.fx('tick')}stroke.X=X;stroke.Y=Y;return true}
function editEnd(cancel){if(!stroke)return;const o=stroke.old;stroke=null;if(o){if(cancel){Object.assign(draft,o);store();redraw()}else keepPast(o)}panel()}
// Drawn on the board: empty cells, every enemy's route, and where the chosen enemy can walk next
function editMarks(L,trail){const E=stamp('cellgap',48,24,24,12,b=>{for(let i=2;i<22;i++){const w=half(i)-4;if(i%6<4){b.rect('#b9a4e6',glow(.75),-w,i-12,3,1);b.rect('#b9a4e6',glow(.75),w-3,i-12,3,1)}}});
  for(let y=0;y<draft.h;y++)for(let x=0;x<draft.w;x++)if(cell(draft,x,y)===' ')lay(L,E,...at(x,y));
  draft.foes.forEach((f,i)=>{if(pickd>=0&&i!==pickd)return;for(let j=1;j<f.p.length;j++)trail(f.p[j-1],f.p[j],true);if(f.loop)trail(f.p[f.p.length-1],f.p[0],true)});
  const f=draft.foes[pickd];if(f){ring(L,...at(...f.p[0]),'#ffffff',glow(1),0,3);if(!f.loop&&f.p.length<MOST){const e=f.p[f.p.length-1];for(let y=0;y<draft.h;y++)for(let x=0;x<draft.w;x++)if(walks(draft,f.t,e,[x,y])&&(!draft.foes.some(q=>same(q.p[0],[x,y]))||f.p.length>2&&same(f.p[0],[x,y])))mark(L,{q:[x,y]})}}
  if(ecur)ring(L,...at(...ecur),'#7fe0ff',glow(1),0,3)}
function tileIcon(c){const W=60,H=74,mk=()=>canvas(W,H),L={c:mk(),d:mk()};L.a=L.c.getContext('2d');L.m=L.d.getContext('2d');const a=30,b=48;
  if(c!==' '&&c!=='b'){const q=new Buf(a-24,b-12,48,36);tileArt(q,a,b,0,c==='#'?1:0,c,9.7,true);q.done();L.a.drawImage(q.a,q.x,q.y)}
  if(c===' ')for(let i=0;i<24;i++){const w=half(i);if(i%4<2){L.a.fillStyle='#d9ccf5';L.a.fillRect(a-w,b-12+i,5,1);L.a.fillRect(a+w-5,b-12+i,5,1)}}
  if(c==='b')for(let i=0;i<24;i++){const w=half(i);if(i%4<2){L.a.fillStyle='#5ff0c0';L.a.fillRect(a-w,b-12+i,3,1);L.a.fillRect(a+w-3,b-12+i,3,1)}}
  if(c==='#')L.a.drawImage(PIL.c,a-24,b-32);if(c==='S')put(L,KN.n[0],a,b);if(c==='K')put(L,KEY,a,b-3);if(c==='H')put(L,GLASS,a,b-3);if(c==='T')put(L,LEVER[0],a,b-3);if(c==='M')put(L,DRUM[0],a,b);if(c==='U')lay(L,block(11),a,b);if(c==='L')sunArt(L,a,b,true);
  if(c==='G')for(const[i,j]of[[0,-7],[-11,-1],[11,-1],[0,5]])for(const[o,q,w]of[[-2,INK,6],[-1,'#c9c2d6',2],[1,'#8d85a0',2]]){L.a.fillStyle=q;L.a.fillRect(a+i+o,b+j-26,w,27);if(q!==INK){L.a.fillStyle='#ffe2a0';L.a.fillRect(a+i+o,b+j-26,w,3)}}
  const y0='SG'.includes(c)?0:'#KHTMU'.includes(c)?14:28,o=canvas(W,H-y0-4);o.getContext('2d').drawImage(L.c,0,-y0);return o.toDataURL()}
const ICO={};const icoOf=c=>ICO[land+wear.board+wear.knight+c]??=tileIcon(c),foeIco=t=>ICO[land+'f'+t]??=armyOf(land).s[t].icon();
function palette(){const tl=tool.kind==='tile';$('etiles').setAttribute('aria-selected',tl);$('efoes').setAttribute('aria-selected',!tl);const x=$('epal').scrollLeft;
  $('epal').innerHTML=tl?FAM.map(f=>{const c=f[turnd[f]||0];return`<button data-c="${c}" aria-pressed="${tool.c===c}"><img alt="" src="${icoOf(c)}"><b>${LABEL[f]}</b></button>`}).join(''):Object.entries(FOES).map(([t,n])=>`<button data-c="${t}" aria-pressed="${tool.c===t}"><img alt="" src="${foeIco(t)}"><b>${n}</b></button>`).join('');
  $('epal').classList.toggle('foes',!tl);$('epal').scrollLeft=x}
function panel(){$('enm').textContent=draft.name;$('eundo').disabled=!past.length;const on=draft.foes[pickd];$('erow').hidden=!!on;$('eroute').hidden=!on;if(on)$('ert').textContent=on.loop?'Walks in a loop':on.p.length>=MOST?'Route is full':'Tap where it walks';
  $('esub').classList.toggle('locked',!proven(draft));$('esub').textContent=ready(draft)?'Ready':'Submit'}
$('epal').onclick=e=>{const b=e.target.closest('button');if(!b)return;let c=b.dataset.c;if(tool.kind==='tile'){const f=famOf(c);if(tool.c===c&&f.length>1){turnd[f]=(f.indexOf(c)+1)%f.length;c=f[turnd[f]]}}tool.c=c;pickd=-1;skey='';palette();panel();AU.fx('tick')};
const tabTo=k=>{tool=k==='tile'?{kind:k,c:'.'}:{kind:k,c:'p'};pickd=-1;skey='';$('epal').scrollLeft=0;palette();panel();AU.fx('tick')};
$('etiles').onclick=()=>tabTo('tile');$('efoes').onclick=()=>tabTo('foe');$('eundo').onclick=unedit;
$('edone').onclick=()=>{pickd=-1;skey='';panel()};$('edrop').onclick=()=>{const i=pickd;pickd=-1;change(d=>{d.foes.splice(i,1)});AU.fx('take')};$('eclear').onclick=()=>{change(d=>{const f=d.foes[pickd];if(f.p.length<2)return false;f.p.length=1;f.loop=false});AU.fx('tick')};
$('eback').onclick=()=>leaveEdit();const leaveEdit=()=>go(()=>{menu();openMine()});
function missing(d){if(!seek(d,'E').length&&!d.foes.some(f=>f.t==='k'))return'Add an exit or a king';if(seek(d,'P').length===1)return'Portals need two';if(seek(d,'G').length&&!seek(d,'K').length&&!seek(d,'E').length&&!d.foes.some(f=>f.t==='k'))return'Add a key';return''}
function tryOut(d){const m=missing(d);if(m){say(m,2200);AU.fx('tick');return}go(()=>{trial={d,def:{...defOf(d),par:0}};start(-1)})}
$('eplay').onclick=()=>{pickd=-1;tryOut(draft)};
$('esub').onclick=()=>{if(!proven(draft)){say('Finish it first',2000);AU.fx('tick');return}submit(draft);panel()};
// The server comes later. Until then a finished level is only marked as ready to send.
function submit(d){d.ready=d.proof.sig;store();say('Saved. Online levels open later',3200);AU.fx('item')}
// What a server will receive
const parcel=d=>({v:1,name:d.name,land:d.land,w:d.w,h:d.h,...defOf(d),turns:d.proof.turns,moves:d.proof.moves});
function finished(){const d=trial.d,sig=JSON.stringify({map:trial.def.map,foes:trial.def.foes});if(sig!==sigOf(d)||!proves(trial.def,acts))return;if(!proven(d)||s.turn<d.proof.turns){d.proof={sig,turns:s.turn,moves:clone(acts)};store()}}
function trialWin(){const w=$('win'),d=trial.d;$('wt').innerHTML=[...'Finished!'].map((c,i)=>`<i style="animation-delay:${(calm?0:.5+i*.045).toFixed(2)}s">${c}</i>`).join('');$('wt').setAttribute('aria-label','Finished!');$('wk').src=picture('knight',wear.knight);
  $('wc').innerHTML=`<li class="on neu" style="animation-delay:.9s"><b>${s.turn}</b><span>${s.turn===1?'turn':'turns'}</span></li>`;$('purse').hidden=true;$('conf').innerHTML='';$('wn').textContent=ready(d)?'Ready':'Submit';$('wn').disabled=ready(d);$('ww').textContent='Edit';w.style.animationDelay=(calm?0:.35)+'s';w.hidden=true;void w.offsetWidth;w.hidden=false}

// ---- My levels, and the sheet that sets name, size and look
function openMine(){$('mlist').innerHTML=`<button data-new="1"><b class="plus">+</b><b>New</b></button>`;for(const d of[...mine].sort((a,b)=>(b.edited||0)-(a.edited||0))){const b=document.createElement('button');b.dataset.id=d.id;b.innerHTML=`<img alt="" src="${thumb(defOf(d),d.land)}"><b></b><span class="${ready(d)?'gold':''}">${ready(d)?'Ready':proven(d)?'Finished':'Draft'}</span>`;b.querySelector('b').textContent=d.name;$('mlist').append(b)}
  if(!$('mine').open)$('mine').showModal()}
$('mlist').onclick=e=>{const b=e.target.closest('button');if(!b)return;AU.fx('tick');if(b.dataset.new){sheet(null);return}const d=mine.find(q=>q.id===b.dataset.id);$('mine').close();go(()=>edit(d))};
$('mmine').onclick=openMine;
let form=null;
function sheet(d){let n=mine.length+1;while(mine.some(q=>q.name===`Level ${n}`))n++;form=d?{d,name:d.name,w:d.w,h:d.h,land:d.land}:{d:null,name:`Level ${n}`,w:SIZE0,h:SIZE0,land:0};
  $('ftitle').textContent=d?'Setup':'New level';$('fname').value=form.name;$('fgo').textContent=d?'Done':'Create';$('fdel').hidden=$('fcopy').hidden=!d;$('fdel').textContent='Delete';
  $('flook').innerHTML=LANDS.map((l,i)=>`<button type="button" data-l="${i}"><i style="background:linear-gradient(135deg,${l.lite} 50%,${l.dark} 50%)"></i>${l.name}</button>`).join('');fill();$('sheet').showModal();$('fgo').focus()}
function fill(){for(const k of['w','h']){$('f'+k).textContent=form[k];$('f'+k+'0').disabled=form[k]<=SIDE[0];$('f'+k+'1').disabled=form[k]>=SIDE[1]}for(const b of $('flook').children)b.setAttribute('aria-pressed',+b.dataset.l===form.land)}
for(const k of['w','h'])for(const v of[0,1])$('f'+k+v).onclick=()=>{form[k]=cl(form[k]+(v?1:-1),...SIDE);fill();AU.fx('tick')};
$('flook').onclick=e=>{const b=e.target.closest('button');if(b){form.land=+b.dataset.l;fill();AU.fx('tick')}};
$('fgo').onclick=e=>{e.preventDefault();const f=form,name=$('fname').value.replace(/\s+/g,' ').trim().slice(0,24)||f.name;$('sheet').close();
  if(!f.d){const d=fresh(name,f.w,f.h,f.land);d.edited=Date.now();mine=[...mine,d];store();$('mine').close();go(()=>edit(d));return}
  const d=f.d;d.name=name;const look1=d.land!==f.land;d.land=f.land;if(look1){land=d.land;muster(land);palette()}
  if(f.w!==d.w||f.h!==d.h){pickd=-1;change(q=>resize(q,f.w,f.h),true)}else{store();redraw(look1)}};
$('fdel').onclick=()=>{if($('fdel').textContent!=='Sure?'){$('fdel').textContent='Sure?';return}mine=mine.filter(q=>q!==form.d);store();$('sheet').close();leaveEdit()};
$('fcopy').onclick=()=>{const c=clone(form.d);c.id=Date.now().toString(36);c.name=(c.name.slice(0,19)+' copy');c.edited=Date.now();delete c.ready;mine=[...mine,c];store();$('sheet').close();go(()=>edit(c))};
$('eset').onclick=()=>{pickd=-1;skey='';panel();sheet(draft)};
function editKey(e){const k=e.key;if(k.startsWith('Arrow')){e.preventDefault();ecur=ecur||[...s.k];const v={ArrowRight:[1,0],ArrowLeft:[-1,0],ArrowDown:[0,1],ArrowUp:[0,-1]}[k];ecur=[cl(ecur[0]+v[0],0,draft.w-1),cl(ecur[1]+v[1],0,draft.h-1)];skey=''}else if(k==='Enter'&&ecur&&e.target.tagName!=='BUTTON')useTool(ecur);else if(k==='z'||k==='u')unedit()}
