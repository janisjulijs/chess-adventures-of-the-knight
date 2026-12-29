// ---- Level editor. A draft is {id,name,w,h,land,map,foes,proof}; drafts live on the device.
// proof is the list of moves that finished exactly this board, so whoever receives a level can replay it.
const SIDE=[3,12],SIZE0=7,MOST=14;
let mine=mem.get('mine',[]),draft=null,trial=null,past=[],tool={kind:'tile',c:'.'},ecur=null,stroke=null,eicons='';
if(!Array.isArray(mine))mine=[];
const FAM=['.',' ','#','S','E','c','K','G','H','R','Q','P','>v<^','T','Bb','I','M','L','uU'],LABEL={'.':'Floor',' ':'Gap','#':'Wall',S:'Start',E:'Exit',c:'Cracked',K:'Key',G:'Gate',H:'Hourglass',R:'Rook shrine',Q:'Queen shrine',P:'Portal','>v<^':'Wind',T:'Lever',Bb:'Bridge',I:'Ice',M:'Drum',L:'Sun plate',uU:'Block'};
const FOES={p:'Pawn',r:'Rook',b:'Bishop',n:'Rider',q:'Queen',k:'King'};
let turnd={'>v<^':0,Bb:0,uU:0};
const famOf=c=>FAM.find(f=>f.includes(c)),clone=o=>JSON.parse(JSON.stringify(o));
const defOf=d=>({map:d.map,foes:d.foes.map(f=>[f.t,f.p.map(q=>q.join()).join(' ')+(f.p.length>2&&!f.loop?' ~':'')])});
const sigOf=d=>JSON.stringify(defOf(d));
// A floor needs as many objects as its longest side before it can be published. Plain floor, gaps, the start and the exit don't count.
const short=d=>Math.max(0,Math.max(d.w,d.h)-d.foes.length-d.map.join('').replace(/[. SE]/g,'').length),moreOf=d=>`Add ${short(d)} more object${short(d)===1?'':'s'}`;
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

// ---- Editing screen. Two rules: things can be picked up and moved, ground is painted.
const GROUPS={Ground:['.',' ','#','c','I'],Items:['E','K','G','H','R','Q'],Tricks:['P','>v<^','T','Bb','uU','M','L'],Enemies:['p','r','b','n','q','k']};
const TIP={'.':'Plain floor',' ':'Cut holes in the board','#':'Blocks the way',c:'Breaks after one step',I:'You slide across it',E:'The way out',K:'Opens every gate',G:'Shut until you have the key',H:'Lets you skip a turn',R:'Move like a rook, once',Q:'Move like a queen, once',P:'Place two and jump between them','>v<^':'Pushes you one square',T:'Flips every bridge',Bb:'The lever opens and shuts it',uU:'Goes up and down every turn',M:'Bounces you the same leap again',L:'Burns enemies in straight lines',
 fp:'Takes on the diagonal ahead',fr:'Takes in straight lines',fb:'Takes on the diagonals',fn:'Moves like you do',fq:'Hunts you down',fk:'Catch it to win'};
const PAINT='. #cI',thingy=c=>!PAINT.includes(c);
let group='Ground',future=[],chosen=null,routing=false,carry=null,think=null;
const snapOf=d=>clone({w:d.w,h:d.h,map:d.map,foes:d.foes}),sameSnap=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const foeIdx=(d,c)=>d.foes.findIndex(f=>same(f.p[0],c));
const picked=()=>chosen&&chosen.foe>=0?draft.foes[chosen.foe]:null;
function edit(d,again){dropCoach();draft=d;trial=null;if(!again){past=[];future=[];group='Ground';tool={kind:'tile',c:' '}}chosen=null;routing=false;carry=ecur=stroke=null;mode='edit';lvl=-1;land=d.land;muster(land);hist=[];acts=[];anim=armed=look=tip=zap=null;sel=-1;parts=[];T=[];D={};dir=0;gate=0;
  document.body.classList.remove('menu','shop','over','trial');document.body.classList.add('edit');$('win').hidden=$('end').hidden=$('ask').hidden=true;say('');AU.hush(false);[lv,s]=load(defOf(d));palette();panel();size();world();home();snap();ponder()}
