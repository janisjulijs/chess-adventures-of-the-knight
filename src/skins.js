// ---- Skins. Boards change stone, pattern, shine and ambience; knights change body, mane and trail.
const pick=(a,n)=>a[Math.floor(n*a.length)%a.length];
// tex(u,v,X,Y,lite,seed,top) -> [colour, glow, normal x]; u and v run -0.5 to 0.5 across the tile
const big=(u,v)=>Math.max(Math.abs(u),Math.abs(v)),dent=(u,v,m)=>big(u,v)>m;
// distance to a wandering line across the tile: how veins, cracks and ripples are drawn
const line=(u,v,s,k)=>{const a=rnd(s*1.7+k*9.1)*Math.PI,x=u*Math.cos(a)+v*Math.sin(a),y=v*Math.cos(a)-u*Math.sin(a);return Math.abs(y-(rnd(s+k*3.3)-.5)*.55-(vn(x*4+s*3+k*7,k)-.5)*.34-(vn(x*13+s,k+5)-.5)*.07)};
const shard=(u,v,s,n=6)=>{let a=9,b=9,k=0;for(let i=0;i<n;i++){const an=i/(n-1)*6.283+rnd(s)*3,d=i<n-1?.34:.04,d2=Math.hypot(u-Math.cos(an)*d-(rnd(s+i*2)-.5)*.1,v-Math.sin(an)*d-(rnd(s+i*5)-.5)*.1);if(d2<a){b=a;a=d2;k=i}else if(d2<b)b=d2}return[k,b-a]};
const BOARDS={
dungeon:{name:'Dungeon',price:0,shine:.24},
wood:{name:'Old tavern',price:80,shine:.16,lite:'#dba968',dark:'#8c5531',sl:['#a87542','#643a22'],sr:['#7e5330','#472817'],under:['#4e2f1e','#372015'],deep:'#170c07',pil:['#b07a48','#8a5a34','#5f3b23'],fx:'tavern',
 tex:(u,v,X,Y,l,s,top)=>{const a=l?u:v,b=l?v:u,p=Math.floor((b+.5)*4),f=(b+.5)*4-p,off=rnd(p*3.1+s);if(f<.1)return[mix(top,'#1d0f08',.55),0,0];if(Math.abs(((a+.5+off)%1)-.5)<.018)return[mix(top,'#1d0f08',.5),0,0];const kn=Math.hypot(a-off+.5,(f-.5)*.3);if(off>.6&&kn<.05)return[mix(top,'#1d0f08',kn<.025?.5:.28),0,0];const g=vn(a*4+off*20,b*40+p*7);return[g>.68?mix(top,'#1d0f08',.16):g<.25?mix(top,'#ffe0a8',.14):mix(top,off>.5?'#2a1509':'#ffd89a',.09),0,0]}},
candy:{name:'Candy kingdom',price:120,shine:.32,lite:'#f6cf92',dark:'#8fdccb',sl:['#d99a5c','#c97f9a'],sr:['#b87c44','#a5607c'],under:['#7a4636','#5c3329'],deep:'#22110f',pil:['#ffb3cf','#f088ae','#c7618c'],fx:'candy',
 tex:(u,v,X,Y,l,s,top)=>{if(l){const a=(u+.5)*4%1,b=(v+.5)*4%1;if(a<.17||b<.17)return['#e0a25c',0,0];return[a<.36||b<.36?mix(top,'#8a4a1c',.2):a>.86||b>.86?mix(top,'#ffffff',.35):top,0,0]}
  const e=big(u,v)+Math.sin(Math.atan2(v,u)*6+s)*.018;if(e>.45)return[mix(top,'#3f9c8c',.4),0,0];if(e>.41)return[mix(top,'#ffffff',.45),0,0];
  for(let i=0;i<7;i++){const su=(rnd(s+i*3.3)-.5)*.66,sv=(rnd(s+i*7.7)-.5)*.66,an=rnd(s+i)*3.14,x=u-su,y=v-sv,p=x*Math.cos(an)+y*Math.sin(an),q=y*Math.cos(an)-x*Math.sin(an);if(Math.abs(p)<.055&&Math.abs(q)<.02)return[pick(['#ff5f9a','#ffc02e','#6f7dff','#ffffff','#ff8746'],rnd(s+i*11)),0,0]}
  return[u+v<-.5&&u+v>-.62?'#e9fffa':top,0,0]}},
garden:{name:'Wild garden',price:140,shine:.08,lite:'#d8d0ab',dark:'#5fa04a',sl:['#a39c74','#6b4e34'],sr:['#7c7654','#4e3725'],under:['#4c3626','#35261b'],deep:'#120d08',pil:['#a9b888','#87966d','#606d4d'],fx:'garden',
 tex:(u,v,X,Y,l,s,top)=>{if(l){const[k,g]=shard(u,v,s,5);if(g<.045||big(u,v)>.47)return[g<.02?'#3f7a35':'#5a9646',0,0];const q=shard(u-.012,v-.03,s,5);return[q[0]!==k||q[1]<.05?mix(top,'#ffffff',.4):mix(top,k%2?'#8f8a66':'#ffffff',.08+rnd(s+k)*.12),0,(rnd(s+k*3)-.5)*.3]}
  const cx=Math.floor((X+(Math.floor(Y/4)%2)*3)/6),cy=Math.floor(Y/4),px=((X+(cy%2)*3)%6+6)%6,py=((Y%4)+4)%4,n=rnd(cx*7.1+cy*13.7+s);
  if(n>.9&&!dent(u,v,.4)){const c=pick(['#ffe15c','#ff9ac2','#ffffff'],rnd(n*77));if((px===2&&py<3)||(py===1&&px>0&&px<4))return[px===2&&py===1?'#f2a93c':c,0,0]}
  if(n<.42&&((px===1&&py>0)||(px===3&&py>1)))return['#8ccb62',0,0];return[vn(u*3+s,v*3)>.55?mix(top,'#2f6a2c',.26):top,0,0]}},
marble:{name:'Royal marble',price:160,shine:.52,lite:'#f4f0f8',dark:'#34304a',sl:['#bdb4cb','#292335'],sr:['#918aa3','#1d1828'],under:['#3b3549','#292434'],deep:'#0e0b15',pil:['#cbc1da','#a398b8','#776b92'],fx:'royal',
 tex:(u,v,X,Y,l,s,top)=>{const a=line(u,v,s,1),b=line(u,v,s,2),c=line(u,v,s,3),q=mix(top,l?'#d5cbe4':'#544c72',vn(u*2.5+s,v*2.5)*.45);if(a<.013)return[l?'#a398bb':'#f0c25a',l?0:.2,0];if(b<.009)return[l?'#b9afcd':'#b98a3e',0,0];if(a<.05)return[mix(q,l?'#b9afcd':'#8a6a3c',.35),0,0];if(c<.008)return[mix(q,l?'#a398bb':'#8a6a3c',.45),0,0];return[q,0,0]}},
ice:{name:'Frozen lake',price:180,shine:.52,lite:'#e6f3fa',dark:'#5b9fcb',sl:['#a9cfe2','#467fa8'],sr:['#83afc8','#34638a'],under:['#3b6a8c','#294c69'],deep:'#0b1926',pil:['#cfe6f1','#9cc6dc','#6c9db9'],fx:'snow',
 tex:(u,v,X,Y,l,s,top)=>{if(l){const d=vn(u*4+s,v*4);return[d>.62?'#ffffff':d<.3?mix(top,'#8fbcd6',.32):top,rnd(X*3.1+Y*17.3+s)>.985?.5:0,(d-.5)*.5]}
  const a=line(u,v,s,1),b=line(u,v,s,2),q=mix(mix(top,'#1f4f80',vn(u*2+s,v*2)*.6),'#bfe6f7',Math.max(0,big(u,v)-.36)*2.4);if(a<.011)return['#f2fcff',.25,0];if(a<.034)return[mix(q,'#dff5ff',.38),0,0];if(b<.008&&u>-.1)return['#cdeefb',0,0];if(rnd(Math.floor(X/2)*5.1+Math.floor(Y/2)*3.3+s)>.985)return['#e6f8ff',0,0];return[q,0,0]}},
neon:{name:'Neon grid',price:220,shine:.46,lite:'#2b2350',dark:'#16122c',sl:['#231c44','#15112a'],sr:['#1a1534','#0f0c20'],under:['#1a1433','#120e25'],deep:'#07050f',pil:['#3a2f6b','#2a2150','#1c1638'],fx:'neon',
 tex:(u,v,X,Y,l,s,top)=>{const e=big(u,v),c=l?'#45f0ff':'#ff4fd0',cut=Math.abs(Math.abs(u)-Math.abs(v))<.09;if(e>.37&&e<.415&&!cut)return[c,.78,0];if(cut&&e>.31&&e<.35)return[c,.5,0];if(e<.055)return[c,rnd(s)>.5?.6:.12,0];if(e<.26&&(Math.abs(u%.13)<.012||Math.abs(v%.13)<.012))return[mix(top,c,.24),.08,0];return[top,0,0]}},
molten:{name:'Molten core',price:250,shine:.3,lite:'#6a5963',dark:'#372d38',sl:['#4d3f48','#2c232b'],sr:['#392f37','#1f191e'],under:['#3a2220','#2a1817'],deep:'#160806',pil:['#6a5862','#4c3e47','#33292f'],fx:'molten',
 tex:(u,v,X,Y,l,s,top)=>{const[k,g]=shard(u,v,s,6),q=shard(u-.012,v-.035,s,6),w=.016+vn(u*7+s,v*7)*.045;if(g<w){if(l)return[g<w*.5?'#ff9a3c':'#8a2f14',g<w*.5?.55:.2,0];return[g<w*.45?'#ffe08a':g<w*.8?'#ff8a2a':'#d8431a',g<w*.8?.95:.6,0]}const c=mix(top,k%2?'#000000':'#ffffff',.05+rnd(s+k*4)*.09);return[q[0]!==k||q[1]<w?mix(c,'#ffb48a',.32):g<w+.05?mix(c,'#7a2a14',l?.22:.4):c,0,(rnd(s+k*3)-.5)*.5]}},
desert:{name:'Sun temple',price:110,shine:.12,lite:'#ecd09a',dark:'#c08a4e',sl:['#c9a267','#8f6236'],sr:['#a57f4b','#6d4826'],under:['#6b4a2c','#4c341f'],deep:'#1b1008',pil:['#dcb679','#b88f56','#8a6638'],fx:'sand',
 tex:(u,v,X,Y,l,s,top)=>{const e=big(u,v),g=mix(top,'#6b3f1c',.42),h=mix(top,'#fff0c4',.4);if(l){const d=(u+v)*.5+.5+Math.sin((u-v)*9+s)*.02;if(d<.16)return[mix(top,'#fff0c4',.45),0,0];return[Math.abs((d*7)%1-.5)<.07?mix(top,'#b98a4c',.25):top,0,0]}
  if(e>.34&&e<.37)return[g,0,0];if(e>.37&&e<.39)return[h,0,0];const r=Math.hypot(u,v),k=Math.floor(rnd(s*1.9)*3);if(k===0){const a=Math.atan2(v,u);if(r<.09)return[g,0,0];if(r>.13&&r<.25&&Math.cos(a*8)>.45)return[g,0,0]}else if(k===1){const y=Math.abs(v)*1.9+u*u*2.2;if(Math.abs(y-.26)<.05&&Math.abs(u)<.3)return[g,0,0];if(r<.075)return[r<.035?h:g,0,0]}else if(Math.abs(Math.abs(u)+Math.abs(v)-.22)<.028||r<.05)return[g,0,0];return[top,0,0]}},
reef:{name:'Coral reef',price:140,shine:.38,lite:'#efe2b8',dark:'#2f8fa0',sl:['#c2b385','#24707f'],sr:['#988c66','#1a5562'],under:['#2b5a63','#1e424b'],deep:'#07181d',pil:['#f2a58e','#d67f70','#a85a55'],fx:'reef',
 tex:(u,v,X,Y,l,s,top)=>{if(l){const w=Math.sin((u*1.2+v*.4+Math.sin(v*6+s)*.07)*24);if(s*7%1>.6){const a=Math.atan2(v-.05,u+.05),r=Math.hypot(v-.05,u+.05);if(r<.13+.075*Math.cos(a*5))return[r<.04?'#ffd3a8':'#ff9360',0,0]}return[w>.82?mix(top,'#b79a5c',.4):w>.55?mix(top,'#ffffff',.3):top,0,0]}
  for(let i=0;i<4;i++){const cu=(rnd(s+i*5.1)-.5)*.7,cv=(rnd(s+i*9.7)-.5)*.7,r=Math.hypot(u-cu,v-cv),R=.07+rnd(s+i)*.06;if(r<R){const c=pick(['#ff7d9c','#ffb45e','#c68bff'],rnd(s+i*2));return[r<R*.35?mix(c,'#ffffff',.5):r>R*.78?mix(c,'#3a1030',.35):(X+Y)%3?c:mix(c,'#ffffff',.25),0,(u-cu)*4]}}
  const q=line(u,v,s,2);return[q<.016?'#8fe6e4':q<.035?mix(top,'#8fe6e4',.35):mix(top,'#1c6675',vn(u*3+s,v*3)*.5),0,0]}},
stars:{name:'Observatory',price:190,shine:.5,lite:'#3d4690',dark:'#181c44',sl:['#2f3670','#14183a'],sr:['#232956','#0e112b'],under:['#1b1f45','#121531'],deep:'#05060f',pil:['#c9a458','#a17c3c','#735527'],fx:'cosmos',
 tex:(u,v,X,Y,l,s,top)=>{const e=big(u,v),r=Math.hypot(u,v);if(e>.435&&e<.465)return['#d9b25c',.1,0];if(l){if(r>.29&&r<.315||r>.2&&r<.217)return['#d9b25c',.12,0];const a=Math.atan2(v,u);if(r>.315&&r<.36&&Math.abs((a/6.283*12+12)%1-.5)<.09)return['#d9b25c',.1,0];if(r<.07)return[r<.035?'#fff6d0':'#ffd97a',.8,0];return[mix(top,'#1d2258',vn(u*3+s,v*3)*.6),0,0]}
  const P=[];for(let i=0;i<4;i++)P.push([(i-1.5)*.21+(rnd(s+i)-.5)*.08,(rnd(s+i*3)-.5)*.55]);for(let i=0;i<4;i++){const d=Math.hypot(u-P[i][0],v-P[i][1]);if(d<.034)return['#ffffff',1,0];if(i){const[x0,y0]=P[i-1],[x1,y1]=P[i],t=Math.max(0,Math.min(1,((u-x0)*(x1-x0)+(v-y0)*(y1-y0))/((x1-x0)**2+(y1-y0)**2)));if(Math.hypot(u-x0-(x1-x0)*t,v-y0-(y1-y0)*t)<.011)return['#7f9bff',.4,0]}}
  if(rnd(Math.floor(X/2)*3.3+Y*7.9+s)>.975)return['#bfd0ff',.6,0];return[mix(top,'#4a2a7a',Math.max(0,vn(u*2+s,v*2)-.4)*1.1),0,0]}},
haunted:{name:'Graveyard',price:240,shine:.3,lite:'#8b86a0',dark:'#3f3a55',sl:['#6a6680','#2e2a40'],sr:['#504c64','#211e30'],under:['#383349','#282438'],deep:'#0b0912',pil:['#7d7892','#5c5870','#403c52'],fx:'haunt',
 tex:(u,v,X,Y,l,s,top)=>{const e=big(u,v),k=rnd(s*2.7);if(l){const a=line(u,v,s,1);if(a<.012)return[mix(top,'#14101e',.6),0,0];if(e+vn(u*9+s,v*9)*.2>.56)return['#5d7a5a',0,0];return[vn(u*5+s,v*5)>.62?mix(top,'#ffffff',.14):top,0,0]}
  if(k>.45){const x=u-v,y=(u+v)*1.15+.03,r=Math.hypot(x,y*1.05);if(r<.21&&y<.09||Math.abs(x)<.11&&y>=.09&&y<.21){if(Math.hypot(Math.abs(x)-.085,y+.005)<.048)return['#9dff7a',.85,0];if(y>.12&&Math.abs(x%.07)<.013)return[mix(top,'#14101e',.6),0,0];return['#b9b2cc',0,0]}}else if(Math.abs(e-.33)<.018)return[mix(top,'#14101e',.5),0,0];return[mix(top,'#1c1830',vn(u*3+s,v*3)*.45),0,0]}},
carpet:{name:'Throne room',price:260,shine:.2,lite:'#f0e6cf',dark:'#3a4f9a',sl:['#c9b98e','#2a3a78'],sr:['#9c8d66','#1e2a5a'],under:['#5a4a34','#3f3424'],deep:'#100d14',pil:['#e2c983','#b79650','#80642f'],fx:'royal',
 tex:(u,v,X,Y,l,s,top)=>{const e=big(u,v),d=Math.abs(u)+Math.abs(v),r=Math.hypot(u,v),a=Math.atan2(v,u);if(l){if(d<.17)return['#3a4f9a',0,0];if(d<.21)return['#e3b04b',0,0];if(e>.4&&e<.43)return['#d8c39a',0,0];return[top,0,0]}
  if(e>.4&&e<.45)return['#e3b04b',0,0];if(e>.33&&e<.36)return['#7f95e0',0,0];if(r<.05)return['#fff0b8',0,0];if(r<.22&&r>.05&&Math.cos(a*4)>.55-r)return['#e3b04b',0,0];if(r<.29&&Math.cos(a*4+3.14)>.8)return['#7f95e0',0,0];return[(X+Y*2)%4===0?mix(top,'#000000',.12):top,0,0]}}};
