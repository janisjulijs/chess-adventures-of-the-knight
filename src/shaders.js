// ---- Shaders. Pass 1 lights the pixel art (normal map + soft shadows), passes 2-4 make bloom, pass 5 draws the screen.
const VS='attribute vec2 p;varying vec2 v;void main(){v=p*.5+.5;gl_Position=vec4(p,0.,1.);}';
const FL=`precision highp float;varying vec2 v;uniform sampler2D A,M;uniform vec2 size,org;uniform vec4 L[10];uniform vec3 C[10];uniform vec4 O[30];uniform int nL,nO;uniform vec4 beam;uniform float t,land,amb;uniform vec3 amC,kyC,kyD,rmC;
float bay(vec2 p){p=mod(floor(p),4.);float a=mod(p.x+p.y*2.,4.);return fract(a*.25+mod(p.x*2.+p.y,4.)*.0625);}
float wob(vec2 p){return sin(p.x+sin(p.y*1.7+1.3)*1.1)*sin(p.y*1.3+sin(p.x*.9)*1.4);}
// What the light of each setting passes through on its way down: r,g,b multiply the key light on the board
vec3 cookie(vec2 w){
 if(land<.5)return vec3(.78+.42*wob(w*.55+vec2(t*.13,-t*.09)));                                                    // drifting fog
 if(land<1.5){vec2 q=w*1.5;float a=abs(sin(q.x+sin(q.y*1.3+t*.8)*1.2+t*.35)),b=abs(sin(q.y*1.15+sin(q.x*.9-t*.7)*1.3-t*.3));return vec3(.55)+vec3(.7,1.5,1.4)*pow(1.-min(a,b),6.);}  // ripples of light through water
 if(land<2.5)return vec3(1.,.9,.8)*(.72+.45*wob(w*.7+vec2(t*.5,t*.37))+.12*sin(t*7.)*sin(t*4.3));                    // fire below, never still
 if(land<3.5)return vec3(.42+.85*smoothstep(-.45,.35,wob(w*.42+vec2(-t*.16,t*.07))));                              // cloud shadows sliding past the moon
 if(land<4.5){vec2 q=vec2(w.x*.36+w.y*.12+.18,w.y*.27-w.x*.05+.1),f=fract(q);float p=smoothstep(.1,.16,f.x)*smoothstep(.72,.66,f.x)*smoothstep(.06,.11,f.y)*smoothstep(.95,.9,f.y),r=smoothstep(.018,.034,abs(f.x-.41))*smoothstep(.018,.034,abs(f.y-.5));return vec3(.4)+vec3(1.5,1.2,.72)*p*r*(.9+.1*sin(t*.5));} // tall windows on the floor
 if(land<5.5){float s=.5+.5*sin(w.x*.55-w.y*.3+t*.45+sin(w.y*.6-t*.2));return mix(vec3(.45,1.35,1.),vec3(1.05,.7,1.6),s)*(.7+.4*sin(w.x*.35+w.y*.5-t*.3)*sin(w.y*.3+t*.22)+.15);} // northern lights
 if(land<6.5){vec2 g=w-vec2(3.2,2.4);float r=length(g),an=atan(g.y,g.x)+t*.16,k=smoothstep(.0,.12,abs(sin(an*3.))*r-.22)*step(r,2.7)*smoothstep(.55,.7,r),o=smoothstep(3.25+.28*sign(sin(an*14.)),3.4+.28*sign(sin(an*14.)),r);return vec3(1.1,1.,.85)*(.5+.75*max(k,o));} // the shadow of a great wheel
 if(land<7.5){float d=wob(w*1.15+vec2(sin(t*.45)*.35,t*.05))+.6*wob(w*2.3+vec2(4.,sin(t*.6)*.4));return vec3(.34,.42,.3)+vec3(1.25,1.2,.8)*smoothstep(.12,.55,d);}      // sun through leaves
 if(land<8.5){vec2 g=w-vec2(3.,3.);float r=length(g)+.4,s=.5+.5*sin(atan(g.y,g.x)*2.+log(r)*3.2-t*.5);return mix(vec3(.5,.75,1.5),vec3(1.5,.6,1.35),s)*(.55+.6*s*s);}   // starlight wound into a spiral
 return vec3(1.,.93,.82)*(.98+.08*sin(w.x*3.+w.y*2.+t*1.3));}
void main(){vec4 a=texture2D(A,v),m=texture2D(M,v);vec2 px=floor(v*size);if(a.a<.004&&(beam.w<.5||abs(px.x-beam.x)>24.||px.y>beam.y+6.||px.y<beam.y-78.)){gl_FragColor=vec4(0.);return;}
 float B=m.b*255.,e=B>127.5?(B-128.)/127.:0.,hp=B>127.5?0.:B*.5;
 vec2 g=vec2(px.x+.5,px.y+.5+hp)-org;float q=g.x/24.,r=g.y/12.;vec2 w=vec2(q+r,r-q)*.5;float h=hp/29.;
 vec2 n2=(m.rg*255.-128.)/127.;float nz=sqrt(max(0.,1.-dot(n2,n2)));
 vec3 N=normalize(vec3(.707,-.707,0.)*n2.x+vec3(-.354,-.354,.866)*n2.y+vec3(.612,.612,.5)*nz);
 vec3 V=vec3(.612,.612,.5),sum=amC*(.66+.34*N.z)*amb;sum+=amb*amC*.42*max(0.,dot(N,normalize(vec3(.2,.75,.6))));
 float kn=max(0.,dot(N,kyD));if(kn>.01&&hp<62.){float sh=1.;vec2 sl=kyD.xy/kyD.z; // the key light, with long shadows that soften as they stretch
  for(int j=0;j<30;j++){if(j>=nO)break;vec4 o=O[j];vec2 to=o.xy-w;if(dot(to,to)<(o.z+.1)*(o.z+.1)||o.w<=h)continue;vec2 dir=sl*(o.w-h);float u=clamp(dot(to,dir)/max(dot(dir,dir),.001),0.,1.),ds=length(to-dir*u),sf=.1+u*.22;sh*=1.-smoothstep(o.z+sf*.6,o.z-sf,ds)*.8;}
  sum+=amb*kyC*kn*sh*cookie(w+sl*-h);}
 if(hp>.5&&e<.01)sum+=amb*rmC*pow(1.-max(dot(N,V),0.),2.)*max(0.,dot(N,kyD)+.45);
 float ao=1.;for(int i=0;i<30;i++){if(i>=nO)break;float d=distance(w,O[i].xy);if(hp<.5)ao*=mix(.55,1.,smoothstep(O[i].z*.55,O[i].z+.3,d));}
 vec3 sp=vec3(0.);
 for(int i=0;i<10;i++){if(i>=nL)break;vec3 d=vec3(L[i].xy-w,L[i].z-h);float D=length(d);if(D>L[i].w)continue;float k=1.-D/L[i].w;k*=k;
  float s=1.;for(int j=0;j<30;j++){if(j>=nO)break;vec4 o=O[j];if(distance(w,o.xy)<o.z+.1||distance(L[i].xy,o.xy)<.25)continue;
   vec2 dir=L[i].xy-w;float u=clamp(dot(o.xy-w,dir)/max(dot(dir,dir),.001),0.,1.);float ds=distance(w+dir*u,o.xy);float rh=mix(h,L[i].z,u);
   s*=1.-(1.-smoothstep(o.z*.55,o.z*1.15,ds))*step(rh,o.w)*.85;}
  vec3 l=d/D;sum+=C[i]*k*s*(max(dot(N,l),0.)*.9+.12);vec3 H=normalize(l+V);if(hp>.5)sp+=C[i]*k*s*step(.93,dot(N,H))*.55;else if(e<.01){vec3 W=normalize(N+vec3(sin(w.x*31.+w.y*17.),sin(w.y*29.-w.x*13.),0.)*.035);sp+=C[i]*k*s*step(.35,pow(max(dot(W,H),0.),60.))*.3;}}
 float lum=max(max(sum.r,sum.g),sum.b);float ql=hp>.5?max(.34,floor(lum*4.5+.5)/4.5):floor(lum*14.+.5+(bay(px)-.5)*.55)/14.;ql=ql<.75?ql:.75+(1.-exp(-(ql-.75)*1.25))*.62;sum*=ql/max(lum,.001);
 if(hp<.5)sum=mix(sum,vec3(1.04,.94,1.02)*dot(sum,vec3(.34)),smoothstep(.12,.3,a.r-max(a.g*1.15,a.b))*.85); // danger squares stay red in any light
 vec3 c=a.rgb*sum*ao*1.06+sp*.4;if(hp>6.&&e<.01&&n2.y>.3&&abs(n2.x)>.3)c+=vec3(.16,.2,.36)*.7;
 if(hp<.5&&e<.01&&n2.y<-.1){float dk=1.-smoothstep(.04,.34,dot(a.rgb,vec3(.33)));vec2 q2=px*.11; // light from the abyss on the undersides
  float ca=pow(1.-abs(sin(q2.x+sin(q2.y*1.3+t*.9)*1.4+t*.5)*sin(q2.y*.9-t*.6+q2.x*.4)),5.);
  c+=amb*dk*(land<.5?vec3(.05,.035,.11):land<1.5?vec3(.05,.17,.17)*(.4+1.3*floor(ca*4.)/4.):land<2.5?vec3(.42,.12,.025)*(.75+.25*sin(t*1.3+px.x*.05)):land<4.5?vec3(.10,.13,.24):land<5.5?vec3(.06,.26,.24)*(.7+.3*sin(t*.6+px.x*.03)):land<6.5?vec3(.30,.15,.05):land<7.5?vec3(.08,.18,.05):land<8.5?vec3(.28,.08,.36)*(.7+.3*sin(t*.8+px.x*.04)):vec3(.34,.15,.07));}
 c=mix(c,a.rgb*(1.05+.12*sin(t*3.+w.x+w.y)),min(1.,e*1.2));
 vec3 add=vec3(0.);if(beam.w>0.){vec2 bp=px-beam.xy;float bx=abs(bp.x)/(17.+bp.y*-.06),by=-bp.y/74.;
  if(by>-.05&&by<1.){float f=(1.-smoothstep(.35,1.,bx))*pow(1.-clamp(by,0.,1.),1.4);f*=.75+.25*sin(bp.x*.55+t*1.1)*sin(bp.x*.23-t*.7);add=beam.w*f*vec3(1.,.74,.34)*.55;add=floor(add*12.+bay(px))/12.;}}
 gl_FragColor=vec4(c*a.a+add,a.a);}`;
