// ---- Rules engine. No drawing here, so it can also run in Node for solving levels. ----
const L8=[[1,2],[2,1],[2,-1],[1,-2],[-1,-2],[-2,-1],[-2,1],[-1,2]];
const ORT=[[1,0],[-1,0],[0,1],[0,-1]], DIA=[[1,1],[1,-1],[-1,1],[-1,-1]], ALL=[...ORT,...DIA];
const same=(a,b)=>a[0]===b[0]&&a[1]===b[1];
// A route is "x,y x,y ..." and loops; a trailing ~ means walk back the same way.
function route(s){const pp=s.endsWith('~');const p=s.replace('~','').trim().split(' ').map(q=>q.split(',').map(Number));
  return pp?[...p,...p.slice(1,-1).reverse()]:p}
function load(def){
  const lv={name:def.name,hint:def.hint,par:def.par,rows:def.map,h:def.map.length,w:Math.max(...def.map.map(r=>r.length)),king:false,ice:/[IM]/.test(def.map.join('')),blocks:/[uU]/.test(def.map.join('')),storm:def.storm||null};
  let k;def.map.forEach((r,y)=>[...r].forEach((c,x)=>{if(c==='S')k=[x,y]}));
  const e=def.foes.map(([t,s])=>{const path=route(s);if(t==='k')lv.king=true;return{t,path,i:0,p:path[0],dead:false}});
  return[lv,{k,e,key:false,open:false,gone:{},flip:false,beat:false,glass:0,form:'n',turn:0,over:null,n:def.storm?def.storm.every*def.storm.dirs.length:0}];
}
const tile=(lv,x,y)=>(lv.rows[y]||'')[x]||' ';
function solid(lv,s,x,y){ // true when nothing can stand here
  const c=tile(lv,x,y);return c===' '||c==='#'||(c==='G'&&!s.key)||(c==='B'&&s.flip)||(c==='b'&&!s.flip)||(c==='u'&&s.beat)||(c==='U'&&!s.beat)||!!(c==='c'&&s.gone[x+','+y])}
const foeAt=(s,x,y)=>s.e.find(f=>!f.dead&&f.p[0]===x&&f.p[1]===y);
function face(f){ // pawns look where they walk next
  const n=f.path[(f.i+1)%f.path.length];return[Math.sign(n[0]-f.p[0]),Math.sign(n[1]-f.p[1])]}
function attacks(lv,s,f){ // squares this enemy can capture on; the knight never blocks a line
  const out=[],[x,y]=f.p;
  if(f.t==='p'){const[a,b]=face(f);for(const d of[1,-1])out.push(a?[x+a,y+d]:[x+d,y+b])}
  else if(f.t==='k')for(const[a,b]of ALL)out.push([x+a,y+b]);
  else if(f.t==='n')for(const[a,b]of L8)out.push([x+a,y+b]);
  else for(const[a,b]of f.t==='r'?ORT:f.t==='b'?DIA:ALL)for(let i=1;i<20;i++){const X=x+a*i,Y=y+b*i;
    if(solid(lv,s,X,Y))break;out.push([X,Y]);if(foeAt(s,X,Y))break}
  return out.filter(q=>!solid(lv,s,q[0],q[1]))}
function danger(lv,s){const m={};for(const f of s.e)if(!f.dead)for(const q of attacks(lv,s,f))(m[q]=m[q]||[]).push(f);return m}
function moves(lv,s){if(s.over)return[];const[x,y]=s.k;
  if(s.form==='n')return L8.map(([a,b])=>[x+a,y+b]).filter(q=>!solid(lv,s,q[0],q[1]));
  const out=[];for(const[a,b]of s.form==='q'?ALL:ORT)for(let i=1;i<20;i++){const q=[x+a*i,y+b*i];if(solid(lv,s,q[0],q[1]))break;out.push(q);if(foeAt(s,q[0],q[1]))break}
  return out}
