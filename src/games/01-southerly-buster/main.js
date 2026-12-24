import {boot,T,B,vmat,inst,put,terrain,mix,sky,Sea,canvasTex,sign,clamp,lerp,rnd,ri,pick,TAU,damp,angd,turn,smooth,hyp,U} from '../../engine/index.js';
// Course is a centreline of points per leg. Gates (buoy pairs) sit on it. Wind blows down course; surfing swells and hoisting the kite give speed.
const LEGS=[
 {name:'Sydney Heads',sub:'Leg 1. Boxing Day, 1 pm',amp:.55,sky:{top:'#1f6fd8',mid:'#7cc0f4',hor:'#e9f4ff',sun:[.5,.62,-.6],cloud:.35},sea:{deep:'#053f63',shal:'#1597b0',sky:'#9fd3ff',hor:'#e6f3ff',fog:'#cfe6f6',fogD:.0021},sun:2.9,h:1.3,len:1500,rivals:5,storm:0,land:'harbour'},
 {name:'Bass Strait',sub:'Leg 2. The buster hits',amp:1.75,sky:{top:'#1a2632',mid:'#40525f',hor:'#8c979a',sun:[-.4,.35,-1],sunC:'#cfd8dc',sunS:.35,cloud:1.1,cloudC:'#56636d',disc:0},sea:{deep:'#06222c',shal:'#1f5f63',sky:'#6f818a',hor:'#8a979b',fog:'#75848a',fogD:.0052,sunC:'#cfe0e6',spark:.35},sun:1.3,h:1.15,len:1800,rivals:5,storm:1,land:'none'},
 {name:'Storm Bay',sub:'Leg 3. Finish in Hobart',amp:.8,sky:{top:'#2b3f86',mid:'#e58a62',hor:'#ffcf86',sun:[.25,.13,-1],sunC:'#ffc27a',sunS:1.2,cloud:.75,cloudC:'#ffc4a0'},sea:{deep:'#10264a',shal:'#38708a',sky:'#8b86b8',hor:'#ffc27e',fog:'#e6a87e',fogD:.0024,sunC:'#ffc27a',spark:1.25},sun:2.5,h:1,len:1750,rivals:5,storm:.25,land:'hobart'}];
const COLS=['#ff5a36','#ffd23f','#35c46a','#7a5cff','#ff77b7','#1fb6ff'],NAMES=['You','Larrikin','Salt Bae','Wet Dog','Mad Nan','Snag Zero'];
let S;
const px=(z)=>Math.sin(z*.0052+S.ph)*62+Math.sin(z*.0117+S.ph*2.3)*24; // course centre x at distance z (we sail towards -z)
function hull(col){const b=new B();
  const g=new T.SphereGeometry(1,28,14);const p=g.attributes.position;for(let i=0;i<p.count;i++){let x=p.getX(i),y=p.getY(i),z=p.getZ(i);const t=(z+1)/2;const w=Math.pow(Math.sin(Math.min(1,(1-t)*.62+.02)*Math.PI*.98+.0),.62);const zz=z*4.6;x=x/Math.max(.001,Math.sqrt(1-z*z)+.001)*w*1.12;y=y/Math.max(.001,Math.sqrt(1-z*z)+.001);if(!isFinite(x))x=0;y=y>0?.42+.14*t*t:y*(.72*(1-.55*t*t*t));p.setXYZ(i,x*(y>0?1:.86),y,zz);}g.computeVertexNormals();
  b.add(g,(x,y,z)=>y>.3?col:'#f6f3ea',{});
  b.box(1.1,.34,2.6,'#e7e2d6',{p:[0,.62,-.1],b:.14}).box(.9,.12,1.9,'#22303c',{p:[0,.8,.1],b:.05}).box(1.3,.12,2,'#b98a57',{p:[0,.54,-2.7],b:.03});
  b.cyl(.055,.075,11.6,'#dfe6ea',{p:[0,6.2,.7]}).cyl(.05,.05,4.3,'#dfe6ea',{p:[0,1.35,-1.45],r:[Math.PI/2,0,0]}).cyl(.04,.04,2.2,'#dfe6ea',{p:[0,.72,5.2],r:[Math.PI/2-.12,0,0]});
  b.tor(.42,.045,'#222b33',{p:[0,1.12,-3.1],r:[.35,0,0]});
  b.both(s=>{for(let i=0;i<5;i++)b.cyl(.02,.02,.45,'#cfd6da',{p:[s*.93*(i<3?1:.72-.2*(i-3)),.76,-3+i*1.5]});b.cyl(.012,.012,10,'#aab4ba',{p:[s*.48,5.9,.55],r:[0,0,s*.092]});});
  return b.mesh(vmat({rough:.35,rim:.3}));}
function crew(b2){const b=new B();[[-.55,1.05,-2.2,'#ffb02e'],[.5,1.05,-1.5,'#ffb02e'],[-.6,1,-.6,'#ff5a36'],[0,1.12,-3.6,'#1f3d5c']].forEach(([x,y,z,c])=>{b.cap(.2,.38,c,{p:[x,y,z],r:[.25,0,0]}).ball(.17,'#e8b18c',{p:[x,y+.5,z+.08]}).cyl(.24,.22,.08,'#f7f7f2',{p:[x,y+.6,z+.08]}).ball(.17,'#f7f7f2',{p:[x,y+.6,z+.08],s:[1,.7,1]});});return b.mesh();}
// sail = curved triangle, belly animated in the vertex shader
function sailGeo(pts,nu,nv){const pos=[],uv=[],idx=[];for(let i=0;i<=nu;i++){const t=i/nu*.965;const a=[lerp(pts[0][0],pts[1][0],t),lerp(pts[0][1],pts[1][1],t),lerp(pts[0][2],pts[1][2],t)],c=[lerp(pts[2][0],pts[1][0],t),lerp(pts[2][1],pts[1][1],t),lerp(pts[2][2],pts[1][2],t)];for(let j=0;j<=nv;j++){const s=j/nv;pos.push(lerp(a[0],c[0],s),lerp(a[1],c[1],s),lerp(a[2],c[2],s));uv.push(s,t);}}
  for(let i=0;i<nu;i++)for(let j=0;j<nv;j++){const a=i*(nv+1)+j;idx.push(a,a+1,a+nv+1,a+1,a+nv+2,a+nv+1);}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();return g;}