function redraw(whole){[lv,s]=load(defOf(draft));if(whole){world();home()}else{things();bkey=''}skey='';panel()}
function keepPast(o){if(sameSnap(o,snapOf(draft)))return false;past.push(o);if(past.length>80)past.shift();future=[];draft.edited=Date.now();store();ponder();panel();return true}
function change(f,whole){const o=snapOf(draft);if(f(draft)===false)return false;if(!stroke)keepPast(o);redraw(whole);return true}
function swap(from,to){if(!from.length)return;to.push(snapOf(draft));const o=from.pop(),whole=o.w!==draft.w||o.h!==draft.h;Object.assign(draft,o);chosen=null;routing=false;draft.edited=Date.now();store();redraw(whole);ponder();AU.fx('tick')}
const unedit=()=>swap(past,future),reedit=()=>swap(future,past);
function unpick(){const was=!!chosen||routing;chosen=null;routing=false;skey='';panel();return was}
const cellAt=(X,Y)=>{const[a,b]=toWorld(X,Y),p=(a-ox)/24,q=(b-oy)/12,x=Math.round((p+q)/2),y=Math.round((q-p)/2);return x>=0&&y>=0&&x<draft.w&&y<draft.h?[x,y]:null};
const isThing=(d,c)=>foeIdx(d,c)>=0||thingy(cell(d,...c));
// The thing under a finger: its square first, then the body of a piece that stands taller than its square
function grabAt(X,Y){const c=cellAt(X,Y);if(c&&isThing(draft,c))return c;if(tool.kind==='tile'&&PAINT.includes(tool.c)&&c)return null;const[wx,wy]=toWorld(X,Y);let best=null;
  for(const q of[...draft.foes.map(f=>f.p[0]),...seek(draft,'S')]){const[a,b]=at(...q);if(Math.abs(wx-a)<11&&wy<b&&wy>b-40&&(!best||q[0]+q[1]>best[0]+best[1]))best=q}return best}
// A new enemy walks at once: the longest clear line it can find, or one leap for a rider
function autoRoute(d,f){f.p.length=1;f.loop=false;if(f.t==='q')return;const[x,y]=f.p[0],free=q=>'.cI'.includes(cell(d,...q))&&foeIdx(d,q)<0;let best=[];
  for(const[a,b]of f.t==='n'?L8:f.t==='b'?DIA:ORT){const r=[],k='rb'.includes(f.t)?2:1;let e=f.p[0];for(let i=1;i<=(k===2||f.t==='n'?1:2);i++){const q=[x+a*k*i,y+b*k*i];if(!walks(d,f.t,e,q)||!free(q))break;r.push(q);e=q}
    if(!r.length&&k===2){const q=[x+a,y+b];if(walks(d,f.t,[x,y],q)&&free(q))r.push(q)}const len=r.length?Math.max(...r.map(q=>Math.hypot(q[0]-x,q[1]-y))):0;if(r.length&&(!best.length||len>best.len+.1)){best=r;best.len=len}}
  f.p.push(...best.map(q=>[...q]))}
function putFoe(d,c,t,shape){const g=cell(d,...c);if(g==='#'||g==='G'||g==='S'||foeIdx(d,c)>=0)return false;if(g===' '||shut(g))put1(d,...c,'.');if(t==='k')d.foes=d.foes.filter(q=>q.t!=='k');if(d.foes.length>=MOST){say(`${MOST} enemies at most`,1800);return false}
  const f={t,p:[[...c]],loop:false};if(shape){f.p=shape.p.map(q=>[q[0]-shape.p[0][0]+c[0],q[1]-shape.p[0][1]+c[1]]);f.loop=shape.loop}d.foes.push(f);tidy(d);if(!shape||shape.p.length>1&&f.p.length<2)autoRoute(d,f);return true}
function putTile(d,c,t){if(isThing(d,c)&&foeIdx(d,c)<0&&cell(d,...c)!==t)return false;return foeIdx(d,c)>=0&&'S#G'.includes(t)?false:lay1(d,...c,t)}
const choose=c=>{const i=foeIdx(draft,c);chosen=i>=0?{foe:i,at:c}:isThing(draft,c)?{foe:-1,at:c}:null;routing=false;skey='';panel()};
function editTap(X,Y){const g=routing?null:grabAt(X,Y),c=g||cellAt(X,Y);if(!c){unpick();return}useTool(c)}
function useTool(c){
  if(routing){routeTo(c);return}
  if(isThing(draft,c)){if(chosen&&same(chosen.at,c)){unpick();return}choose(c);AU.fx('tick');return}   // tap a thing: choose it
  if(tool.kind==='foe'){if(change(d=>putFoe(d,c,tool.c))){choose(c);AU.fx('land')}else say('No room here',1500);return}
  if(PAINT.includes(tool.c)){const t=cell(draft,...c)===tool.c?'.':tool.c;chosen=null;if(change(d=>lay1(d,...c,t)))AU.fx('tick');return}   // tap again: back to floor
  if(change(d=>putTile(d,c,tool.c))){choose(c);AU.fx('land')}}
