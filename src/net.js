// ---- Custom Floors online. Anyone can look and play; only publishing needs an account.
const NET='https://studiopleiades.com/knight-api';
const NOPE={login:'Log in first',name:'Username: 3 to 16 letters, numbers or _',rude:'Pick a nicer name',title:'Give it a name first',email:'Check the email',pass:'Password: 8 characters or more',agree:'Tick the box first',taken:'That username is taken',used:'That email is already used',wrong:'Wrong name or password',code:'Wrong code',slow:'Too many tries. Wait a bit',busy:'Busy. Try again',banned:'This account was banned',copy:'This floor is already online',removed:'This floor was removed',unproven:'Finish it first',full:'You have too many floors online',gone:'This floor is gone',mail:"Couldn't send the email",off:'No connection'};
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
const online=d=>proven(d)&&!!d.web&&d.ready===d.proof.sig&&d.webname===d.name+d.land;
const times=(n,w)=>`${n} ${n===1?w:w+'s'}`;

// The list
function tabs2(){const T=[['new','New'],['top','Popular'],...(who?[['mine','Mine']]:[]),...(who&&who.admin?[['reported','Reported']]:[])];if(!T.some(t=>t[0]===web.sort))web.sort='new';$('wtabs').style.setProperty('--n',T.length);$('wtabs').innerHTML=T.map(([k,n])=>`<button role="tab" data-s="${k}" aria-selected="${k===web.sort}">${n}</button>`).join('')}
function openWeb(again){if(!web)web={sort:'new',q:'',page:0,L:[],more:false};whoText();tabs2();if(!$('web').open)$('web').showModal();if(again!==true||!web.L.length)look2(0);else drawWeb()}
async function look2(page){const me=++seek1;web.page=page;if(!page){web.L=[];web.more=false}web.busy=true;web.bad='';drawWeb();
  try{const r=await ask(`/floors?sort=${web.sort}&page=${page}&q=${encodeURIComponent(web.q)}`);if(me!==seek1)return;web.L=[...web.L,...r.floors.filter(f=>sound1(f)&&(seen(f)||web.sort==='reported')&&!web.L.some(q=>q.id===f.id))];web.more=r.more}catch(e){if(me!==seek1)return;web.bad=oops(e);tabs2()}
  web.busy=false;drawWeb()}
const moreBtn=$('wmore'),backBtn=$('wback');
function drawWeb(){const l=$('wlist'),top=l.scrollTop;l.innerHTML='';for(const f of web.L){const b=document.createElement('button');b.dataset.id=f.id;b.innerHTML=`<img alt=""><b></b><span></span>`;b.querySelector('img').src=f.pic??=thumb(f,f.land);b.querySelector('b').textContent=f.name;const s=b.querySelector('span');s.textContent=f.down?'Hidden':web.sort==='mine'?times(f.plays,'play'):f.by;if(f.down)s.className='gold';l.append(b)}
  const t=$('wsay');t.hidden=!(web.busy||web.bad||!web.L.length);t.querySelector('p').textContent=web.busy?'Loading':web.bad?web.bad:web.q?'Nothing found':web.sort==='mine'?'Nothing published yet':web.sort==='reported'?'All clear':'Be the first to publish one';t.querySelector('button').hidden=!web.bad;moreBtn.hidden=!web.more||web.busy;backBtn.hidden=!hid.length||web.busy||web.sort==='mine'||web.sort==='reported';backBtn.textContent=`Show hidden players (${hid.length})`;l.append(moreBtn,backBtn);l.scrollTop=top}
