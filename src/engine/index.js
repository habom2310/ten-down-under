import * as T from 'three';
import {EffectComposer} from 'three/examples/jsm/postprocessing/EffectComposer.js';
import {RenderPass} from 'three/examples/jsm/postprocessing/RenderPass.js';
import {UnrealBloomPass} from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import {ShaderPass} from 'three/examples/jsm/postprocessing/ShaderPass.js';
import css from './ui.css';
import {Audio2,SFX,synth,musicStep} from './audio.js';
import {U,B,vmat,inst,instAnim,put,terrain,mix,canvasTex,sign} from './build3d.js';
import {sky,Sea,Parts,Rings} from './world.js';
import {IC} from './icons.js';
export {T,U,B,vmat,inst,instAnim,put,terrain,mix,canvasTex,sign,sky,Sea,Parts,Rings,SFX,IC};
export const clamp=(x,a=0,b=1)=>x<a?a:x>b?b:x,lerp=(a,b,t)=>a+(b-a)*t,rnd=(a=1,b)=>b===undefined?Math.random()*a:a+Math.random()*(b-a),ri=(a,b)=>Math.floor(rnd(a,b+1)),pick=a=>a[Math.random()*a.length|0],TAU=Math.PI*2,
 damp=(a,b,k,dt)=>lerp(a,b,1-Math.exp(-k*dt)),angd=(a,b)=>{let d=(b-a)%TAU;if(d>Math.PI)d-=TAU;if(d<-Math.PI)d+=TAU;return d;},turn=(a,b,k,dt)=>a+angd(a,b)*(1-Math.exp(-k*dt)),smooth=(a,b,x)=>{x=clamp((x-a)/(b-a));return x*x*(3-2*x);},hyp=Math.hypot;
export const shuffle=a=>{for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]];}return a;};
export function seeded(s){return()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}
export const fmt=t=>{const m=Math.floor(t/60),s=t%60;return m+':'+(s<10?'0':'')+s.toFixed(2);};
const Q=new URLSearchParams(location.search);
const FINAL={uniforms:{tDiffuse:{value:null},ex:{value:1},sat:{value:1.08},vig:{value:.32},flash:{value:new T.Vector4(1,1,1,0)},ab:{value:0},lift:{value:new T.Color(0,0,0)},t:{value:0},con:{value:1.0}},
 vertexShader:`varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}`,
 fragmentShader:`varying vec2 u;uniform sampler2D tDiffuse;uniform float ex,sat,vig,ab,t,con;uniform vec4 flash;uniform vec3 lift;
 vec3 aces(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
 void main(){vec2 d=u-.5;vec3 c=ab>.0005?vec3(texture2D(tDiffuse,u+d*ab).r,texture2D(tDiffuse,u).g,texture2D(tDiffuse,u-d*ab).b):texture2D(tDiffuse,u).rgb;
 c=aces(c*ex*.82);float l=dot(c,vec3(.2126,.7152,.0722));c=max(vec3(0.),mix(vec3(l),c,sat));c=mix(c,c*c*(3.-2.*c),con-1.);c+=lift*(1.-l);c*=1.-vig*smoothstep(.35,.95,length(d)*1.25);c=mix(c,flash.rgb,flash.a);
 c=mix(c*12.92,1.055*pow(max(c,vec3(.0031308)),vec3(1./2.4))-.055,step(.0031308,c));c+=(fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)-.5)/255.;gl_FragColor=vec4(c,1.);}`};