function routeTo(c){const f=picked();if(!f){unpick();return}const end=f.p[f.p.length-1],n=f.p.length;
  if(n>2&&same(c,f.p[0])&&walks(draft,f.t,end,c)){change(()=>{f.loop=true});AU.fx('item');unpick();return}
  if(n>1&&same(c,end)){change(()=>{f.p.pop()});AU.fx('tick');return}
  if(n<MOST&&!f.loop&&walks(draft,f.t,end,c)&&foeIdx(draft,c)<0){change(()=>{f.p.push(c)});AU.fx('tick');return}
  unpick()}
// Carrying a thing: it snaps from square to square under the finger, and off the board means gone
function lift(kind,t,shape,from){const old=snapOf(draft),base=clone(old);if(from){if(kind==='foe')base.foes.splice(foeIdx(draft,from),1);else put1(base,...from,'.')}carry={kind,t,shape,old,base,last:from?from+'':'',fixed:t==='S'&&kind==='tile'};chosen=null;routing=false}
function carryTo(X,Y){const c=cellAt(X,Y),k=c?c+'':'';if(k===carry.last)return;if(!c){if(carry.fixed)return;carry.last=k;Object.assign(draft,clone(carry.base));ecur=null;redraw();return}
  const d=clone(carry.base);if(carry.kind==='foe'?!putFoe(d,c,carry.t,carry.shape):!putTile(d,c,carry.t))return;carry.last=k;Object.assign(draft,d);ecur=c;redraw();AU.fx('tick')}
function drop(cancel){const o=carry;carry=null;ecur=null;if(cancel)Object.assign(draft,o.old);redraw();if(!cancel){keepPast(o.old);if(o.last)choose(o.last.split(',').map(Number))}$('eghost').hidden=true;AU.fx(o.last?'land':'fall')}
// One finger: move a thing, draw a route, or paint. Two fingers always move and zoom the board.
function editDrag(X,Y){if(carry){carryTo(X,Y);return true}
  if(!ges.paint){if(Math.hypot(X-ges.sx,Y-ges.sy)<8)return true;
    if(routing){ges.paint=true;stroke={old:snapOf(draft),X:ges.sx,Y:ges.sy,route:true}}
    else{const g=grabAt(ges.sx,ges.sy);if(g){const i=foeIdx(draft,g);ges.paint=true;i>=0?lift('foe',draft.foes[i].t,clone(draft.foes[i]),g):lift('tile',cell(draft,...g),null,g);carryTo(X,Y);return true}
      if(tool.kind!=='tile'||!PAINT.includes(tool.c))return false;const c=cellAt(ges.sx,ges.sy);if(!c)return false;ges.paint=true;chosen=null;stroke={old:snapOf(draft),X:ges.sx,Y:ges.sy,t:cell(draft,...c)===tool.c?'.':tool.c}}}
  const n=Math.max(1,Math.ceil(Math.hypot(X-stroke.X,Y-stroke.Y)/10));for(let i=0;i<=n;i++){const c=cellAt(stroke.X+(X-stroke.X)*i/n,stroke.Y+(Y-stroke.Y)*i/n);if(!c)continue;
    if(stroke.route){const f=picked(),e=f&&f.p[f.p.length-1];if(f&&!f.loop&&f.p.length<MOST&&!same(e,c)&&foeIdx(draft,c)<0&&!f.p.some(q=>same(q,c))&&walks(draft,f.t,e,c)){change(()=>{f.p.push(c)});AU.fx('tick')}}
    else if(!'SE'.includes(cell(draft,...c))&&change(d=>lay1(d,...c,stroke.t)))AU.fx('tick')}stroke.X=X;stroke.Y=Y;return true}
