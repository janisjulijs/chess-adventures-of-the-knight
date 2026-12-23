// ---- Sprites. Every sprite has a colour canvas (a) and a material canvas (m).
// Material: red/green = surface normal, blue 0-127 = height*2, blue 128-255 = glow.
const canvas=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;c.getContext('2d',{willReadFrequently:true});return c}; // kept in main memory: cheap to stamp and to upload
const hex=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
const INK='#160d1c';
const mix=(a,b,f)=>{const p=hex(a),q=hex(b);return'#'+p.map((v,i)=>Math.round(v+(q[i]-v)*f).toString(16).padStart(2,'0')).join('')};
const rnd=n=>{const t=Math.sin(n*127.1)*43758.5453;return t-Math.floor(t)};
const enc=(x,y,b)=>`rgb(${Math.round(128+x*127)},${Math.round(128+y*127)},${b})`;
class Sprite{ // cx,by is the point that stands on the tile centre
  constructor(w,h,cx,by){Object.assign(this,{w,h,cx,by,ca:new Uint8ClampedArray(w*h*4),cm:new Uint8ClampedArray(w*h*4)})}
  set(x,y,col,nx,ny,glow=0){x=Math.round(x);y=Math.round(y);if(x<0||y<0||x>=this.w||y>=this.h)return;const i=(y*this.w+x)*4,c=hex(col);
    this.ca.set([...c,255],i);this.cm.set([128+nx*127,128+ny*127,glow?128+glow*127:Math.min(126,Math.max(1,this.by-y)*2),255],i)}
  px(x,y,w,h,col,glow=0,nx=0,ny=.3){for(let j=0;j<h;j++)for(let i=0;i<w;i++)this.set(this.cx+x+i,this.by-y+j,col,nx,ny,glow)}
  // stack of discs from the ground up; pts = [height, radius, colour]
  lathe(pts,z0=0){for(let k=0;k<pts.length-1;k++){const[h0,r0,c]=pts[k],[h1,r1]=pts[k+1],n=Math.max(1,Math.ceil((h1-h0)*2));
      const sl=h1===h0?0:Math.max(-.8,Math.min(.8,(r0-r1)/(h1-h0)*.6));
      for(let s=0;s<=n;s++){const f=s/n,r=r0+(r1-r0)*f,y=this.by-z0-(h0+(h1-h0)*f),R=Math.floor(r);
        for(let x=-R;x<=R;x++){const e=Math.sqrt(Math.max(0,r*r-x*x))*.5,u=x/(r+.4),q=Math.sqrt(1-u*u),L=Math.hypot(u,sl,q);
          for(let j=Math.ceil(-e);j<=Math.floor(e);j++){const rim=j>e-1.2;rim?this.set(this.cx+x,y+j,c,u/L,(sl*.9-.1)/L,0):this.set(this.cx+x,y+j,c,0,.866,0)}}}}return this}
  ball(x,h,r,col,glow=0){for(let j=-r;j<=r;j++)for(let i=-r;i<=r;i++)if(i*i+j*j<=r*r+.5)this.set(this.cx+x+i,this.by-h+j,col,i/(r+.7),-j/(r+.7),glow);return this}
  poly(P,x,y,R,colour){ // silhouette puffed up into a rounded form
    const c=canvas(this.w,this.h),g=c.getContext('2d');g.beginPath();P.forEach(([a,b],i)=>i?g.lineTo(a+x,b+y):g.moveTo(a+x,b+y));g.fill();const d=g.getImageData(0,0,this.w,this.h).data;
    const on=(a,b)=>a>=0&&b>=0&&a<this.w&&b<this.h&&d[(b*this.w+a)*4+3]>120;
    const HM=new Map(),H=(a,b)=>{const id=b*1000+a;if(HM.has(id))return HM.get(id);const v=H0(a,b);HM.set(id,v);return v},H0=(a,b)=>{let m=R;for(let j=-R;j<=R;j++)for(let i=-R;i<=R;i++)if(!on(a+i,b+j))m=Math.min(m,Math.hypot(i,j));const u=1-m/R;return Math.sqrt(Math.max(0,1-u*u))*R};
    for(let b=0;b<this.h;b++)for(let a=0;a<this.w;a++)if(on(a,b)){let nx=(H(a-1,b)-H(a+1,b))*.5,ny=-(H(a,b-1)-H(a,b+1))*.5;const L=Math.hypot(nx,ny,1),[c,gl]=colour(a-x,b-y);this.set(a,b,c,nx/L,ny/L,gl)}return this}
  done(line=true){const{w,h}=this,Q=v=>128+Math.round((v-128)/127*2.2)/2.2*127*.94;for(let i=0;i<w*h*4;i+=4)if(this.cm[i+2]<128){this.cm[i]=Q(this.cm[i]);this.cm[i+1]=Q(this.cm[i+1])}
    if(line){const o=this.ca.slice(),on=(a,b)=>a>=0&&b>=0&&a<w&&b<h&&o[(b*w+a)*4+3];
      for(let b=0;b<h;b++)for(let a=0;a<w;a++)if(!on(a,b)&&(on(a-1,b)||on(a+1,b)||on(a,b-1)||on(a,b+1)))this.set(a,b,INK,0,0)}
    this.a=canvas(w,h);this.m=canvas(w,h);this.a.getContext('2d').putImageData(new ImageData(this.ca,w,h),0,0);this.m.getContext('2d').putImageData(new ImageData(this.cm,w,h),0,0);return this}
  recolour(map,pat){for(let y=0;y<this.h;y++)for(let x=0;x<this.w;x++){const i=(y*this.w+x)*4;if(!this.ca[i+3])continue;const k='#'+[0,1,2].map(j=>this.ca[i+j].toString(16).padStart(2,'0')).join(''),n=map[k];if(!n)continue;let c=n,g=0;if(pat&&(k==='#d23a55'||k==='#a52747'||k==='#b93350')){const p=pat(x-this.cx,this.by-y);if(p)[c,g]=Array.isArray(p)?p:[p,0]}this.ca.set(hex(c),i);if(g)this.cm[i+2]=128+g*127}return this}
  ghost(c3='150,225,255'){const c=canvas(this.w,this.h),g=c.getContext('2d');g.drawImage(this.a,0,0);g.globalCompositeOperation='source-atop';g.fillStyle=`rgba(${c3},.72)`;g.fillRect(0,0,this.w,this.h);return c}
  icon(){return litUrl(this.ca,this.cm,this.w,this.h)}
}
// A still picture lit from the upper left, for buttons and cards
function litUrl(ca,cm,w,h,crop){const o=new Uint8ClampedArray(ca);for(let i=0;i<w*h*4;i+=4){const x=(cm[i]-128)/127,y=(cm[i+1]-128)/127,z=Math.sqrt(Math.max(0,1-x*x-y*y)),l=cm[i+2]>140?1.1:.35+Math.round(Math.max(0,-x*.45+y*.55+z*.6)*4)/4*.95;for(let k=0;k<3;k++)o[i+k]*=l}
  const c=canvas(w,h);c.getContext('2d').putImageData(new ImageData(o,w,h),0,0);if(crop){const[x,y,W,H]=crop,q=canvas(W,H);q.getContext('2d').drawImage(c,-x,-y);return q.toDataURL()}return c.toDataURL()}
