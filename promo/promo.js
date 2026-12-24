// Draws the advert frame by frame: draw(t) paints the picture for time t (seconds). 120 bpm, so one beat = 0.5 s and one bar = 2 s.
const W=1920,H=1080,INTRO=8,SEG=8,HOP=1.5,OUTRO=10;
export const DUR=INTRO+SEG*10+OUTRO;
export const G=[
 {id:'01',t:['Southerly','Buster'],f:'dela-gothic-one',w:400,s:150,c:'#ffd23f',g:'Racing',p:'Sydney to Hobart',st:'New South Wales to Tasmania',e:'The Boxing Day yacht race',l:['Surf the swells for speed','Three legs, one storm'],ll:[151.2,-33.9],ll2:[147.35,-42.9]},
 {id:'02',t:['Home by','Dark'],f:'titan-one',w:400,s:170,c:'#ffc46b',g:'Puzzle',p:'Phillip Island',st:'Victoria',e:'The nightly penguin parade',l:['One swipe moves them all','Mind the gulls'],ll:[145.2,-38.5]},
 {id:'03',t:['Swoop','Season'],f:'bowlby-one',w:400,s:160,c:'#ffd23f',g:'Action',p:'Canberra',st:'Australian Capital Territory',e:'Spring flowers, angry magpies',l:['Dodge the dive, or bounce it back','Then face the Baron'],ll:[149.1,-35.3]},
 {id:'04',t:['Mob Rules','1932'],f:'alfa-slab-one',w:400,s:160,c:'#ffbf3f',g:'Roguelike',p:'Campion',st:'Western Australia',e:'The Great Emu War',l:['This time you play the emu','Build a mob nobody can stop'],ll:[118.6,-31.1]},
 {id:'05',t:['Opal','Deep'],f:'unbounded',w:800,s:160,c:'#63e6ff',g:'Action RPG',p:'Coober Pedy',st:'South Australia',e:'The opal rush',l:['Dig, fight and loot','Wake what sleeps under the sea floor'],ll:[134.75,-29]},
 {id:'06',t:['Bin Chicken','Run'],f:'bungee',w:400,s:150,c:'#ffd23f',g:'Runner',p:'Sydney Harbour',st:'New South Wales',e:'New Year’s Eve',l:['One ibis, one stolen chip','Make it to midnight'],ll:[151.2,-33.9]},
 {id:'07',t:['Daintree','Defenders'],f:'righteous',w:400,s:165,c:'#a5f05a',g:'MOBA',p:'Daintree Rainforest',st:'Queensland',e:'The wet season',l:['Three heroes against three ferals','Hold both lanes'],ll:[145.4,-16.2]},
 {id:'08',t:['Bogong'],f:'syne',w:800,s:210,c:'#ffd9a0',g:'Side-scroller',p:'The Australian Alps',st:'New South Wales and Victoria',e:'The spring moth migration',l:['Gather a swarm','Fly 1,000 kilometres by starlight'],ll:[147.6,-36.6]},
 {id:'09',t:['Spawn','Moon'],f:'fraunces',w:700,s:190,c:'#8ff0e0',g:'Exploration',p:'Great Barrier Reef',st:'Queensland',e:'Coral spawning',l:['Dive in and photograph the reef','Be there on the night it lets go'],ll:[147.6,-19.3]},
 {id:'10',t:['Top End','Knockout'],f:'chango',w:400,s:150,c:'#ffcf2f',g:'Brawler',p:'Darwin',st:'Northern Territory',e:'The Beer Can Regatta',l:['Punch, kick, tail spin','Commodore Snap wants a word'],ll:[130.84,-12.46]}];