function editEnd(cancel){if(carry){drop(cancel);return}if(!stroke)return;const o=stroke.old;stroke=null;if(cancel){Object.assign(draft,o);redraw()}else keepPast(o)}
// Drawn on the board: empty squares, routes, and what the chosen enemy attacks or where it may walk next
function editMarks(L,trail){const E=stamp('cellgap',48,24,24,12,b=>{for(let i=2;i<22;i++){const w=half(i)-4;if(i%6<4){b.rect('#b9a4e6',glow(.75),-w,i-12,3,1);b.rect('#b9a4e6',glow(.75),w-3,i-12,3,1)}}}),me=picked();
  for(let y=0;y<draft.h;y++)for(let x=0;x<draft.w;x++)if(cell(draft,x,y)===' ')lay(L,E,...at(x,y));
  if(me&&!routing&&!carry){const f=s.e[chosen.foe],red=stamp('edred',48,24,24,12,b=>{b.al=140;dia(b,0,0,'#e8304f',UP,2);b.al=255;ring(b,0,0,'#ff5a70',glow(.8),2,2)});if(f)for(const q of attacks(lv,s,f))lay(L,red,...at(...q))}
  if(!carry||carry.kind==='foe')draft.foes.forEach(f=>{if(me&&f!==me)return;for(let j=1;j<f.p.length;j++)trail(f.p[j-1],f.p[j],true);if(f.loop)trail(f.p[f.p.length-1],f.p[0],true)});
  if(chosen)ring(L,...at(...chosen.at),'#ffffff',glow(1),0,3);
  if(me&&routing&&!me.loop&&me.p.length<MOST){const e=me.p[me.p.length-1];for(let y=0;y<draft.h;y++)for(let x=0;x<draft.w;x++){const q=[x,y];if(walks(draft,me.t,e,q)&&(foeIdx(draft,q)<0||me.p.length>2&&same(me.p[0],q)))mark(L,{q})}}
  if(ecur)ring(L,...at(...ecur),'#7fe0ff',glow(1),0,3)}
function tileIcon(c){const W=60,H=74,mk=()=>canvas(W,H),L={c:mk(),d:mk()};L.a=L.c.getContext('2d');L.m=L.d.getContext('2d');const a=30,b=48;
  if(c!==' '&&c!=='b'){const q=new Buf(a-24,b-12,48,36);tileArt(q,a,b,0,c==='#'?1:0,c,9.7,true);q.done();L.a.drawImage(q.a,q.x,q.y)}
  if(c===' ')for(let i=0;i<24;i++){const w=half(i);if(i%4<2){L.a.fillStyle='#d9ccf5';L.a.fillRect(a-w,b-12+i,5,1);L.a.fillRect(a+w-5,b-12+i,5,1)}}
  if(c==='b')for(let i=0;i<24;i++){const w=half(i);if(i%4<2){L.a.fillStyle='#5ff0c0';L.a.fillRect(a-w,b-12+i,3,1);L.a.fillRect(a+w-3,b-12+i,3,1)}}
  if(c==='#')L.a.drawImage(PIL.c,a-24,b-32);if(c==='S')put(L,KN.n[0],a,b);if(c==='K')put(L,KEY,a,b-3);if(c==='H')put(L,GLASS,a,b-3);if(c==='T')put(L,LEVER[0],a,b-3);if(c==='M')put(L,DRUM[0],a,b);if(c==='U')lay(L,block(11),a,b);if(c==='L')sunArt(L,a,b,true);
  if(c==='G')for(const[i,j]of[[0,-7],[-11,-1],[11,-1],[0,5]])for(const[o,q,w]of[[-2,INK,6],[-1,'#c9c2d6',2],[1,'#8d85a0',2]]){L.a.fillStyle=q;L.a.fillRect(a+i+o,b+j-26,w,27);if(q!==INK){L.a.fillStyle='#ffe2a0';L.a.fillRect(a+i+o,b+j-26,w,3)}}
  const y0='SG'.includes(c)?0:'#KHTMU'.includes(c)?14:28,o=canvas(W,H-y0-4);o.getContext('2d').drawImage(L.c,0,-y0);return o.toDataURL()}
const ICO={};const icoOf=c=>ICO[land+wear.board+wear.knight+c]??=tileIcon(c),foeIco=t=>ICO[land+'f'+t]??=armyOf(land).s[t].icon();
function palette(){$('etabs').innerHTML=Object.keys(GROUPS).map(g=>`<button role="tab" data-g="${g}" aria-selected="${g===group}">${g}</button>`).join('');const L=GROUPS[group],foe=group==='Enemies',p=$('epal');p.style.setProperty('--n',Math.ceil(L.length/2));p.style.setProperty('--m',L.length);
  p.innerHTML=L.map(f=>{const c=foe?f:f[turnd[f]||0];return`<button data-c="${c}" aria-pressed="${tool.c===c&&(tool.kind==='foe')===foe}"><img alt="" draggable="false" src="${foe?foeIco(c):icoOf(c)}"><b>${foe?FOES[f]:LABEL[f]}</b></button>`}).join('')}