const EYE='#ffe27a',EDGE='#e3b04b';
const foot=(r,c)=>[[0,r,c],[3,r,c],[3,r-.6,EDGE],[4.2,r-.8,c]];
const eyes=(s,h,d=3)=>{s.px(-d-1,h+1,d*2+3,4,INK);s.px(-d,h,2,2,EYE,1);s.px(d-1,h,2,2,EYE,1)};
function piece(t,c='#d23a55',k='#a52747',o){const s=new Sprite(44,66,22,52);
  if(t==='p'){s.lathe([...foot(10,c),[6,7,c],[9,4.8,k],[15,3.6,k],[16,6.2,EDGE],[17.2,6.2,c],[18,4,c],[19,5.6,c],[22,7,c],[25,6.6,c],[28,4.5,c],[29.6,1,c]]);eyes(s,21);s.px(-1,31,2,3,EDGE)}
  if(t==='b'){s.lathe([...foot(10.5,c),[6,7.5,c],[10,5,k],[19,3.8,k],[20,6.8,EDGE],[21.2,6.8,c],[22,4.4,c],[24,6,c],[27,6.9,c],[31,5.7,c],[36,2.6,c],[38,1,c]]);eyes(s,25);s.ball(0,40,2,EDGE);for(let i=0;i<6;i++)s.px(1+Math.round(i*.7),35-i,2,1,INK)}
  if(t==='r'){const b='#b93350';s.lathe([...foot(12,c),[6,9.5,c],[9,8.6,b],[14,8.2,k],[14.6,8.2,b],[20,7.8,k],[20.6,7.8,b],[24,7.8,b],[25,10,EDGE],[26.4,10,c],[31,10,c],[31,7,INK]]);
    for(const[a,h]of[[-9,34],[-3,37],[4,36],[8,32],[-7,30],[0,29]]){s.px(a-1,h,4,4,c,0,-.2,.2);s.px(a-1,h,4,1,'#ff8f86',0,0,.866)}eyes(s,20,4);s.px(-2,13,5,1,EYE,.8);s.px(0,14,1,4,EYE,.8)}
  if(t==='q'){s.lathe([...foot(12,c),[6,9,c],[10,6,k],[20,4.2,k],[22,4,k],[23,7.4,EDGE],[24.4,7.4,c],[25.4,4.6,c],[27,5.4,c],[34,7,c],[36,8.4,EDGE],[37.5,8.6,EDGE],[37.5,5,k],[39,3,k]]);eyes(s,30);
    for(const[a,h]of[[-8,41],[-4,39],[0,38],[4,39],[8,41],[-3,43],[3,43]])s.ball(a,h,1.6,EDGE);s.ball(0,43,2,'#ff6f86',.6)}
  if(t==='k'){s.lathe([...foot(12.5,c),[6,9.6,c],[10,6.8,k],[21,5,k],[23,5,k],[24,8.2,EDGE],[25.6,8.2,c],[26.6,5.4,c],[34,7.6,c],[35,8,EDGE],[37,8,EDGE],[39,5.5,c],[41,2,c]]);eyes(s,30);s.px(-1,49,3,9,EDGE);s.px(-3,47,7,3,EDGE)}
  if(o)s.recolour({'#d23a55':o.c,'#a52747':o.k,'#b93350':mix(o.c,o.k,.55),'#e3b04b':o.edge,'#ffe27a':o.eye,'#ff8f86':mix(o.c,'#ffffff',.4),'#ff6f86':o.eye},o.pat);
  return s.done()}
