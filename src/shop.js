// ---- Shop. The menu diorama is the fitting room: tap a skin and it is on the board at once.
let tab='knight',trying=null;
const coin='<i class="coin"></i>',shopOpen=()=>document.body.classList.contains('shop');
function openShop(k='knight'){tab=k;trying=use[tab];wear={...use};document.body.classList.add('shop');stock();size();home()}
function closeShop(){document.body.classList.remove('shop');for(const k of EACH)if(wear[k]!==use[k])dress(k,use[k]);if(mode==='menu'){size();home()}menuText()}
const PIC={};
function picture(kind,id){const k=kind+id+(id==='dungeon'?land:'')+(kind==='hat'||kind==='me'?wear.knight:'');if(PIC[k])return PIC[k];if(kind==='knight')return PIC[k]=(h=>litUrl(h.ca,h.cm,h.w,h.h,[4,3,42,62]))(horseOf(id,'none').n[0]);
  if(kind==='hat'||kind==='me')return PIC[k]=(h=>litUrl(h.ca,h.cm,h.w,h.h,kind==='hat'?[3,0,44,46]:[3,0,44,65]))(horseOf(wear.knight,id).n[0]);
  if(kind==='foe')return PIC[k]=(h=>litUrl(h.ca,h.cm,h.w,h.h,[6,4,32,52]))(armyOf(id).s.q);
  const W=108,H=84,b=new Buf(0,0,W,H),old=wear;wear={...wear,board:id};for(const[x,y]of[[0,0],[1,0],[0,1],[1,1]])tileArt(b,54+(x-y)*24,18+(x+y)*12,x,y,'.',x*7.7+y*31.3+2,x+y>0);wear=old;return PIC[k]=litUrl(b.ca,b.cm,W,H)}
function stock(){const all=KINDS[tab],cash=purse(),k=all[trying],has=own[tab].includes(trying),on=use[tab]===trying;
  $('cash').textContent=cash;for(const t of EACH)$('t-'+t).setAttribute('aria-selected',t===tab);
  $('shelf').innerHTML=Object.entries(all).sort((a,b)=>a[1].price-b[1].price).map(([id,q])=>`<button data-id="${id}" class="${use[tab]===id?'worn':''}" aria-pressed="${id===trying}"><img alt="" src="${picture(tab,id)}"><b>${q.name}</b><span>${use[tab]===id?'In use':own[tab].includes(id)?'Owned':`${coin}${q.price}`}</span></button>`).join('');
  $('sn').textContent=k.name;const b=$('buy');b.disabled=on||!has&&cash<k.price;b.innerHTML=on?'In use':has?'Use':`Buy ${coin}${k.price}`}
$('shelf').onclick=e=>{const b=e.target.closest('button');if(!b)return;const y=$('shelf').scrollTop;trying=b.dataset.id;dress(tab,trying);AU.fx('tick');stock();$('shelf').scrollTop=y;$('shelf').querySelector('[aria-pressed="true"]').focus({preventScroll:true})};
$('buy').onclick=()=>{const all=KINDS[tab];if(!own[tab].includes(trying)){if(purse()<all[trying].price)return;own={...own,[tab]:[...own[tab],trying]};mem.set('own',own);AU.fx('buy');fx.win=.6;const[a,b]=at(...s.k);for(let i=0;i<40;i++)mote({x:a+(F()-.5)*30,y:b-20,a:(F()-.5)*3,b:-F()*3,g:.08,l:40+F()*20,w:2,c:pick(['#ffe28a','#ffc845','#fff6d0'],F())})}else AU.fx('tick');
  use={...use,[tab]:trying};mem.set('use',use);stock()};
for(const t of EACH)$('t-'+t).onclick=()=>{if(wear[tab]!==use[tab])dress(tab,use[tab]);tab=t;trying=use[t];stock();size();home();$('shelf').scrollTop=0;AU.fx('tick')};
$('sback').onclick=closeShop;$('mshop').onclick=()=>openShop();