const tipNow=()=>{const f=picked();if(routing)return f&&f.p.length>2?'Tap the start to make a loop':'Tap or draw its path';if(chosen){if(f)return TIP['f'+f.t];const c=cell(draft,...chosen.at);return c==='S'?'Drag the knight to move him':TIP[famOf(c)]}return TIP[tool.kind==='foe'?'f'+tool.c:famOf(tool.c)]};
function panel(){$('enm').textContent=draft.name;$('eundo').disabled=!past.length;$('eredo').disabled=!future.length;$('etip').textContent=tipNow();const w=missing(draft),t=think;$('ewin').textContent=w||(proven(draft)?short(draft)?moreOf(draft):'Finished':!t?'':t.par?`Can be won in ${t.par}`:t.par===0?"Can't be won":t.lost?'':'Checking');$('ewin').dataset.k=w||proven(draft)&&short(draft)||t&&t.par===0&&!proven(draft)?'bad':proven(draft)||t&&t.par?'good':'';
  $('esub').classList.toggle('locked',!proven(draft)||short(draft)>0);$('esub').textContent='Publish';bubble()}
// The little menu over a chosen thing
function bubble(){const b=$('ebub'),f=picked(),c=chosen&&!f?cell(draft,...chosen.at):'';const K=!chosen||carry?[]:routing?[['done','Done']]:f?[...(f.t==='q'?[]:[['route','Route']]),['del','Remove']]:c==='S'?[]:[...(famOf(c).length>1?[['turn','>v<^'.includes(c)?'Turn':'Flip']]:[]),['del','Remove']];
  const k=K.join();b.hidden=!K.length;if(b.dataset.k!==k){b.dataset.k=k;b.innerHTML=K.map(([i,n])=>`<button class="act ${i==='del'?'':'go'}" data-a="${i}">${n}</button>`).join('')}}
$('ebub').onclick=e=>{const b=e.target.closest('button');if(!b)return;const a=b.dataset.a,c=chosen.at,f=picked();AU.fx('tick');
  if(a==='done'){unpick();return}if(a==='route'){routing=true;if(f.p.length>1)change(()=>{f.p.length=1;f.loop=false});skey='';panel();return}
  if(a==='turn'){const o=cell(draft,...c),F1=famOf(o),n=F1[(F1.indexOf(o)+1)%F1.length];turnd[F1]=F1.indexOf(n);if(tool.c===o)tool.c=n;change(d=>{put1(d,...c,n);tidy(d)});palette();return}
  chosen=null;change(d=>{if(f)d.foes.splice(d.foes.indexOf(f),1);else put1(d,...c,'.')});AU.fx('take')};
// Every frame: keep the little menu above its thing, and think a little about whether the level can be won
function editTick(now){if(mode!=='edit')return;const b=$('ebub');if(!b.hidden&&chosen){const[x,y]=toScreen(...at(...chosen.at)),z=Z(),w=b.offsetWidth,h=b.offsetHeight,tall=chosen.foe>=0?62:34,up=y-tall*z-h-6,top=up<topI-24?y+20*z:up;b.style.transform=`translate(${Math.round(cl(x-w/2,8,vw-w-8))}px,${Math.round(top)}px)`}
  const t=think;if(!t||t.par!==undefined||t.lost||now<t.at||ptr.size)return;const end=performance.now()+(slow?3:5);try{while(performance.now()<end){const r=t.run.next();if(r.done){if(r.value===null)t.lost=true;else t.par=r.value;panel();break}}}catch{t.lost=true}}