const HEAD=[[5,33],[3,24],[4,15],[8,8],[13,4],[14,0],[17,4],[20,5],[24,10],[29,15],[30,19],[27,22],[23,20],[19,20],[18,24],[21,29],[22,33]];
// Mane outlines, from between the ears down the back of the neck
const MANES={
smooth:[[15,-1],[10,1],[6,5],[6,8],[2,10],[3,14],[-1,17],[1,20],[-2,24],[1,27],[0,32],[6,34],[8,28],[8,22],[10,16],[12,11],[14,7],[16,4]],
crest:[[16,-2],[11,-1],[7,3],[4,8],[2,14],[1,20],[1,27],[2,33],[7,33],[8,26],[9,19],[11,13],[14,7],[16,4]],
curl:[[17,-2],[10,-2],[5,2],[2,7],[3,11],[-2,13],[-3,18],[0,21],[-4,25],[-4,30],[0,34],[5,35],[9,31],[7,26],[9,20],[11,14],[14,8],[16,4]],
flame:[[17,-1],[13,-8],[11,-1],[5,-5],[6,3],[-1,1],[3,9],[-4,9],[1,16],[-5,18],[0,23],[-4,27],[1,30],[1,34],[7,34],[8,27],[9,20],[11,13],[14,7],[16,4]],
spike:[[16,-2],[13,-6],[11,1],[5,-2],[7,6],[0,5],[4,12],[-3,13],[2,18],[-3,22],[2,25],[-1,31],[4,33],[7,33],[8,25],[9,18],[11,12],[14,7],[16,4]],
spine:[[15,1],[12,-4],[11,3],[5,1],[8,9],[1,9],[5,16],[-1,18],[4,23],[0,27],[5,30],[6,33],[8,33],[8,25],[9,18],[11,12],[14,7]],
plume:[[18,0],[18,-6],[13,-9],[6,-8],[0,-3],[-4,4],[-5,12],[-3,19],[0,14],[2,20],[4,13],[7,8],[11,5],[15,5]],
plate:[[15,0],[9,2],[8,7],[4,7],[5,13],[1,13],[3,19],[0,20],[2,26],[0,27],[2,33],[7,33],[8,26],[9,19],[11,13],[14,7],[16,4]],
rag:[[15,0],[9,2],[5,8],[1,11],[4,14],[-2,19],[2,21],[-3,27],[1,28],[-2,34],[3,32],[5,35],[8,30],[8,24],[7,18],[10,13],[13,8],[15,5]],
smoke:[[17,-2],[12,-5],[8,-1],[2,-3],[4,3],[-2,5],[1,10],[-5,13],[-1,18],[-6,23],[-2,27],[-5,33],[1,32],[4,36],[8,32],[8,25],[9,18],[11,12],[14,7],[16,4]]};
const inner=b=>b<4?16:b<14?16-(b-4)*.6:b<26?10-(b-14)*.18:8; // where neck and mane meet
// k is a skin: body w, mane colours and outline, trim, and optional eye, pattern, glow, horn, hat
function horse(side,k,foe){const w=k.w,gw=k.glow||0,mg=k.maneGlow||0,f=side>0?x=>x:x=>30-x,s=new Sprite(50,72,25,58),d=k.band||w,ox=side>0?12:8,oy=16;
  s.lathe([[0,11,w],[3,11,w],[3,10.4,k.trim],[4.4,10.2,d],[5.4,9,w],[6.5,8,d],[8,7,w]]);
  const soft=mix(w,'#3a2030',.45),dim=mix(w,'#3a2030',.2),hi=mix(w,'#ffffff',.35);
  s.poly(HEAD.map(([x,y])=>[f(x),y]),ox,oy,7,(a,b)=>{const x=Math.round(side>0?a:30-a),y=Math.round(b),p=k.pat&&k.pat(x,y,w);if(Array.isArray(p))return p;if(p)return[p,gw];
    if(Math.abs(Math.hypot(x-16,y-13)-6)<.6&&x>17&&y>13)return[dim,gw];if(y<3&&x>14&&x<17)return[dim,gw];return[w,gw]});   // cheek line, inner ear
  const M=MANES[k.shape||'smooth'],n=k.mane.length;
  s.poly(M.map(([x,y])=>[f(x),y]),ox,oy,4,(a,b)=>{const x=side>0?a:30-a,e=inner(b)-x;
    if(k.fire){const t=e/11+vn(x*.5,b*.35)*.5-.18;return[k.mane[t<.28?0:t<.62?1:2],mg]}
    if(n>3||k.grad)return[k.mane[cl0(Math.floor(e/(n>3?2.1:4.4)+vn(3,b*.2)*1.4),n)],k.grad&&star(Math.round(a),Math.round(b),.95)?1:mg];
    if(k.shape==='plate'||k.shape==='spine')return[k.mane[(((Math.floor((b+x*.5)/3))%n)+n)%n],mg];
    const q=Math.sin((x*.95+b*.42)*1.15+Math.sin(b*.3));return[k.mane[q>.45?1:q<-.5?2:0],mg]});
  const X=x=>Math.round((side>0?ox+x:ox+30-x)-25),Y=y=>42-y,px=(x,y,w,h,c,g)=>s.px(X(x)-(side>0?0:w-1),Y(y),w,h,c,g||0);
  if(k.socket){px(18,8,5,5,'#2a2236');px(20,10,2,2,k.eye,1)}else if(k.eye){px(19,9,3,3,INK);px(20,10,2,2,k.eye,1)}else{px(19,9,3,3,INK);px(20,9,1,1,'#ffffff',.6)}
  if(!k.socket&&k.shape!=='plume'){px(18,7,4,1,dim)}                                                     // brow
  px(27,16,2,1,soft);for(let i=0;i<5;i++)px(23+i,20-(i>2?1:0),1,1,soft);px(24,12,3,1,hi);px(26,13,2,1,hi);  // nostril, mouth, light along the nose
  if(k.shape!=='rag'){for(let i=0;i<9;i++)px(17+i,18-i,1,1,k.trim);px(17,18,2,2,k.trim);for(let i=0;i<9;i++)px(17+i*.2,19+i,1,1,k.trim)}
  for(let i=0;i<13;i++)px(9+i,28+(i>9?-1:0),1,2,k.trim);px(15,30,2,2,hi);                                 // bridle and collar
  if(k.horn)for(let i=0;i<13;i++)px(20+i*.5,3-i,i<4?3:i<9?2:1,1,i%3===2?'#d9983a':i%3===0?'#fff3b8':k.horn,.3);
  if(k.horns)for(const o of[0,-4])for(let i=0;i<8;i++)px(15+o-i*.9,1-i*.8-(i>4?1:0),i<5?2:1,2,i%3?k.horns:'#d9b06a');
  const hat=k.wear&&HATS[k.wear];
  if(hat&&hat.art){const A=hat.art,W=A[0].length;A.forEach((r,j)=>[...r].forEach((q,i)=>{if(q!=='.'){const c=hat.pal[q],g=Array.isArray(c);s.px(X(hat.x+i),Y(hat.y+j),1,1,g?c[0]:c,g?c[1]:0,((i+.5)/W-.5)*1.3*side,j<2?.6:.25)}}))}
  else if(k.hat==='crown'){px(12,0,9,3,'#ffe28a');px(12,2,9,1,'#c9822a');for(const x of[12,16,20])px(x-(x===20?1:0),-3,2,3,'#ffe28a');px(13,1,1,1,'#ff5f7a',.6);px(16,1,2,1,'#6cd6ff',.6);px(19,1,1,1,'#ff5f7a',.6)}
  s.done();if(k.wisp)for(const g of[s.a.getContext('2d'),s.m.getContext('2d')])for(let y=48;y<72;y++)for(let x=0;x<50;x++){const t=(y-48)/18;if((x*7+y*3)%8/8<t||Math.abs(x-25)>12-(y-48)*.55+Math.sin(y*1.3)*2)g.clearRect(x,y,1,1)}
  if(k.wisp){s.ca=s.a.getContext('2d').getImageData(0,0,50,72).data;s.cm=s.m.getContext('2d').getImageData(0,0,50,72).data}return s}