const c=document.querySelector('canvas'),x=c.getContext('2d');let AUS;const cl=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),ss=(a,b,v)=>{v=cl((v-a)/(b-a));return v*v*(3-2*v);},lerp=(a,b,k)=>a+(b-a)*k,out=v=>1-Math.pow(1-cl(v),4),io=v=>{v=cl(v);return v<.5?8*v**4:1-Math.pow(-2*v+2,4)/2;};
const back=v=>{v=cl(v);const k=1.9;return 1+(k+1)*Math.pow(v-1,3)+k*Math.pow(v-1,2);};
const P=([lo,la])=>[(lo-133.8)*Math.cos(27*Math.PI/180),-(la+27.2)];// map units: degrees
let S=7;const R=()=>{S=(S*16807)%2147483647;return S/2147483647;};
const stars=[];for(let i=0;i<420;i++)stars.push([R()*W,R()*H,R()**3*2+.5,R()*6.3]);
const dust=[];for(let i=0;i<60;i++)dust.push([R()*W,R()*H,R()*2.4+.8,R()*.4+.2]);
let dots=[];
export async function init(){
  AUS=await (await fetch('aus.json')).json();
  const seen=new Set();for(const g of G){const k=g.f+g.w;if(!seen.has(k)){seen.add(k);const f=new FontFace(g.f,`url(../assets/fonts/${g.f}-${g.w}.woff2)`);document.fonts.add(await f.load());}}
  for(const w of [500,700,800]){const f=new FontFace('rubik',`url(../assets/fonts/rubik-${w}.woff2)`,{weight:w});document.fonts.add(await f.load());}
  const inside=(px,py,r)=>{let k=false;for(let i=0,j=r.length-1;i<r.length;j=i++){const a=r[i],b=r[j];if((a[1]>py)!==(b[1]>py)&&px<(b[0]-a[0])*(py-a[1])/(b[1]-a[1])+a[0])k=!k;}return k;};
  for(let la=-44;la<-10;la+=.62)for(let lo=112+(Math.round(la/.62)&1)*.35;lo<155;lo+=.7)if(AUS.some(r=>r.length>20&&inside(lo,la,r)))dots.push(P([lo,la]));bake();
}
function font(f,s,w=400){x.font=`${w} ${s}px ${f}, rubik`;}
function txt(s,px,py,{f='rubik',w=700,z=40,col='#fff',al='left',a=1,sh=0,ls=0}={}){x.save();x.globalAlpha*=a;font(f,z,w);x.textAlign=al;x.textBaseline='alphabetic';x.letterSpacing=ls+'px';if(sh){x.shadowColor='rgba(0,0,0,.55)';x.shadowBlur=sh;x.shadowOffsetY=sh*.18;}x.fillStyle=col;x.fillText(s,px,py);x.restore();}
function night(t,k=1){x.drawImage(NIGHT,0,0);for(const s of stars){const a=(.35+.65*Math.abs(Math.sin(t*1.3+s[3])))*(1-s[1]/H*1.05);if(a<=0)continue;x.globalAlpha=a*k;x.fillStyle='#fff4dc';x.beginPath();x.arc((s[0]+t*3*s[2])%W,s[1],s[2],0,7);x.fill();}x.globalAlpha=1;}
// map: cam = {x,y,z} in degrees and pixels per degree
const Z=56,MW=46*Z,MH=40*Z;let FILL,GLOW,NIGHT;const mk=(w,h)=>new OffscreenCanvas(w,h);
function bake(){const path=c=>{c.beginPath();for(const r of AUS){r.forEach((p,i)=>{const q=P(p);i?c.lineTo(q[0],q[1]):c.moveTo(q[0],q[1]);});c.closePath();}};const set=o=>{const c=o.getContext('2d');c.scale(Z,Z);c.translate(23,20);c.lineJoin='round';return c;};
  FILL=mk(MW,MH);let c=set(FILL);path(c);const g=c.createLinearGradient(-15,-15,14,15);g.addColorStop(0,'#e0793a');g.addColorStop(.5,'#b8452b');g.addColorStop(1,'#6d2338');c.fillStyle=g;c.fill();c.clip();c.fillStyle='rgba(255,214,150,.3)';c.beginPath();for(const d of dots){const r=.1+.035*Math.sin(d[0]*.8+d[1]*.6);c.moveTo(d[0]+r,d[1]);c.arc(d[0],d[1],r,0,7);}c.fill();
  GLOW=mk(MW,MH);c=set(GLOW);path(c);c.strokeStyle='#ffb765';c.shadowColor='#ffb765';c.shadowBlur=26;c.lineWidth=.1;c.stroke();
  NIGHT=mk(W,H);c=NIGHT.getContext('2d');const n=c.createLinearGradient(0,0,0,H);n.addColorStop(0,'#0b0f2a');n.addColorStop(.55,'#241a3f');n.addColorStop(.82,'#6b2a33');n.addColorStop(1,'#c4552b');c.fillStyle=n;c.fillRect(0,0,W,H);}