const FB=`precision mediump float;varying vec2 v;uniform sampler2D A;uniform vec2 d;uniform float first;void main(){vec3 s=vec3(0.);
 if(first>.5){vec3 c=texture2D(A,v).rgb;float b=max(max(c.r,c.g),c.b);s=c*smoothstep(.8,1.05,b);}
 else{s+=texture2D(A,v).rgb*.2;for(int i=1;i<6;i++){float f=float(i);float w=.19*exp(-f*f*.09);s+=(texture2D(A,v+d*f).rgb+texture2D(A,v-d*f).rgb)*w*.72;}}gl_FragColor=vec4(s,1.);}`;
const FS=`precision highp float;uniform sampler2D A,G,K,W,Q;uniform vec2 res,size,cam,mid,kn;uniform float z,dpr,t,frz,hurt,win,rip,land,wipe,fade,dim,nud;uniform vec2 F[3];
float hs(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
void main(){vec2 s=vec2(gl_FragCoord.x,res.y-gl_FragCoord.y)/dpr;vec2 w=(s-mid)/z+cam;
 vec2 dk=w-kn;float dl=length(dk*vec2(1.,1.8));if(rip>0.){float ph=dl-rip*420.;w+=normalize(dk+.001)*sin(ph*.09)*5.*exp(-ph*ph*.0009)*(1.-rip);}
 float halo=0.;for(int i=0;i<3;i++){vec2 q=w-F[i];float d=length(q);halo+=(exp(-d*.045)+.42*exp(-d*.013))*(.85+.15*sin(t*9.+float(i)*2.));float up=smoothstep(26.,0.,abs(q.x))*smoothstep(-52.,-6.,q.y)*step(q.y,2.);w.x+=sin(q.y*.35+t*9.)*up*.9;} // heat haze and glow in the air
 vec4 K4=texture2D(K,vec2(s.x,res.y/dpr-s.y)*dpr/res);vec3 bg=K4.rgb;float fog=.5;
 if(land>.5&&land<1.5){vec2 rv=vec2(w.x+sin(w.y*.21+t*1.6)*2.2+sin(w.y*.07-t)*2.,w.y-66.+sin(w.x*.06+t)*1.5)/size;if(rv.x>0.&&rv.y>0.&&rv.x<1.&&rv.y<1.){vec4 rf=texture2D(A,rv);bg=mix(bg,rf.rgb*vec3(.3,.62,.6)+vec3(.0,.02,.03),rf.a*.62);}} // the board mirrored in the water
 vec3 mc=land<.5?vec3(.34,.27,.55):land<1.5?vec3(.2,.5,.5):land<2.5?vec3(.5,.2,.13):land<3.5?vec3(.42,.5,.78):land<4.5?vec3(.45,.42,.26):land<5.5?vec3(.32,.62,.66):land<6.5?vec3(.5,.34,.2):land<7.5?vec3(.3,.5,.28):land<8.5?vec3(.45,.22,.62):vec3(.62,.38,.24);
 bg*=fade;bg+=fade*mix(vec3(.2,.085,.05),mc*.3,.55)*exp(-dot(s-mid,s-mid)/(res.x*res.x/dpr/dpr*.22+20000.))*.42*(.8+.3*fog);
 float k=z*dpr;vec2 i=floor(w+.5);vec2 p=i+clamp((w-i)*k,-.5,.5);vec2 uv=p/size;vec4 c=vec4(0.);vec3 gl=vec3(0.);
 if(uv.x>0.&&uv.y>0.&&uv.x<1.&&uv.y<1.){c=texture2D(A,uv);vec2 ed=smoothstep(vec2(0.),vec2(.08),uv)*smoothstep(vec2(0.),vec2(.08),1.-uv);gl=(texture2D(G,uv).rgb+texture2D(W,uv).rgb*.85)*ed.x*ed.y;}
 vec3 hc=land<.5?vec3(1.,.5,.2):land<1.5?vec3(.9,.6,.28):vec3(1.,.42,.14);
 vec3 col=bg*(1.-c.a)+c.rgb+gl*.7+hc*halo*.13*fade;
 float mist=K4.a;
 col=mix(col,mc,mist*(.10+.17*smoothstep(.15,.95,s.y*dpr/res.y))*fade); // low mist drifting over the board
 {float sh=0.;if(land>2.5&&land<3.5||land>3.5&&land<4.5||land>6.5&&land<7.5){float q=w.x*(land<3.5?-.55:.75)+w.y;sh=smoothstep(.45,1.,sin(q*.026+sin(t*.11)*.5+1.))*.7+smoothstep(.6,1.,sin(q*.061-t*.07))*.45;sh*=smoothstep(1.05,.0,s.y*dpr/res.y);} // shafts of light in front of the board
  else if(land>8.5)sh=.75*exp(-length((s-mid)/vec2(res.x/dpr*.62,res.y/dpr*.24)+vec2(-.32,.95))*1.6);
  col+=mc*sh*.17*fade*(land<3.5?.75:1.)*(land>6.5&&land<7.5?vec3(1.5,1.35,.7):land>3.5&&land<4.5?vec3(1.45,1.15,.7):vec3(1.2,1.,1.));}
 float g=dot(col,vec3(.3,.59,.11));col+=mc*.05*(1.-g)*(1.-g)*fade;col=mix(col,vec3(g*.55,g*.85,g*1.25)+vec3(.0,.02,.05),frz*.62);
 vec2 vn=(s*dpr/res-.5);float vg=dot(vn,vn);col*=1.-vg*.75;col+=vec3(.75,.05,.1)*hurt*vg*2.2+vec3(1.,.72,.3)*win*(.12+.25*exp(-dl*.02));
 col=clamp(col,0.,1.);col=mix(col,col*col*(3.-2.*col),.32);col=mix(vec3(dot(col,vec3(.3,.59,.11))),col,1.12); // filmic contrast, richer colour
 if(dim>.01){vec4 m=vec4(0.);if(uv.x>0.&&uv.y>0.&&uv.x<1.&&uv.y<1.){vec2 pw=floor(p)+.5;m=texture2D(Q,pw/size);}
  float keep=step(.5,m.r),ln=step(.5,m.g);vec3 dk=col*.25+vec3(.008,.004,.014);vec3 au=mix(vec3(1.,.74,.24),vec3(1.,.95,.66),.5+.5*sin(t*5.)+nud*.5);col=mix(col,mix(dk,col*1.12,keep),dim);col=mix(col,au,ln*dim);} // tutorial light
 if(wipe>0.){vec2 sc=(s-res/dpr*.5);vec2 q=vec2(sc.x/64.+sc.y/32.,sc.y/32.-sc.x/64.)*.5;vec2 ce=floor(q)+.5;vec2 cs=vec2((ce.x-ce.y)*64.,(ce.x+ce.y)*32.);
  float far=length(cs)/length(res/dpr*.5),lo=clamp(wipe*2.3-far*1.1-mod(floor(q.x)+floor(q.y),2.)*.2,0.,1.);vec2 f2=abs(fract(q)-.5);float ed=max(f2.x,f2.y)*2.;if(ed<lo||lo>=.999)col=vec3(.03,.018,.05);else if(ed<lo+.09&&lo>0.)col=mix(col,vec3(1.,.8,.4),.7);}
 gl_FragColor=vec4(col+(hs(gl_FragCoord.xy)-.5)*.012,1.);}`;