const cl0=(v,n)=>Math.max(0,Math.min(n-1,v));
// smooth value noise, shared by skins
const vn=(x,y)=>{const i=Math.floor(x),j=Math.floor(y),f=x-i,g=y-j,h=(a,b)=>rnd(a*12.7+b*57.3+3),s=t=>t*t*(3-2*t);return(h(i,j)*(1-s(f))+h(i+1,j)*s(f))*(1-s(g))+(h(i,j+1)*(1-s(f))+h(i+1,j+1)*s(f))*s(g)};
// Hats, one letter per pixel; x,y is the top left corner on the knight's head
const HATS={none:{name:'No hat',price:0},
party:{name:'Party hat',price:40,x:10,y:-5,pal:{y:['#fff0a0',.5],p:'#ff6fa5',c:'#5fd3f0'},art:['.....y.....','....yyy....','.....p.....','....ppp....','....ccc....','...ccccc...','...ppppp...','..ppppppp..','..ccccccc..','.ccccccccc.','.ppppppppp.','ppppppppppp']},
santa:{name:'Santa hat',price:50,x:5,y:-4,pal:{r:'#d8344a',d:'#a8233a',w:'#ffffff',g:'#dfe6f0'},art:['.......rrrrr.....','.....rrrrrrrr....','....rrrrrrrrrr...','..rrrdrrrrrrrr...','.rrdd.rrrrrrrrr..','.rd...rrrrrrrrr..','www...rrrrrrrrrr.','www..wwwwwwwwwwww','wwg..wwwwwwwwwwww','.....gwgwgwgwgwgg']},
straw:{name:'Straw hat',price:50,x:4,y:0,pal:{s:'#f0cd74',d:'#d3a548',r:'#d8485a'},art:['......sssssssss......','.....sssdsssdsss.....','.....sdsssdsssds.....','.....rrrrrrrrrrr.....','.....rrrrrrrrrrr.....','..sssdsssdsssdsssss..','ssdsssdsssdsssdsssdss','..ddddddddddddddddd..']},
chef:{name:'Chef hat',price:60,x:7,y:-7,pal:{w:'#ffffff',g:'#d9dde8'},art:['....wwwwwwww....','..wwwwwwwwwwww..','.wwwwwgwwwgwwww.','wwwwwwgwwwgwwwww','wwwwwwgwwwgwwwww','.wwwwwgwwwgwwww.','..wwwwwwwwwwww..','...wgwwgwwgwww..','...wgwwgwwgwww..','...wwwwwwwwwww..','...ggggggggggg..','...wwwwwwwwwww..','...wwwwwwwwwww..']},
topper:{name:'Top hat',price:70,x:6,y:-7,pal:{k:'#3a3350',h:'#5d5478',r:'#c22f4e'},art:['...khhkkkkkkk...','...khhkkkkkkk...','...khhkkkkkkk...','...khhkkkkkkk...','...khhkkkkkkk...','...khhkkkkkkk...','...khhkkkkkkk...','...khhkkkkkkk...','...rrrrrrrrrr...','...rrrrrrrrrr...','...khhkkkkkkk...','khhhkkkkkkkkkkkk','.kkkkkkkkkkkkkk.']},
pirate:{name:'Pirate',price:80,x:4,y:-4,pal:{k:'#2f2a40',h:'#4a4262',g:'#e8b64a',w:'#ffffff',b:'#17121f'},art:['.......gggggg.......','.....ggkkkkkkgg.....','....gkkkwwwwkkkg....','...gkkkwbwwbwkkkg...','..gkkkkwwwwwwkkkkg..','.gkkkkkkwbbwkkkkkkg.','gkkhkkkkkwwkkkkkhkkg','gkhhhkkkkkkkkkkhhhkg','.gkkkkkkkkkkkkkkkkg.','..gggggggggggggggg..']},
viking:{name:'Viking',price:90,x:3,y:-6,pal:{i:'#fff3d6',d:'#d8bd8c',s:'#a8b4c6',l:'#d5deea',g:'#e3a83e'},art:['i....................i','ii..................ii','ii..................ii','iii................iii','dii......gg........iid','diii...ssggllss...iiid','.diii.sssggllsss.iiid.','..diisssslggllssssiid.','...ddssssggllsssssd...','.....ssssggllssss.....','.....gggggggggggg.....','.....gdggdggdggdg.....']},
wizard:{name:'Wizard',price:100,x:4,y:-10,pal:{b:'#4b46b8',h:'#6f6be0',d:'#332f86',y:['#ffe27a',.8],g:'#e8b64a'},art:['...bbb..............','..bbbbbb............','..d..bbbbb..........','.....bhhbbb.........','......bhhbbb........','......bhyhbb........','.....bhyyybbb.......','.....bhhyhbbbb......','....bbhhbbbbbb......','....bhhbbbbybbb.....','....bhhbbbyyybb.....','...bbhhbbbbybbbb....','...bhhbbbbbbbbbb....','...ggggggggggggg....','...ggggggggggggg....','bbbhhhhbbbbbbbbbbbb.','.ddddddddddddddddd..']},
halo:{name:'Halo',price:120,x:7,y:-8,pal:{y:['#fff3b0',1],o:['#ffcf5a',.9]},art:['....yyyyyyy....','..yyo.....oyy..','.yo.........oy.','.yo.........oy.','..ooy.....yoo..','....ooooooo....']}};
const SPR={},GH={};for(const t of'pbrqk'){SPR[t]=piece(t);GH[t]=SPR[t].ghost()}
SPR.n=horse(-1,{w:'#d23a55',mane:['#5b1c40','#8a2c52','#43142f'],trim:'#e3b04b',eye:EYE});GH.n=SPR.n.ghost();
const GLASS=(()=>{const s=new Sprite(28,38,14,31),g='#bfeaff',a='#f0a63c';s.lathe([[0,8,EDGE],[2.5,8,EDGE],[2.5,6,a],[5,6,a],[8,5,a],[9,5,g],[12,1.8,g],[13.5,1.8,a],[16,4.5,a],[19,6,a],[19.4,6,g],[22,6,g],[22,8,EDGE],[24.5,8,EDGE]]);s.px(-8,21,1,18,'#a8742c');s.px(8,21,1,18,'#a8742c');s.px(-4,19,1,3,'#ffffff',.5);s.px(-4,7,1,2,'#ffffff',.5);return s.done()})();
const KEY=(()=>{const s=new Sprite(30,22,15,17),c='#ffc94f';for(let j=-5;j<=5;j++)for(let i=-5;i<=5;i++){const d=Math.hypot(i,j);if(d<5.4&&d>2.2)s.set(7+i,8+j,c,i/6,-j/6)}s.px(-3,10,14,3,c,0,0,.4);s.px(4,7,2,4,c);s.px(8,7,2,5,c);return s.done()})();
const ROOKP=piece('r','#6cc4f5','#3f86d8');
const BOWL=new Sprite(24,24,12,20).lathe([[0,3.5,'#4a4156'],[2,2.2,'#4a4156'],[5,2.4,'#4a4156'],[7,6,'#6a5d78'],[10,8,'#6a5d78'],[10,6.2,'#ff8a2e']]).done();
// Lever, thrown left or right
const LEVER=[-1,1].map(d=>{const s=new Sprite(34,34,17,28);s.lathe([[0,6,'#4a5a66'],[2.5,6,'#4a5a66'],[3.5,4,'#7f95a0'],[5,3,'#7f95a0']]);for(let i=0;i<13;i++)s.px(Math.round(d*i*.62)-1,5+i,2,1,i%4===3?'#8fa3ad':'#c9d6dc');s.ball(Math.round(d*8.4),19,3,'#5ff0c0',.95);return s.done()});