BOARDS.tournament={name:'Tournament',price:70,shine:.3,lite:'#f0eed4',dark:'#6f9a55',sl:['#b98d5a','#7c5230'],sr:['#94693e','#583720'],under:['#5a3a22','#412817'],deep:'#120c08',pil:['#c79a63','#9c7143','#6d4a29'],fx:'tavern',
 tex:(u,v,X,Y,l,s,top)=>{const e=big(u,v);if(e>.43&&e<.45)return[mix(top,l?'#8a9a5a':'#e8f0c8',.4),0,0];return[(X*3+Y*5)%7===0?mix(top,'#ffffff',.12):(X+Y*3)%5===0?mix(top,'#1a2a10',.08):top,0,0]}};
BOARDS.honey={name:'Honeycomb',price:110,shine:.44,lite:'#ffd873',dark:'#d98a1f',sl:['#d9962e','#8f5313'],sr:['#a86f1e','#66390c'],under:['#6e4012','#4c2b0c'],deep:'#160c04',pil:['#ffc84f','#d9922a','#9a6018'],fx:'honey',
 tex:(u,v,X,Y,l,s,top)=>{const px=u*4.2+9,py=v*4.2+9,q=(x,y)=>{const a=((x%1)+1)%1-.5,b=((y%1.732)+1.732)%1.732-.866;return[a,b,a*a+b*b]},A=q(px,py),B=q(px-.5,py-.866),C=A[2]<B[2]?A:B,id=rnd(Math.round((px-C[0])*2)*3.1+Math.round((py-C[1])*2)*7.7+s),d=.5-Math.max(Math.abs(C[0]),Math.abs(C[0])*.5+Math.abs(C[1])*.866);
  if(d<.075)return[l?'#fff0b0':'#ffc24a',0,0];if(id>.62)return[d<.14?'#a85f0e':C[0]+C[1]<-.2?'#ffe9a0':'#f0a024',id>.85&&d>.14?.22:0,0];return[d<.15?mix(top,'#7a430a',.4):mix(top,'#7a430a',.12+id*.2),0,C[0]*.7]}};
