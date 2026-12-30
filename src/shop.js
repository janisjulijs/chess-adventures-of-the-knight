// ---- Shop. The menu diorama is the fitting room: tap a skin and it is on the board at once.
let tab='knight',trying=null;
const coin='<i class="coin"></i>',shopOpen=()=>document.body.classList.contains('shop');
function openShop(k='knight'){tab=k;trying=use[tab];wear={...use};document.body.classList.add('shop');stock();size();home()}
function closeShop(){document.body.classList.remove('shop');for(const k of EACH)if(wear[k]!==use[k])dress(k,use[k]);if(mode==='menu'){size();home()}menuText()}
const PIC={};
function picture(kind,id){const k=kind+id+(id==='dungeon'?land:'');if(PIC[k])return PIC[k];if(kind==='knight')return PIC[k]=(h=>litUrl(h.ca,h.cm,h.w,h.h,[4,3,42,62]))(horseOf(id).n[0]);
  const W=108,H=84,b=new Buf(0,0,W,H),old=wear;wear={...wear,board:id};for(const[x,y]of[[0,0],[1,0],[0,1],[1,1]])tileArt(b,54+(x-y)*24,18+(x+y)*12,x,y,'.',x*7.7+y*31.3+2,x+y>0);wear=old;return PIC[k]=litUrl(b.ca,b.cm,W,H)}
function stock(){const all=KINDS[tab],cash=purse(),k=all[trying],has=own[tab].includes(trying),on=use[tab]===trying;
  $('cash').textContent=cash;for(const t of EACH)$('t-'+t).setAttribute('aria-selected',t===tab);
  $('shelf').innerHTML=Object.entries(all).filter(([id,q])=>!q.event||own[tab].includes(id)||live(EVENTS.find(e=>e.id===q.event))).filter(([id,q])=>!q.feat||own[tab].includes(id)||FEATS.find(f=>f.id===q.feat).g<3).sort((a,b)=>!!b[1].event-!!a[1].event||!!a[1].feat-!!b[1].feat||a[1].price-b[1].price).map(([id,q])=>`<button data-id="${id}" class="${use[tab]===id?'worn':''}" aria-pressed="${id===trying}"><img alt="" src="${picture(tab,id)}"><b>${q.name}</b><span>${use[tab]===id?'In use':own[tab].includes(id)?'Owned':q.feat||q.event?'Earn it':`${coin}${q.price}`}</span></button>`).join('');
  $('sn').textContent=k.name;const b=$('buy');b.disabled=on||!has&&!k.feat&&!k.event&&cash<k.price;b.innerHTML=on?'In use':has?'Use':k.feat||k.event?'How?':`Buy ${coin}${k.price}`}
$('shelf').onclick=e=>{const b=e.target.closest('button');if(!b)return;const y=$('shelf').scrollTop;trying=b.dataset.id;dress(tab,trying);AU.fx('tick');stock();$('shelf').scrollTop=y;$('shelf').querySelector('[aria-pressed="true"]').focus({preventScroll:true})};
$('buy').onclick=()=>{const all=KINDS[tab];if(!own[tab].includes(trying)&&all[trying].event){closeShop();openMap('events');return}if(!own[tab].includes(trying)&&all[trying].feat){closeShop();openFeats();return}if(!own[tab].includes(trying)){if(purse()<all[trying].price)return;own={...own,[tab]:[...own[tab],trying]};mem.set('own',own);AU.fx('buy');fx.win=.6;const[a,b]=at(...s.k);for(let i=0;i<40;i++)mote({x:a+(F()-.5)*30,y:b-20,a:(F()-.5)*3,b:-F()*3,g:.08,l:40+F()*20,w:2,c:pick(['#ffe28a','#ffc845','#fff6d0'],F())})}else AU.fx('tick');
  use={...use,[tab]:trying};mem.set('use',use);stock()};
for(const t of EACH)$('t-'+t).onclick=()=>{if(wear[tab]!==use[tab])dress(tab,use[tab]);tab=t;trying=use[t];stock();size();home();$('shelf').scrollTop=0;AU.fx('tick')};
$('sback').onclick=closeShop;$('mshop').onclick=()=>openShop();