function sailMat(paint,belly){const t=canvasTex(256,512,paint);const m=new T.MeshStandardMaterial({map:t,side:T.DoubleSide,roughness:.7,emissiveMap:t,emissive:0xffffff,emissiveIntensity:.18});const u=m.userData.u={b:{value:0},open:{value:1}};m.onBeforeCompile=s=>{s.uniforms.uB=u.b;s.uniforms.uO=u.open;s.uniforms.uTime=U.uTime;s.vertexShader='uniform float uB,uO,uTime;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
   float bl=sin(uv.x*3.1416)*sin(min(1.,uv.y*1.15+.12)*3.0);transformed.x+=uB*bl*${belly.toFixed(2)}+.05*sin(uTime*7.+uv.y*9.+uv.x*4.)*uv.x;transformed.xyz=mix(vec3(0.,transformed.y,${belly>2?'3.9':'0.7'}),transformed.xyz,uO);`)};return m;}
function yacht(i){const c=COLS[i],o=new T.Group(),b=new T.Group();o.add(b);b.add(hull(c),crew());
  const main=new T.Mesh(sailGeo([[0,1.6,.6],[0,11.9,.65],[0,1.6,-3.5]],16,10),sailMat((x,w,h)=>{x.fillStyle='#fbf8f0';x.fillRect(0,0,w,h);x.fillStyle=c;x.beginPath();x.moveTo(0,h);x.lineTo(w,h);x.lineTo(w,h*.62);x.lineTo(0,h*.8);x.fill();x.strokeStyle='rgba(40,60,80,.25)';x.lineWidth=2;for(let k=1;k<7;k++){x.beginPath();x.moveTo(0,h*k/7);x.lineTo(w,h*k/7-14);x.stroke();}x.fillStyle=c;x.beginPath();x.arc(w*.42,h*.45,30,0,7);x.fill();},1.1));
  const jib=new T.Mesh(sailGeo([[0,1.2,5],[0,10.4,1],[0,1.3,1.1]],14,8),sailMat((x,w,h)=>{x.fillStyle='#f4f1e8';x.fillRect(0,0,w,h);x.strokeStyle='rgba(40,60,80,.22)';x.lineWidth=2;for(let k=1;k<7;k++){x.beginPath();x.moveTo(0,h*k/7);x.lineTo(w,h*k/7-14);x.stroke();}},.9));
  const kite=new T.Mesh(sailGeo([[0,1.2,6.2],[0,11.2,1.2],[1.5,1.5,-.8]],18,14),sailMat((x,w,h)=>{const q=[c,'#fffaf0',mix(c,'#ffffff',.35)];for(let k=0;k<9;k++){x.fillStyle=q[k%3];x.beginPath();x.moveTo(-w,h*1.1);const a0=k/9*1.9-.2,a1=(k+1)/9*1.9-.2;x.moveTo(w*.5,-40);x.lineTo(w*(a0*1.6-.6),h);x.lineTo(w*(a1*1.6-.6),h);x.fill();}},3.4));
  for(const s of[main,jib,kite]){s.castShadow=true;b.add(s);}kite.visible=false;
  return {o,b,main,jib,kite,x:0,z:0,v:0,yaw:0,heel:0,pitch:0,y:0,vy:0,air:0,kk:0,spin:0,i,name:NAMES[i],lat:0,fin:0};}
function cliffs(g,leg){ // sandstone heads or dolerite columns, plus city
  const grp=S.land;grp.clear();
  if(leg.land==='harbour'){
    for(const s of[-1,1]){const hf=(x,z)=>{const e=clamp((x*s-0)/60);const n=Math.sin(z*.03+s)*9+Math.sin(z*.071)*5;return -6+ (smooth(8+n,26+n,x*s)*24+smooth(30+n,90,x*s)*10+Math.sin(x*.11)*Math.sin(z*.05)*2.4)*smooth(-1250,-1080,-Math.abs(z)-0)-0;};
      const t=terrain(170,1500,60,300,hf,(x,z,y,n)=>y<2?'#8c6a44':n<.72?mix('#c98f52','#e8c48a',.5+.5*Math.sin(y*2.1+Math.sin(z*.1))):mix('#4b7a35','#7d9a48',Math.abs(Math.sin(x*.3+z*.13))),vmat({grain:.35,gs:.5}),s*85,0);t.position.set(s*150+0,0,-560);t.receiveShadow=false;grp.add(t);
      // houses + gum trees on the headland
      const h=new B().box(1,1,1,'#f2e9dc',{p:[0,.5,0],b:.02}).add(new T.ConeGeometry(.86,.5,4),'#c4552f',{p:[0,1.2,0],r:[0,Math.PI/4,0]}).geo();const im=inst(h,vmat(),70,{shadow:false});const tr=new B().cyl(.12,.2,2.4,'#b9a58c',{p:[0,1.2,0]}).ico(1.3,'#4d7d3a',{p:[0,3,0],dt:1,s:[1.2,.8,1.1]}).ico(.9,'#6a9648',{p:[.8,3.5,.2],dt:1}).geo();const it=inst(tr,vmat({sway:.02}),120,{shadow:false});
      im.count=70;for(let i=0;i<70;i++){const z=rnd(-600,600),x=s*rnd(42,95);put(im,i,x+s*150,hf(x,z)-.3,z-560,rnd(6),rnd(3,6.5));}it.count=120;for(let i=0;i<120;i++){const z=rnd(-640,640),x=s*rnd(30,90);put(it,i,x+s*150,hf(x,z)-.2,z-560,rnd(6),rnd(1.2,2.4));}grp.add(im,it);}
    // skyline + bridge astern so the start line looks back at the city
    const c=new B();for(let i=0;i<46;i++){const w=rnd(9,18),h=rnd(26,95)*(1-Math.abs(i-23)/46);c.box(w,h,w,pick(['#8fa9bd','#6f8ba3','#b7c4cc','#9d8f86','#5d7a94']),{p:[(i-23)*13+rnd(-5,5),h/2,rnd(-30,30)],b:0});}
    c.cyl(2.2,3,70,'#d9cfae',{p:[30,55,10]}).cyl(9,6,10,'#d9b45a',{p:[30,92,10]});
    const arc=[];for(let i=0;i<=20;i++){const a=i/20*2-1;arc.push([a*90-260,60-a*a*44,-6]);}c.tube(arc,2.4,'#5f6d73',{ts:40});c.tube(arc.map(p=>[p[0],Math.max(16,p[1]-11),p[2]]),1.8,'#5f6d73',{ts:40});c.box(200,3,10,'#5f6d73',{p:[-260,18,-6],b:0});for(let i=-8;i<=8;i++)c.box(1,60-(i/9)**2*44-18,1,'#5f6d73',{p:[i*10-260,18+(42-(i/9)**2*44)/2,-6],b:0});for(const s of[-1,1])c.box(13,34,16,'#cdb993',{p:[s*97-260,14,-6],b:.3});
    const m=c.mesh(vmat({rough:.5}));m.castShadow=false;m.position.set(120,0,330);grp.add(m);
  }
  if(leg.land==='hobart'){
    // dolerite sea cliffs: thousands of hexagonal columns
    const col=new B().cyl(1,1.06,1,['#3d3a3a','#9b8c80'],{p:[0,.5,0],sg:6}).geo();const n=900,im=inst(col,vmat({rough:.9,grain:.3}),n,{shadow:false});im.count=n;let k=0;for(const s of[-1,1])for(let i=0;i<n/2;i++){const z=-lerp(120,1350,Math.random()),d=Math.pow(Math.random(),1.6)*70,x=px(z)+s*(105+d+Math.sin(z*.02+s)*18);const h=rnd(14,34)+d*.75*(.6+.4*Math.sin(z*.013+s*2));put(im,k++,x,-4,z,rnd(6),[rnd(3,6),Math.max(6,h),rnd(3,6)]);im.setColorAt(k-1,new T.Color(pick(['#ffffff','#d8cfc4','#b9b4b0','#e8e0c8','#a9b59a'])));}grp.add(im);
    // kunanyi / Mt Wellington and the city below it
    const m=terrain(1500,500,120,40,(x,z)=>{const r=1-clamp(Math.abs(z)/250);return -4+r*r*(170*Math.exp(-1*((x+80)/330)**2)+60*Math.exp(-1*((x-420)/200)**2)+70*Math.exp(-1*((x+560)/180)**2)+14*Math.sin(x*.03)+8*Math.sin(x*.11));},(x,z,y,nn)=>y>132?mix('#8a7a86','#d8c4bd',(y-132)/40):mix('#25314a','#4c5872',y/130),vmat({grain:.25,gs:.05}),0,0);m.position.set(px(-2100),0,-2180);grp.add(m);
    const h=new B().box(1,1,1,'#f0d9bd',{p:[0,.5,0],b:.02}).add(new T.ConeGeometry(.86,.5,4),'#a3492e',{p:[0,1.2,0],r:[0,.785,0]}).box(.5,.3,1.02,'#ffd07a',{p:[0,.5,0],b:0,e:2.2}).geo();const hs=inst(h,vmat(),160,{shadow:false});hs.count=160;for(let i=0;i<160;i++){const x=px(-1900)+rnd(-330,330),d=rnd(0,1);put(hs,i,x,d*d*26,-1965-d*70,rnd(-.4,.4),rnd(7,15));}grp.add(hs);
  }
  if(leg.land==='none'){const b=new B();b.box(16,2,16,'#5a5148',{p:[0,14,0],b:.2}).box(9,7,7,'#d8a72e',{p:[1,18,0],b:.2}).cyl(.7,.7,24,'#7d7568',{p:[-7,2,-7]}).cyl(.7,.7,24,'#7d7568',{p:[7,2,-7]}).cyl(.7,.7,24,'#7d7568',{p:[-7,2,7]}).cyl(.7,.7,24,'#7d7568',{p:[7,2,7]}).cyl(.4,1.4,22,'#c2523a',{p:[-4,28,-3],sg:4}).ball(.8,'#ff5a3a',{p:[-4,39.5,-3],e:6});for(const z of[-620,-1350]){const m=b.mesh();m.position.set(px(z)+(z<-1000?-85:90),0,z);grp.add(m);}}
}
function gatesAndStuff(g){const L=S.leg;S.gates=[];const n=Math.floor((L.len-160)/120);for(let i=0;i<n;i++){const z=-150-i*120,off=((i%2)*2-1)*rnd(6,24);S.gates.push({z,x:px(z)+off,w:15,hit:0});}
  S.gates.forEach((q,i)=>{for(const s of[-1,1])S.buoys.push({x:q.x+s*q.w,z:q.z,s,g:i});});
  S.buoyM.count=S.buoys.length;
  S.stuff=[];for(let i=0;i<Math.floor(L.len/72);i++){const z=-190-i*72+rnd(-14,14);const r=Math.random();const k=r<.46?'gust':r<.74?'log':r<.9?'whale':'chips';S.stuff.push({k:k==='whale'&&i%3?'gust':k,x:px(z)+rnd(-32,32),z,r:rnd(6),on:1,t:rnd(9)});}
}
function initScene(g){
  S={ph:0,boats:[],buoys:[],stuff:[]};g.fog('#cfe6f6',.0021);g.light({box:26,dist:80,dir:[.5,.75,.55],i:2.8});
  S.land=new T.Group();g.scene.add(S.land);
  for(let i=0;i<6;i++){const y=yacht(i);S.boats.push(y);g.scene.add(y.o);}
  const bg=new B().cyl(1.5,1.9,2.4,'#ff6a1f',{p:[0,.5,0]}).tor(1.75,.32,'#fff2df',{p:[0,-.3,0],r:[Math.PI/2,0,0]}).cone(1.2,1.6,'#ff8a3a',{p:[0,2.4,0]}).cyl(.06,.06,2.8,'#333',{p:[0,4,0]}).box(1.5,.9,.06,'#ffe14a',{p:[.8,4.9,0],b:0,e:.5}).ball(.24,'#fff',{p:[0,5.6,0],e:4}).geo();S.buoyM=inst(bg,vmat({rough:.4}),60);g.scene.add(S.buoyM);
  const lg=new B().cyl(.5,.62,7,'#6b4a2f',{r:[0,0,Math.PI/2],sg:9}).cyl(.18,.22,1.6,'#5a3d26',{p:[1.4,.7,.1],r:[.3,0,.4]}).geo();S.logM=inst(lg,vmat({rough:.95}),40);
  const w=new B();w.ball(1,'#2b3a48',{s:[1.7,1.25,5.4],sg:24}).ball(1,'#c9d2d6',{s:[1.35,.95,4.4],p:[0,-.42,.5]}).cone(.5,1.1,'#2b3a48',{p:[0,1.2,-1.8],r:[-.6,0,0]}).box(4.4,.18,1.3,'#2b3a48',{p:[0,.1,-6],b:.08}).cyl(.35,.9,2.4,'#2b3a48',{p:[0,0,-5],r:[Math.PI/2,0,0]}).both(s=>w.box(3.4,.16,1.2,'#2b3a48',{p:[s*2.3,-.3,1.6],r:[0,s*.5,-s*.3],b:.07}));S.whale=[0,1,2,3].map(()=>{const m=w.mesh(vmat({rough:.3,rim:.5}));m.visible=false;g.scene.add(m);return m;});
  const ck=new B().box(1.3,1.3,1.3,'#ffcf3a',{b:.12,e:.35}).box(1.36,.25,1.36,'#ff5a36',{b:.02,e:.3}).geo();S.crateM=inst(ck,vmat(),30);
  const gm=new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,uniforms:{uTime:U.uTime},vertexShader:`varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*viewMatrix*modelMatrix*instanceMatrix*vec4(position,1.);}`,fragmentShader:`varying vec2 u;uniform float uTime;void main(){float v=0.;for(int i=0;i<3;i++){float f=float(i);float y=fract(u.y*1.4-uTime*1.3+f*.33);float c=abs(u.x-.5)*1.2;v+=smoothstep(.12,0.,abs(y-.4-c*.55))*step(c,.55);}v*=smoothstep(0.,.18,u.y)*smoothstep(1.,.8,u.y)*smoothstep(.5,.3,abs(u.x-.5));gl_FragColor=vec4(vec3(.45,.95,1.)*v*1.5,v);}`});S.gustM=new T.InstancedMesh(new T.PlaneGeometry(11,24).rotateX(-Math.PI/2),gm,60);S.gustM.frustumCulled=false;S.gustM.renderOrder=3;g.scene.add(S.logM,S.crateM,S.gustM);
  // finish gate
  const f=new B();for(const s of[-1,1])f.cyl(.35,.5,15,'#f4f4ee',{p:[s*19,7,0]}).cone(1,2,'#ff5a36',{p:[s*19,15.5,0]});S.fin=f.mesh();const ban=sign('FINISH',{w:37,h:4.6,bg:'#0c2d48',fg:'#ffd23f',font:'120px Disp',e:.5,px:1024});ban.position.y=12;S.fin.add(ban);const bb=ban.clone();bb.rotation.y=Math.PI;bb.position.z=-.1;S.fin.add(bb);g.scene.add(S.fin);
  // rain sheet
  const rp=new Float32Array(1400*6);S.rp=rp;const rg=new T.BufferGeometry();rg.setAttribute('position',new T.BufferAttribute(rp,3).setUsage(T.DynamicDrawUsage));S.rain=new T.LineSegments(rg,new T.LineBasicMaterial({color:'#bcd3de',transparent:true,opacity:.34}));S.rain.frustumCulled=false;g.scene.add(S.rain);S.rd=[];for(let i=0;i<1400;i++)S.rd.push([rnd(-40,40),rnd(0,30),rnd(-40,40)]);
  S.bolt=0;
  // wake ribbon
  S.wk=[];for(let k=0;k<2;k++){const N=60,gg=new T.BufferGeometry();const pos=new Float32Array(N*6),al=new Float32Array(N*2),ix=[];for(let i=0;i<N-1;i++){const a=i*2;ix.push(a,a+1,a+2,a+1,a+3,a+2);}gg.setAttribute('position',new T.BufferAttribute(pos,3).setUsage(T.DynamicDrawUsage));gg.setAttribute('al',new T.BufferAttribute(al,1).setUsage(T.DynamicDrawUsage));gg.setIndex(ix);const m=new T.Mesh(gg,new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,uniforms:{uTime:U.uTime},vertexShader:`attribute float al;varying float a;varying vec3 w;void main(){a=al;w=position;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}`,fragmentShader:`varying float a;varying vec3 w;float h(vec2 p){return fract(sin(dot(p,vec2(12.9,78.2)))*43758.5);}float n(vec2 p){vec2 i=floor(p),f=fract(p);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}void main(){float f=n(w.xz*2.3)*.6+n(w.xz*6.)*.4;gl_FragColor=vec4(vec3(.95,.98,1.),smoothstep(.75-a*.6,.95,f+.25)*a*.85);}`}));m.frustumCulled=false;m.renderOrder=2;g.scene.add(m);S.wk.push({m,N,pos,al,pts:[],side:k});}
}
function placeY(b,dt,g){const s=S.sea,yaw=b.yaw,fx=-Math.sin(yaw),fz=-Math.cos(yaw);const hf=s.h(b.x+fx*3.6,b.z+fz*3.6),hb=s.h(b.x-fx*3.2,b.z-fz*3.2),hc=(hf+hb)/2*.75+s.h(b.x,b.z)*.25;
  const tp=Math.atan2(hf-hb,6.8);
  if(b.air>0){b.vy-=15*dt;b.y+=b.vy*dt;b.pitch=damp(b.pitch,-.12,2,dt);b.air+=dt;if(b.y<=hc){b.air=0;b.y=hc;if(b.i===0&&!S.over){g.sfx('splash');g.shake(.45);g.parts.emit({x:b.x+fx*3,y:b.y+.4,z:b.z+fz*3,n:50,sp:9,up:1,c:['#ffffff','#bfe6f2'],size:.55,size2:.1,life:.9,g:14,a:.6});if(b.jt>.65){b.boost=Math.max(b.boost||0,1.1);g.toast('Big air','Boost for the landing',1.1);}}}}
  else{const rise=(hc-(b.ph??hc))/dt;b.ph=hc;if(b.prev!==undefined&&b.prev-rise>5.2&&b.v>17&&b.lastR>2.4){b.air=.01;b.vy=Math.min(9,b.lastR*1.25);b.jt=0;if(b.i===0)g.sfx('swoosh');}else{b.y=damp(b.y,hc,14,dt);b.pitch=damp(b.pitch,tp,7,dt);}b.prev=b.lastR=rise>-50?rise:0;}
  if(b.air>0)b.jt=(b.jt||0)+dt;
  b.slope=tp;b.o.position.set(b.x,b.y+.12,b.z);b.o.rotation.set(0,yaw+Math.PI,0);b.b.rotation.set(-b.pitch,0,b.heel+ (b.spin>0?Math.sin(b.spin*9)*.3:0));
  const wx=Math.sign(S.wind||1);b.main.rotation.y=lerp(b.main.rotation.y,-wx*(.28+.35*b.kk),.05);b.main.material.userData.u.b.value=wx*(.6+.5*b.kk);b.jib.material.userData.u.b.value=wx*.8;b.jib.material.userData.u.open.value=1-b.kk*.85;b.kite.visible=b.kk>.03;b.kite.material.userData.u.open.value=b.kk;b.kite.material.userData.u.b.value=wx*(.85+.1*Math.sin(g.time*3+b.i));}
function hud(g){const p=S.boats[0];const L=S.leg;const order=[...S.boats].sort((a,b)=>(a.fin&&b.fin)?a.fin-b.fin:a.fin?-1:b.fin?1:a.z-b.z);S.pos=order.indexOf(p)+1;
  g.html('pos',S.pos+'<small>'+(['','st','nd','rd'][S.pos]||'th')+'</small>');g.set('kn',Math.round(p.v*1.05));g.set('tm',Math.floor(S.t/60)+':'+String(Math.floor(S.t%60)).padStart(2,'0'));g.set('gt',S.gateN+' / '+S.gates.length);g.bar('kb',p.gust);g.bar('pr',clamp(-p.z/L.len));}
boot({id:'southerly',title:'Southerly Buster',genre:'Racing',place:'Sydney to Hobart',accent:'#ffd23f',ink:'#0c2d48',fov:58,hfov:50,far:3200,bloom:.38,bloomT:1.05,
 blurb:'Every Boxing Day a fleet leaves Sydney Harbour for Hobart, 628 nautical miles south. Thread the buoys, surf the swells, hoist the kite, and hang on when Bass Strait turns nasty.',
 howKeys:'<kbd>A</kbd><kbd>D</kbd> steer &nbsp; <kbd>Space</kbd> hold to fly the kite (needs wind) &nbsp; Sail down the face of a wave to surf it',howTouch:'Left stick steers. Hold the sail button to fly the kite. Sail down the face of a wave to surf it.',
 buttons:[{id:'kite',label:'Fly the kite',icon:'sail',key:'Space',keys:['Space','ShiftLeft']}],levels:LEGS,bestFmt:v=>v+' pts',
 hud:`<div class="tl"><div class="big" id="pos" style="font-size:46px"></div><div class="sm">Leg time <span id="tm"></span></div><div class="sm">Gates <span id="gt"></span></div></div><div class="tc"><div class="bar w" style="height:8px"><i id="pr"></i></div></div><div class="tr"><div class="big" style="font-size:36px"><span id="kn"></span> <small style="font-size:14px">knots</small></div><div class="bar" style="width:min(170px,30vw)"><i id="kb" style="background:#5fe3ff"></i></div><div class="sm">Wind in the kite</div></div>`,
 music:{bpm:128,root:57,prog:[[0,7,12,16],[-4,3,8,15],[3,10,15,19],[-2,5,10,14]],kick:'x...x...x...x...',snare:'....x.......x..x',hat:'x.x.x.x.x.xox.x.',bass:'r..r..r.o..r..f.',arp:'0213021302130213',lead:['12-4 . . . 14-2 . 16-6 . . . . . 14-2 . 12-2 .','15-6 . . . . . 12-4 . . . 10-4 . . . 7-2 .','14-4 . . . 15-4 . . . 19-8 . . . . . . .','17-4 . . . 14-6 . . . . . 10-2 . 12-4 . . .'],w:{lead:'sawtooth',pad:'sawtooth'},lc:2200},
 init(g){initScene(g);},
 start(g,lv){const L=S.leg=LEGS[lv];S.ph=[.3,1.9,4.1][lv];S.over=0;S.t=0;S.gateN=0;S.combo=0;S.count=g.demo?0:3.2;S.wind=1;S.bolt=4;S.score=0;S.buoys=[];
  if(S.sky)g.scene.remove(S.sky);S.sky=sky({r:2600,...L.sky});g.scene.add(S.sky);if(S.sea)g.scene.remove(S.sea.mesh);
  S.sea=new Sea({...L.sea,sun:L.sky.sun,radial:1,size:2400,rs:150,as:150,waves:[[.15,1,.62,46],[-.35,.9,.42,29],[.8,.55,.2,15],[-.9,.3,.12,8.5]],speed:.9});S.sea.u.uA.value=L.amp;g.scene.add(S.sea.mesh);
  g.fog(L.sea.fog,L.sea.fogD);g.sun.intensity=L.sun;g.hemi.intensity=L.h;g.sun.color.set(L.sky.sunC||'#fff1d6');g.sdir.set(...L.sky.sun).normalize();g.sdir.y=Math.max(.45,g.sdir.y);g.sdir.z=Math.abs(g.sdir.z)*.6;g.sdir.normalize();
  cliffs(g,L);gatesAndStuff(g);S.fin.position.set(px(-L.len),0,-L.len);S.rain.visible=L.storm>.5;
  S.boats.forEach((b,i)=>{const col=[0,-2,2,-1,1,3][i];Object.assign(b,{x:px(0)+col*11,z:i===0?6:-2-(i%3)*5,v:i&&S.count?0:6,yaw:0,heel:0,kk:0,gust:.45,boost:0,spin:0,air:0,fin:0,ph:undefined,prev:undefined,lastR:0,y:0,lat:rnd(-8,8),sk:.9+.022*i+lv*.012,vy:0,kiteT:rnd(3,8)});});
  S.wk.forEach(w=>w.pts=[]);S.cam=null;if(!g.demo){g.toast(L.name,lv===0?'Steer through the gates to fill your kite':lv===1?'Big seas. Surf down the faces.':'Last leg. Hobart is on the horizon.',2.6);}},
 demo(g,dt){const p=S.boats[0];const q=S.gates.find(q=>q.z<p.z-4);const n=S.stuff.find(s=>s.on&&(s.k==='log'||s.k==='whale')&&s.z<p.z-2&&s.z>p.z-34&&Math.abs(s.x-p.x)<6);let tx=q?q.x:px(p.z-60),tz=q?q.z:p.z-60;const gu=S.stuff.find(s=>s.on&&s.k==='gust'&&s.z<p.z-6&&s.z>p.z-60);if(gu&&(!q||gu.z>q.z+20)){tx=gu.x;tz=gu.z;}let a=Math.atan2(-(tx-p.x),-(tz-p.z));if(n)a+=(n.x>p.x?1:-1)*.45;g.in.x=clamp(-angd(p.yaw,a)*2.6,-1,1);if(p.gust>.55)S.dk=1;if(p.gust<.06)S.dk=0;g.in.held.kite=S.dk;},
 update(g,dt){const L=S.leg,P=S.boats[0],I=g.in;S.sea.u.uA.value=L.amp;
  if(S.count>0){const c=Math.ceil(S.count);S.count-=dt;if(Math.ceil(S.count)!==c){if(S.count>0&&S.count<3){g.toast(String(Math.ceil(S.count)),'',.8);g.sfx('tick',2);}else if(S.count<=0){g.toast('Go','',.9);g.sfx('boom',.6);for(const b of S.boats)b.v=5;}}}
  else if(!S.over)S.t+=dt;
  S.wind=Math.sin(g.time*.11+1)>-.2?1:-1;
  for(const b of S.boats){const me=b.i===0;let st=0,kt=false;const ctr=px(b.z);
   if(me){if(!S.over){st=I.x;kt=!!I.held.kite&&b.gust>0;if(g.touch&&I.held.kite===undefined)kt=false;}else st=clamp(-angd(b.yaw,Math.atan2(-(px(b.z-50)-b.x),50))*2,-1,1);}
   else{const tz=b.z-44;let a=Math.atan2(-(px(tz)+b.lat-b.x),44);for(const o of S.boats)if(o!==b&&hyp(o.x-b.x,o.z-b.z)<8)a+=(o.x>b.x?1:-1)*.25;st=clamp(-angd(b.yaw,a)*2.2,-1,1);b.kiteT-=dt;if(b.kiteT<-3)b.kiteT=rnd(4,9);kt=b.kiteT<0;b.gust=.5;if(Math.random()<dt*.15)b.lat=rnd(-16,16);}
   if(b.spin>0){b.spin-=dt;st*=.2;kt=false;}
   if(kt&&me){b.gust=Math.max(0,b.gust-dt*.17);}
   b.kk=damp(b.kk,kt?1:0,kt?5:7,dt);
   const slope=b.slope||0,surf=clamp(-slope*2.6,-.5,1);let vm=(S.count>0?0:17.5)*(me?1:b.sk)+b.kk*8.5+(b.boost>0?9:0)+surf*7.5*Math.min(1.2,L.amp);
   if(!me){const gap=(P.z-b.z);vm+=clamp(-gap*.05,-4,3.2);if(S.over)vm=17;} if(b.fin)vm=9;
   if(b.boost>0)b.boost-=dt;if(b.spin>0)vm*=.45;
   if(Math.abs(b.x-ctr)>64)vm*=.72;
   b.v=damp(b.v,vm,b.v<vm?.95:1.5,dt);b.yv=damp(b.yv||0,-st*(1.25-.3*b.kk),5,dt);b.yaw+=b.yv*dt*clamp(b.v/9);b.yaw=clamp(b.yaw,-1.25,1.25);if(!st)b.yaw=damp(b.yaw,0,.25,dt);
   b.x-=Math.sin(b.yaw)*b.v*dt;b.z-=Math.cos(b.yaw)*b.v*dt;const lim=L.land==='none'?95:82;if(Math.abs(b.x-ctr)>lim){b.x=ctr+Math.sign(b.x-ctr)*lim;b.v*=.985;}
   b.heel=damp(b.heel,-(b.yv||0)*.34+S.wind*(-.1-.12*b.kk-L.amp*.03),3.2,dt);placeY(b,dt,g);
   if(me&&surf>.35&&b.v>19&&!b.air){S.surfT=(S.surfT||0)+dt;if(S.surfT>.35&&!S.surfing){S.surfing=1;if(!S.over)g.float('Surfing',b.x,b.y+5,b.z,'#8ff2ff',1.1);g.sfx('swoosh',.6);}b.gust=Math.min(1,b.gust+dt*.14);}else if(surf<.05){S.surfT=0;S.surfing=0;}
   // spray
   if(b.v>6&&!b.air){const fx=-Math.sin(b.yaw),fz=-Math.cos(b.yaw);const near=me||hyp(b.x-P.x,b.z-P.z)<60;if(near&&Math.random()<b.v*.03){for(const s of[-1,1])g.parts.emit({x:b.x+fx*3.6-fz*s*.5,y:b.y+.5,z:b.z+fz*3.6+fx*s*.5,vx:-fz*s*3+fx*b.v*.35,vy:1.8+b.v*.07+Math.max(0,-(b.lastR||0))*.25,vz:fx*s*3+fz*b.v*.35,sp:1.8,n:me?3:1,c:['#ffffff','#cfeef8'],size:.34,size2:.7,life:.75,g:9,a:.35});}}
   if(!b.fin&&b.z<-L.len){b.fin=S.t+ (me?0:.0001*b.i);if(me)finish(g);}
  }
  // boat bumps
  for(let i=0;i<6;i++)for(let j=i+1;j<6;j++){const a=S.boats[i],b=S.boats[j],dx=b.x-a.x,dz=(b.z-a.z)*.5,d=hyp(dx,dz);if(d<2.9&&d>0){const k=(2.9-d)*.5;a.x-=dx/d*k;b.x+=dx/d*k;if(i===0&&!S.bump){S.bump=.6;g.sfx('hit',.8);g.shake(.25);a.v*=.93;}}}
  S.bump=Math.max(0,(S.bump||0)-dt);
  // gates
  for(const q of S.gates){if(!q.hit&&P.z<q.z){const d=Math.abs(P.x-q.x);if(d<q.w){q.hit=1;S.gateN++;S.combo++;P.gust=Math.min(1,P.gust+.2+Math.min(.12,S.combo*.02));P.boost=Math.max(P.boost,.35);S.score+=100+S.combo*20;g.sfx('coin',1,1+Math.min(8,S.combo)*.06);g.float(S.combo>1?'Gate x'+S.combo:'Gate',P.x,P.y+6,P.z,'#ffd23f',1.15);for(const s of[-1,1])g.parts.emit({x:q.x+s*q.w,y:3,z:q.z,n:16,sp:7,up:1,c:['#ffd23f','#ff7a2f'],size:.4,life:.7,g:6,hdr:2});}else{q.hit=2;if(S.combo>2&&!S.over)g.float('Missed gate',P.x,P.y+6,P.z,'#ff8a7a');S.combo=0;}}}
  let li=0,ci=0,gi=0,wi=0;for(const s of S.stuff){if(!s.on)continue;s.t+=dt;const near=s.z>P.z-420&&s.z<P.z+40;if(!near)continue;const d=hyp(s.x-P.x,s.z-P.z),y=S.sea.h(s.x,s.z);
   if(s.k==='log'){put(S.logM,li++,s.x,y-.05,s.z,s.r,1,0,Math.sin(s.t)*.12);if(d<4&&P.y-y<1.6&&P.spin<=0){s.on=0;P.spin=.9;P.v*=.45;g.sfx('big');g.shake(.8);g.toast('Driftwood','Watch the water ahead',1);S.combo=0;}}
   else if(s.k==='chips'){put(S.crateM,ci++,s.x,y+.35,s.z,s.t*.6,1,Math.sin(s.t*1.3)*.2,.1);if(d<4.6){s.on=0;P.gust=1;S.score+=250;g.sfx('pick');g.toast('Full wind','Kite is loaded. Hold it.',1.1);g.parts.emit({x:s.x,y:y+1,z:s.z,n:26,sp:8,up:1,c:'#ffd23f',size:.4,life:.7,hdr:2,g:5});}}
   else if(s.k==='gust'){put(S.gustM,gi++,s.x,y+1.1,s.z,0,1,S.sea.h(s.x,s.z+8)>S.sea.h(s.x,s.z-8)?.05:-.05);if(d<8&&Math.abs(s.x-P.x)<6){s.on=0;P.boost=1.6;P.gust=Math.min(1,P.gust+.12);S.score+=50;g.sfx('boost');g.shake(.2);}}
   else{const m=S.whale[wi++];if(m){m.visible=true;const c=(s.t*.35)%1,arc=Math.sin(c*Math.PI*2);const hy=arc>0?arc*3.2:arc*4;m.position.set(s.x+Math.sin(s.r)*(c-.5)*14,y+hy-1.4,s.z+Math.cos(s.r)*(c-.5)*14);m.rotation.set(-Math.cos(c*Math.PI*2)*.75,s.r,0,'YXZ');if(!s.sp&&arc<0&&c<.6){s.sp=1;g.parts.emit({x:s.x,y:y+.5,z:s.z,n:40,sp:9,up:1,c:'#eafaff',size:.6,life:1,g:12,a:.5});}if(arc>0)s.sp=0;if(d<5&&P.spin<=0&&hy>-1.5){P.spin=.7;P.v*=.5;s.on=0;g.sfx('roar',.5);g.shake(.7);g.toast('Whale','It had right of way',1.2);S.combo=0;}}}}
  for(let i=wi;i<4;i++)S.whale[i].visible=false;S.logM.count=li;S.crateM.count=ci;S.gustM.count=gi;S.logM.instanceMatrix.needsUpdate=S.crateM.instanceMatrix.needsUpdate=S.gustM.instanceMatrix.needsUpdate=true;
  let k=0;for(const b of S.buoys){const q=S.gates[b.g];if(b.z>P.z-520&&b.z<P.z+40&&k<60){put(S.buoyM,k++,b.x,S.sea.h(b.x,b.z)+.1,b.z,g.time*.4,q.hit===1?.75:1.15,Math.sin(g.time*1.4+b.x)*.14,Math.cos(g.time*1.1+b.z)*.14);}}S.buoyM.count=k;S.buoyM.instanceMatrix.needsUpdate=true;
  S.fin.position.y=S.sea.h(S.fin.position.x,S.fin.position.z)*.5;
  // camera
  const cy=P.yaw*.72,bk=13.5+P.kk*2.5,c=S.cam||(S.cam={x:P.x,y:8,z:P.z+18,yaw:0});if(c.f===undefined){c.f=1;}c.yaw=damp(c.yaw,cy,3,dt);const tx=P.x+Math.sin(c.yaw)*bk,tz=P.z+Math.cos(c.yaw)*bk;c.x=damp(c.x,tx,9,dt);c.z=damp(c.z,tz,14,dt);const gy=Math.max(P.y,S.sea.h(c.x,c.z)*.8);c.y=damp(c.y,gy+5.7+L.amp*.6,3.2,dt);
  g.cam.position.set(c.x,Math.max(c.y,S.sea.h(c.x,c.z)+1.6),c.z);const lx=P.x-Math.sin(P.yaw)*14,lz=P.z-Math.cos(P.yaw)*14;g.cam.up.set(Math.sin(P.heel*.16),1,0);g.cam.lookAt(lx,P.y+3.7,lz);g.setFov(58+clamp((P.v-17)*.95,0,15));g.post.ab.value=damp(g.post.ab.value,clamp((P.v-22)*.0007,0,.005),4,dt);
  if(S.over){}
  S.sea.follow(P.x,P.z-60);g.sunAt(P.x,P.y,P.z-6);
  // wake
  for(const w of S.wk){const s=w.side*2-1,fx=-Math.sin(P.yaw),fz=-Math.cos(P.yaw);w.tt=(w.tt||0)-dt;if(w.tt<=0){w.tt=.045;if(!P.air)w.pts.unshift({x:P.x-fx*2.6-fz*s*.5,z:P.z-fz*2.6+fx*s*.5,nx:-fz*s,nz:fx*s,a:clamp(P.v/22),t:0});if(w.pts.length>w.N)w.pts.pop();}w.pts.forEach(p=>p.t+=dt);for(let i=0;i<w.N;i++){const p=w.pts[Math.min(i,w.pts.length-1)];if(!p)break;const o=.1+p.t*1.6,wd=.55+p.t*.75;const x1=p.x+p.nx*o,z1=p.z+p.nz*o,x2=p.x+p.nx*(o+wd),z2=p.z+p.nz*(o+wd);w.pos.set([x1,S.sea.h(x1,z1)+.13,z1,x2,S.sea.h(x2,z2)+.13,z2],i*6);const a=i>=w.pts.length-1?0:p.a*(1-i/w.N);w.al[i*2]=a;w.al[i*2+1]=a*.35;}w.m.geometry.attributes.position.needsUpdate=w.m.geometry.attributes.al.needsUpdate=true;}
  if(L.storm>.5){const r=S.rp,cp=g.cam.position;for(let i=0;i<S.rd.length;i++){const d=S.rd[i];d[1]-=34*dt;d[0]+=9*dt;d[2]+=P.v*.6*dt;if(d[1]<-4){d[1]+=32;d[0]=rnd(-40,40);d[2]=rnd(-45,30);}if(d[2]>30)d[2]-=75;const j=i*6,x=cp.x+d[0],y=cp.y+d[1]-10,z=cp.z+d[2];r[j]=x;r[j+1]=y;r[j+2]=z;r[j+3]=x-.35;r[j+4]=y+1.3;r[j+5]=z-.5;}S.rain.geometry.attributes.position.needsUpdate=true;
   S.bolt-=dt;if(S.bolt<0){S.bolt=rnd(5,11);g.flash('#dfeaff',.42);S.th=.5;}if(S.th>0){S.th-=dt;if(S.th<=0)g.sfx('boom',.5,.6);}}
  hud(g);},
 idle(g,dt){},
});
function finish(g){const p=S.boats[0];S.over=1;hud(g);const pos=S.pos,all=S.gateN>=S.gates.length-1;const stars=pos===1?(S.gateN>=S.gates.length*.7?3:2):pos<=3?1:0;const score=S.score+(7-pos)*1000+Math.max(0,Math.round((140-S.t)*10));for(let i=0;i<4;i++)g.parts.emit({x:p.x+rnd(-14,14),y:9,z:p.z-8,n:40,sp:14,up:1,c:['#ffd23f','#ff5a36','#5fe3ff','#fff'],size:.5,life:1.6,g:9,hdr:1.5});
  g.end({win:pos<=3,title:pos===1?'Line honours':pos<=3?'On the podium':'Finished '+pos+'th',stars,score,lines:[`Position ${pos} of 6`,`Gates ${S.gateN} of ${S.gates.length}`,`Score ${score}`,...(pos>3?['Finish in the top three to open the next leg']:[])],delay:1500});}