const star=(x,y,p)=>rnd(x*3.7+y*11.9)>p;
const HORSES={
squire:{name:'White knight',price:0,w:'#f6ead2',mane:['#3d6fc4','#5b8fe0','#325da8'],trim:'#e3b04b',ghost:'150,225,255',dust:['#b8a78c']},
zebra:{name:'Zebra',price:60,w:'#f7f3ec',mane:['#2a2430','#f7f3ec','#2a2430'],trim:'#b9aec6',ghost:'235,230,245',dust:['#d8c39a','#b39a70'],shape:'crest',pat:(x,y)=>x>25&&y>12?'#3a323f':Math.sin(y*1.02-x*.42+Math.sin(x*.4+y*.12)*.9)>.42+Math.max(0,x-17)*.035?'#2a2430':null,band:'#2a2430'},
dragon:{name:'Jade dragon',price:110,w:'#4fb98a',mane:['#ffd257','#f29a2e','#d9632a'],trim:'#ffd98a',ghost:'110,240,170',dust:['#7fe0ae','#ffd257'],eye:'#ffe14a',shape:'spine',horns:'#ffe9b8',pat:(x,y)=>{const r=Math.floor(y/3),a=((x+(r%2)*2)%4+4)%4,b=((y%3)+3)%3;return x>24?(y>16?'#8fe0b8':null):b===2&&a!==0||b===1&&a===0?'#2f8f68':x>15&&y>20?'#c9efb4':null},fx:'jade'},
clockwork:{name:'Clockwork',price:120,w:'#d0a05a',mane:['#8b95a5','#aab4c4','#6b7484'],trim:'#eef2f6',ghost:'255,205,130',dust:['#c9c4bd','#8d8a88'],eye:'#6ff2ff',shape:'plate',pat:(x,y)=>{const r=Math.hypot(x-13.5,y-22),a=Math.atan2(y-22,x-13.5);if(r<1.6)return'#6ff2ff';if(r<3)return'#8a5f2c';if(r<4.6+(Math.cos(a*6)>.2?1:0))return'#f0cb86';if(r<6.4)return'#a87838';if(y===13&&x<20||x===24)return'#96682f';if(y===11&&x%4===1||x===26&&y===17)return'#ffeec2';return null},fx:'steam'},
bone:{name:'Bone rider',price:120,w:'#eae3cd',mane:['#5a4a78','#3f3358','#74619a'],trim:'#9a8f78',ghost:'190,235,190',dust:['#cfc7ae'],eye:'#7dff8a',shape:'rag',socket:1,pat:(x,y)=>y>17&&y<33&&x>9?(y%4===0||y%4===1&&x>16?'#5b5164':x<12?'#cfc5aa':null):x>22&&y>17&&y<20&&x%2?'#5b5164':x>26&&y>14&&y<17?'#5b5164':null,fx:'wisp2'},
crusader:{name:'Crusader',price:130,w:'#c6cfdd',mane:['#d8344a','#ff6072','#a31f35'],trim:'#ffd257',ghost:'225,235,255',dust:['#dfe6f0'],eye:'#ffe27a',shape:'plume',pat:(x,y)=>{if(y>7&&y<12&&x>17&&x<24)return'#2a2838';if(x>20&&y>13&&y<19&&(x+y)%3===0)return'#59627a';if(Math.abs(y-13-(x-18)*.35)<.8&&x>11)return'#8893a8';if(y>21&&y<32){if(Math.abs(x-14)<1.6&&y<31||Math.abs(y-25)<1.5&&x>10&&x<19)return'#d8344a'}return y>19&&y<21?'#8893a8':null},fx:'glint'},
frost:{name:'Frostborn',price:140,w:'#9ed4f0',mane:['#ffffff','#d2effb','#b4e0f5'],trim:'#4f8fc4',ghost:'210,245,255',dust:['#ffffff','#c3ecff'],eye:'#ffffff',shape:'spike',fx:'frost',pat:(x,y)=>{const a=(x*1.1+y*.6),b=(x*.5-y*.9);return Math.abs(a%9)<.9?'#e8f8ff':Math.abs(b%11)<.9?'#cbeafa':vn(x*.2,y*.2)>.55?'#83c2e6':null}},
phantom:{name:'Phantom',price:160,w:'#8ff0dc',mane:['#d6fff4','#a8f5e4','#6fd9c8'],trim:'#d6fff4',ghost:'120,255,220',dust:['#8ff0dc'],eye:'#ffffff',glow:.42,fade:.74,float:5,shape:'smoke',wisp:1,fx:'wisp'},
gold:{name:'Champion',price:180,w:'#ffc845',mane:['#c22f3e','#e8505c','#96202f'],trim:'#fff1b8',ghost:'255,215,110',dust:['#ffe28a','#ffc845'],hat:'crown',fx:'glint',pat:(x,y)=>{const d=((x+y*.5)%11+11)%11;return d<1.1?'#fff3c0':y>22&&y<31&&Math.abs(((y-22)+Math.abs(x-14))%5-1)<.8?'#d9952a':null}},
nightmare:{name:'Nightmare',price:190,w:'#3c3052',mane:['#f3c4ff','#c45cff','#7a2be0'],trim:'#8a35e0',ghost:'170,90,255',dust:['#8a35e0','#4a2a70'],eye:'#ff4b5c',maneGlow:.95,shape:'flame',fire:1,fx:'smoke',pat:(x,y)=>Math.abs(vn(x*.28,y*.28)-.5)<.035?['#b04cff',.7]:null},
firemane:{name:'Firemane',price:200,w:'#4a2a28',mane:['#fff2a8','#ffb02e','#ff5a1c'],trim:'#ffb347',ghost:'255,140,50',dust:['#ff9a2e','#ffd257'],eye:'#fff0b0',maneGlow:1,shape:'flame',fire:1,fx:'fire',pat:(x,y)=>{const d=Math.abs(vn(x*.24+3,y*.24)-.5);return d<.03?['#ffb02e',.9]:d<.07?['#a8391a',.3]:null}},
unicorn:{name:'Unicorn',price:200,w:'#fff6fb',mane:['#ff7d9c','#ffa65e','#ffe066','#7fe08a','#6cc4f5','#b48bff'],trim:'#ffc2e2',ghost:'255,180,235',dust:['#ff9ac2','#ffe66b','#7fe0ff'],maneGlow:.25,horn:'#ffd866',shape:'curl',fx:'rainbow',pat:(x,y)=>Math.hypot(x-22,y-14)<2.2?'#ffd0e4':null},
cosmic:{name:'Stardust',price:200,w:'#221c50',mane:['#7ff0ff','#8a7bff','#ff6fd0'],trim:'#ffd98a',ghost:'150,150,255',dust:['#7ff0ff','#ff9ae0','#ffffff'],eye:'#ffffff',maneGlow:.75,shape:'smoke',grad:1,fx:'cosmos',pat:(x,y)=>star(x,y,.95)?['#ffffff',1]:star(y,x,.965)?['#ffd98a',.9]:vn(x*.17,y*.17)>.56?['#6a3ab0',.22]:vn(x*.2+9,y*.2)>.62?['#2f5bc0',.2]:null},
toxic:{name:'Toxic',price:240,w:'#34403a',mane:['#eaff7a','#a6f03c','#3fae3a'],trim:'#a6f03c',ghost:'170,255,90',dust:['#a6f03c','#5fcf4a'],eye:'#eaff7a',maneGlow:.9,shape:'smoke',fire:1,fx:'toxic',pat:(x,y)=>{const e=9+vn(x*.55,1)*11;return y<e&&y>2?(y>e-1.6?['#eaff7a',.8]:['#6fd23f',.45]):Math.hypot(x-13,y-26)<1.6||Math.hypot(x-19,y-29)<1.2?['#a6f03c',.7]:null}},
sakura:{name:'Sakura',price:260,w:'#fff3f0',mane:['#ffb3cf','#ffd6e4','#f083ae'],trim:'#7a4a3a',ghost:'255,190,215',dust:['#ffb3cf','#ffd6e4'],shape:'curl',fx:'petal',pat:(x,y)=>{for(const[a,b]of[[12,24],[17,30],[15,17]]){const r=Math.hypot(x-a,y-b),t=Math.atan2(y-b,x-a);if(r<.9)return'#ffd257';if(r<2.2+Math.cos(t*5)*.7)return'#ff9ac2'}return Math.abs(y-20-(x-10)*.8)<.6&&x<17?'#a8705a':null}}};
HORSES.thunder={name:'Thunder',price:150,w:'#566086',mane:['#fffbd0','#ffe14a','#ffab1c'],trim:'#ffe14a',ghost:'255,235,120',dust:['#ffe14a','#ffffff'],eye:'#fff6a0',maneGlow:.95,shape:'spike',fx:'bolt',pat:(x,y)=>{const z=Math.abs(((y+x*.25)%8+8)%8-4)*1.1;return Math.abs(x-11-z)<.9&&y>14&&y<32?['#ffe14a',.85]:vn(x*.2+4,y*.2)>.6?'#475075':null}};
// The enemy army: body c, shaded parts k, trim, eyes
const ARMIES={
red:{name:'Red army',price:0,c:'#d23a55',k:'#a52747',edge:'#e3b04b',eye:'#ffe27a',mane:['#5b1c40','#8a2c52','#43142f']},
obsidian:{name:'Obsidian',price:90,c:'#5a5270',k:'#3b3550',edge:'#ff7a3c',eye:'#ffb03c',mane:['#ff7a3c','#ffb03c','#c9421c'],glow:.6,pat:(x,y)=>Math.abs(vn(x*.3+7,y*.24)-.5)<.05?['#ff7a3c',.7]:null},
slime:{name:'Slime',price:110,c:'#6fcf3f',k:'#3f9a38',edge:'#d8ff8a',eye:'#ffffff',mane:['#2f8a4a','#4fc06a','#1f6a3a'],pat:(x,y)=>Math.hypot(((x+40)%9)-4,((y+x*.7+40)%8)-4)<1.6?['#c9ff7a',.45]:null},
ginger:{name:'Gingerbread',price:120,c:'#b9743b',k:'#8f5328',edge:'#fff6ea',eye:'#ffffff',mane:['#fff6ea','#ffd9e4','#f3c7d4'],pat:(x,y)=>y>5&&y%7===3&&((x%4)+4)%4<2?pick(['#ff6f9a','#7fe08a','#ffe066'],rnd(y*3+Math.floor(x/4))):y>5&&y%7===6&&(x+y)%3?'#fff6ea':null},
iron:{name:'Iron guard',price:140,c:'#94a0b4',k:'#677187',edge:'#e58a3c',eye:'#7ff0ff',mane:['#e58a3c','#ffb347','#b9622a'],pat:(x,y)=>y%6===1&&((x%5)+5)%5===2?'#e6edf6':y%6===4?'#76819a':null},
ghost:{name:'Ghosts',price:150,c:'#a8b4ff',k:'#7f88e0',edge:'#eef1ff',eye:'#fff6b0',mane:['#eef1ff','#cdd5ff','#98a4f0'],pat:(x,y)=>{const v=vn(x*.16+3,y*.14);return[v>.55?'#c9d2ff':y<8?'#8a94ea':'#a8b4ff',.28]}}};
const KINDS={knight:HORSES,hat:HATS,foe:ARMIES,board:BOARDS},BASE={knight:'squire',hat:'none',foe:'red',board:'dungeon'},EACH=Object.keys(KINDS);
const CAMP={};function armyOf(id){if(CAMP[id])return CAMP[id];const o=ARMIES[id],A={s:{},g:{}};for(const t of'pbrqk')A.s[t]=piece(t,undefined,undefined,o);A.s.n=horse(-1,{w:o.c,mane:o.mane,trim:o.edge,eye:o.eye,maneGlow:o.glow,pat:o.pat&&((x,y)=>o.pat(x-14,40-y))});for(const t in A.s)A.g[t]=A.s[t].ghost();return CAMP[id]=A}
let FOEC=[];function muster(id){const A=armyOf(id),o=ARMIES[id];Object.assign(SPR,A.s);Object.assign(GH,A.g);FOEC=[mix(o.c,'#ffffff',.4),o.c,o.k,o.edge]}
const CLEAR=50,FAST=50;
let own=mem.get('own',{}),use={...BASE,...mem.get('use',{})};
for(const k of EACH){own[k]=own[k]||[BASE[k]];if(!KINDS[k][use[k]])use[k]=BASE[k]}
let wear={...use};
// The purse is worked out from cleared rooms, so earlier wins count and nothing can be paid twice
const earned=w=>Object.entries(w).reduce((n,[i,t])=>ROOMS[i]?n+CLEAR+(t<=ROOMS[i].par?FAST:0):n,0);
const purse=()=>earned(won)-EACH.reduce((n,t)=>n+own[t].reduce((n,k)=>n+(KINDS[t][k]?KINDS[t][k].price:0),0),0);
const look3=()=>wear.board==='dungeon'?LANDS[land]:BOARDS[wear.board];   // the palette in use
const shine=()=>BOARDS[wear.board].shine;
const STABLE={};function horseOf(id,hat=wear.hat){const key=id+' '+hat;if(STABLE[key])return STABLE[key];const k={...HORSES[id],wear:hat},b={...k,w:mix(k.w,'#9fe0ff',.55),mane:['#3f8fe8','#7fc4ff','#2f74c8'],glow:.18};const o={n:[horse(1,k),horse(-1,k)],r:[horse(1,b),horse(-1,b)]};o.g={n:o.n.map(s=>s.ghost(k.ghost)),r:o.r.map(s=>s.ghost('130,205,255'))};return STABLE[key]=o}
let KN=horseOf(wear.knight),KG=KN.g;muster(wear.foe);
function dress(kind,id){wear={...wear,[kind]:id};if(kind==='knight'||kind==='hat'){KN=horseOf(wear.knight);KG=KN.g}else if(kind==='foe')muster(id);else{parts=[];slabs=new Map();PIL=pillar();bkey=skey=''}}