function ponder(){think=missing(draft)?null:{at:performance.now()+400,run:search(draft)};if($('ewin'))panel()}
// The same search as solve(), cut into small bites: turns needed, 0 if it can't be won, null if it is too big to tell
function* search(d){const[lv,s]=load(defOf(d));let Q=[s],n=0,i=0;const seen=new Set([keyOf(s)]);while(Q.length){n++;const N=[];for(const s of Q){const A=moves(lv,s);if(s.glass>0)A.push('wait');for(const a of A){const m=step(lv,s,a);if(m.over==='win')return n;if(m.over==='dead')continue;const k=keyOf(m);if(!seen.has(k)){seen.add(k);N.push(m)}}if(++i%8===0)yield;if(seen.size>40000)return null}Q=N}return 0}
// Palette: tap to choose, or pull a piece straight onto the board
const setTool=c=>{const foe=group==='Enemies';tool={kind:foe?'foe':'tile',c};chosen=null;routing=false;skey='';palette();panel()};
let pull=null;
$('epal').onpointerdown=e=>{const b=e.target.closest('button');if(!b||pull)return;const was=tool.c===b.dataset.c&&!chosen;let c=b.dataset.c;pull={id:e.pointerId,x:e.clientX,y:e.clientY,on:false,was};setTool(c);AU.fx('tick');try{$('epal').setPointerCapture(e.pointerId)}catch{}};
$('epal').onpointermove=e=>{if(!pull||e.pointerId!==pull.id)return;const X=e.clientX,Y=e.clientY;if(!pull.on){if(Math.hypot(X-pull.x,Y-pull.y)<10)return;pull.on=true;lift(tool.kind,tool.c,null,null);$('eghost').src=tool.kind==='foe'?foeIco(tool.c):icoOf(tool.c)}
  const over=Y>=$('epan').getBoundingClientRect().top,c=!over&&cellAt(X,Y);if(over){if(carry.last){carry.last='';Object.assign(draft,clone(carry.base));ecur=null;redraw()}}else carryTo(X,Y);const g=$('eghost');g.hidden=!!c;g.style.transform=`translate(${Math.round(X-32)}px,${Math.round(Y-60)}px)`};
const letGo=e=>{if(!pull||e.pointerId!==pull.id)return;const p=pull;pull=null;if(p.on)drop(e.type==='pointercancel');else if(p.was&&tool.kind==='tile'){const f=famOf(tool.c);if(f.length>1){turnd[f]=(f.indexOf(tool.c)+1)%f.length;setTool(f[turnd[f]])}}};
$('epal').onpointerup=letGo;$('epal').onpointercancel=letGo;$('epal').onclick=e=>{const b=e.target.closest('button');if(b&&e.detail===0)setTool(b.dataset.c)};
$('etabs').onclick=e=>{const b=e.target.closest('button');if(!b)return;group=b.dataset.g;const f=GROUPS[group][0];setTool(group==='Enemies'?f:f[turnd[f]||0]);AU.fx('tick')};
$('eundo').onclick=unedit;$('eredo').onclick=reedit;
$('eback').onclick=()=>leaveEdit();const leaveEdit=()=>go(()=>{menu();openMine()});
function missing(d){if(!seek(d,'E').length&&!d.foes.some(f=>f.t==='k'))return'Add an exit or a king';if(seek(d,'P').length===1)return'Portals need two';if(seek(d,'G').length&&!seek(d,'K').length&&!seek(d,'E').length&&!d.foes.some(f=>f.t==='k'))return'Add a key';return''}
function tryOut(d){const m=missing(d);if(m){say(m,2200);AU.fx('tick');return}go(()=>{trial={d,def:{...defOf(d),par:0}};start(-1)})}
$('eplay').onclick=()=>{unpick();tryOut(draft)};$('enm').onclick=()=>$('eset').click();
$('esub').onclick=()=>{if(!proven(draft)){say('Finish it first',2000);AU.fx('tick');return}const d=draft;submit(d,()=>{if(mode==='edit'&&draft===d)go(()=>{menu();openMine();say2('Published!')});else say2('Published!')})};
// What a server will receive
const parcel=d=>({v:2,name:d.name,land:d.land,w:d.w,h:d.h,...defOf(d),turns:d.proof.turns,moves:d.proof.moves});
function finished(){if(trial.web){tell2(true);return}const d=trial.d,sig=JSON.stringify({map:trial.def.map,foes:trial.def.foes});if(sig!==sigOf(d)||!proves(trial.def,acts))return;if(!proven(d)||s.turn<d.proof.turns){d.proof={sig,turns:s.turn,moves:clone(acts)};store()}}
const endText=()=>{const w=trial.web,o=!w&&online(trial.d);$('wn').textContent=w?w.mine&&trial.from==='mine'?'My floors':'More floors':o?'Published':'Publish';$('wn').disabled=o;$('ww').textContent=w?'Main menu':o?'My floors':'Edit'};
$('wl').onclick=()=>{const f=trial&&trial.web;if(f)like(f,()=>{if(trial&&trial.web===f)heart($('wl'),f)})};
function trialWin(){const w=$('win'),d=trial.d;$('wt').innerHTML=[...(trial.web?'Floor cleared!':'Finished!')].map((c,i)=>`<i style="animation-delay:${(calm?0:.5+i*.045).toFixed(2)}s">${c===' '?'&nbsp;':c}</i>`).join('');$('wt').setAttribute('aria-label',trial.web?'Floor cleared!':'Finished!');$('wk').src=picture('knight',wear.knight);
  $('wc').innerHTML=`<li class="on neu" style="animation-delay:.9s"><b>${s.turn}</b><span>${s.turn===1?'turn':'turns'}</span></li>`+(trial.web?`<li class="${s.turn<=trial.web.turns?'on neu':'on'}" style="animation-delay:1.1s"><b>${trial.web.turns}</b><span>maker's best</span></li>`:'');$('purse').hidden=true;$('conf').innerHTML='';if(trial.web){const f=trial.web;beat[f.id]=1;mem.set('beat',beat);$('wl').hidden=f.mine;heart($('wl'),f)}else $('wl').hidden=true;w.classList.toggle('four',!$('wl').hidden);endText();w.style.animationDelay=(calm?0:.35)+'s';w.hidden=true;void w.offsetWidth;w.hidden=false}