function map(cam,{draw=1,fill=1,route=null}={}){x.save();x.translate(W/2,H/2);x.scale(cam.z,cam.z);x.translate(-cam.x,-cam.y);const g0=x.globalAlpha;
  if(fill>0){x.globalAlpha=g0*fill;x.drawImage(FILL,-23,-20,46,40);x.globalAlpha=g0;}
  if(draw<1){x.lineWidth=3.4/cam.z;x.strokeStyle='#ffb765';x.lineJoin='round';for(const r of AUS){const n=Math.ceil(r.length*draw);x.beginPath();for(let i=0;i<n;i++){const q=P(r[i]);i?x.lineTo(q[0],q[1]):x.moveTo(q[0],q[1]);}x.stroke();}}else x.drawImage(GLOW,-23,-20,46,40);
  if(route){const [a,b,k]=route;const mx=(a[0]+b[0])/2+(b[1]-a[1])*.18,my=(a[1]+b[1])/2-Math.abs(b[0]-a[0])*.22-1;x.fillStyle='#fff';const N=Math.max(6,Math.round(Math.hypot(b[0]-a[0],b[1]-a[1])*1.6));for(let i=0;i<=N*k;i++){const q=i/N,u=1-q;x.beginPath();x.arc(u*u*a[0]+2*u*q*mx+q*q*b[0],u*u*a[1]+2*u*q*my+q*q*b[1],5/cam.z,0,7);x.fill();}}
  x.restore();}
const at=(cam,q)=>[(q[0]-cam.x)*cam.z+W/2,(q[1]-cam.y)*cam.z+H/2];
function pin(px,py,k,col,s=1){if(k<=0)return;const b=back(k)*s;x.save();x.translate(px,py);x.fillStyle='rgba(0,0,0,.35)';x.beginPath();x.ellipse(0,0,16*b,6*b,0,0,7);x.fill();x.scale(b,b);x.translate(0,-(1-cl(k))*60);x.fillStyle=col;x.beginPath();x.moveTo(0,0);x.bezierCurveTo(-8,-22,-26,-30,-26,-50);x.arc(0,-50,26,Math.PI,0);x.bezierCurveTo(26,-30,8,-22,0,0);x.fill();x.fillStyle='#1a1230';x.beginPath();x.arc(0,-50,11,0,7);x.fill();x.restore();}
const cover=(im,k=1,ox=0)=>{const w=W*k,h=H*k;x.drawImage(im,(W-w)/2+ox,(H-h)/2,w,h);};
function grain(t){x.globalAlpha=.05;x.fillStyle='#fff';for(const d of dust){const px=(d[0]+t*22*d[3])%W,py=(d[1]-t*30*d[3]+H*9)%H;x.beginPath();x.arc(px,py,d[2],0,7);x.fill();}x.globalAlpha=1;}
const HOME={x:0,y:.2,z:27};
// which picture files a time needs
export function need(t){const o=[];if(t>=INTRO&&t<INTRO+SEG*10){const k=(t-INTRO)/SEG|0,u=t-INTRO-k*SEG;const g=G[k];const cut=u<4?['a',u-HOP]:u<6?['b',u-4]:['c',u-6];if(u>=HOP-.25)o.push([g.id+cut[0],Math.max(0,Math.round(cut[1]*30))]);if(u<.35&&k>0)o.push([G[k-1].id+'c',Math.min(74,Math.round((2+u)*30))]);if(u>7.99)o.push();}else if(t>=INTRO+SEG*10){const u=t-INTRO-SEG*10;if(u<.35)o.push(['10c',Math.min(74,Math.round((2+u)*30))]);G.forEach(g=>o.push([g.id+PICK[g.id][0],PICK[g.id][1]+Math.round(cl(u-1,0,1)*0)]));}return o;}
export const PICK={'01':['c',20],'02':['b',40],'03':['b',38],'04':['c',50],'05':['c',50],'06':['c',50],'07':['c',12],'08':['a',55],'09':['c',30],'10':['c',30]};
function bar(t,k,u,a=1){const n=10,gap=10,w=(W-160-gap*(n-1))/n;x.globalAlpha=a;for(let i=0;i<n;i++){const X=80+i*(w+gap);x.fillStyle='rgba(255,255,255,.28)';x.beginPath();x.roundRect(X,H-34,w,7,4);x.fill();const f=i<k?1:i===k?cl(u):0;if(f>0){x.fillStyle=G[i].c;x.beginPath();x.roundRect(X,H-34,Math.max(7,w*f),7,4);x.fill();}}x.globalAlpha=1;}
function scrim(a=1){const g=x.createLinearGradient(0,H*.42,0,H);g.addColorStop(0,'rgba(8,6,20,0)');g.addColorStop(.6,`rgba(8,6,20,${.5*a})`);g.addColorStop(1,`rgba(8,6,20,${.82*a})`);x.fillStyle=g;x.fillRect(0,H*.4,W,H*.6);}
export function draw(t,im){x.setTransform(1,0,0,1,0,0);x.globalAlpha=1;x.filter='none';
  if(t<INTRO)intro(t);else if(t<INTRO+SEG*10){const k=(t-INTRO)/SEG|0;game(t,k,t-INTRO-k*SEG,im);}else outro(t-INTRO-SEG*10,im,t);
}
const word=(s,t,a,b,z=112)=>{const k=ss(a,a+.45,t)*(1-ss(b-.35,b,t));if(k<=0)return;txt(s,W/2,H*.54+(1-out((t-a)/.8))*26,{f:'rubik',w:800,z,al:'center',a:k,sh:40,col:'#fff6e6'});};
function intro(t){night(t);const z=lerp(20,26,out(t/7)),cam={x:0,y:.2,z};const dim=ss(5.9,6.3,t);
  map(cam,{draw:ss(.2,3.4,t),fill:ss(2.2,4.2,t)*(1-.45*dim),t});
  G.forEach((g,i)=>{const [px,py]=at(cam,P(g.ll2||g.ll));pin(px,py,(t-4-i*.125)/.35,g.c,.8);});grain(t);
  word('One big country.',t,.4,2.0);word('Ten real places.',t,2.05,4.0);word('Ten games.',t,4.05,5.95);
  if(t>5.9){x.fillStyle=`rgba(10,8,26,${.62*dim})`;x.fillRect(0,0,W,H);const k=(t-6)/.45;if(k>0){const s=lerp(1.5,1,out(k)),a=cl(k*3);x.save();x.translate(W/2,H/2-10);x.scale(s,s);txt('TEN DOWN',0,-14,{f:'dela-gothic-one',w:400,z:210,al:'center',a,sh:50,col:'#fff3dc'});txt('UNDER',0,190,{f:'dela-gothic-one',w:400,z:210,al:'center',a,sh:50,col:'#ff9a3c'});x.restore();txt('Ten games set in real Australian places',W/2,H/2+290,{w:500,z:44,al:'center',a:ss(6.5,6.9,t),sh:20});}}
  if(t<.5){x.fillStyle=`rgba(0,0,0,${1-t/.5})`;x.fillRect(0,0,W,H);}if(t>7.8){x.fillStyle=`rgba(255,240,215,${(t-7.8)/.2*.6})`;x.fillRect(0,0,W,H);}}
