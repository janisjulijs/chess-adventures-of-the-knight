// ---- Custom Floors online. Anyone can look and play; only publishing needs an account.
const NET='https://studiopleiades.com/knight-api';
const NOPE={login:'Log in first',name:'Username: 3 to 16 letters, numbers or _',rude:'Pick a nicer name',title:'Give it a name first',email:'Check the email',pass:'Password: 8 characters or more',agree:'Tick the box first',taken:'That username is taken',used:'That email is already used',wrong:'Wrong name or password',code:'Wrong code',slow:'Too many tries. Wait a bit',busy:'Busy. Try again',banned:'This account was banned',copy:'This floor is already online',named:'That name is taken',own:'This one is yours',removed:'This floor was removed',unproven:'Finish it first',full:'You have too many floors online',gone:'This floor is gone',mail:"Couldn't send the email",off:'No connection'};
let who=mem.get('who',null),web=null,seek1=0,wanted=null,shown=null,mail1='';const device=mem.get('device',null)||(d=>(mem.set('device',d),d))(Array.from({length:4},()=>Math.floor(Math.random()*2**32).toString(36)).join(''));
async function ask(path,body){const stop=new AbortController,t=setTimeout(()=>stop.abort(),12000);let r;
  try{r=await fetch(NET+path,{method:body?'POST':'GET',signal:stop.signal,headers:{...(body?{'content-type':'application/json'}:{}),...(who?{authorization:'Bearer '+who.token}:{})},body:body?JSON.stringify(body):undefined});r={st:r.status,...await r.json()}}catch{throw new Error('off')}finally{clearTimeout(t)}
  if(r.error){if(r.error==='login'&&who)setWho(null);throw new Error(r.error)}return r}