// ---- My levels, and the sheet that sets name, size and look
// Two parts: what you are still making, and what is published. Published floors can be played, copied or deleted.
let posted=null;
const asDraft=f=>({id:Date.now().toString(36)+Math.floor(F()*1e4).toString(36),name:next1(f.name),w:f.w,h:f.h,land:f.land,map:[...f.map],foes:f.foes.map(([t,q])=>{const far=q.endsWith(' ~'),p=q.replace(' ~','').split(' ').map(c=>c.split(',').map(Number));return{t,p,loop:p.length>2&&!far}}),edited:Date.now()});
const asWeb=d=>({id:d.web,name:d.name,by:who?who.name:'you',w:d.w,h:d.h,land:d.land,...defOf(d),turns:d.proof?d.proof.turns:0,moves:d.proof?d.proof.moves:[],mine:true});
const inUse=n=>[...mine,...(posted||[])].some(q=>q.name.toLowerCase()===n.toLowerCase());
function next1(name){const b=name.replace(/ \d+$/,'');let n=2,o;do o=b.slice(0,23-(n+'').length).trim()+' '+n++;while(inUse(o));return o}
function openMine(){drawMine();if(!$('mine').open)$('mine').showModal();if(who&&!posted)ask('/floors?sort=mine&all=1').then(q=>{posted=take(q.floors,true);if($('mine').open)drawMine()}).catch(()=>{})}
function drawMine(){const l=$('mlist'),top=l.scrollTop,h=t=>{const e=document.createElement('h3');e.textContent=t;return e};l.innerHTML='';const P=posted||[],on=[...P,...mine.filter(d=>d.web&&!P.some(q=>q.id===d.web)).map(asWeb)],add=document.createElement('button');
  add.dataset.new=1;add.innerHTML='<b class="plus">+</b><b>New</b>';if(on.length)l.append(h('Not published'));l.append(add);
  for(const d of mine.filter(d=>!d.web).sort((a,b)=>(b.edited||0)-(a.edited||0))){const b=document.createElement('button');b.dataset.id=d.id;b.innerHTML=`<img alt="" src="${thumb(defOf(d),d.land)}"><b></b><span>${proven(d)?'Finished':'Draft'}</span>`;b.querySelector('b').textContent=d.name;l.append(b)}
  if(on.length)l.append(h('Published'),...on.map(f=>{const b=card(f);delete b.dataset.id;b.dataset.web=f.id;return b}));l.shown=on;l.scrollTop=top}
