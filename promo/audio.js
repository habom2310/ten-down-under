// The advert's sound: original music from the games' own synth, plus the sound effects the games made while they were filmed.
import {synth,musicStep} from '../src/engine/audio.js';
const I=8,SEG=8,HOP=1.5,OUT=10,DUR=I+80+OUT,BPM=120;
const am=[[0,3,7,12],[-4,0,3,8],[3,7,10,15],[-2,2,5,10]];
const hook=['12-3 . . 15-3 . . 19-2 . 17-4 . . . 15-2 . 14-2 .','15-6 . . . . . 12-2 . 14-2 . 15-2 . 12-4 . . .','19-3 . . 22-3 . . 19-2 . 17-4 . . . 15-2 . 17-2 .','14-8 . . . . . . . 10-2 . 12-2 . 14-4 . . .'];
const hook2=['19-2 . 19-1 17-2 . 15-2 . 17-2 . 19-2 . 24-3 . . 22-2 .','20-3 . . 19-3 . . 15-2 . 12-4 . . . 15-4 . . .','22-2 . 22-1 19-2 . 17-2 . 15-2 . 17-2 . 19-4 . . .','17-6 . . . . . 14-2 . 17-2 . 22-2 . 21-4 . . .'];
const base={bpm:BPM,root:57,prog:am,kick:'x...x...x...x...',snare:'....x.......x...',hat:'..x...x...x...x.',bass:'r.rr..r.r.rr..o.',arp:'0213021302130213',lead:hook,w:{bass:'sawtooth',arp:'square',lead:'sawtooth',pad:'triangle'},v:{lead:.62,arp:.8,pad:1.3},ac:2200,lc:2600};
const V=[{},{lead:hook,w:{bass:'triangle',arp:'triangle',lead:'triangle',pad:'triangle'},snare:'....x.......x..x',v:{lead:1.1,arp:1.6,pad:1.4,bass:1.5}},
 {kick:'x..x..x.x..x..x.',hat:'x.xxx.xxx.xxx.xx',lead:hook2},{tom:'a..b..a.b..a..cc',hat:'x.x.x.x.x.x.x.xx',bass:'r..r..o.r..r.f.o',lead:hook},
 {bpm:BPM,kick:'x.....x...x.....',snare:'....x.......x..o',bass:'r..r....r..o..f.',arp:'0213..2.0213..3.',lead:hook,w:{bass:'sawtooth',arp:'triangle',lead:'square',pad:'sawtooth'},v:{lead:.45,arp:1.5,pad:.5}},
 {root:59,hat:'..o...o...o...ox',lead:hook2},{root:59,kick:'x..x..x.x..x..x.',tom:'x.x..xx.x.x..xx.',hat:'x.xxx.xxx.xxx.xx',lead:hook,w:{bass:'sawtooth',arp:'square',lead:'square',pad:'triangle'},v:{lead:.45,arp:.9,pad:1.2}},
 {root:59,kick:'x.......x.......',snare:'',hat:'....x.......x...',bass:'r.......f.......',arp:'0.1.2.3.2.3.1.2.',lead:hook,w:{bass:'triangle',arp:'triangle',lead:'sine',pad:'sawtooth'},v:{lead:1.6,arp:2,pad:.9,bass:.75},bl:7},
 {root:59,kick:'x.......x.......',snare:'',hat:'',tom:'..........x.....',bass:'r...............',arp:'0.12.3210.12.321',lead:hook2,w:{bass:'sine',arp:'sine',lead:'triangle',pad:'sawtooth'},v:{lead:1.3,arp:2.4,pad:.9,bass:.6},bl:14},
 {root:59,kick:'x...x...x...x.x.',snare:'....x.......x.xx',hat:'x.o.x.o.x.o.x.oo',tom:'..............ab',lead:hook2,v:{lead:.7,arp:.8,pad:1.3,bass:1.1}}];