backBtn.onclick=e=>{e.stopPropagation();hide([]);look2(0)};$('vhide').onclick=()=>{const n=shown.by;hide([...hid,n.toLowerCase()]);$('view').close();web.L=web.L.filter(seen);drawWeb();say2(n+' is hidden')};
$('mweb').onclick=()=>openWeb();$('wtry').onclick=()=>look2(0);moreBtn.onclick=e=>{e.stopPropagation();look2(web.page+1)};
$('wtabs').onclick=e=>{const b=e.target.closest('button');if(!b)return;AU.fx('tick');web.sort=b.dataset.s;tabs2();look2(0)};
let typing=0;$('wq').oninput=()=>{clearTimeout(typing);typing=setTimeout(()=>{const v=$('wq').value.trim();if(v===web.q)return;web.q=v;if(web.sort!=='top')web.sort='new';tabs2();look2(0)},350)};$('wfind').onsubmit=e=>{e.preventDefault();$('wq').blur()};
$('wmake').onclick=()=>{$('web').close();openMine()};
$('wlist').onclick=e=>{const b=e.target.closest('[data-id]');if(b){AU.fx('tick');seeFloor(web.L.find(f=>f.id===b.dataset.id))}};

// One floor: play it, report it, or take it down
function seeFloor(f){shown=f;$('vpic').src=f.pic;$('vname').textContent=f.name;$('vby').textContent='by '+f.by;$('vnum').textContent=`Best ${times(f.turns,'turn')} · ${times(f.plays,'play')} · ${times(f.wins,'win')}`;const mod=who&&who.admin&&(web.sort==='reported'||!f.mine);
  $('vwhy').hidden=!f.why;if(f.why)$('vwhy').textContent=f.why.map(w=>`${{name:'Rude name',drawing:'Rude drawing',player:'The player',other:'Something else'}[w.why]} ${w.n}`).join(' · ')||'No reports left';
  $('vrep').hidden=$('vhide').hidden=f.mine||mod;$('vdel').hidden=!f.mine;$('vdel').textContent='Take down';$('vask').hidden=true;$('vmain').hidden=false;$('vmod').hidden=!mod;$('vban').textContent='Ban player';if(!$('view').open)$('view').showModal();$('vgo').focus()}
$('vgo').onclick=()=>{const f=shown,def={map:f.map,foes:f.foes,par:0};let ok=false;try{ok=proves(def,f.moves)}catch{}if(!ok){say2('This floor is broken');return}$('view').close();$('web').close();go(()=>{trial={web:f,d:{name:f.name,land:f.land},def};start(-1);tell2(false)})};
const tell2=won=>{const f=trial.web;ask('/played',{id:f.id,won,device}).catch(()=>{})};
$('vrep').onclick=()=>{$('vmain').hidden=true;$('vask').hidden=false};$('vno').onclick=()=>{$('vmain').hidden=false;$('vask').hidden=true};
$('vask').onclick=async e=>{const w=e.target.closest('[data-w]');if(!w)return;const f=shown;const rep=why=>ask('/report',{id:f.id,why,device});try{await rep(w.dataset.w).catch(e=>{if(e.message==='bad')return rep('other');throw e});$('view').close();web.L=web.L.filter(q=>q!==f);drawWeb();say2('Thanks. We will look at it')}catch(e){say2(oops(e))}};
async function pull2(act,body,done){const f=shown;try{await ask(act,body);$('view').close();web.L=web.L.filter(q=>q!==f);drawWeb();say2(done)}catch(e){say2(oops(e))}}
$('vdel').onclick=()=>{if($('vdel').textContent!=='Sure?'){$('vdel').textContent='Sure?';return}const id=shown.id;pull2('/remove',{id},'Taken down').then(()=>{for(const d of mine)if(d.web===id&&!web.L.some(f=>f.id===id)){delete d.web;delete d.ready}store()})};
$('vok').onclick=()=>pull2('/mod',{id:shown.id,act:'ok'},'Stays up');$('vdown').onclick=()=>pull2('/mod',{id:shown.id,act:'down'},'Removed');
$('vban').onclick=()=>{if($('vban').textContent!=='Sure?'){$('vban').textContent='Sure?';return}pull2('/mod',{id:shown.id,act:'ban'},'Banned')};
// A short message on top of whatever window is open
let say2t=0;function say2(m){const e=$('note2');(document.querySelector('dialog#acct[open]')||document.querySelector('dialog#view[open]')||document.querySelector('dialog[open]')||document.body).append(e);e.textContent=m;e.hidden=false;clearTimeout(say2t);say2t=setTimeout(()=>e.hidden=true,2600)}