function game(t,k,u,im){const g=G[k];const cut=u<4?0:u<6?1:2,cs=[HOP,4,6][cut];
  if(u<HOP+.0){// map hop
    const a=k?P(G[k-1].ll2||G[k-1].ll):[0,.2],b=P(g.ll);const e=io(u/.9);const mid=Math.sin(Math.PI*cl(u/.9));const z=lerp(k?62:26,62,e)*(1-.38*mid);const cam={x:lerp(a[0],b[0],e)+3.2*(1-0)*1,y:lerp(a[1],b[1],e),z};
    night(t);map(cam,{t,route:[a,b,out(u/.75)]});grain(t);const [px,py]=at(cam,b);pin(px,py,(u-.4)/.3,g.c,1.25);if(g.ll2){const q=at(cam,P(g.ll2));pin(q[0],q[1],(u-.7)/.3,g.c,1.25);}
    const la=ss(.4,.6,u);let pz=112;font('rubik',pz,800);while(x.measureText(g.p).width>W/2-90){pz-=2;font('rubik',pz,800);}txt(g.p,W*.5,H*.5-6+(1-out((u-.4)/.5))*30,{w:800,z:pz,a:la,sh:34,col:'#fff'});txt(g.st,W*.5+4,H*.5+58,{w:500,z:44,a:ss(.5,.72,u),sh:20,col:g.c});
    if(k&&u<.3&&im[G[k-1].id+'c']){x.globalAlpha=1-u/.3;cover(im[G[k-1].id+'c'],1+u*1.2);x.globalAlpha=1;}
    if(u>HOP-.22&&im[g.id+'a']){const q=(u-HOP+.22)/.22;x.save();x.beginPath();x.arc(px,py-60,Math.pow(q,1.8)*2300,0,7);x.clip();cover(im[g.id+'a'],1.25-.2*q);x.restore();}
    return;}
  const I=im[g.id+'abc'[cut]],v=u-cs;if(I)cover(I,1.05-.05*out(v/.5)+v*.006);if(v<.12&&cut){x.fillStyle=`rgba(255,250,235,${.5*(1-v/.12)})`;x.fillRect(0,0,W,H);}
  scrim(1);
  // title slams with the first cut, then shrinks aside for the lines
  const s=out((u-HOP-.05)/.4),small=io((u-3.8)/.4),n=g.t.length;const zt=g.s*lerp(1,.46,small);let y=H-lerp(170,150,small)-(n-1)*zt*.98*(1-small);
  x.save();const k0=lerp(1.35,1,s);x.translate(80,y);x.scale(k0,k0);
  if(small<.5)g.t.forEach((l,i)=>txt(l,0,i*zt*.98,{f:g.f,w:g.w,z:zt,a:cl(s*2)*(1-small*2),sh:36,col:i===n-1?g.c:'#fff'}));
  x.restore();
  if(small>=.5)txt(g.t.join(' '),80,H-150,{f:g.f,w:g.w,z:zt,a:small*2-1,sh:30,col:g.c});
  {const a=ss(1.75,2,u)*(1-ss(3.75,3.95,u));const yy=H-170-(n-1)*g.s*.98-g.s*.98;font('rubik',34,700);x.letterSpacing='1px';const w=x.measureText(g.g).width+44;x.letterSpacing='0px';x.globalAlpha=a;x.fillStyle=g.c;x.beginPath();x.roundRect(82,yy-44+Math.min(0,0),w,58,29);x.fill();x.globalAlpha=1;txt(g.g,104,yy-3,{w:700,z:34,col:'#140d24',a,ls:1});}
  txt(`${g.p}. ${g.e}.`,84,H-84,{w:500,z:40,a:ss(1.95,2.25,u)*(1-ss(3.75,3.95,u)),sh:18});
  [[4.08,5.95],[6.08,8]].forEach(([a,b],i)=>{const q=ss(a,a+.25,u)*(1-(i?0:ss(b-.2,b,u)));if(q>0)txt(g.l[i],82+(1-out((u-a)/.5))*46,H-80,{w:700,z:58,a:q,sh:26});});
  bar(t,k,(u-HOP)/(SEG-HOP));}