const twin=(lv,p)=>{for(let y=0;y<lv.h;y++)for(let x=0;x<lv.w;x++)if(tile(lv,x,y)==='P'&&!(x===p[0]&&y===p[1]))return[x,y];return p};
const WIND={'>':[1,0],'<':[-1,0],'v':[0,1],'^':[0,-1]};
const copy=s=>({...s,gone:{...s.gone},e:s.e.map(f=>({...f}))});
function clearLine(lv,s,a,b,me){if(me.t==='n')return!solid(lv,s,b[0],b[1])&&!foeAt(s,b[0],b[1])&&!same(b,s.k);
  const dx=Math.sign(b[0]-a[0]),dy=Math.sign(b[1]-a[1]);let p=a;
  while(!same(p,b)){p=[p[0]+dx,p[1]+dy];const f=foeAt(s,p[0],p[1]);
    if(solid(lv,s,p[0],p[1])||(f&&f!==me)||same(p,s.k))return false}return true}
function queenStep(lv,s,q){ // one step along the shortest walk to the knight
  const D={[s.k]:0},Q=[s.k];for(const c of Q)for(const[a,b]of ALL){const n=[c[0]+a,c[1]+b];if(!solid(lv,s,n[0],n[1])&&!(n in D)){D[n]=D[c]+1;Q.push(n)}}
  let best=q.p,bd=D[q.p]??1e9;for(const[a,b]of ALL){const n=[q.p[0]+a,q.p[1]+b];if(n in D&&D[n]<bd&&!foeAt(s,n[0],n[1])&&!same(n,s.k)){bd=D[n];best=n}}return best}
// One full turn: you act, an enemy that attacks your square takes you, otherwise all enemies move.
function step(lv,s0,to){const s=copy(s0),from=s.k;s.turn++;s.took=s.via=null;s.wind=s.slid=s.boing=false;s.gale=null;s.burn=null;s.fell=[];
  if(to==='wait')s.glass--;
  else{const f=foeAt(s,to[0],to[1]);if(f){f.dead=true;s.took=f}
    const X=to[0]-from[0],Y=to[1]-from[1],go=Math.abs(X)>Math.abs(Y)?[Math.sign(X),0]:[0,Math.sign(Y)]; // ice carries you on along the long side of the leap
    s.form='n';s.k=to;if(tile(lv,from[0],from[1])==='c')s.gone[from]=1;
    if(f&&f.t==='k'){s.over='win';return s}
    for(let n=0;n<(lv.ice?12:4);n++){ // what the square does; wind carries you on to the next one
      const c=tile(lv,s.k[0],s.k[1]),id=s.k+'';
      if(c==='K')s.key=true;if(c==='H'&&!s.gone[id]){s.gone[id]=1;s.glass++}if(c==='R')s.form='r';if(c==='Q')s.form='q';
      if(c==='L'&&!s.gone[id]){s.gone[id]=1;s.burn=[];let king=false; // sun plate: once, a beam runs down all four lines and burns every enemy in it
        for(const[a,b]of ORT)for(let i=1;i<20;i++){const q=[s.k[0]+a*i,s.k[1]+b*i];if(solid(lv,s,q[0],q[1]))break;s.burn.push(q);const g=foeAt(s,q[0],q[1]);if(g){g.dead=true;s.fell.push(g.p);if(g.t==='k')king=true}}
        if(king){s.over='win';return s}}
      if(c==='E'){s.over='win';return s}
      if(c==='T'){s.flip=!s.flip;for(const g of s.e)if(!g.dead&&'Bb'.includes(tile(lv,...g.p))&&solid(lv,s,g.p[0],g.p[1])){g.dead=true;s.fell.push(g.p)}} // lever: bridges swap, and whoever stood on one falls
      let to2=null;if(c==='P'&&!n)to2=twin(lv,s.k);else if(WIND[c]){const q=[s.k[0]+WIND[c][0],s.k[1]+WIND[c][1]];if(!solid(lv,s,q[0],q[1]))to2=q}
      else if(c==='I'&&!(n&&s.took)){const q=[s.k[0]+go[0],s.k[1]+go[1]];if(!solid(lv,s,q[0],q[1])){to2=q;s.slid=true}}
      else if(c==='M'&&!(n&&s.took)){const q=[s.k[0]+X,s.k[1]+Y];if(!solid(lv,s,q[0],q[1])){to2=q;s.boing=true}} // a mushroom throws you on, the same leap again
      if(!to2)break;if(!s.via)s.via=s.k;if(WIND[c]||c==='I'||c==='M')s.wind=true;s.k=to2;const g=foeAt(s,to2[0],to2[1]);if(g){g.dead=true;s.took=g;if(g.t==='k'){s.over='win';return s}}if(c==='P')break}}
  const d=danger(lv,s)[s.k];if(d){s.over='dead';s.by=d[0];return s}
  if(lv.blocks)s.beat=!s.beat;                    // blocks trade places before the enemies walk; on a raised one nothing reaches you
  for(const f of s.e){if(f.dead)continue;
    if(f.t==='q')f.p=queenStep(lv,s,f);
    else{const i=(f.i+1)%f.path.length,n=f.path[i];if(clearLine(lv,s,f.p,n,f)){f.p=n;f.i=i}}}
  if(lv.storm&&s.turn%lv.storm.every===0)blow(lv,s);
  return s}
