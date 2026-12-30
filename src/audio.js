// ---- Sound. Everything is synthesised: ten looping tunes, one per setting, and all effects.
// The tunes are rendered a few bars ahead, away from the live sound, and then played back as one recording each. Playing every note live was too much for slower phones.
const N2={C:0,D:2,E:4,F:5,G:7,A:9,B:11},midi=n=>{const m=/^([A-G])([#b]?)(\d)$/.exec(n);return N2[m[1]]+(m[2]==='#'?1:m[2]==='b'?-1:0)+12*(+m[3]+1)},hz=m=>440*2**((m-69)/12);
const bars=t=>t.split('|').map(b=>b.trim().split(' ').map(q=>{const[n,l]=q.split(':');return[n==='-'?null:midi(n),+l]}));
const TUNES=[
{bpm:88,beats:8,chords:['D3 F3 A3','Bb2 D3 F3','F3 A3 C4','C3 E3 G3','D3 F3 A3','G2 Bb2 D3','Bb2 D3 F3','A2 C#3 E3'],arp:[0,1,2,3,4,3,2,1],voice:'reed',drum:'x..o..x.',
 a:bars('D5:3 E5:1 F5:2 A5:2|G5:2 F5:2 D5:4|C5:3 D5:1 F5:2 A5:2|G5:3 F5:1 E5:4|D5:3 E5:1 F5:2 A5:2|Bb5:3 A5:1 G5:2 D5:2|F5:2 E5:2 D5:2 F5:2|E5:3 D5:1 C#5:4'),
 b:bars('A5:4 D6:4|C6:2 Bb5:2 F5:4|A5:3 G5:1 F5:2 C5:2|E5:2 G5:2 C6:4|A5:2 F5:2 D5:4|G5:2 A5:2 Bb5:4|D6:2 C6:2 Bb5:2 A5:2|A5:3 G5:1 E5:4')},
{bpm:69,beats:6,chords:['G2 D3 Bb3','Eb3 G3 D4','Bb2 F3 D4','F2 C3 A3','G2 D3 Bb3','C3 G3 Bb3','Eb3 G3 Bb3','D3 F#3 C4'],arp:[0,1,2,4,2,1],voice:'bell',drum:'x.....',
 a:bars('D5:2 G5:1 A5:3|Bb5:2 A5:1 G5:3|F5:2 D5:1 F5:3|C5:3 F5:3|D5:2 G5:1 Bb5:3|C6:2 Bb5:1 G5:3|Bb5:2 G5:1 Eb5:3|F#5:3 A5:3'),
 b:bars('G5:6|-:2 Bb5:1 D6:3|F5:6|-:2 A5:1 C6:3|Bb5:6|-:2 G5:1 Eb5:3|G5:3 Bb5:3|A5:6')},
{bpm:108,beats:8,chords:['E3 G3 B3','C3 E3 G3','A2 C3 E3','B2 D#3 F#3','E3 G3 B3','F3 A3 C4','A2 C3 E3','B2 D#3 F#3'],arp:[0,2,1,2,3,2,1,2],voice:'reed',drum:'x.ox.xo.',
 a:bars('E5:1 G5:1 F#5:1 E5:1 B4:4|C5:1 E5:1 G5:2 F#5:2 E5:2|A5:2 G5:1 F#5:1 E5:4|D#5:3 F#5:1 B4:4|E5:1 G5:1 B5:2 A5:2 G5:2|A5:1 G5:1 F5:2 C5:4|E5:2 D5:1 C5:1 A4:4|B4:2 D#5:2 F#5:4'),
 b:bars('B5:3 A5:1 G5:2 E5:2|G5:4 E5:4|C6:3 B5:1 A5:4|F#5:2 A5:2 B5:4|E6:3 D6:1 B5:2 G5:2|F5:4 A5:4|C6:2 B5:2 A5:2 G5:2|F#5:4 D#5:4')},
{bpm:84,beats:6,chords:['C3 E3 G3','D3 F#3 A3','B2 D3 G3','E3 G3 B3','C3 E3 G3','A2 E3 C4','D3 F#3 A3','D3 G3 A3'],arp:[0,2,4,3,2,1],voice:'bell',drum:'x...o.',
 a:bars('E5:2 G5:1 B5:3|A5:2 F#5:1 D5:3|G5:3 D5:2 E5:1|B4:6|E5:2 G5:1 B5:3|C6:2 B5:1 A5:3|F#5:3 A5:3|G5:3 A5:3'),
 b:bars('B5:6|A5:3 D6:3|B5:4 G5:2|E5:6|C6:3 B5:3|A5:3 E5:3|F#5:2 G5:1 A5:3|D5:6')},
{bpm:96,beats:8,chords:['D3 F3 A3','A2 C#3 E3','D3 F3 Bb3','F3 A3 C4','G2 Bb2 D3','D3 F3 A3','E3 G3 Bb3','A2 C#3 E3'],arp:[0,2,1,3,2,4,3,1],voice:'reed',drum:'x...o..o',
 a:bars('D5:2 F5:1 E5:1 D5:2 A4:2|C#5:2 E5:1 D5:1 C#5:4|D5:2 F5:2 Bb5:2 A5:2|A5:3 G5:1 F5:4|G5:2 Bb5:1 A5:1 G5:2 D5:2|F5:2 A5:1 G5:1 F5:2 D5:2|E5:2 G5:2 Bb5:2 G5:2|E5:2 F5:1 E5:1 C#5:4'),
 b:bars('A5:4 D6:4|C#6:2 B5:1 C#6:1 A5:4|D6:2 C6:2 Bb5:2 A5:2|C6:4 A5:4|Bb5:3 A5:1 G5:4|A5:3 G5:1 F5:4|G5:2 F5:2 E5:2 D5:2|C#5:4 E5:4')},
{bpm:72,beats:8,chords:['A2 E3 C4','F2 C3 A3','C3 G3 E4','G2 D3 B3','A2 E3 C4','D3 A3 F4','F2 C3 A3','E3 G#3 B3'],arp:[0,2,1,4,3,2,4,1],voice:'bell',drum:'x.....o.',
 a:bars('E5:3 A5:1 C6:4|B5:2 A5:2 F5:4|G5:3 E5:1 C5:4|D5:2 G5:2 B5:4|C6:3 B5:1 A5:2 E5:2|F5:3 A5:1 D6:4|C6:2 A5:2 F5:4|G#5:4 B5:4'),
 b:bars('A5:6 E5:2|F5:4 C6:4|E6:3 D6:1 C6:4|B5:4 G5:4|A5:2 C6:2 E6:4|D6:3 C6:1 A5:4|F5:2 A5:2 C6:4|B5:4 E5:4')},
{bpm:116,beats:8,chords:['G2 Bb2 D3','G2 Bb2 D3','Eb3 G3 Bb3','D3 F#3 A3','G2 Bb2 D3','C3 Eb3 G3','Eb3 G3 Bb3','D3 F#3 A3'],arp:[0,3,1,3,2,3,1,3],voice:'reed',drum:'xoo.xoo.',
 a:bars('G5:1 -:1 G5:1 A5:1 Bb5:2 G5:2|D5:1 -:1 D5:1 F#5:1 G5:4|Bb5:1 -:1 Bb5:1 A5:1 G5:2 Eb5:2|F#5:2 A5:2 D5:4|G5:1 -:1 G5:1 A5:1 Bb5:2 D6:2|C6:2 Bb5:1 A5:1 G5:4|Eb5:1 G5:1 Bb5:2 A5:2 G5:2|F#5:2 D5:2 A5:4'),
 b:bars('D6:3 C6:1 Bb5:2 A5:2|G5:4 D5:4|Eb6:3 D6:1 C6:2 Bb5:2|A5:6 F#5:2|D6:2 Bb5:2 G5:4|C6:2 Eb6:2 C6:4|Bb5:2 G5:2 Eb5:4|D5:2 F#5:2 A5:4')},
{bpm:104,beats:8,chords:['A2 C3 E3','A2 C3 E3','D3 F#3 A3','A2 C3 E3','C3 E3 G3','G2 B2 D3','D3 F#3 A3','E3 G3 B3'],arp:[0,2,3,1,4,2,3,1],voice:'bell',drum:'x.oxx.o.',
 a:bars('A5:1 C6:1 -:1 A5:1 G5:2 E5:2|A5:1 C6:1 D6:1 C6:1 A5:4|F#5:1 A5:1 -:1 F#5:1 D5:2 E5:2|C5:2 E5:2 A5:4|G5:1 E5:1 G5:1 C6:1 B5:2 G5:2|D6:2 B5:1 G5:1 D5:4|F#5:2 A5:1 D6:1 C6:2 A5:2|B5:2 G5:2 E5:4'),
 b:bars('E6:3 D6:1 C6:2 A5:2|C6:2 A5:2 E5:4|D6:3 C6:1 A5:2 F#5:2|A5:6 -:2|E6:2 D6:1 C6:1 G5:4|B5:2 D6:2 G5:4|A5:1 C6:1 D6:2 F#5:4|G5:2 B5:2 E6:4')},
{bpm:80,beats:8,chords:['E2 B2 G3','F2 C3 A3','E2 B2 G3','D3 F3 A3','C3 G3 E4','F2 C3 A3','A2 E3 C4','B2 F#3 A3'],arp:[0,2,4,3,1,4,2,3],voice:'reed',drum:'x..x..o.',
 a:bars('E5:3 B5:1 G5:4|A5:3 F5:1 C6:4|B5:2 G5:2 E5:4|F5:2 A5:2 D5:4|E5:3 G5:1 C6:2 B5:2|A5:4 F5:4|C6:2 B5:1 A5:1 E5:4|D#5:2 F#5:2 B5:4'),
 b:bars('B5:4 E6:4|C6:3 A5:1 F5:4|G5:2 B5:2 E6:4|D6:3 C6:1 A5:4|G5:2 C6:2 E6:4|F6:3 E6:1 C6:4|E6:2 C6:2 A5:4|F#5:4 D#5:4')},
{bpm:100,beats:8,chords:['E2 B2 G#3','F2 C3 A3','E2 B2 G#3','D3 F3 A3','A2 C3 E3','F2 C3 A3','D3 F3 A3','E2 B2 G#3'],arp:[0,2,1,3,2,3,1,2],voice:'reed',drum:'x.oox.o.',
 a:bars('E5:2 F5:1 G#5:1 A5:2 G#5:2|A5:1 G#5:1 F5:2 C5:4|B5:2 A5:1 G#5:1 F5:2 E5:2|D5:2 F5:2 A5:4|C6:2 B5:1 A5:1 E5:4|F5:1 G#5:1 A5:2 C6:4|D6:2 C6:1 B5:1 A5:2 F5:2|G#5:2 F5:1 G#5:1 E5:4'),
 b:bars('E6:4 B5:2 G#5:2|C6:3 B5:1 A5:4|B5:2 C6:1 B5:1 G#5:4|A5:2 F5:2 D5:4|E6:2 D6:1 C6:1 A5:4|C6:2 A5:2 F5:4|D6:1 C6:1 B5:1 A5:1 F5:4|G#5:3 F5:1 E5:4')}];
// eight-bar sections: which layers play
const FORM=['ah','ahB','ahBMd','aBNd','phb','ahBMdp','aBNdp','ph'];
const TAIL=2.6; // seconds a few bars ring on into the next ones
class Synth{
  constructor(c,tape){this.c=c;const g=(v,to)=>{const n=c.createGain();n.gain.value=v;n.connect(to);return n};
    if(tape){this.out=g(1,c.destination);this.music=g(1,this.out);this.fx=this.music} // tape: only the music, dry, for rendering ahead
    else{const lim=c.createDynamicsCompressor();lim.threshold.value=-14;lim.ratio.value=5;lim.connect(c.destination);this.out=g(.85,lim);
      this.mf=c.createBiquadFilter();this.mf.type='lowpass';this.mf.frequency.value=9000;this.mf.connect(this.out);this.music=g(.95,this.mf);this.fx=g(.8,this.out)}
    const R=c.sampleRate,K=Synth.kept[R]||(Synth.kept[R]=(()=>{const len=R*1.7|0,ir=c.createBuffer(2,len,R);for(let k=0;k<2;k++){const d=ir.getChannelData(k);let lp=0;for(let i=0;i<len;i++){lp+=((Math.random()*2-1)-lp)*.35;d[i]=lp*Math.pow(1-i/len,3)}}
      const nb=c.createBuffer(1,R,R),nd=nb.getChannelData(0);for(let i=0;i<nd.length;i++)nd[i]=Math.random()*2-1;return{ir,nb}})());
    const cv=c.createConvolver();cv.buffer=K.ir;const wet=g(.55,this.out);cv.connect(wet);this.rev=g(1,cv);this.noise=K.nb;
    const dl=c.createDelay(1);dl.delayTime.value=.42;const fb=g(.32,dl),lp=c.createBiquadFilter();lp.type='lowpass';lp.frequency.value=1700;dl.connect(lp);lp.connect(fb);const dw=g(.3,this.music);lp.connect(dw);this.del=g(1,dl)}
  env(t,a,peak,d,to,rev=0,del=0){const g=this.c.createGain();g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(peak,t+a);g.gain.exponentialRampToValueAtTime(.0001,t+a+d);g.connect(to);for(const[v,n]of[[rev,this.rev],[del,this.del]])if(v){const s=this.c.createGain();s.gain.value=v;g.connect(s);s.connect(n)}return g}
  osc(type,f,t,d,to,det=0){const o=this.c.createOscillator();o.type=type;o.frequency.setValueAtTime(f,t);o.detune.value=det;o.connect(to);o.start(t);o.stop(t+d+.05);return o}
  lp(f0,f1,t,d,to,type='lowpass',q=1){const f=this.c.createBiquadFilter();f.type=type;f.Q.value=q;f.frequency.setValueAtTime(f0,t);f.frequency.exponentialRampToValueAtTime(f1,t+d);f.connect(to);return f}
  hiss(t,d,f0,f1,v,to,type='bandpass',rev=0){const e=this.env(t,.004,v,d,to,rev),f=this.lp(f0,f1,t,d,e,type,1.2),s=this.c.createBufferSource();s.buffer=this.noise;s.loop=true;s.connect(f);s.start(t,Math.random()*.8);s.stop(t+d+.05)}
  pluck(m,t,v){const e=this.env(t,.004,v,.62,this.music,.35,.3),f=this.lp(2600,420,t,.35,e);this.osc('triangle',hz(m),t,.7,f);const h=this.c.createGain();h.gain.value=.22;h.connect(f);this.osc('square',hz(m),t,.7,h,4)}
  reed(m,t,d,v){const e=this.c.createGain();e.gain.setValueAtTime(.0001,t);e.gain.linearRampToValueAtTime(v,t+.05);e.gain.setValueAtTime(v*.8,t+Math.max(.06,d-.08));e.gain.linearRampToValueAtTime(.0001,t+d+.09);e.connect(this.music);const r=this.c.createGain();r.gain.value=.45;e.connect(r);r.connect(this.rev);r.connect(this.del);
    const f=this.lp(1100,1500,t,.12,e,'lowpass',2),o=this.osc('square',hz(m),t,d+.1,f),o2=this.osc('triangle',hz(m),t,d+.1,f,-5),l=this.c.createOscillator(),lg=this.c.createGain();l.frequency.value=5.2;lg.gain.setValueAtTime(0,t);lg.gain.linearRampToValueAtTime(hz(m)*.006,t+.35);l.connect(lg);lg.connect(o.frequency);lg.connect(o2.frequency);l.start(t);l.stop(t+d+.15)}
  bell(m,t,d,v,to=this.music){const e=this.env(t,.003,v,1.7,to,.6,.3),c=this.osc('sine',hz(m),t,1.8,e),g=this.c.createGain();g.gain.setValueAtTime(hz(m)*1.6,t);g.gain.exponentialRampToValueAtTime(1,t+.7);g.connect(c.frequency);this.osc('sine',hz(m)*3.01,t,1.8,g)}
  bass(m,t,d,v){const e=this.env(t,.012,v,d,this.music),f=this.lp(700,220,t,d*.6,e);this.osc('triangle',hz(m),t,d,f);this.osc('sine',hz(m)/2,t,d,e)}
  pad(ms,t,d,v){for(const m of ms){const e=this.c.createGain();e.gain.setValueAtTime(.0001,t);e.gain.linearRampToValueAtTime(v,t+d*.4);e.gain.linearRampToValueAtTime(.0001,t+d*1.15);e.connect(this.music);e.connect(this.rev);const f=this.lp(380,620,t,d*.6,e);this.osc('sawtooth',hz(m),t,d*1.2,f,-7);this.osc('sawtooth',hz(m),t,d*1.2,f,7)}}
  kick(t,v,to=this.music){const e=this.env(t,.003,v,.28,to,.12);const o=this.osc('sine',120,t,.3,e);o.frequency.exponentialRampToValueAtTime(42,t+.16)}
  bar(tune,n,t){ // schedule one bar, return its length
    const st=60/tune.bpm/2,B=n%8,F=FORM[Math.floor(n/8)%FORM.length],ch=tune.chords[B].split(' ').map(midi),up=[...ch.map(m=>m+12),ch[0]+24,ch[1]+24],L=st*tune.beats,has=c=>F.includes(c),j=()=>(Math.random()-.5)*.008;
    if(has('a')||has('h')&&B>3||F==='phb')tune.arp.forEach((k,i)=>this.pluck(up[k%up.length],t+i*st+Math.abs(j()),(i%4?.13:.18)*(has('M')||has('N')?.8:1)));
    if(has('h')||has('p'))this.pad(ch.map(m=>m+(m<50?12:0)),t,L,has('p')?.02:.012);
    if(has('B')){const r=ch[0]>47?ch[0]-12:ch[0];if(tune.beats===6){this.bass(r,t,st*3,.3);this.bass(r+7,t+st*3,st*2.6,.2)}else{this.bass(r,t,st*2.6,.32);this.bass(r,t+st*3,st,.2);this.bass(r+(B%2?7:12),t+st*4,st*2,.24);this.bass(r+7,t+st*6,st*1.6,.2)}}
    if(has('d'))[...tune.drum].forEach((c,i)=>{if(c==='x')this.kick(t+i*st,.34);if(c==='o')this.hiss(t+i*st,.13,1900,900,.11,this.music,'bandpass',.2);if(i%2)this.hiss(t+i*st+j(),.045,7000,6000,.028,this.music,'highpass')});
    if(has('M')||has('N')||has('b')){let x=0;for(const[m,l]of(has('N')?tune.b:tune.a)[B]){if(m!=null){if(tune.voice==='bell'||has('b'))this.bell(m,t+x*st,l*st,has('b')?.07:.1);else this.reed(m,t+x*st,l*st*.92,.075)}x+=l}}
    return L}
  sfx(k){const t=this.c.currentTime+.005,F=this.fx;
    if(k==='hop')this.hiss(t,.16,500,1700,.09,F);
    if(k==='land'){this.kick(t,.3,F);this.hiss(t,.07,1500,500,.16,F,'bandpass',.25)}
    if(k==='foe'){this.hiss(t,.12,420,260,.13,F,'bandpass',.2)}
    if(k==='take'){this.kick(t,.6,F);this.hiss(t,.3,3200,300,.34,F,'bandpass',.5);[62,69,74].forEach((m,i)=>this.bell(m,t+i*.05,.3,.1,F))}
    if(k==='item')[74,78,81,86].forEach((m,i)=>this.bell(m,t+i*.075,.3,.11,F));
    if(k==='gate')for(let i=0;i<7;i++)this.hiss(t+i*.09,.1,300-i*12,160,.28,F,'bandpass',.4);
    if(k==='fall')for(let i=0;i<6;i++)this.hiss(t+i*.05+Math.random()*.03,.18,900-i*110,180,.2,F,'bandpass',.4);
    if(k==='portal'){const e=this.env(t,.08,.14,.6,F,.8);const o=this.osc('triangle',220,t,.7,e);o.frequency.exponentialRampToValueAtTime(1320,t+.3);o.frequency.exponentialRampToValueAtTime(330,t+.65)}
    if(k==='time'){for(let i=0;i<8;i++)this.hiss(t+i*.085,.03,i%2?2600:3400,2400,.16,F,'bandpass',.3);const e=this.env(t,.3,.12,.6,F,.8);const o=this.osc('sine',880,t,1,e);o.frequency.exponentialRampToValueAtTime(110,t+.85)}
    if(k==='dead'){this.kick(t,.7,F);this.hiss(t,.5,1800,120,.3,F,'lowpass',.5);[57,56,53,50].forEach((m,i)=>this.reedFx(m,t+.1+i*.17,.2))}
    if(k==='win')[62,66,69,74,78,81,86].forEach((m,i)=>this.bell(m,t+i*.085,.4,.13,F));
    if(k==='lever'){this.kick(t,.45,F);for(let i=0;i<5;i++)this.hiss(t+.05+i*.06,.08,420+i*90,240,.24,F,'bandpass',.4)}
    if(k==='wind')this.hiss(t,.45,500,2600,.3,F,'bandpass',.5);
    if(k==='slide'){this.hiss(t,.4,5200,2200,.16,F,'highpass',.4);[88,83].forEach((m,i)=>this.bell(m,t+i*.09,.2,.05,F))}
    if(k==='zap'){this.hiss(t,.55,900,5200,.3,F,'bandpass',.6);this.kick(t,.6,F);const e=this.env(t,.02,.13,.6,F,.7),o=this.osc('sawtooth',220,t,.6,this.lp(900,4200,t,.3,e));o.frequency.exponentialRampToValueAtTime(880,t+.25);[76,80,83,88].forEach((m,i)=>this.bell(m,t+i*.04,.4,.09,F))}
    if(k==='boing'){this.kick(t,.75,F);this.hiss(t,.09,900,300,.16,F,'bandpass',.3);const e=this.env(t,.01,.3,.38,F,.3),o=this.osc('triangle',150,t,.4,e);o.frequency.exponentialRampToValueAtTime(560,t+.12);o.frequency.exponentialRampToValueAtTime(260,t+.22);o.frequency.exponentialRampToValueAtTime(470,t+.34)}
    if(k==='block')for(let i=0;i<4;i++)this.hiss(t+i*.055,.05,1500-i*150,700,.13,F,'bandpass',.25);
    if(k==='coin')[88,93].forEach((m,i)=>this.bell(m,t+i*.07,.2,.1,F));
    if(k==='buy')[74,79,83,86,91].forEach((m,i)=>this.bell(m,t+i*.06,.4,.13,F));
    if(k==='ignite'){this.hiss(t,.7,300,1500,.3,F,'bandpass',.6);this.kick(t,.25,F)}
    if(k==='tick')this.hiss(t,.03,2400,1800,.12,F)}
  reedFx(m,t,d){const e=this.env(t,.01,.16,d,this.fx,.5),f=this.lp(1500,500,t,d,e);this.osc('square',hz(m),t,d,f);this.osc('sawtooth',hz(m)/2,t,d,f)}
}
Synth.kept={};
const AU={s:null,n:0,at:0,land:-1,mode:0,busy:false,on:[],last:{},
  wake(){if(this.mode>1)return;if(!this.s){const C=window.AudioContext||window.webkitAudioContext;if(!C)return;try{this.s=new Synth(new C({latencyHint:'balanced'}))}catch{return}setInterval(()=>this.pump(),250)}if(this.s.c.state!=='running'&&!document.hidden)this.s.c.resume().catch(()=>{})},
  // Keeps a few bars ready ahead of what is playing
  pump(){const s=this.s;if(!s||s.c.state!=='running'||this.mode)return;const now=s.c.currentTime;
    if(land!==this.land){this.land=land;this.n=0;this.at=now+.1;for(const q of this.on){q.g.gain.cancelScheduledValues(now);q.g.gain.setTargetAtTime(0,now,.12);try{q.b.stop(now+.8)}catch{}}this.on=[]}
    if(this.busy||this.at>now+14)return;this.busy=true;const l=this.land,k=this.n?4:2;
    this.tape(TUNES[l],this.n,k).then(([buf,len])=>{this.busy=false;if(l!==this.land||this.mode)return;const t=Math.max(this.at,s.c.currentTime+.05),b=s.c.createBufferSource(),g=s.c.createGain();b.buffer=buf;b.connect(g);g.connect(s.music);b.start(t);const q={b,g};this.on.push(q);b.onended=()=>{g.disconnect();this.on=this.on.filter(o=>o!==q)};this.at=t+len;this.n+=k},()=>{this.mode=1;this.busy=false})},
  async tape(tune,n,k){const L=60/tune.bpm/2*tune.beats,R=Math.min(32000,this.s.c.sampleRate),O=window.OfflineAudioContext||window.webkitOfflineAudioContext,c=new O(2,Math.ceil((L*k+TAIL)*R),R),y=new Synth(c,true);for(let i=0;i<k;i++)y.bar(tune,n+i,i*L);
    y.out.gain.setValueAtTime(1,L*k+TAIL-.4);y.out.gain.linearRampToValueAtTime(0,L*k+TAIL-.02);return[await c.startRendering(),L*k]},
  fx(k){if(mode==='menu'&&!['tick','ignite','buy','coin'].includes(k))return;if(this.mode>1||!this.s||this.s.c.state!=='running')return;const t=this.s.c.currentTime;if(t-(this.last[k]??-9)<.06)return;this.last[k]=t;this.s.sfx(k)},
  set(m){this.mode=m;if(this.s){const t=this.s.c.currentTime;this.s.music.gain.setTargetAtTime(m?0:.95,t,.08);if(m>1)this.s.c.suspend();else this.wake()}else this.wake()},
  hush(on){if(this.s)this.s.mf.frequency.setTargetAtTime(on?420:9000,this.s.c.currentTime,.15)}};
document.addEventListener('visibilitychange',()=>{if(!AU.s)return;document.hidden?AU.s.c.suspend():AU.mode<2&&AU.wake()});
for(const k of['pointerup','keydown','touchend'])addEventListener(k,()=>AU.wake(),true);