function outro(u,im,t){night(t);const cam={x:0,y:.2,z:lerp(24,30,u/10)};x.globalAlpha=.5;map(cam,{fill:.6,t});x.globalAlpha=1;grain(t);
  const cw=344,ch=193.5,gx=20,gy=20,X0=(W-cw*5-gx*4)/2,Y0=H*.5+30;
  G.forEach((g,i)=>{const I=im[g.id+PICK[g.id][0]];const a=(u-.35-i*.125)/.5;if(a<=0)return;const q=back(a),c0=i%5,r=i/5|0,X=X0+c0*(cw+gx),Y=Y0+r*(ch+gy+0);x.save();x.translate(X+cw/2,Y+ch/2+(1-out(a))*160);x.scale(q,q);x.globalAlpha=cl(a*2);x.beginPath();x.roundRect(-cw/2,-ch/2,cw,ch,16);x.save();x.clip();if(I)x.drawImage(I,-cw/2,-ch/2,cw,ch);const gr=x.createLinearGradient(0,0,0,ch/2);gr.addColorStop(0,'rgba(8,6,20,0)');gr.addColorStop(1,'rgba(8,6,20,.85)');x.fillStyle=gr;x.fillRect(-cw/2,-ch/2,cw,ch);x.restore();x.lineWidth=3;x.strokeStyle=g.c;x.stroke();let z=30;font(g.f,z,g.w);while(x.measureText(g.t.join(' ')).width>cw-30){z--;font(g.f,z,g.w);}txt(g.t.join(' '),-cw/2+15,ch/2-16,{f:g.f,w:g.w,z,sh:8});x.restore();});
  const k=(u-1.9)/.45;if(k>0){const s=lerp(1.35,1,out(k));x.save();x.translate(W/2,290);x.scale(s,s);x.font="400 150px dela-gothic-one";const w1=x.measureText('TEN DOWN ').width,w2=x.measureText('UNDER').width;txt('TEN DOWN ',-(w1+w2)/2,0,{f:'dela-gothic-one',w:400,z:150,a:cl(k*3),sh:40,col:'#fff3dc'});txt('UNDER',-(w1+w2)/2+w1,0,{f:'dela-gothic-one',w:400,z:150,a:cl(k*3),sh:40,col:'#ff9a3c'});x.restore();}
  txt('Play in your browser, on a phone or a computer',W/2,388,{w:700,z:50,al:'center',a:ss(2.6,3,u),sh:20});
  txt('Every place is real. The emus really did win.',W/2,458,{w:500,z:38,al:'center',a:ss(3.8,4.2,u),sh:16,col:'#ffd9a8'});
  if(u<.35&&im['10c_last']){x.globalAlpha=1-u/.35;cover(im['10c_last'],1+u);x.globalAlpha=1;}
  if(u>9){x.fillStyle=`rgba(0,0,0,${cl((u-9)/.9)})`;x.fillRect(0,0,W,H);}}