// ---- Ambience, a little of it every frame
const F=()=>Math.random();
function mote(o){if(!calm&&parts.length<260)parts.push({a:0,b:0,g:0,w:1,e:1,l:100,sw:0,ph:F()*6,...o})}
const anyTile=()=>{for(let i=0;i<9;i++){const x=Math.floor(F()*lv.w),y=Math.floor(F()*lv.h);if(!solid(lv,s,x,y))return at(x+(F()-.5)*.7,y+(F()-.5)*.7)}return at(...s.k)};
function ambient(now){if(calm)return;const id=wear.board==='dungeon'?['crypt','flood','ember','sky','royal','aurora','clock'][land]:BOARDS[wear.board].fx,c=p=>F()<p,X=()=>F()*Ww,Y=()=>F()*Wh;
  // torches throw embers everywhere, and moths visit them in friendlier places
  fires.forEach((f,i)=>{if(lit[i]>.5&&c(.07)){const[a,b]=at(...f);mote({x:a+(F()-.5)*8,y:b-28,a:(F()-.5)*.35,b:-.45-F()*.5,l:60+F()*60,sw:.35,c:pick(['#ffb347','#ffd98a','#ff7a22'],F())})}});
  if(id==='crypt'){if(c(.09))mote({x:X(),y:Y(),b:-.08,a:.05,l:170,sw:.12,c:'#b9a5e0'});if(c(.025))glint('#e6dcff')}
  if(id==='flood'){if(c(.08))mote({x:X(),y:Y(),b:-.2,l:130,sw:.25,c:'#9fe8dc'});if(c(.05)){const[a,b]=anyTile();mote({x:a,y:b-70,b:.6,g:.09,l:30,e:0,c:'#a8f0ea',drip:b})}}
  if(id==='ember'){if(c(.32))mote({x:X(),y:Wh,a:(F()-.5)*.3,b:-.6-F()*.7,l:210,sw:.4,c:pick(['#ff9a4a','#ffcf6b','#ff5a22'],F()),w:F()>.85?2:1});if(c(.05))mote({x:X(),y:0,b:.25,l:230,sw:.3,e:0,c:'#6b5a5c'})}
  if(id==='tavern'){if(c(.12))mote({x:X(),y:Y(),b:-.05,a:.06,l:190,sw:.15,c:'#ffd89a'})}
  if(id==='candy'){if(c(.09))mote({x:X(),y:Wh*.4+F()*Wh*.6,b:-.3,l:140,sw:.4,ringy:2+Math.floor(F()*2),c:pick(['#ffb3cf','#bff0e4','#fff0da'],F())});if(c(.06))glint(pick(['#ff9ac2','#fff0a8','#9fe8ff'],F()))}
  if(id==='garden'){if(c(.05))mote({x:X(),y:Y(),a:(F()-.5)*.3,b:-.03,l:240,sw:.8,blink:1,c:'#d8ff6b',w:2});if(c(.035))mote({x:X(),y:0,b:.32,a:.12,l:260,sw:.9,e:0,w:2,c:pick(['#8fc45a','#e0a13a','#c7e07a'],F())});if(c(.03)){const[a,b]=anyTile();mote({x:a,y:b,b:-.18,l:80,sw:.5,c:'#ff9ac2',e:0})}}
  if(id==='royal'){if(c(.1))mote({x:X(),y:Y(),b:-.1,l:170,sw:.15,c:'#ffe28a'});if(c(.07))glint('#fff6d8')}
  if(id==='sky'){if(c(.08))mote({x:X(),y:Y(),a:.25,b:-.04,l:200,sw:.25,c:'#cfd8ff'});if(c(.03))glint('#ffffff');if(c(.004))comet()}
  if(id==='haunt'){if(c(.05))mote({x:X(),y:Y(),b:-.18,l:190,sw:.7,w:2,c:pick(['#9dff7a','#b9a5ff'],F())});if(c(.1))mote({x:X(),y:Wh*.5+F()*Wh*.5,a:.18,l:200,sw:.2,e:0,w:2,c:'#6a6680'})}
  if(id==='sand'){if(c(.5))mote({x:-2,y:Y(),a:1.1+F()*1.2,b:.12,l:260,sw:.3,e:0,w:F()>.8?2:1,c:pick(['#e9cf9a','#cfa86a'],F())});if(c(.03))glint('#fff0c4')}
  if(id==='reef'){if(c(.16)){const[a,b]=anyTile();mote({x:a,y:b,b:-.35-F()*.25,l:150,sw:.45,...(F()>.45?{ringy:1+Math.floor(F()*3)}:{w:2}),c:'#c8fbff'})}if(c(.05))mote({x:X(),y:Y(),a:.12,b:.05,l:200,sw:.3,e:0,c:'#ffd3a8'})}
  if(id==='cosmos'){if(c(.09))glint(pick(['#ffffff','#bfd0ff','#ffe7a8'],F()));if(c(.05))mote({x:X(),y:Y(),b:-.07,l:190,sw:.2,c:pick(['#8fa6ff','#ffb0f0','#ffffff'],F())});if(c(.007))comet()}
  if(id==='snow'){if(c(.6))mote({x:X()+20,y:-2,a:-.18,b:.45+F()*.4,l:300,sw:.35,e:0,w:F()>.75?2:1,c:'#eaf9ff'});if(c(.06))glint('#ffffff')}
  if(id==='aurora'){if(c(.28))mote({x:X()+20,y:-2,a:-.12,b:.35+F()*.35,l:320,sw:.3,e:0,w:F()>.8?2:1,c:'#eaf6ff'});if(c(.05))glint('#ffffff')}
  if(id==='clock'){if(c(.05)){const[a,b]=anyTile();for(let i=0;i<4;i++)mote({x:a+(F()-.5)*8,y:b+6,a:(F()-.5)*.3,b:-.35-F()*.35,l:50+F()*40,sw:.3,e:0,w:3,c:pick(['#a8917c','#8a7464'],F())})}if(c(.12))mote({x:X(),y:Y(),b:-.12,l:160,sw:.2,c:'#ffcf7a'});if(c(.04))glint('#fff0c0')}
  if(id==='honey'){if(c(.1))mote({x:X(),y:Y(),b:-.08,l:170,sw:.2,c:'#ffd873'});if(c(.03))mote({x:X(),y:Y(),a:(F()-.5)*1.1,b:(F()-.5)*.3,l:180,sw:1.3,e:0,w:2,c:pick(['#ffd22e','#3a2410'],F())});if(c(.05))glint('#fff3c0')}
  if(id==='neon'){if(c(.2)){const[a,b]=anyTile();mote({x:a,y:b,b:-.55-F()*.4,l:70,c:F()>.5?'#45f0ff':'#ff4fd0',w:F()>.7?3:2})}if(c(.03))glint('#b8fbff')}
  if(id==='molten'){if(c(.38)){const[a,b]=anyTile();mote({x:a,y:b,a:(F()-.5)*.4,b:-.5-F()*.8,l:80+F()*70,sw:.4,c:pick(['#ffd257','#ff8a2a','#ff5020'],F()),w:F()>.85?2:1})}if(c(.07))mote({x:X(),y:0,b:.28,l:230,sw:.3,e:0,c:'#7a6a6c'})}}