// Sign up, log in, codes and the account
function openAcct(mode1,then){wanted=then||null;$('aform').reset();face2(mode1||(who?'me':'in'));if(!$('acct').open)$('acct').showModal()}
function face2(m){const a=$('acct');a.dataset.m=m;$('atitle').textContent={up:'Sign up',in:'Log in',code:'Check your email',forgot:'New password',reset:'New password',me:who?who.name:'',leave:'Delete account'}[m];$('ago').textContent={up:'Sign up',in:'Log in',code:'Done',forgot:'Send code',reset:'Save',leave:'Delete'}[m]||'';$('aerr').textContent='';
  $('asub').textContent={up:'Only needed to publish floors',code:'We sent a code to '+mail1,reset:'We sent a code to '+mail1,forgot:'We will email you a code',leave:'Your floors go too. This is forever'}[m]||'';$('awho').textContent=m==='in'?'Username or email':'Username';$('apw').autocomplete=m==='up'||m==='reset'?'new-password':'current-password';a.scrollTop=0}
$('wacct').onclick=()=>{AU.fx('tick');openAcct()};$('aswap').onclick=()=>face2($('acct').dataset.m==='up'?'in':'up');$('alost').onclick=()=>face2('forgot');$('ashow').onclick=()=>{const p=$('apw'),h=p.type==='password';p.type=h?'text':'password';$('ashow').textContent=h?'Hide':'Show'};
$('aout').onclick=()=>{ask('/logout',{}).catch(()=>{});setWho(null);$('acct').close();if($('web').open)openWeb()};$('aleave').onclick=()=>face2('leave');$('aback').onclick=()=>$('acct').close();
$('aform').onsubmit=async e=>{e.preventDefault();const m=$('acct').dataset.m,v=k=>$(k).value.trim(),password=$('apw').value;if($('ago').disabled)return;$('ago').disabled=true;$('aerr').textContent='';
  try{let r;if(m==='up')r=await ask('/signup',{name:v('aname'),email:v('amail'),password,agree:$('aok').checked});if(m==='in')r=await ask('/login',{who:v('aname'),password});if(m==='code')r=await ask('/verify',{email:mail1,code:v('acode')});
    if(m==='forgot'){mail1=v('amail');await ask('/forgot',{email:mail1});face2('reset');return}if(m==='reset')r=await ask('/reset',{email:mail1,code:v('acode'),password});
    if(m==='leave'){await ask('/leave',{password});setWho(null);for(const d of mine){delete d.web;delete d.ready}store();$('acct').close();if($('web').open)openWeb();say2('Account deleted');return}
    if(r.verify){mail1=r.email;face2('code');$('acode').focus();return}setWho(r);$('acct').close();const f=wanted;wanted=null;if(f)f();else if($('web').open)openWeb()}
  catch(e){$('aerr').textContent=e.message==='nomail'?'Write to support@studiopleiades.com':oops(e)}finally{$('ago').disabled=false}};

// Publishing from the editor or the win screen
async function submit(d,done=()=>{}){if(online(d)||d.busy)return;if(!who){openAcct('up',()=>submit(d,done));return}if(who.banned){say2(NOPE.banned);return}
  Object.defineProperty(d,'busy',{value:true,configurable:true});if(mode==='edit')panel();
  try{const p=parcel(d),r=await ask('/publish',{...p,old:d.web});d.web=r.id;d.ready=d.proof.sig;d.webname=d.name+d.land;store();AU.fx('item');say2('Published!');if(web)web.L=[]}
  catch(e){if(e.message==='login'){delete d.busy;openAcct('in',()=>submit(d,done));return}say2(oops(e))}
  delete d.busy;if(mode==='edit')panel();done()}