// The backdrop and mist are soft, so they are drawn at a fraction of the resolution.
const FG=`precision highp float;uniform vec2 view,cam,mid;uniform float z,t,land;
float hs(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hs(i),hs(i+vec2(1,0)),f.x),mix(hs(i+vec2(0,1)),hs(i+vec2(1,1)),f.x),f.y);}
void main(){vec2 s=vec2(gl_FragCoord.x*2.,view.y-gl_FragCoord.y*2.);vec2 w=(s-mid)/z+cam;
 // the abyss: a colossal chessboard far below, under drifting fog
 float bz=pow(z,.45);vec2 b=floor(((s-mid)/bz+cam*.4)/2.)*2.;vec2 q=vec2(b.x/170.+b.y/85.,b.y/85.-b.x/170.)*.5;
 vec3 bg;float fog=ns(b*.011+vec2(t*.05,t*.02))*.6+ns(b*.027-vec2(t*.07,0.))*.4;
 if(land<.5){vec2 cell=floor(q),fr=abs(fract(q)-.5);float ck=mod(cell.x+cell.y,2.);bg=mix(vec3(.045,.035,.075),vec3(.105,.075,.155),ck)*(.75+.35*hs(cell));bg*=1.-.5*step(.475,max(fr.x,fr.y));bg=mix(bg,vec3(.15,.115,.235),smoothstep(.38,.95,fog)*.75);}
 else if(land<1.5){vec2 r=b*vec2(.02,.04);float a1=ns(r+vec2(t*.22,t*.1)),a2=ns(r*1.7-vec2(t*.17,-t*.12)+a1);float cs=pow(1.-abs(a2*2.-1.),7.);bg=mix(vec3(.01,.055,.075),vec3(.02,.13,.15),a1);bg+=vec3(.1,.34,.33)*floor(cs*4.+.3)/4.*.42;bg=mix(bg,vec3(.05,.13,.16),smoothstep(.55,1.,fog)*.6);}
 else if(land>8.5){float hy=-78.+ns(vec2(b.x*.008,2.))*16.,k=clamp((hy-b.y)/330.,0.,1.);bg=mix(vec3(.50,.20,.13),vec3(.20,.07,.19),smoothstep(0.,.35,k));bg=mix(bg,vec3(.045,.03,.11),smoothstep(.25,1.,k)); // dusk over the pyramids
  float st=hs(floor(b/3.));bg+=vec3(1.,.9,.8)*step(.992,st)*smoothstep(.3,.8,k)*(.4+.5*sin(t*1.5+st*800.));
  vec2 q0=b-vec2(74.,-150.);float sd=length(q0);bg+=vec3(.55,.22,.08)*exp(-max(sd-54.,0.)*.014)*.55;if(sd<54.&&(q0.y<4.||fract(q0.y*.085)>.12+q0.y*.007))bg=mix(vec3(.98,.68,.30),vec3(.88,.32,.20),clamp(q0.y/90.+.5,0.,1.))*.82;
  float wv=ns(vec2(b.x*.004+t*.02,b.y*.03));bg=mix(bg,vec3(.42,.17,.20),smoothstep(.62,.8,wv)*smoothstep(.02,.2,k)*(1.-k)*.45);
  for(int i=0;i<3;i++){float f=float(i),cx=i==0?-150.:i==1?-62.:176.,ht=i==0?70.:i==1?116.:92.,yy=-66.-b.y,d=ht-abs(b.x-cx)*.72;if(yy<d&&yy>-20.){float br=step(.86,fract(yy*.11));bg=mix(vec3(.30,.13,.11),vec3(.115,.05,.085),step(cx+(ht-yy)*.18,b.x))*(1.-br*.22);}}
  for(int i=0;i<4;i++){float f=float(i),r=hy+8.+f*f*17.+f*26.+sin(b.x*(.013-f*.0022)+f*2.1)*(9.+f*6.)+ns(vec2(b.x*.02,f*4.))*12.;if(b.y>r){float cr=exp(-(b.y-r)*.055);bg=mix(vec3(.17,.075,.065),vec3(.055,.026,.045),f/3.)+vec3(.30,.12,.05)*cr*(1.-f*.2)*.55;bg*=1.-.10*step(.7,fract((b.y-r)*.07+ns(vec2(b.x*.03,f))*1.5));}}}
 else if(land>7.5){vec2 c=(s-mid)/bz-vec2(-70.,-215.)+cam*.05;float d=length(c*vec2(1.,1.25)),an=atan(c.y,c.x); // a black hole drinking the stars
  vec2 sw=vec2(an*1.6+log(d+20.)*3.2-t*.12,log(d+20.)*2.);float n1=ns(b*.012+vec2(t*.03,0.))*.55+ns(b*.03-vec2(0.,t*.03))*.3+ns(b*.07)*.15;bg=mix(vec3(.022,.012,.06),vec3(.055,.028,.13),n1);
  bg+=mix(vec3(.42,.10,.50),vec3(.10,.22,.62),ns(b*.008+9.))*floor(smoothstep(.45,.85,n1)*6.+.4)/6.*.55;
  float st=hs(floor(b/3.));bg+=mix(vec3(1.,.8,1.),vec3(.7,.9,1.),fract(st*77.))*step(.988,st)*(.35+.6*sin(t*1.6+st*700.));
  float arm=pow(.5+.5*sin(an*2.+log(d+8.)*5.-t*.5),3.)*exp(-d*.011)*step(44.,d);bg+=mix(vec3(1.,.5,.3),vec3(.8,.25,.9),smoothstep(40.,120.,d))*floor(arm*6.+.4)/6.*.75;bg=mix(bg,vec3(.004,.0,.012),step(d,44.));bg+=vec3(1.,.78,.6)*step(abs(d-46.),2.5)*.9;}
 else if(land>6.5){float up=clamp((mid.y-s.y)/view.y+.5,0.,1.);bg=mix(vec3(.012,.035,.025),vec3(.07,.15,.075),up); // deep under the canopy
  float sh=b.x*.7+b.y;float ray=smoothstep(.5,1.,sin(sh*.02+1.2+sin(t*.1)*.3))*smoothstep(.1,1.,up)*(.65+.35*ns(vec2(sh*.05,t*.15)));bg+=vec3(.42,.5,.18)*ray*.3;
  for(int i=0;i<3;i++){float f=float(i),sc=.016-f*.003;vec2 p=b*vec2(sc,sc*1.35)+vec2(f*17.+sin(t*.25+f)*.05,f*9.);float lf=ns(p)*.5+ns(p*2.7)*.3+ns(p*6.5)*.2+abs(up-.5)*(.34-f*.03);float m=step(.6+f*.025,lf),ed=step(lf,.625+f*.025);bg=mix(bg,mix(vec3(.05,.12,.065),vec3(.012,.036,.024),f*.5)*(1.+ed*.35),m);}
  for(int i=0;i<2;i++){float f=float(i),w0=68.-f*19.,x=b.x+f*31.+sin(b.y*.025+t*.35+f*2.)*4.,id=floor(x/w0),fx=(fract(x/w0)-.5)*w0,ln=.25+hs(vec2(id,f))*.55;float on=step(abs(fx),1.6)+step(abs(fx-3.5*sign(sin(b.y*.16+id))),2.6)*step(.55,sin(b.y*.32+id*3.));bg=mix(bg,vec3(.035,.10,.05)*(1.+f*.5),min(on,1.)*step(1.-ln,up));}
  bg=mix(bg,vec3(.05,.11,.075),smoothstep(.5,1.,fog)*.4);}
 else if(land>5.5){bg=mix(vec3(.05,.03,.025),vec3(.085,.052,.036),fog); // inside a giant clock: wheels turning behind wheels
  for(int i=0;i<3;i++){float f=float(i),sc=230.-f*56.,sd=mod(f,2.)*2.-1.;vec2 g=b+vec2(f*77.,f*131.),gi=floor(g/sc);g=(fract(g/sc)-.5)*sc;float R=sc*(.34+.06*hs(gi+f)),d=length(g),an=atan(g.y,g.x)+sd*(mod(gi.x+gi.y,2.)*2.-1.)*t*(.1+f*.05);
   float n=floor(R*.2),on=step(d,R+step(0.,sin(an*n))*R*.1)*(1.-step(d,R*.74)*step(R*.26,d)*step(.34,abs(sin(an*2.5))))*step(R*.1,d);vec3 gc=mix(vec3(.11,.065,.04),vec3(.21,.13,.07),f*.5);float rim=step(R*.9,d)+step(abs(d-R*.24),1.5);bg=mix(bg,gc*(1.+.45*rim)*(1.12-d/R*.3),on);}
  bg=mix(bg,vec3(.13,.08,.05),smoothstep(.45,1.,fog)*.45);}
 else if(land>4.5){float up=clamp((mid.y-s.y)/view.y+.5,0.,1.);bg=mix(vec3(.07,.12,.19),vec3(.015,.03,.075),up); // northern lights over a frozen range
  float st=hs(floor(b/3.));bg+=vec3(.8,.9,1.)*step(.993,st)*(.4+.5*sin(t*1.5+st*800.))*up;
  for(int i=0;i<3;i++){float f=float(i),x=b.x*.006+f*2.3,wv=ns(vec2(x*1.3+t*.05,f*7.+t*.04))*.5+ns(vec2(x*3.1-t*.07,f*3.))*.2,y=up-(.42+f*.1+wv*.42);float c=smoothstep(0.,.02,y)*exp(-max(y,0.)*7.)*(.55+.45*ns(vec2(b.x*.09+f*9.,t*.5)));bg+=mix(vec3(.12,.75,.5),vec3(.45,.25,.85),clamp(y*4.+f*.25,0.,1.))*floor(c*7.+.4)/7.*.42;}
  for(int i=0;i<3;i++){float f=float(i),x=b.x*(.007+f*.004)+f*20.,rg=1.-abs(ns(vec2(x,f*5.))*2.-1.),h=.36-f*.13+rg*.17+ns(vec2(x*5.,f))*.035,m=step(up,h),dn=(h-up)/.17;vec3 hc=mix(vec3(.13,.21,.32),vec3(.05,.085,.15),f*.5);float sn=step(dn,.16+rg*.3-ns(vec2(b.x*.07,b.y*.05+f))*.32);bg=mix(bg,mix(hc,hc*1.55+.03,sn)*(1.-.35*clamp(dn,0.,1.)),m);}
  bg=mix(bg,vec3(.12,.19,.27),smoothstep(.5,1.,fog)*.4);}
 else if(land>3.5){float up=clamp((mid.y-s.y)/view.y+.5,0.,1.);bg=mix(vec3(.03,.05,.04),vec3(.055,.085,.07),up); // a vast hall: columns in the dark, light falling through high windows
  float cx=abs(fract(b.x/118.+.5)-.5);float col=smoothstep(.17,.14,cx);bg=mix(bg,vec3(.10,.125,.095)*(1.15-cx*3.2),col*.8*smoothstep(-.1,.5,up));bg+=vec3(.10,.08,.04)*step(.145,cx)*step(cx,.165)*smoothstep(.1,.7,up);
  float sh=b.x*.8+b.y;float ray=smoothstep(.55,1.,sin(sh*.024+.6))*smoothstep(.0,1.,up)*(.7+.3*ns(vec2(sh*.05,t*.15)));bg+=vec3(.42,.33,.15)*ray*.32;bg=mix(bg,vec3(.09,.11,.085),smoothstep(.45,1.,fog)*.5);}
 else if(land>2.5){float up=clamp((mid.y-s.y)/view.y+.5,0.,1.);bg=mix(vec3(.10,.13,.27),vec3(.028,.035,.105),up); // night sky above the clouds
  vec2 sg=floor(b/3.),sc=sg;float st=hs(sc);bg+=vec3(.8,.86,1.)*step(.9915,st)*(.45+.55*sin(t*1.7+st*900.));
  vec2 mp=(s-mid)/bz-vec2(98.,-232.)+cam*.05;float md=length(mp);float cr=ns(mp*.075+7.);if(md<34.)bg=mix(vec3(.8,.82,.92),vec3(.62,.65,.8),step(.56,cr))*(.86+.14*smoothstep(34.,0.,length(mp+vec2(9.,9.))));bg+=vec3(.32,.38,.62)*exp(-max(md-34.,0.)*.022)*.5;
  vec2 cq=b*vec2(.0085,.021)+vec2(t*.035,0.);float c1=ns(cq)*.55+ns(cq*2.3+3.)*.3+ns(cq*5.1)*.15,lowc=smoothstep(.95,.1,up);float cm=smoothstep(.62-lowc*.22,.72-lowc*.2,c1);bg=mix(bg,mix(vec3(.17,.21,.40),vec3(.42,.48,.74),smoothstep(.5,.85,c1)),cm*(.35+.6*lowc));}
 else{vec2 r=b*vec2(.013,.026);float a1=ns(r+vec2(t*.02,0.)),rd=1.-abs(ns(r*1.6+a1*1.8)*2.-1.),r2=1.-abs(ns(r*3.7-a1)*2.-1.);float cr=smoothstep(.86,1.,rd)+.5*smoothstep(.9,1.,r2)*rd;cr=floor(cr*5.+.4)/5.;bg=mix(vec3(.05,.022,.03),vec3(.1,.05,.055),a1);bg+=vec3(.95,.3,.06)*cr*(.45+.25*sin(t*.9+a1*9.));bg=mix(bg,vec3(.16,.06,.05),smoothstep(.5,1.,fog)*.5);}
 vec2 b0=(s-mid)/bz+cam*.4;vec3 rc=land<.5?vec3(.5,.4,.75):land<1.5?vec3(.3,.7,.68):land<2.5?vec3(.95,.38,.14):land<3.5?vec3(.6,.68,1.):land<4.5?vec3(1.,.8,.4):land<5.5?vec3(.7,.95,1.):land<6.5?vec3(1.,.66,.28):land<7.5?vec3(.75,1.,.35):land<8.5?vec3(1.,.6,.95):vec3(1.,.74,.4);
 vec2 mq=b0*.022+vec2(0.,t*.12),mi=floor(mq),mf=fract(mq)-.5;float mh=hs(mi);if(mh>.72){vec2 of=vec2(sin(t*.4+mh*40.),cos(t*.3+mh*70.))*.25;bg+=rc*smoothstep(.09,.0,length(mf-of))*(.35+.3*sin(t+mh*50.));}
 float mist=smoothstep(.35,.95,ns(w*vec2(.012,.024)+vec2(t*.09,t*.015))*.65+ns(w*vec2(.03,.055)-vec2(t*.06,0.))*.35);
 gl_FragColor=vec4(bg,mist);}`;