$('mlist').onclick=e=>{const b=e.target.closest('button');if(!b)return;AU.fx('tick');if(b.dataset.new){sheet(null);return}if(b.dataset.web){seeFloor($('mlist').shown.find(f=>f.id===b.dataset.web),'mine');return}const d=mine.find(q=>q.id===b.dataset.id);$('mine').close();go(()=>edit(d))};
$('mmine').onclick=openMine;
let form=null;
// Names for new floors: two words that fit the game, and not one that is already published
const WORDS=['Silent Frozen Broken Hidden Golden Crimson Hollow Midnight Crooked Forgotten Sunken Burning Velvet Ivory Ebony Marble Rusty Lonely Sleepy Winding Shattered Secret Misty Moonlit Ancient Twisted Wandering Stubborn Clever Hungry Restless Lucky Dusty Gilded Haunted Whispering Quiet Sly Narrow Checkered Royal Copper Silver Amber Scarlet Starlit Stormy Thorny Icy Echoing Endless Tiny Fallen Floating Tilted Bold Patient Cursed Enchanted Emerald','Gambit Knight Rook Bishop Pawn Queen King Castle Tower Gate Stairway Hall Vault Cellar Courtyard Maze Bridge Passage Chamber Corridor Garden Throne Crown Lantern Torch Key Lever Portal Hourglass Mirror Shrine Drum Leap Fork Pin Check Endgame Opening Riddle Trap Detour Shortcut Escape Waltz Crossing Spiral Keep Dungeon Library Attic Balcony Moat Drawbridge Clock Bell Chessboard Stable Horseshoe Saddle Gallop'].map(w=>w.split(' '));
const any=L=>L[Math.floor(Math.random()*L.length)];
function names(n){const o=[];for(let i=0;i<99&&o.length<n;i++){const q=any(WORDS[0])+' '+any(WORDS[1]);if(!inUse(q)&&!o.includes(q))o.push(q)}return o}
// Shows a name at once and swaps it if the server says it is taken
function deal(box){const L=names(8);box.value=L[0];ask('/names?n='+encodeURIComponent(L.join('|'))).then(q=>{const free=L.find(n=>!q.used.includes(n));if(box.value===L[0]&&free)box.value=free}).catch(()=>{});return L[0]}
function sheet(d){form=d?{d,name:d.name,w:d.w,h:d.h,land:d.land}:{d:null,name:'',w:SIZE0,h:SIZE0,land:0};
  $('ftitle').textContent=d?'Setup':'New floor';if(d)$('fname').value=form.name;else form.name=deal($('fname'));$('fgo').textContent=d?'Done':'Create';$('fdel').hidden=$('fcopy').hidden=!d;$('fdel').textContent='Delete';
  $('flook').innerHTML=LANDS.map((l,i)=>`<button type="button" data-l="${i}"><i style="background:linear-gradient(135deg,${l.lite} 50%,${l.dark} 50%)"></i>${l.name}</button>`).join('');fill();$('sheet').showModal();$('fgo').focus()}
function fill(){for(const k of['w','h']){$('f'+k).textContent=form[k];$('f'+k+'0').disabled=form[k]<=SIDE[0];$('f'+k+'1').disabled=form[k]>=SIDE[1]}for(const b of $('flook').children)b.setAttribute('aria-pressed',+b.dataset.l===form.land)}
for(const k of['w','h'])for(const v of[0,1])$('f'+k+v).onclick=()=>{form[k]=cl(form[k]+(v?1:-1),...SIDE);fill();AU.fx('tick')};
$('flook').onclick=e=>{const b=e.target.closest('button');if(b){form.land=+b.dataset.l;fill();AU.fx('tick')}};
$('fdice').onclick=()=>{AU.fx('tick');deal($('fname'))};
$('fgo').onclick=e=>{e.preventDefault();const f=form,name=$('fname').value.replace(/\s+/g,' ').trim().slice(0,24)||f.name;$('sheet').close();
  if(!f.d){const d=fresh(name,f.w,f.h,f.land);d.edited=Date.now();mine=[...mine,d];store();$('mine').close();go(()=>edit(d));return}
  const d=f.d;d.name=name;const look1=d.land!==f.land;d.land=f.land;if(look1){land=d.land;muster(land);palette()}
  if(f.w!==d.w||f.h!==d.h){change(q=>resize(q,f.w,f.h),true)}else{store();redraw(look1)}};
$('fdel').onclick=()=>{if($('fdel').textContent!=='Sure?'){$('fdel').textContent='Sure?';return}mine=mine.filter(q=>q!==form.d);store();$('sheet').close();leaveEdit()};
$('fcopy').onclick=()=>{const c=clone(form.d);c.id=Date.now().toString(36);c.name=next1(c.name);c.edited=Date.now();delete c.ready;delete c.web;mine=[...mine,c];store();$('sheet').close();go(()=>edit(c))};
$('eset').onclick=()=>{unpick();sheet(draft)};
function editKey(e){const k=e.key;if(k.startsWith('Arrow')){e.preventDefault();ecur=ecur||[...s.k];const v={ArrowRight:[1,0],ArrowLeft:[-1,0],ArrowDown:[0,1],ArrowUp:[0,-1]}[k];ecur=[cl(ecur[0]+v[0],0,draft.w-1),cl(ecur[1]+v[1],0,draft.h-1)];skey=''}else if(k==='Enter'&&ecur&&e.target.tagName!=='BUTTON')useTool(ecur);else if(k==='z'||k==='u')unedit();else if(k==='y')reedit();else if(k==='Escape')unpick()}