// ---- Blizzard: every few turns, after everyone has moved, the wind pushes every piece one square. Walls and other pieces hold you, an open edge does not.
const galeAt=(lv,t)=>{const o=lv.storm;return WIND[o.dirs[(Math.ceil(t/o.every)-1)%o.dirs.length]]};   // the next gust from turn t on
const galeIn=(lv,s)=>lv.storm.every-s.turn%lv.storm.every;                                              // 1: it blows right after your next move
function blow(lv,s){const d=galeAt(lv,s.turn);s.gale=d;s.pre=s.k;s.preE=s.e.map(f=>f.p);s.blown=[];s.off=false;
  const open=(x,y)=>{const c=tile(lv,x,y);return c===' '||c==='c'&&!!s.gone[x+','+y]||c==='B'&&s.flip||c==='b'&&!s.flip};
  const all=[...s.e.map((f,i)=>({f,i,p:f.p})).filter(q=>!q.f.dead),{me:true,p:s.k}].sort((a,b)=>(b.p[0]*d[0]+b.p[1]*d[1])-(a.p[0]*d[0]+a.p[1]*d[1]));
  for(const q of all){const n=[q.p[0]+d[0],q.p[1]+d[1]],hole=open(...n);
    if(!hole&&(solid(lv,s,n[0],n[1])||foeAt(s,n[0],n[1])||!q.me&&same(n,s.k)))continue;
    if(q.me){if(tile(lv,...s.k)==='c')s.gone[s.k]=1;s.k=n;if(hole){s.over='dead';s.by=null;s.off=true}else{const c=tile(lv,...n);if(c==='K')s.key=true;if(c==='H'&&!s.gone[n]){s.gone[n]=1;s.glass++}if(c==='E'&&!s.over)s.over='win'}}
    else if(hole){q.f.dead=true;q.f.p=n;s.blown.push(q.i);if(q.f.t==='k')s.over='win'}
    else{q.f.p=n;q.f.path=q.f.path.map(a=>[a[0]+d[0],a[1]+d[1]])}}} // an enemy that was moved keeps walking the same steps from where it stands
const keyOf=s=>[s.k,+s.key,+s.flip,+s.beat,s.form,s.glass,Object.keys(s.gone).sort(),s.e.map(f=>f.dead?'x':f.path.length>1?f.i+'@'+f.p:f.p),s.n?s.turn%s.n:0].join('|');
// Replays a list of moves: true if every one is legal and the last one wins
function proves(def,list){let[lv,s]=load(def);for(const a of list){if(s.over||(a==='wait'?s.glass<1:!moves(lv,s).some(q=>same(q,a))))return false;s=step(lv,s,a)}return s.over==='win'}
function solve(lv,s,cap=60000){let Q=[[s,null,null]],seen=new Set([keyOf(s)]),d=0;
  while(Q.length&&seen.size<cap){d++;const N=[];for(const node of Q){const s=node[0];
    const acts=moves(lv,s);if(s.glass>0)acts.push('wait');
    for(const a of acts){const n=step(lv,s,a);if(n.over==='dead')continue;const me=[n,node,a];
      if(n.over==='win'){const p=[];for(let q=me;q[1];q=q[1])p.unshift(q[2]);return{par:d,path:p,first:p[0]}}
      const k=keyOf(n);if(!seen.has(k)){seen.add(k);N.push(me)}}}Q=N}
  return null}