function comet(){const x=F()*Ww*.7,y=F()*Wh*.3;for(let i=0;i<14;i++)mote({x:x-i*3.2,y:y-i*1.5,a:3.4,b:1.6,l:46-i*2,w:i<2?3:i<6?2:1,c:i<3?'#ffffff':'#a9c0ff'})}
function glint(c){const[x,y]=anyTile();mote({x,y,l:22,star:1,c})}
function gusts(){if(calm)return;for(let y=0;y<lv.h;y++)for(let x=0;x<lv.w;x++){const d=WIND[tile(lv,x,y)];if(d&&F()<.09){const[a,b]=at(x-d[0]*.4+(F()-.5)*.5*Math.abs(d[1]),y-d[1]*.4+(F()-.5)*.5*Math.abs(d[0]));mote({x:a,y:b-2-F()*8,a:(d[0]-d[1])*.8,b:(d[0]+d[1])*.4,l:34,c:'#e4f0ff'})}}}
function moths(L,now){const id=wear.board;if(calm||!(id==='wood'||id==='dungeon'&&land===0||id==='garden'))return;fires.slice(0,2).forEach((f,i)=>{if(lit[i]<.5)return;const[a,b]=at(...f),t=now/420+i*4,x=Math.round(a+Math.cos(t)*13+Math.sin(t*2.3)*4),y=Math.round(b-34+Math.sin(t*1.7)*7),up=Math.floor(now/70)%2;R(L,'#e9dcc0',enc(0,.6,60),x-2,y-up,2,1);R(L,'#e9dcc0',enc(0,.6,60),x+1,y-up,2,1);R(L,'#8a7a66',enc(0,.6,60),x,y,1,2)})}
function drawPart(L,o){const x=Math.round(o.x),y=Math.round(o.y),m=o.e?glow(1):enc(0,.5,30);if(o.star){const k=o.l>15?22-o.l:o.l>7?6:o.l,n=Math.min(4,Math.ceil(k/2));R(L,o.c,m,x-n,y,n*2+1,1);R(L,o.c,m,x,y-n,1,n*2+1);return}
  if(o.ringy){const r=o.ringy;R(L,o.c,m,x-r+1,y-r,r*2-1,1);R(L,o.c,m,x-r+1,y+r,r*2-1,1);R(L,o.c,m,x-r,y-r+1,1,r*2-1);R(L,o.c,m,x+r,y-r+1,1,r*2-1);return}
  if(o.blink&&Math.sin(o.l*.09+o.ph)<-.1)return;if(o.wave){const r=(o.wave0-o.l)*.7;R(L,o.c,m,x-r,y,3,1);R(L,o.c,m,x+r-2,y,3,1);R(L,o.c,m,x-1,y-r*.5,3,1);R(L,o.c,m,x-1,y+r*.5,3,1);return}
  R(L,o.c,m,x,y,o.w,o.w)}