const oops=e=>NOPE[e.message]||'Something broke. Try again';
function setWho(w){who=w?{token:w.token,name:w.name,admin:w.admin,banned:w.banned}:null;mem.set('who',who);whoText()}
const whoText=()=>{$('wacct').textContent=who?who.name:'Log in'};
// Only draw what the game itself could have made
const sound1=f=>f&&Array.isArray(f.map)&&f.map.length>=3&&f.map.length<=12&&f.map.every(r=>typeof r==='string'&&r.length===f.map[0].length&&r.length<=12&&/^[. #SEcKGHRQP>v<^TBbIMLuU]+$/.test(r))&&f.map.join('').includes('S')&&Array.isArray(f.foes)&&f.foes.length<=MOST&&f.foes.every(q=>/^[prbnqk]$/.test(q[0])&&/^\d+,\d+( \d+,\d+)*( ~)?$/.test(q[1]))&&LANDS[f.land]&&Array.isArray(f.moves);
// Players this phone doesn't want to see
let hid=mem.get('hidden',null)||[];const seen=f=>f.mine||!hid.includes(f.by.toLowerCase());function hide(L){hid=L;mem.set('hidden',L)}
const online=d=>!!d.web;   // published floors never change
{let n=0;for(const d of mine)if(d.web&&!(proven(d)&&d.ready===d.proof.sig&&d.webname===d.name+d.land)){delete d.web;delete d.ready;delete d.webname;n++}if(n)store()}   // edited after publishing in an older version: that is a new draft now
// Likes and finished floors this phone remembers. With an account the server knows the likes.
let loved=mem.get('loved',null)||{},beat=mem.get('beat',null)||{};
const HEART='<svg class="hrt" viewBox="0 0 11 11" aria-hidden="true"><path d="M1 1h3v1h3V1h3v1h1v3h-1v1H9v1H8v1H7v1H6v1H5V9H4V8H3V7H2V6H1V5H0V2h1z"/></svg>';
async function like(f,after){const set=v=>{if(!!f.liked===v)return;f.liked=v;f.likes=Math.max(0,(f.likes||0)+(v?1:-1));if(!who){if(v)loved[f.id]=1;else delete loved[f.id];mem.set('loved',loved)}after()},on=!f.liked;set(on);AU.fx(on?'item':'tick');
  try{const q=await ask('/like',{id:f.id,on,device});f.likes=q.likes;f.dev=q.dev;after();if($('web').open)drawWeb()}catch(e){set(!on);say2(oops(e))}}
const heart=(b,f)=>{b.innerHTML=HEART+`<span>${f.liked?'Liked':'Like'}</span>`;b.setAttribute('aria-pressed',!!f.liked)};
const times=(n,w)=>`${n} ${n===1?w:w+'s'}`;

// Custom Floors: sections first, then a whole section or what a search finds
const SEC=[['reported','Reported'],['dev','Featured'],['liked','Most liked'],['new','New'],['mine','My floors']],POOL={};
const take=(L,all)=>L.filter(f=>sound1(f)&&(all||seen(f))).map(f=>{const o=POOL[f.id]=Object.assign(POOL[f.id]||{},f);if(!who)o.liked=!!loved[f.id];return o});
function openWeb(again){if(!web||again!==true)web={view:'home',q:'',page:0,L:[],H:null,more:false};whoText();if(!again)$('wq').value='';if(!$('web').open)$('web').showModal();if(again!==true||!web.H&&!web.L.length)look2(0);else drawWeb()}
async function look2(page){const me=++seek1,v=web.view;web.page=page;if(!page){web.L=[];web.more=false}web.busy=true;web.bad='';drawWeb();
  try{if(v==='home'){const q=await ask('/home');if(me!==seek1)return;web.H={};for(const[k]of SEC)web.H[k]=take(q[k]||[],k==='reported'||k==='mine')}
    else{const q=await ask(`/floors?sort=${v==='find'?'new':v}&page=${page}&q=${encodeURIComponent(web.q)}`);if(me!==seek1)return;web.L=[...web.L,...take(q.floors,v==='reported'||v==='mine').filter(f=>!web.L.includes(f))];web.more=q.more}}
  catch(e){if(me!==seek1)return;if(e.message==='login'&&v==='mine'){web.view='home';web.busy=false;look2(0);return}web.bad=oops(e)}
  web.busy=false;drawWeb()}
const moreBtn=$('wmore'),backBtn=$('wback');
function card(f){const b=document.createElement('button');b.dataset.id=f.id;if(f.dev)b.className='devd';b.innerHTML=`${f.dev?'<em class="dev">Dev liked it</em>':''}<img alt=""><b></b><span class="by"></span>${f.likes==null?'':`<span class="lk${f.liked?' on':''}">${HEART}${f.likes}</span>`}`;b.querySelector('img').src=f.pic??=thumb(f,f.land);b.querySelector('b').textContent=f.name;const s=b.querySelector('.by');s.textContent=f.down?'Hidden':f.mine?f.plays==null?'Published':times(f.plays,'play'):f.by;if(f.down)s.classList.add('gold');return b}
function drawWeb(){const l=$('wlist'),top=l.scrollTop,home=web.view==='home';l.innerHTML='';$('wtitle').textContent=home?'Custom Floors':web.view==='find'?'Search':SEC.find(q=>q[0]===web.view)[1];
  if(home&&web.H){const cols=Math.max(2,getComputedStyle(l).gridTemplateColumns.split(' ').length);for(const[k,n]of SEC){const L=web.H[k];if(!L.length)continue;const max=cols*(k==='new'?2:1),h=document.createElement('h3');h.innerHTML=`${n}${L.length>max?`<button class="act" data-all="${k}" aria-label="All of ${n}">All</button>`:''}`;l.append(h,...L.slice(0,max).map(card))}}
  if(!home)l.append(...web.L.map(card));const none=home?!web.H||!SEC.some(q=>web.H[q[0]].length):!web.L.length;
  const t=$('wsay');t.hidden=!(web.busy&&none||web.bad||none);t.querySelector('p').textContent=web.bad?web.bad:web.busy?'Loading':web.q?'Nothing found':web.view==='reported'?'All clear':'Be the first to publish one';t.querySelector('button').hidden=!web.bad;moreBtn.hidden=home||!web.more||web.busy;backBtn.hidden=!hid.length||web.busy||web.view==='mine'||web.view==='reported';backBtn.textContent=`Show hidden players (${hid.length})`;l.append(moreBtn,backBtn);l.scrollTop=top}
let turnt=0;addEventListener('resize',()=>{clearTimeout(turnt);turnt=setTimeout(()=>{if(web&&web.H&&$('web').open&&web.view==='home')drawWeb()},150)});
const showSec=v=>{web.keep=$('wlist').scrollTop;web.view=v;web.q='';$('wq').value='';$('wlist').scrollTop=0;look2(0)};
// Back: out of a section to all of them, then out of the window
function backWeb(){if(!web||web.view==='home'){$('web').close();return}seek1++;web.view='home';web.q='';web.L=[];web.bad='';web.busy=false;web.more=false;$('wq').value='';if(web.H){drawWeb();$('wlist').scrollTop=web.keep||0}else look2(0)}
$('wout').onclick=backWeb;$('web').addEventListener('cancel',e=>{if(web&&web.view!=='home'){e.preventDefault();backWeb()}});
backBtn.onclick=e=>{e.stopPropagation();hide([]);look2(0)};const drop2=f=>{if(!web)return;web.L=web.L.filter(f);if(web.H)for(const k in web.H)web.H[k]=web.H[k].filter(f)};
$('vhide').onclick=()=>{const n=shown.by;hide([...hid,n.toLowerCase()]);$('view').close();drop2(seen);drawWeb();say2(n+' is hidden')};
$('mweb').onclick=()=>openWeb();$('wtry').onclick=()=>look2(0);moreBtn.onclick=e=>{e.stopPropagation();look2(web.page+1)};
let typing=0;$('wq').oninput=()=>{clearTimeout(typing);typing=setTimeout(()=>{const v=$('wq').value.trim();if(v===web.q)return;if(!v){backWeb();return}web.q=v;web.view='find';look2(0)},350)};$('wfind').onsubmit=e=>{e.preventDefault();$('wq').blur()};
$('wmake').onclick=()=>{$('web').close();openMine()};
$('wlist').onclick=e=>{const a=e.target.closest('[data-all]');if(a){AU.fx('tick');showSec(a.dataset.all);return}const b=e.target.closest('[data-id]');if(b){AU.fx('tick');seeFloor(POOL[b.dataset.id])}};

// One floor: play it, report it, or take it down
let from='web';
function seeFloor(f,at){shown=f;from=at||'web';f.pic??=thumb(f,f.land);$('vpic').src=f.pic;$('vname').textContent=f.name;$('vby').textContent='by '+f.by;const mod=!!who&&who.admin&&(!!f.why||!f.mine);
  $('vwhy').hidden=!f.why;if(f.why)$('vwhy').textContent=f.why.map(w=>`${{name:'Rude name',drawing:'Rude drawing',player:'The player',other:'Something else'}[w.why]} ${w.n}`).join(' · ')||'No reports left';
  $('vrep').hidden=$('vhide').hidden=f.mine||mod;$('vdel').hidden=$('vcopy').hidden=!f.mine;$('vdel').textContent='Delete';$('vask').hidden=true;$('vmain').hidden=false;$('vmod').hidden=!mod;$('vban').textContent='Ban player';nums();if(!$('view').open)$('view').showModal();$('vgo').focus()}
function nums(){const f=shown;$('vdev').hidden=!f.dev;$('vnum').textContent=`Best ${times(f.turns,'turn')}`+(f.plays==null?'':` · ${times(f.plays,'play')} · ${times(f.wins,'win')}`+(f.likes?` · ${times(f.likes,'like')}`:''));$('vlike').hidden=f.mine||!(beat[f.id]||f.liked);heart($('vlike'),f)}
$('vlike').onclick=()=>{const f=shown;like(f,()=>{if(shown===f)nums()})};
$('vgo').onclick=()=>{const f=shown,at=from,def={map:f.map,foes:f.foes,par:0};let ok=false;try{ok=proves(def,f.moves)}catch{}if(!ok){say2('This floor is broken');return}$('view').close();$('web').close();$('mine').close();go(()=>{trial={web:f,from:at,d:{name:f.name,land:f.land},def};start(-1);tell2(false)})};
$('vcopy').onclick=()=>{const f=shown,d=asDraft(f);mine=[...mine,d];store();$('view').close();$('web').close();$('mine').close();go(()=>edit(d))};
const tell2=won=>{const f=trial.web;ask('/played',{id:f.id,won,device}).catch(()=>{})};
$('vrep').onclick=()=>{$('vmain').hidden=true;$('vask').hidden=false};$('vno').onclick=()=>{$('vmain').hidden=false;$('vask').hidden=true};
$('vask').onclick=async e=>{const w=e.target.closest('[data-w]');if(!w)return;const f=shown;const rep=why=>ask('/report',{id:f.id,why,device});try{await rep(w.dataset.w).catch(e=>{if(e.message==='bad')return rep('other');throw e});$('view').close();drop2(q=>q!==f);drawWeb();say2('Thanks. We will look at it')}catch(e){say2(oops(e))}};
async function pull2(act,body,done){const f=shown;try{await ask(act,body);$('view').close();drop2(q=>q!==f);drawWeb();say2(done)}catch(e){say2(oops(e))}}
// Deleting a published floor takes it off the server and off this phone
$('vdel').onclick=()=>{if($('vdel').textContent!=='Sure?'){$('vdel').textContent='Sure?';return}wipe(shown)};
async function wipe(f){const away=()=>{if(posted)posted=posted.filter(q=>q.id!==f.id);drop2(q=>q.id!==f.id);$('view').close();if($('web').open)drawWeb();if($('mine').open)drawMine()};
  try{await ask('/remove',{id:f.id});mine=mine.filter(d=>d.web!==f.id);store();away();say2('Deleted')}
  catch(e){if(e.message==='login'){openAcct('in',()=>wipe(f));return}if(e.message==='gone'){for(const d of mine)if(d.web===f.id){delete d.web;delete d.ready}store();away()}say2(oops(e))}}
$('vok').onclick=()=>pull2('/mod',{id:shown.id,act:'ok'},'Stays up');$('vdown').onclick=()=>pull2('/mod',{id:shown.id,act:'down'},'Removed');
$('vban').onclick=()=>{if($('vban').textContent!=='Sure?'){$('vban').textContent='Sure?';return}pull2('/mod',{id:shown.id,act:'ban'},'Banned')};
// A short message on top of whatever window is open
let say2t=0;function say2(m){const e=$('note2');(document.querySelector('dialog#acct[open]')||document.querySelector('dialog#pub[open]')||document.querySelector('dialog#view[open]')||document.querySelector('dialog[open]')||document.body).append(e);e.textContent=m;e.hidden=false;clearTimeout(say2t);say2t=setTimeout(()=>e.hidden=true,2600)}

// Sign up, log in, codes and the account
function openAcct(mode1,then){wanted=then||null;$('aform').reset();face2(mode1||(who?'me':'in'));if(!$('acct').open)$('acct').showModal()}
function face2(m){const a=$('acct');a.dataset.m=m;$('atitle').textContent={up:'Sign up',in:'Log in',code:'Check your email',forgot:'New password',reset:'New password',me:who?who.name:'',leave:'Delete account'}[m];$('ago').textContent={up:'Sign up',in:'Log in',code:'Done',forgot:'Send code',reset:'Save',leave:'Delete'}[m]||'';$('aerr').textContent='';
  $('asub').textContent={up:'Only needed to publish floors',code:'We sent a code to '+mail1,reset:'We sent a code to '+mail1,forgot:'We will email you a code',leave:'Your floors go too. This is forever'}[m]||'';$('awho').textContent=m==='in'?'Username or email':'Username';$('apw').autocomplete=m==='up'||m==='reset'?'new-password':'current-password';a.scrollTop=0}
$('wacct').onclick=()=>{AU.fx('tick');openAcct()};$('aswap').onclick=()=>face2($('acct').dataset.m==='up'?'in':'up');$('alost').onclick=()=>face2('forgot');$('ashow').onclick=()=>{const p=$('apw'),h=p.type==='password';p.type=h?'text':'password';$('ashow').textContent=h?'Hide':'Show'};
$('aout').onclick=()=>{ask('/logout',{}).catch(()=>{});setWho(null);posted=null;$('acct').close();if($('web').open)openWeb()};$('aleave').onclick=()=>face2('leave');$('aback').onclick=()=>$('acct').close();
$('aform').onsubmit=async e=>{e.preventDefault();const m=$('acct').dataset.m,v=k=>$(k).value.trim(),password=$('apw').value;if($('ago').disabled)return;$('ago').disabled=true;$('aerr').textContent='';
  try{let r;if(m==='up')r=await ask('/signup',{name:v('aname'),email:v('amail'),password,agree:$('aok').checked});if(m==='in')r=await ask('/login',{who:v('aname'),password});if(m==='code')r=await ask('/verify',{email:mail1,code:v('acode')});
    if(m==='forgot'){mail1=v('amail');await ask('/forgot',{email:mail1});face2('reset');return}if(m==='reset')r=await ask('/reset',{email:mail1,code:v('acode'),password});
    if(m==='leave'){await ask('/leave',{password});setWho(null);for(const d of mine){delete d.web;delete d.ready}store();posted=null;$('acct').close();if($('web').open)openWeb();say2('Account deleted');return}
    if(r.verify){mail1=r.email;face2('code');$('acode').focus();return}setWho(r);posted=null;$('acct').close();const f=wanted;wanted=null;if(f)f();else if($('web').open)openWeb()}
  catch(e){$('aerr').textContent=e.message==='nomail'?'Write to support@studiopleiades.com':oops(e)}finally{$('ago').disabled=false}};

// Publishing: a last look at the name, because nothing can change after this
let sending=null;
function submit(d,done=()=>{}){if(online(d)||!proven(d)||d.busy)return;if(!who){openAcct('up',()=>submit(d,done));return}if(who.banned){say2(NOPE.banned);return}
  sending={d,done};$('ppic').src=thumb(defOf(d),d.land);$('pname').value=d.name;$('perr').textContent='';if(!$('pub').open)$('pub').showModal();$('pgo').focus()}
$('pback').onclick=()=>$('pub').close();$('pdice').onclick=()=>{AU.fx('tick');$('perr').textContent='';deal($('pname'))};$('pname').oninput=()=>$('perr').textContent='';
$('pform').onsubmit=async e=>{e.preventDefault();const{d,done}=sending;if(d.busy)return;d.name=$('pname').value.replace(/\s+/g,' ').trim().slice(0,24)||d.name;$('pname').value=d.name;$('perr').textContent='';Object.defineProperty(d,'busy',{value:true,configurable:true});$('pgo').disabled=true;
  try{const q=await ask('/publish',parcel(d));d.web=q.id;d.ready=d.proof.sig;d.webname=d.name+d.land;d.edited=Date.now();store();posted=null;if(web)web.H=null;$('pub').close();AU.fx('item');delete d.busy;done()}
  catch(e){delete d.busy;store();if(e.message==='login'){$('pub').close();openAcct('in',()=>submit(d,done))}else $('perr').textContent=oops(e)}
  $('pgo').disabled=false;if(mode==='edit')panel()};