export async function render(logs){const sr=48000,ctx=new OfflineAudioContext(2,sr*DUR,sr);const master=ctx.createDynamicsCompressor();master.threshold.value=-14;master.ratio.value=5;master.attack.value=.004;master.release.value=.18;const mg=ctx.createGain();mg.gain.value=1.25;master.connect(mg);mg.connect(ctx.destination);
  const mus=ctx.createGain(),fx=ctx.createGain(),sw=ctx.createGain();mus.gain.value=.72;fx.gain.value=.5;sw.gain.value=.8;
  // a small stereo echo for width
  const mk=(d,p,g)=>{const D=ctx.createDelay(1);D.delayTime.value=d;const P=ctx.createStereoPanner();P.pan.value=p;const G=ctx.createGain();G.gain.value=g;const F=ctx.createBiquadFilter();F.type='highpass';F.frequency.value=450;mus.connect(F);F.connect(D);D.connect(G);G.connect(P);P.connect(master);};mk(.25,-.8,.16);mk(.375,.8,.16);mk(.021,-.6,.12);mk(.033,.6,.12);
  mus.connect(master);fx.connect(master);sw.connect(master);const st=60/BPM/4;
  // intro: pulse, then drums, then a hit on the name at 6 s
  for(let i=0;i<64;i++){const t=i*st,m={...base,kick:i>=32&&i<46?base.kick:'',snare:'',hat:i>=16&&i<48?base.hat:'',bass:i>=16&&i<46?'r.r.r.r.r.r.r.r.':'r...............',bl:i<16?14:1.8,lead:i>=48?['12-3 . . 15-3 . . 19-2 . 17-4 . . . 15-2 . 14-2 .']:null,v:{...base.v,bass:i<16?.35:1,arp:.4+i/64*.6,pad:2}};if(m.lead===null)delete m.lead;musicStep(ctx,mus,t,i%64,m);}
  synth(ctx,sw,5.0,{k:'n',lp:7000,hp:500,d:1,v:.4,up:1});synth(ctx,sw,6,'boom',.8);synth(ctx,sw,6,{k:'n',lp:9000,hp:3000,d:1.6,v:.22});
  for(let i=0;i<10;i++)synth(ctx,sw,4+i*.125,'pick',.3,1+i*.05);
  for(let k=0;k<10;k++){const T=I+k*SEG,m={...base,...V[k]};
    for(let i=0;i<64;i++){const hop=i<12;const mm=hop?{...m,kick:i===0?'x...............':'',snare:i>=8?'xxxxxxxxxxxxxxxx':'',tom:'',hat:'x.x.x.x.x.x.x.x.',lead:m.lead,v:{...m.v,snare:.25+i*.05,lead:(m.v.lead||1)*.75}}:m;musicStep(ctx,mus,T+i*st,i,mm);}
    synth(ctx,sw,T,{k:'n',lp:3200,hp:300,d:.85,v:.34,up:1});synth(ctx,sw,T+.42,'pick',.5);synth(ctx,sw,T+1.0,{k:'n',lp:6500,hp:700,d:.55,v:.3,up:1});synth(ctx,sw,T+HOP,'boom',k===7||k===8?.35:.55);synth(ctx,sw,T+HOP,{k:'n',lp:9500,hp:3500,d:1.2,v:.16});
    for(const [c,o,len] of [['a',HOP,2.5],['b',4,2],['c',6,2]])for(const [t,n,v,r] of logs[G[k]+c]||[]){if(t<0||t>len-.05)continue;synth(ctx,fx,T+o+t,n,v??1,r??1);}}
  const T=I+80;for(let i=0;i<72;i++){const e=i>=64;musicStep(ctx,mus,T+i*st,i,{...base,root:59,lead:e?undefined:hook2,kick:e?(i===64?'x...............':''):base.kick,snare:e?'':base.snare,hat:e?'':'x.o.x.o.x.o.x.oo',arp:e?undefined:base.arp,bass:e?(i===64?'r...............':undefined):base.bass,bl:e?14:1.8,prog:e?[[0,4,7,12]]:am,v:{...base.v,lead:.7,bass:e?.4:1}});}
  synth(ctx,sw,T,{k:'n',lp:3200,hp:300,d:.7,v:.34,up:1});for(let i=0;i<10;i++)synth(ctx,sw,T+.4+i*.125,'thump',.5,1+i*.06);synth(ctx,sw,T+1.9,'boom',.7);synth(ctx,sw,T+8,'chime',1.2,.89);
  mg.gain.setValueAtTime(1.25,DUR-1.2);mg.gain.linearRampToValueAtTime(.0001,DUR-.05);
  for(const t of [0,1.1,2.5,4,5.2,6,7.1])synth(ctx,sw,I+HOP+t,'splash',.4,.8);
  const b=await ctx.startRendering();const n=b.length,o=new Int16Array(n*2),L=b.getChannelData(0),R=b.getChannelData(1);let pk=0;for(let i=0;i<n;i++)pk=Math.max(pk,Math.abs(L[i]),Math.abs(R[i]));const g=.93/pk;for(let i=0;i<n;i++){o[i*2]=L[i]*g*32767;o[i*2+1]=R[i]*g*32767;}window.peak=pk;const u=new Uint8Array(o.buffer);let s='';for(let i=0;i<u.length;i+=32768)s+=String.fromCharCode(...u.subarray(i,i+32768));return btoa(s);}
const G=['01','02','03','04','05','06','07','08','09','10'];