class Game{
  constructor(def){this.def=def;this.cap=Q.has('cap');this.state='boot';this.demo=false;this.time=0;this.level=0;this.speed=1;this.shakeA=0;this.fl=[];this._h={};this.store=def.id;
    if(this.cap||Q.has('seed'))Math.random=seeded(+(Q.get('seed')||7));
    try{this.save=JSON.parse(localStorage.getItem('aus10.'+def.id)||'{}');}catch(e){this.save={};}
    this.touch=Q.has('touch')||(matchMedia('(pointer:coarse)').matches&&!Q.has('desk'));
    this.in={x:0,y:0,held:{},hit:{},tap:null,swipe:null,ptr:{x:0,y:0,down:false}};this.keys={};this.tb={};this.stick={x:0,y:0,id:null};
    this.dom();this.gl();this.audio=new Audio2(def.music);this.events();}
  dom(){const d=this.def,s=document.createElement('style');s.textContent=css;document.head.appendChild(s);document.title=d.title;
    document.body.style.setProperty('--a',d.accent||'#ffc83d');if(d.ink)document.body.style.setProperty('--ink',d.ink);if(d.dw)document.body.style.setProperty('--dw',d.dw);if(d.ls)document.body.style.setProperty('--ls',d.ls);
    if(this.cap)document.body.classList.add('cap');document.body.classList.toggle('desk',!this.touch);
    document.body.insertAdjacentHTML('beforeend',`<canvas id="c" tabindex="0" aria-label="${d.title} game"></canvas><div id="fl"></div><div class="L" id="hud">${d.hud||''}</div>
     <div id="touch" class="${d.keepButtons?'keep':''}"><div id="stick"><i></i></div><div id="btns"></div></div>
     <button id="pb" aria-label="Pause">${IC.pause}</button><div id="toast"><div class="d"></div><div class="s"></div></div><div id="tip"></div>
     <div class="ov" id="pick"><h2></h2><div class="cards"></div></div>
     <div class="ov" id="title"><div id="ic"><button class="gh" id="snd">Sound on</button><a class="gh" id="home" href="../../index.html">All games</a></div><div class="g">${d.genre} · ${d.place}</div><h1>${d.title}</h1><p>${d.blurb}</p><div class="lv"></div><div class="row"><button class="go" id="play">Play</button><span class="sm" id="best"></span></div><div class="how">${this.touch?d.howTouch:d.howKeys}</div></div>
     <div class="ov" id="pause"><h2>Paused</h2><div class="row"><button class="go" id="res">Keep playing</button></div><div class="row"><button class="gh" id="rst">Restart</button><button class="gh" id="quit">Quit</button></div></div>
     <div class="ov" id="end"><div class="st"></div><h2></h2><div class="ln"></div><div class="row"><button class="go" id="e1"></button><button class="gh" id="e2">Menu</button></div></div>`);
    if(d.home===false||location.protocol==='blob:'||window.__single)this.$('home').style.display='none';
    const bt=this.$('btns'),pos=[[0,0],[98,2],[66,76],[0,98],[140,64],[78,140]];(d.buttons||[]).forEach((b,i)=>{const e=document.createElement('button'),q=b.pos||pos[i];e.className='tb'+(i===0||b.big?' big':'');e.style.right=q[0]+'px';e.style.bottom=q[1]+'px';e.innerHTML=(IC[b.icon]||b.icon)+'<s></s><b>'+(b.k||b.key||'').replace('Key','').replace('Space','␣').replace('Digit','')+'</b>';e.setAttribute('aria-label',b.label);bt.appendChild(e);this.tb[b.id]=e;
      const dn=ev=>{ev.preventDefault();ev.stopPropagation();this.audio.unlock();e.classList.add('dn');this.in.held[b.id]=true;this._q.push(b.id);e.setPointerCapture&&ev.pointerId!=null&&e.setPointerCapture(ev.pointerId);},up=()=>{e.classList.remove('dn');this.in.held[b.id]=false;};e.addEventListener('pointerdown',dn);e.addEventListener('pointerup',up);e.addEventListener('pointercancel',up);e.addEventListener('lostpointercapture',up);e.addEventListener('contextmenu',x=>x.preventDefault());});
    if(d.stick===false)this.$('stick').style.display='none';
    this._q=[];
    this.$('play').onclick=()=>{this.audio.unlock();this.sfx('click');this.start(this.level);};this.$('res').onclick=()=>this.resume();this.$('rst').onclick=()=>this.start(this.level);this.$('quit').onclick=()=>this.title();this.$('e2').onclick=()=>this.title();this.$('pb').onclick=()=>this.pause();
    this.$('snd').onclick=()=>{this.audio.unlock();this.audio.setOn(!this.audio.on);this.$('snd').textContent='Sound '+(this.audio.on?'on':'off');this.sfx('click');};}
  $(id){return this._h[id]||(this._h[id]=document.getElementById(id));}
  set(id,v){const e=this.$(id);if(e&&e._v!==v){e._v=v;e.textContent=v;}}
  html(id,v){const e=this.$(id);if(e&&e._v!==v){e._v=v;e.innerHTML=v;}}
  bar(id,k){const e=this.$(id);k=Math.round(clamp(k)*200)/200;if(e&&e._k!==k){e._k=k;e.style.transform=`scaleX(${k})`;}}
  show(id,on){const e=this.$(id);if(e&&e._s!==on){e._s=on;e.style.display=on?'':'none';}}
  cool(id,k){const e=this.tb[id];if(e){k=Math.round(k*60)/60;if(e._k!==k){e._k=k;e.style.setProperty('--k',k);}}}
  gl(){const d=this.def,c=this.$('c');const r=this.r=new T.WebGLRenderer({canvas:c,antialias:false,powerPreference:'high-performance',preserveDrawingBuffer:this.cap});r.shadowMap.enabled=true;r.shadowMap.type=T.PCFShadowMap;r.toneMapping=T.NoToneMapping;r.outputColorSpace=T.LinearSRGBColorSpace;r.info.autoReset=true;
    this.scene=new T.Scene();this.cam=new T.PerspectiveCamera(d.fov||55,1,d.near||.1,d.far||1200);this.scene.add(this.cam);
    const rt=new T.WebGLRenderTarget(4,4,{type:T.HalfFloatType,samples:4});this.comp=new EffectComposer(r,rt);this.comp.addPass(this.rp=new RenderPass(this.scene,this.cam));this.bloom=new UnrealBloomPass(new T.Vector2(256,256),d.bloom??.45,d.bloomR??.6,d.bloomT??.95);this.comp.addPass(this.bloom);this.fin=new ShaderPass(FINAL);this.comp.addPass(this.fin);this.post=this.fin.uniforms;
    this.parts=new Parts(1800,true);this.smoke=new Parts(900,false);this.scene.add(this.parts.mesh,this.smoke.mesh);this.rings=new Rings(this.scene,d.rings||36);
    this.dpr=Math.min(devicePixelRatio||1,this.cap?+(Q.get('dpr')||1):2);this.q=1;const rs=()=>this.resize();addEventListener('resize',rs);addEventListener('orientationchange',()=>setTimeout(rs,250));this.resize();}
  resize(){const w=innerWidth||1280,h=innerHeight||720;this.w=w;this.h=h;const p=this.dpr*this.q;this.r.setPixelRatio(p);this.r.setSize(w,h,false);this.comp.setPixelRatio(p);this.comp.setSize(w,h);this.bloom.setSize(w*p*.5,h*p*.5);this.fit();}
  fit(){const a=this.w/this.h,v=(this.fov??this.def.fov??55),hm=(a<.8&&this.def.hfovP)||(this.def.hfov??58);let f=v;const hf=2*Math.atan(Math.tan(v*Math.PI/360)*a)*180/Math.PI;if(hf<hm)f=2*Math.atan(Math.tan(hm*Math.PI/360)/a)*180/Math.PI;this.cam.aspect=a;this.cam.fov=Math.min(f,100);this.cam.updateProjectionMatrix();const sc=this.r.getPixelRatio()*this.h/(2*Math.tan(this.cam.fov*Math.PI/360));this.parts.u.scale.value=this.smoke.u.scale.value=sc;}
  setFov(f){if(Math.abs((this.fov??0)-f)>.05){this.fov=f;this.fit();}}
  // sun + sky light, with a shadow box that follows a target
  light(o={}){const s=this.sun=new T.DirectionalLight(o.c||'#fff1d6',o.i??2.6);s.castShadow=o.shadow!==false;s.shadow.mapSize.set(o.map||2048,o.map||2048);const b=o.box||30;Object.assign(s.shadow.camera,{left:-b,right:b,top:b,bottom:-b,near:1,far:o.far||160});s.shadow.bias=-.0006;s.shadow.normalBias=.04;s.shadow.radius=2.5;this.sdir=new T.Vector3(...(o.dir||[.5,1,.35])).normalize();this.sdist=o.dist||70;this.scene.add(s,s.target);
    this.hemi=new T.HemisphereLight(o.sky||'#bcdcff',o.gnd||'#8a6a4a',o.h??1.1);this.scene.add(this.hemi);this.sunAt(0,0,0);if(o.rim)U.uRim.value.set(o.rim);return s;}
  sunAt(x,y,z){const g=1;x=Math.round(x/g)*g;z=Math.round(z/g)*g;this.sun.target.position.set(x,y,z);this.sun.position.set(x,y,z).addScaledVector(this.sdir,this.sdist);}
  fog(c,d){this.scene.fog=new T.FogExp2(c,d);this.scene.background=new T.Color(c);}
  events(){const K={ArrowLeft:'L',KeyA:'L',ArrowRight:'R',KeyD:'R',ArrowUp:'U',KeyW:'U',ArrowDown:'D',KeyS:'D'},I=this.in;const map={};for(const b of this.def.buttons||[]){for(const k of [b.key,...(b.keys||[])])if(k)map[k]=b.id;}
    addEventListener('keydown',e=>{if(e.metaKey||e.ctrlKey||e.altKey)return;const k=e.code;if(['Space','ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Tab'].includes(k)&&this.state!=='title')e.preventDefault();if(e.repeat)return;this.audio.unlock();
      if(this.picking){const n={Digit1:0,Digit2:1,Digit3:2}[k];if(n!=null)this.picking(n);else if(K[k]==='L'||K[k]==='R')this.selPick(K[k]==='L'?-1:1);else if(k==='Enter'||k==='Space')this.picking(this._sel||0);return;}
      if(k==='Escape'||k==='KeyP'){if(this.state==='play')this.pause();else if(this.state==='pause')this.resume();return;}
      if((k==='Enter'||k==='Space')&&document.activeElement.tagName!=='BUTTON'&&document.activeElement.tagName!=='A'){if(this.state==='title'){this.start(this.level);return;}if(this.state==='end'&&this.endT>.6){this.$('e1').click();return;}if(this.state==='pause'){this.resume();return;}}
      if(k==='KeyM')this.$('snd').click();
      if(K[k]){this.keys[K[k]]=true;this._sw=({L:'left',R:'right',U:'up',D:'down'})[K[k]];}if(map[k]){I.held[map[k]]=true;this._q.push(map[k]);}});
    addEventListener('keyup',e=>{const k=e.code;if(K[k])this.keys[K[k]]=false;if(map[k])I.held[map[k]]=false;});
    addEventListener('blur',()=>{this.keys={};I.held={};if(this.state==='play'&&!this.cap&&!Q.has('nopause'))this.pause();});
    document.addEventListener('visibilitychange',()=>{if(document.hidden){if(this.state==='play'&&!this.cap)this.pause();if(this.audio.ctx)this.audio.ctx.suspend();}else if(this.audio.ctx)this.audio.ctx.resume();});
    const c=this.$('c'),st=this.$('stick'),kn=st.firstElementChild;let sx=0,sy=0,swiped=false,ptId=null,t0=0;
    c.addEventListener('pointerdown',e=>{e.preventDefault();this.audio.unlock();if(e.pointerType==='touch'&&!this.touch&&!Q.has('desk')){this.touch=true;document.body.classList.remove('desk');this.$('title').querySelector('.how').innerHTML=this.def.howTouch;if(this.state==='play')this.$('touch').classList.add('on');}
      I.ptr={x:e.clientX,y:e.clientY,down:true,dx:0,dy:0};
      if(this.touch&&this.def.stick!==false&&e.clientX<this.w*.5&&this.stick.id==null){this.stick.id=e.pointerId;const R=st.offsetWidth/2;this.stick.cx=clamp(e.clientX,R,this.w*.5);this.stick.cy=clamp(e.clientY,R,this.h-R*.7);st.style.left=this.stick.cx-R+'px';st.style.bottom=this.h-this.stick.cy-R+'px';this.stick.x=this.stick.y=0;}
      else{ptId=e.pointerId;sx=e.clientX;sy=e.clientY;swiped=false;t0=performance.now();}
      try{c.setPointerCapture(e.pointerId);}catch(_){}} ,{passive:false});
    c.addEventListener('pointermove',e=>{I.ptr.x=e.clientX;I.ptr.y=e.clientY;if(e.pointerId===this.stick.id){const R=46;let dx=(e.clientX-this.stick.cx)/R,dy=(e.clientY-this.stick.cy)/R;const l=hyp(dx,dy);if(l>1){dx/=l;dy/=l;}this.stick.x=dx;this.stick.y=dy;kn.style.transform=`translate(${dx*R}px,${dy*R}px)`;}
      else if(e.pointerId===ptId){const dx=e.clientX-sx,dy=e.clientY-sy;I.ptr.dx=dx;I.ptr.dy=dy;if(!swiped&&hyp(dx,dy)>26){swiped=true;this._sw=Math.abs(dx)>Math.abs(dy)?(dx>0?'right':'left'):(dy>0?'down':'up');}}});
    const up=e=>{if(e.pointerId===this.stick.id){this.stick.id=null;this.stick.x=this.stick.y=0;kn.style.transform='';}else if(e.pointerId===ptId){ptId=null;if(!swiped&&performance.now()-t0<400)this._tap={x:e.clientX,y:e.clientY};}I.ptr.down=false;};c.addEventListener('pointerup',up);c.addEventListener('pointercancel',up);
    document.addEventListener('gesturestart',e=>e.preventDefault());document.addEventListener('touchmove',e=>{if(!e.target.closest('.ov'))e.preventDefault();},{passive:false});}
  poll(){const I=this.in,k=this.keys;let x=(k.R?1:0)-(k.L?1:0),y=(k.U?1:0)-(k.D?1:0);const l=hyp(x,y);if(l>1){x/=l;y/=l;}if(this.stick.id!=null){x=this.stick.x;y=-this.stick.y;}
    const gp=navigator.getGamepads&&!this.cap?[...navigator.getGamepads()].find(Boolean):null;if(gp){const ax=gp.axes[0]||0,ay=gp.axes[1]||0;if(hyp(ax,ay)>.2){x=ax;y=-ay;}(this.def.buttons||[]).forEach((b,i)=>{const p=gp.buttons[i]&&gp.buttons[i].pressed;if(p&&!this['gp'+i])this._q.push(b.id);if(!!p!==!!this['gp'+i])I.held[b.id]=p;this['gp'+i]=p;});}
    I.x=x;I.y=y;I.hit={};for(const q of this._q)I.hit[q]=true;this._q.length=0;I.swipe=this._sw||null;this._sw=null;I.tap=this._tap||null;this._tap=null;}
  sfx(n,v=1,r=1){if(this.demo&&!this.cap)return;this.audio.play(n,v,r);}
  shake(a){this.shakeA=Math.min(1.2,Math.max(this.shakeA,a));}
  flash(c='#fff',a=.6){const f=this.post.flash.value,q=new T.Color(c);f.set(q.r,q.g,q.b,a);}
  slow(k,t){this.speed=k;this.slowT=t;}
  hitstop(t){this.stopT=Math.max(this.stopT||0,t);}
  toast(a,b='',L=1.8){if(this.demo&&!this.cap)return;const e=this.$('toast');e.children[0].textContent=a;e.children[1].textContent=b;this.toastT=this.toastL=L;}
  tip(s,L=4){if(this.demo)return;const e=this.$('tip');e.innerHTML=s;e.style.opacity=1;this.tipT=L;}
  float(txt,x,y,z,c='#fff',s=1,L=.8){if(this.demo&&!this.cap)return;let f=this.fl.find(f=>f.t<=0);if(!f){if(this.fl.length>44)f=this.fl[0];else{f={e:document.createElement('span')};this.$('fl').appendChild(f.e);this.fl.push(f);}}f.t=f.L=L;f.p=f.p||new T.Vector3();f.p.set(x+rnd(-.2,.2),y,z);f.s=s;f.e.textContent=txt;f.e.style.color=c;}
  project(x,y,z){const v=(this._pv||(this._pv=new T.Vector3())).set(x,y,z).project(this.cam);return{x:(v.x*.5+.5)*this.w,y:(-v.y*.5+.5)*this.h,b:v.z<1};}
  start(lv=0,demo=false){this.level=lv;this.demo=demo;this.state='play';this.lt=0;this.speed=1;this.stopT=0;this.fade=1;for(const f of this.fl)f.t=0.0001;this.rings.clear();this.toastT=.001;this.$('tip').style.opacity=0;this.picking=null;this.$('pick').classList.remove('on');
    for(const o of ['title','pause','end'])this.$(o).classList.toggle('on',o==='title'&&demo&&!this.cap);const ui=!demo||this.cap;this.$('hud').classList.toggle('on',ui);this.$('pb').classList.toggle('on',ui);this.$('touch').classList.toggle('on',ui&&this.touch);this.$('touch').classList.toggle('keep',!!this.def.keepButtons&&ui);
    if(!demo){this.audio.i=0;this.audio.music(true);this.$('c').focus({preventScroll:true});}else this.audio.music(false);
    this.def.start(this,lv);}
  title(){const d=this.def;const lv=this.$('title').querySelector('.lv');if(d.levels){const un=this.save.un||0;lv.innerHTML='';d.levels.forEach((l,i)=>{const b=document.createElement('button');b.innerHTML=`${l.name}<small>${i<=un?('★'.repeat((this.save.st||[])[i]||0)||l.sub||'New'):'Locked'}</small>`;b.disabled=i>un;b.className=i===this.level?'s':'';b.onclick=()=>{this.level=i;[...lv.children].forEach((c,j)=>c.className=j===i?'s':'');this.audio.unlock();this.sfx('tick');};lv.appendChild(b);});}
    const keep=this.level;this.$('best').textContent=this.save.best!=null?`Best: ${d.bestFmt?d.bestFmt(this.save.best):this.save.best}`:'';this.start(d.demoLevel??Math.min(keep,(d.levels||[1]).length-1),true);this.level=keep;this.state='title';}
  pause(){if(this.state!=='play'||this.picking)return;this.state='pause';this.$('pause').classList.add('on');this.audio.music(false);}
  resume(){this.state='play';this.$('pause').classList.remove('on');this.audio.music(true);this.last=performance.now();this.$('c').focus({preventScroll:true});}
  // finish a run. o:{win,title,lines[],score,stars,low(best is lowest)}
  end(o){if(this.ended===this.lt&&this.lt)return;if(this.demo){this.demoEnd=o;if(!this.cap)setTimeout(()=>{if(this.demo)this.title();},900);this.state='demoend';return;}
    this.state='end';this.endT=0;const s=this.save;if(o.score!=null&&(s.best==null||(o.low?o.score<s.best:o.score>s.best))){s.best=o.score;if(s.n)o.lines=[...(o.lines||[]),'New best!'];}s.n=(s.n||0)+1;const L=this.def.levels;if(L&&o.win){s.st=s.st||[];s.st[this.level]=Math.max(s.st[this.level]||0,o.stars||1);s.un=Math.max(s.un||0,Math.min(L.length-1,this.level+1));}this.persist();
    this.sfx(o.win?'win':'lose');this.audio.music(false);const e=this.$('end');e.querySelector('.st').textContent=o.stars!=null?'★'.repeat(o.stars)+'☆'.repeat(Math.max(0,3-o.stars)):'';e.querySelector('h2').textContent=o.title;e.querySelector('.ln').innerHTML=(o.lines||[]).join('<br>');const nx=L&&o.win&&this.level<L.length-1;const b=this.$('e1');b.textContent=nx?'Next: '+L[this.level+1].name:'Play again';b.onclick=()=>{this.sfx('click');this.start(nx?this.level+1:this.level);};
    setTimeout(()=>{if(this.state==='end'){e.classList.add('on');this.$('touch').classList.remove('on','keep');this.$('pb').classList.remove('on');}},o.delay??700);}
  persist(){try{localStorage.setItem('aus10.'+this.def.id,JSON.stringify(this.save));}catch(e){}}
  // modal choice of up to 3 cards. demo picks for itself.
  choose(title,opts,cb){const e=this.$('pick');e.querySelector('h2').textContent=title;const c=e.querySelector('.cards');c.innerHTML='';this._sel=0;opts.forEach((o,i)=>{const b=document.createElement('button');b.innerHTML=`<div class="i">${o.i}</div><div class="n">${o.n}</div><div class="t">${o.t}</div>`;b.onclick=()=>this.picking&&this.picking(i);c.appendChild(b);});const vis=!this.demo||this.cap;if(vis){e.classList.add('on');}this.selPick(0);this.pickT=0;this.sfx('level');
    this.picking=i=>{if(!opts[i])return;this.picking=null;e.classList.remove('on');this.sfx('pick');this._q.length=0;cb(opts[i],i);};}
  selPick(d){const c=[...this.$('pick').querySelectorAll('.cards button')];this._sel=((this._sel||0)+d+c.length)%c.length;c.forEach((b,i)=>b.classList.toggle('sel',i===this._sel));}
  step(dt){ // one fixed step
    if(this.picking){this.pickT+=dt;if(this.demo&&this.pickT>(this.cap?1.1:.3))this.picking(this.def.demoPick?this.def.demoPick(this):0);return;}
    this.poll();if(this.stopT>0){this.stopT-=dt;this.after(dt*.15);return;}
    if(this.slowT>0){this.slowT-=dt;if(this.slowT<=0)this.speed=1;}const d=dt*this.speed;this.lt+=d;this.time+=d;U.uTime.value+=d;
    if(this.demo&&this.def.demo){const I=this.in;I.x=I.y=0;I.hit={};I.held={};I.swipe=null;I.tap=null;this.def.demo(this,d);}
    this.def.update(this,d);this.after(d);}
  after(d){this.parts.update(d);this.smoke.update(d);this.rings.update(d);const f=this.post.flash.value;f.w=Math.max(0,f.w-d*2.6);this.shakeA=Math.max(0,this.shakeA-d*2.1);
    if(this.toastT>0){this.toastT-=d;const e=this.$('toast'),k=1-this.toastT/this.toastL,L=this.toastL;e.style.opacity=this.toastT<=0?0:Math.min(1,k*L*7,(this.toastT)*4);e.style.transform=`scale(${1+.35*Math.max(0,1-k*L*6)})`;}
    if(this.tipT>0){this.tipT-=d;if(this.tipT<=0)this.$('tip').style.opacity=0;}
    for(const q of this.fl){if(q.t<=0)continue;q.t-=d;if(q.t<=0){q.e.style.opacity=0;continue;}const k=1-q.t/q.L,p=this.project(q.p.x,q.p.y+k*1.1,q.p.z);q.e.style.opacity=p.b?Math.min(1,q.t*5):0;const s=q.s*(k<.12?.6+k*5:1.2-.25*k);q.e.style.transform=`translate(${p.x}px,${p.y}px) translate(-50%,-50%) scale(${s})`;}}
  render(){const c=this.cam,a=this.shakeA*this.shakeA;let ox=0,oy=0,oz=0;if(a>0){const t=this.time*47;ox=Math.sin(t*1.1)*a*.5;oy=Math.sin(t*1.7+2)*a*.5;oz=Math.sin(t*1.3+4)*a*.02;c.position.x+=ox;c.position.y+=oy;c.rotation.z+=oz;}
    this.post.t.value=this.time;this.comp.render();if(this.grab){this.grab(this.r.domElement);this.grab=null;}if(a>0){c.position.x-=ox;c.position.y-=oy;c.rotation.z-=oz;}}
  loop(t){requestAnimationFrame(t=>this.loop(t));if(this.cap)return;const el=Math.min(100,t-(this.last||t));this.last=t;this.audio.tick();
    if(this.state==='end')this.endT+=el/1000;
    if(this.state==='pause'){return;}
    this.acc=(this.acc||0)+el/1000;let n=0;while(this.acc>=1/60&&n<4){this.acc-=1/60;n++;if(this.state==='end'||this.state==='demoend'){U.uTime.value+=1/60;this.def.idle?this.def.idle(this,1/60):0;this.after(1/60);}else this.step(1/60);}if(n===4)this.acc=0;
    if(n===0)return;this.render();
    // adaptive quality
    this.ft=lerp(this.ft||16,el,.04);this.fc=(this.fc||0)+1;if(this.fc>90&&!Q.has('fix')){if(this.ft>24&&this.q>.45){this.q=Math.max(.45,this.q-.18);this.fc=0;this.resize();}else if(this.ft>30&&this.bloom.enabled){this.bloom.enabled=false;this.fc=0;}}}
  run(){this.def.init(this);if(this.cap){window.__cap={log:[],t:0,step:n=>{for(let i=0;i<n;i++){__cap.t+=1/60;if(this.state==='end'||this.state==='demoend'){U.uTime.value+=1/60;this.after(1/60);}else this.step(1/60);}this.render();return this.state;},skip:n=>{for(let i=0;i<n;i++){__cap.t+=1/60;if(this.state==='play')this.step(1/60);}return this.state;}};this.audio.log=(n,v,r)=>__cap.log.push([+__cap.t.toFixed(3),n,v,r]);this.start(+(Q.get('lv')||0),Q.get('demo')!=='0');this.render();window.__ready=true;return;}
    this.level=Math.min((this.def.levels||[1]).length-1,this.save.un||0);this.title();window.__ready=true;requestAnimationFrame(t=>this.loop(t));}
}
export function boot(def){const go=()=>{let g;try{g=new Game(def);window.__g=g;window.__synth={SFX,synth,musicStep,music:def.music};g.run();}catch(e){console.error(e);const d=document.createElement('div');d.id='err';d.textContent=/WebGL/i.test(e.message)?'This game needs WebGL. Turn on hardware acceleration in your browser, or try another browser.':'Something went wrong while loading: '+e.message;document.body.appendChild(d);}};
  (document.fonts&&document.fonts.ready?Promise.race([document.fonts.load('20px Disp').then(()=>document.fonts.load('500 20px Rubik')),new Promise(r=>setTimeout(r,900))]):Promise.resolve()).then(go,go);}