function moveParts(){const add=[];parts=parts.filter(o=>o.l-->0&&!(o.drip&&o.y>=o.drip&&add.push(o)));for(const o of add)mote({x:o.x,y:o.drip,l:14,wave:1,wave0:14,c:'#a8f0ea'});for(const o of parts){o.x+=o.a+(o.sw?Math.sin(o.l*.07+o.ph)*o.sw:0);o.y+=o.b;o.b+=o.g}}
// What a knight skin sheds as it stands and leaps
function aura(X,Y,now,jumping){const k=HORSES[wear.knight],c=p=>F()<p,sd=dir>0?1:-1;if(calm||!k.fx)return;const mane=()=>({x:X+sd*(6+F()*6),y:Y-14-F()*28});
  if(k.fx==='fire'&&c(jumping?.95:.5))mote({...mane(),a:sd*F()*.3,b:-.4-F()*.6,l:18+F()*20,c:pick(['#fff0b0','#ffd257','#ff8a2a','#ff5020'],F()),w:F()>.5?2:1});
  if(k.fx==='bolt'&&c(jumping?.8:.09)){let x=X-10+F()*20,y=Y-10-F()*30;for(let i=0;i<4;i++){mote({x,y,l:7+F()*5,w:2,c:i%2?'#ffffff':'#ffe14a'});x+=(F()-.5)*6;y+=3}}
  if(k.fx==='smoke'&&c(jumping?.9:.35))mote({...mane(),a:sd*.12,b:-.25-F()*.2,l:34+F()*24,sw:.3,c:pick(['#8a35e0','#d07bff','#4a2a70'],F()),e:F()>.4?1:0,w:2});
  if(k.fx==='glint'&&c(jumping?.4:.035))mote({x:X-9+F()*18,y:Y-6-F()*36,l:22,star:1,c:'#fff6d0'});
  if(k.fx==='frost'&&c(jumping?.8:.14))mote({x:X-10+F()*20,y:Y-F()*34,b:.2,l:40,sw:.3,c:'#eaf9ff'});
  if(k.fx==='wisp'&&c(jumping?.8:.16))mote({x:X-9+F()*18,y:Y-4,b:-.35,l:50,sw:.5,c:'#8ff0dc'});
  if(k.fx==='jade'&&c(jumping?.7:.08))mote({x:X+sd*(-13),y:Y-24,a:-sd*.4,b:-.2,l:30,sw:.2,c:pick(['#7fe0ae','#ffd257'],F()),w:F()>.6?2:1});
  if(k.fx==='wisp2'&&c(jumping?.7:.1))mote({x:X-9+F()*18,y:Y-8,b:-.3,l:46,sw:.4,c:'#7dff8a'});
  if(k.fx==='cosmos'){if(c(jumping?.9:.16))mote({...mane(),a:sd*.1,b:-.12,l:46,sw:.25,c:pick(['#7ff0ff','#ff9ae0','#ffffff'],F()),w:F()>.7?2:1});if(c(.03))mote({x:X-9+F()*18,y:Y-6-F()*36,l:22,star:1,c:'#ffffff'})}
  if(k.fx==='toxic'&&c(jumping?.9:.22))mote({x:X-9+F()*18,y:Y-6-F()*20,b:jumping?.3:-.25,l:34,sw:.2,...(F()>.6?{ringy:1}:{w:2}),c:pick(['#a6f03c','#eaff7a'],F())});
  if(k.fx==='petal'&&c(jumping?.9:.12))mote({...mane(),a:sd*.2,b:.22,l:70,sw:.6,e:0,w:2,c:pick(['#ffb3cf','#ffd6e4','#f083ae'],F())});
  if(k.fx==='steam'&&(jumping?c(.6):c(.09)))mote({x:X-sd*13,y:Y-26,a:-sd*.3,b:-.3,l:26,sw:.2,e:0,w:2,c:'#d8d4ce'});
  if(k.fx==='rainbow'&&c(jumping?1:.12))mote({...mane(),b:jumping?.05:-.2,l:38,sw:.15,w:2,c:pick(['#ff7d9c','#ffb45e','#ffe66b','#7fe08a','#6cc4f5','#b48bff'],F())})}
