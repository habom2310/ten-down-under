// Tiny synth: every sound and note in these games is generated here. No samples.
export const SFX = {
  click:{k:'t',w:'triangle',f:620,f2:880,d:.07,v:.25},
  jump:{k:'t',w:'square',f:260,f2:620,d:.16,v:.16},
  land:{k:'n',lp:500,d:.1,v:.3},
  hit:{k:'m',a:[{k:'n',lp:2600,d:.09,v:.5},{k:'t',w:'square',f:210,f2:70,d:.1,v:.28}]},
  big:{k:'m',a:[{k:'n',lp:1400,d:.32,v:.7},{k:'t',w:'sine',f:150,f2:36,d:.4,v:.8}]},
  boom:{k:'m',a:[{k:'n',lp:700,d:.9,v:.8},{k:'t',w:'sine',f:95,f2:24,d:.9,v:.9}]},
  coin:{k:'m',a:[{k:'t',w:'square',f:988,d:.06,v:.13},{k:'t',w:'square',f:1319,d:.2,v:.13,at:.06}]},
  pick:{k:'m',a:[{k:'t',w:'triangle',f:523,d:.08,v:.3},{k:'t',w:'triangle',f:784,d:.08,v:.3,at:.06},{k:'t',w:'triangle',f:1047,d:.18,v:.3,at:.12}]},
  boost:{k:'m',a:[{k:'n',lp:3000,hp:400,d:.5,v:.35,up:1},{k:'t',w:'sawtooth',f:110,f2:440,d:.45,v:.18}]},
  hurt:{k:'t',w:'sawtooth',f:320,f2:80,d:.25,v:.3},
  swoosh:{k:'n',lp:2400,hp:500,d:.22,v:.32,up:1},
  zap:{k:'t',w:'sawtooth',f:1400,f2:180,d:.18,v:.18},
  splash:{k:'n',lp:1800,hp:200,d:.5,v:.5},
  level:{k:'m',a:[0,4,7,12].map((n,i)=>({k:'t',w:'triangle',f:440*2**(n/12),d:.22,v:.3,at:i*.08}))},
  win:{k:'m',a:[0,4,7,12,16,19].map((n,i)=>({k:'t',w:'square',f:392*2**(n/12),d:.3,v:.13,at:i*.1}))},
  lose:{k:'m',a:[0,-3,-7,-12].map((n,i)=>({k:'t',w:'triangle',f:330*2**(n/12),d:.35,v:.3,at:i*.16}))},
  squawk:{k:'m',a:[{k:'t',w:'sawtooth',f:520,f2:360,d:.13,v:.22,vib:60},{k:'t',w:'sawtooth',f:480,f2:300,d:.18,v:.2,at:.15,vib:60}]},
  warble:{k:'m',a:[0,5,3,8,7,12].map((n,i)=>({k:'t',w:'triangle',f:780*2**(n/12),f2:820*2**(n/12),d:.1,v:.22,at:i*.07,vib:30}))},
  thump:{k:'t',w:'sine',f:120,f2:55,d:.22,v:.6},
  gun:{k:'n',lp:5000,hp:700,d:.07,v:.25},
  bell:{k:'m',a:[{k:'t',w:'sine',f:1318,d:.9,v:.22},{k:'t',w:'sine',f:2637,d:.5,v:.08}]},
  tick:{k:'t',w:'square',f:1200,d:.03,v:.1},
  bubble:{k:'t',w:'sine',f:300,f2:900,d:.12,v:.2},
  shutter:{k:'m',a:[{k:'n',hp:2500,lp:9000,d:.04,v:.35},{k:'n',hp:2500,lp:9000,d:.05,v:.25,at:.09}]},
  peep:{k:'t',w:'square',f:1500,f2:1900,d:.09,v:.08,vib:80},
  roar:{k:'m',a:[{k:'t',w:'sawtooth',f:95,f2:48,d:1,v:.4,vib:22},{k:'n',lp:600,d:1,v:.5}]},
  chime:{k:'m',a:[0,7,12,19].map((n,i)=>({k:'t',w:'sine',f:660*2**(n/12),d:.8,v:.13,at:i*.05}))},
};
let nb=new WeakMap();
function noise(ctx){let b=nb.get(ctx);if(!b){b=ctx.createBuffer(1,ctx.sampleRate*2,ctx.sampleRate);const d=b.getChannelData(0);let s=1234567;for(let i=0;i<d.length;i++){s=(s*16807)%2147483647;d[i]=s/1073741823.5-1;}nb.set(ctx,b);}return b;}
export function synth(ctx,out,t,p,vol=1,rate=1){
  if(typeof p==='string')p=SFX[p]; if(!p)return;
  if(p.k==='m'){for(const a of p.a)synth(ctx,out,t+(a.at||0),a,vol,rate);return;}
  const g=ctx.createGain(),v=Math.max(.0001,(p.v||.3)*vol),d=p.d||.2;
  g.gain.setValueAtTime(.0001,t);
  g.gain.exponentialRampToValueAtTime(v,t+(p.up?d*.4:Math.min(.006,d*.2)));
  g.gain.exponentialRampToValueAtTime(.0001,t+d);
  g.connect(out);
  if(p.k==='n'){
    const s=ctx.createBufferSource();s.buffer=noise(ctx);s.playbackRate.value=rate;
    const l=ctx.createBiquadFilter();l.type='lowpass';l.frequency.setValueAtTime(p.up?p.lp*.3:p.lp||8000,t);
    l.frequency.exponentialRampToValueAtTime(p.up?p.lp:Math.max(80,(p.lp||8000)*.25),t+d);
    let n=l; if(p.hp){const h=ctx.createBiquadFilter();h.type='highpass';h.frequency.value=p.hp;l.connect(h);n=h;}
    s.connect(l);n.connect(g);s.start(t,(p.f||0)%1);s.stop(t+d+.02);
  }else{
    const o=ctx.createOscillator();o.type=p.w||'sine';o.frequency.setValueAtTime(p.f*rate,t);
    if(p.f2)o.frequency.exponentialRampToValueAtTime(p.f2*rate,t+d);
    if(p.vib){const l=ctx.createOscillator(),lg=ctx.createGain();l.frequency.value=28;lg.gain.value=p.vib;l.connect(lg);lg.connect(o.frequency);l.start(t);l.stop(t+d+.02);}
    o.connect(g);o.start(t);o.stop(t+d+.02);
  }
}
const hz=n=>440*2**((n-69)/12);
function note(ctx,out,t,n,d,w,v,cut,att=.008){
  const o=ctx.createOscillator(),g=ctx.createGain(),f=ctx.createBiquadFilter();
  o.type=w;o.frequency.value=hz(n);f.type='lowpass';f.frequency.setValueAtTime(cut,t);f.frequency.exponentialRampToValueAtTime(Math.max(120,cut*.4),t+d);
  g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v,t+att);g.gain.setValueAtTime(v,t+Math.max(att,d*.5));g.gain.exponentialRampToValueAtTime(.0001,t+d);
  o.connect(f);f.connect(g);g.connect(out);o.start(t);o.stop(t+d+.02);
}
// m:{bpm,root(midi),prog:[[semitones...]...],kick,snare,hat,bass,arp,lead:[strings],w:{bass,arp,lead,pad},v:{}}
export function musicStep(ctx,out,t,i,m){
  const s=i%16,bar=Math.floor(i/16),ch=m.prog[bar%m.prog.length],sp=60/m.bpm/4,v=m.v||{},w=m.w||{},r=m.root;
  const on=(p)=>p&&p[(i)%p.length]!=='.'&&p[(i)%p.length]!==' ';
  if(on(m.kick))synth(ctx,out,t,{k:'t',w:'sine',f:135,f2:42,d:.2,v:.75*(v.kick??1)});
  if(on(m.snare)){synth(ctx,out,t,{k:'n',lp:6000,hp:900,d:.13,v:.3*(v.snare??1)});synth(ctx,out,t,{k:'t',w:'triangle',f:210,f2:140,d:.08,v:.2*(v.snare??1)});}
  if(on(m.hat))synth(ctx,out,t,{k:'n',lp:12000,hp:7000,d:m.hat[i%m.hat.length]==='o'?.14:.035,v:.12*(v.hat??1)});
  if(on(m.tom))synth(ctx,out,t,{k:'t',w:'sine',f:'abc'.includes(m.tom[i%m.tom.length])?[180,130,95]['abc'.indexOf(m.tom[i%m.tom.length])]:120,f2:60,d:.24,v:.45*(v.tom??1)});
  if(m.bass){const c=m.bass[i%m.bass.length];if(c!=='.'){const n=r-24+ch[0]+({r:0,o:12,f:7,t:3}[c]??0);note(ctx,out,t,n,sp*(m.bl||1.8),w.bass||'sawtooth',.26*(v.bass??1),700);}}
  if(m.arp){const c=m.arp[i%m.arp.length];if(c!=='.'){const k=+c,n=r+ch[k%ch.length]+12*Math.floor(k/ch.length);note(ctx,out,t,n,sp*(m.al||1.4),w.arp||'square',.075*(v.arp??1),m.ac||2600);}}
  if(m.lead){const c=m.lead[Math.floor(i/16)%m.lead.length].split(/\s+/)[s]; if(c&&c!=='.'){const [n,l]=c.split('-');note(ctx,out,t,r+12+(+n),sp*(+l||2),w.lead||'triangle',.15*(v.lead??1),m.lc||3500,.012);}}
  if(m.pad!==false&&s===0)for(const n of ch)note(ctx,out,t,r+n-(m.po??0),sp*16,w.pad||'triangle',.05*(v.pad??1),1500,.25);
}
export class Audio2{
  constructor(music){this.m=music;this.on=true;this.i=0;this.next=0;this.playing=false;this.log=null;this.vol=1;}
  unlock(){ if(this.ctx){if(this.ctx.state!=='running')this.ctx.resume();return;}
    const C=window.AudioContext||window.webkitAudioContext;if(!C)return;
    this.ctx=new C();this.master=this.ctx.createDynamicsCompressor();const mg=this.gain=this.ctx.createGain();mg.gain.value=this.on?.8:0;this.master.connect(mg);mg.connect(this.ctx.destination);
    this.mus=this.ctx.createGain();this.mus.gain.value=.55;this.mus.connect(this.master);this.fx=this.ctx.createGain();this.fx.connect(this.master);
    this.ctx.resume();
  }
  setOn(v){this.on=v;if(this.gain)this.gain.gain.value=v?.8:0;}
  play(n,vol=1,rate=1){ if(this.log)this.log(n,vol,rate); if(!this.ctx||!this.on||this.mute)return; if(this.ctx.state!=='running')return; synth(this.ctx,this.fx,this.ctx.currentTime+.001,n,vol,rate);}
  music(on){this.playing=on;if(this.ctx)this.next=this.ctx.currentTime+.08;}
  tick(){ if(!this.ctx||!this.playing||!this.m||this.ctx.state!=='running')return; const sp=60/this.m.bpm/4; if(this.next<this.ctx.currentTime-.3)this.next=this.ctx.currentTime+.05;
    while(this.next<this.ctx.currentTime+.14){musicStep(this.ctx,this.mus,this.next,this.i++,this.m);this.next+=sp;} }
}
