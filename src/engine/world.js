import * as T from 'three';
import {U,NOISE} from './build3d.js';
export function sky(o={}){
  const u={top:{value:new T.Color(o.top||'#2b6cd4')},mid:{value:new T.Color(o.mid||'#8fc6f2')},hor:{value:new T.Color(o.hor||'#ffe9c4')},gnd:{value:new T.Color(o.gnd||o.hor||'#ffe9c4')},sun:{value:new T.Vector3(...(o.sun||[.4,.5,-1])).normalize()},sunC:{value:new T.Color(o.sunC||'#fff0c8')},sunS:{value:o.sunS??1},stars:{value:o.stars||0},cloud:{value:o.cloud??.5},cloudC:{value:new T.Color(o.cloudC||'#ffffff')},moon:{value:o.moon||0},milky:{value:o.milky||0},uTime:U.uTime,disc:{value:o.disc??1}};
  const m=new T.Mesh(new T.SphereGeometry(o.r||900,48,32),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,fog:false,uniforms:u,
    vertexShader:`varying vec3 d;void main(){d=normalize(position);vec4 p=projectionMatrix*modelViewMatrix*vec4(position,1.);gl_Position=p.xyww;}`,
    fragmentShader:`varying vec3 d;uniform vec3 top,mid,hor,gnd,sun,sunC,cloudC;uniform float sunS,stars,cloud,uTime,moon,milky,disc;${NOISE}
    void main(){vec3 n=normalize(d);float h=n.y;vec3 c=mix(hor,mid,smoothstep(0.,.22,h));c=mix(c,top,smoothstep(.15,.75,h));c=mix(c,gnd,smoothstep(0.,-.06,h));
    float s=max(0.,dot(n,sun));c+=sunC*sunS*(pow(s,8.)*.22+pow(s,64.)*.35);
    if(moon>.5){float md=smoothstep(.9993,.99945,s);vec2 mp=n.xy*260.;c=mix(c,vec3(2.2,2.15,1.9)*(.72+.35*fbm(mp*.35)),md);c+=vec3(.35,.4,.6)*pow(s,220.)*.9;}
    else c+=sunC*disc*smoothstep(.9988,.9994,s)*6.;
    if(h>0.){vec2 q=n.xz/(h+.12);
      if(stars>0.){vec2 g=n.xz/(1.+h)*150.;vec2 id=floor(g);float r=h21(id);vec2 f=fract(g)-.5-(vec2(h21(id+3.),h21(id+9.))-.5)*.6;float st=step(.86,r)*smoothstep(.12,.0,length(f))*(.5+.5*sin(uTime*(1.+r*3.)+r*40.));c+=st*stars*vec3(.85,.92,1.)*(.5+2.*fract(r*77.));
        if(milky>0.){float b=dot(n,normalize(vec3(.75,.1,.65)));float band=exp(-b*b*16.);float f1=fbm(n.xz*7.+n.y*4.);float f2=fbm(n.zx*16.+3.);c+=milky*band*(vec3(.30,.27,.5)*f1*1.4+vec3(.5,.38,.34)*pow(f2,3.)*2.)*smoothstep(.0,.25,h)*(1.-.75*smoothstep(.5,.75,fbm(n.xz*9.+20.))*exp(-b*b*60.));}}
      if(cloud>0.){float f=fbm(q*1.1+uTime*.006)*.65+fbm(q*3.1-uTime*.01)*.35;float cl=smoothstep(.62-cloud*.28,.86,f)*smoothstep(.02,.2,h);float lit=fbm(q*1.1+sun.xz*.25+uTime*.006);c=mix(c,cloudC*(.78+.5*(f-lit))+sunC*pow(s,6.)*.35*sunS,cl*.88);}}
    gl_FragColor=vec4(c,1.);}`}));
  m.renderOrder=-10;m.frustumCulled=false;m.userData.u=u;m.onBeforeRender=(r,s,c)=>{m.position.setFromMatrixPosition(c.matrixWorld);m.updateMatrixWorld();};return m;
}
// Gerstner sea, same maths on CPU (for boats) and GPU
export class Sea{
  constructor(o={}){
    this.w=(o.waves||[[1,.2,.5,28],[.6,.8,.3,17],[-.3,1,.2,11],[.9,-.5,.12,7]]).map(([dx,dz,a,l])=>{const L=Math.hypot(dx,dz),k=2*Math.PI/l;return {x:dx/L,z:dz/L,a,k,c:Math.sqrt(9.8*k)*(o.speed||.8)};});
    this.amp=1;const N=this.w.length;
    const u=this.u={uTime:U.uTime,uA:{value:1},W:{value:this.w.map(w=>new T.Vector4(w.x,w.z,w.a,w.k))},C:{value:this.w.map(w=>w.c)},deep:{value:new T.Color(o.deep||'#04364f')},shal:{value:new T.Color(o.shal||'#0f8aa0')},skyc:{value:new T.Color(o.sky||'#bfe3ff')},hor:{value:new T.Color(o.hor||'#ffe9c4')},sun:{value:new T.Vector3(...(o.sun||[.4,.5,-1])).normalize()},sunC:{value:new T.Color(o.sunC||'#ffe9b8')},fogC:{value:new T.Color(o.fog||'#cfe4f0')},fogD:{value:o.fogD??.0028},foam:{value:o.foam??1},spark:{value:o.spark??1},org:{value:new T.Vector2()}};
    const g=o.radial?radial(o.size||700,o.rs||110,o.as||120):new T.PlaneGeometry(o.size||600,o.size||600,o.seg||160,o.seg||160).rotateX(-Math.PI/2);
    this.mesh=new T.Mesh(g,new T.ShaderMaterial({uniforms:u,transparent:!!o.alpha,
      vertexShader:`uniform float uTime,uA;uniform vec4 W[${N}];uniform float C[${N}];uniform vec2 org;varying vec3 vP,vN;varying float vF;
      void main(){vec3 p=(modelMatrix*vec4(position,1.)).xyz;vec3 q=p;vec3 n=vec3(0.,1.,0.);float cr=0.;float fade=1./(1.+dot(p.xz-org,p.xz-org)*.000012);
      for(int i=0;i<${N};i++){vec4 w=W[i];float a=w.z*uA*fade,f=w.w*dot(w.xy,p.xz)-C[i]*uTime,s=sin(f),c=cos(f);q.xz+=w.xy*a*.75*c;q.y+=a*s;n.xz-=w.xy*w.w*a*c;n.y-=.75*w.w*a*s;cr+=s*a;}
      vP=q;vN=normalize(n);vF=cr;gl_Position=projectionMatrix*viewMatrix*vec4(q,1.);}`,
      fragmentShader:`uniform float uTime,uA,fogD,foam,spark;uniform vec3 deep,shal,skyc,hor,sun,sunC,fogC;varying vec3 vP,vN;varying float vF;${NOISE}
      void main(){vec3 V=cameraPosition-vP;float D=length(V);V/=D;vec2 p=vP.xz;float dt=1./(1.+D*.02);
      float a=fbm(p*.55+uTime*.32),b=fbm(p*.55+vec2(.35,0.)+uTime*.32),c=fbm(p*.55+vec2(0.,.35)+uTime*.32);float a2=fbm(p*1.9-uTime*.5),b2=fbm(p*1.9+vec2(.3,0.)-uTime*.5),c2=fbm(p*1.9+vec2(0.,.3)-uTime*.5);
      vec3 N=normalize(vN+vec3((a-b)*1.1+(a2-b2)*.55,0.,(a-c)*1.1+(a2-c2)*.55)*(.35+.65*dt));
      float fr=.03+.97*pow(1.-max(0.,dot(N,V)),4.5);vec3 R=reflect(-V,N);R.y=abs(R.y);
      vec3 sk=mix(hor,skyc,smoothstep(0.,.5,R.y));vec3 body=mix(deep,shal,clamp(.32+vF*.42/max(.35,uA)+.25*max(0.,dot(N,sun)),0.,1.));body+=shal*pow(max(0.,dot(-V,normalize(sun+N*.4))),3.)*.35;
      vec3 col=mix(body,sk,fr*.85);float sp=pow(max(0.,dot(R,sun)),220.);col+=sunC*sp*3.5*spark;col+=sunC*pow(max(0.,dot(R,sun)),24.)*.22*spark;
      float fo=smoothstep(.55,1.1,vF/max(.4,uA)*.8+fbm(p*.8+uTime*.1)*.75)*foam;fo*=smoothstep(.35,.6,fbm(p*3.2-uTime*.25)+.12);col=mix(col,vec3(.93,.97,1.)*(.45+.55*max(.2,sun.y+.4)),clamp(fo,0.,1.)*.8);
      float f=1.-exp(-fogD*fogD*D*D);col=mix(col,fogC,f);gl_FragColor=vec4(col,1.);}`}));
    this.mesh.frustumCulled=false;
  }
  follow(x,z){this.mesh.position.x=Math.round(x/4)*4;this.mesh.position.z=Math.round(z/4)*4;this.u.org.value.set(x,z);}
  h(x,z,t=U.uTime.value){let y=0;for(const w of this.w)y+=w.a*this.u.uA.value*Math.sin(w.k*(w.x*x+w.z*z)-w.c*t);return y;}
  n(x,z,out){const e=.8;out.set(this.h(x-e,z)-this.h(x+e,z),2*e,this.h(x,z-e)-this.h(x,z+e)).normalize();return out;}
}
function radial(R,rs,as){const pos=[],idx=[];for(let i=0;i<=rs;i++){const r=R*Math.pow(i/rs,2.1);for(let j=0;j<=as;j++){const a=j/as*Math.PI*2;pos.push(Math.cos(a)*r,0,Math.sin(a)*r);}}
  for(let i=0;i<rs;i++)for(let j=0;j<as;j++){const a=i*(as+1)+j,b=a+as+1;idx.push(a,a+1,b,b,a+1,b+1);}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setIndex(idx);return g;}
// CPU particles drawn as soft points
export class Parts{
  constructor(max=1600,add=true){this.n=max;this.i=0;const f=k=>new Float32Array(max*k);this.p=f(3);this.v=f(3);this.c=f(4);this.c0=f(3);this.c1=f(3);this.s=f(1);this.s0=f(1);this.s1=f(1);this.l=f(1);this.L=f(1);this.gr=f(1);this.dr=f(1);this.al=f(1);this.live=0;
    const g=this.g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(this.p,3).setUsage(T.DynamicDrawUsage));g.setAttribute('col',new T.BufferAttribute(this.c,4).setUsage(T.DynamicDrawUsage));g.setAttribute('sz',new T.BufferAttribute(this.s,1).setUsage(T.DynamicDrawUsage));
    this.u={scale:{value:600}};
    this.mesh=new T.Points(g,new T.ShaderMaterial({uniforms:this.u,transparent:true,depthWrite:false,blending:add?T.AdditiveBlending:T.NormalBlending,vertexShader:`attribute vec4 col;attribute float sz;varying vec4 c;uniform float scale;void main(){c=col;vec4 m=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*m;gl_PointSize=sz<=0.?0.:max(1.,sz*scale/max(.1,-m.z));if(sz<=0.)gl_Position=vec4(2.,2.,2.,1.);}`,
      fragmentShader:`varying vec4 c;void main(){float d=length(gl_PointCoord-.5)*2.;float a=smoothstep(1.,${add?'0.':'.55'},d);if(a<.01)discard;gl_FragColor=vec4(c.rgb,c.a*a);}`}));
    this.mesh.frustumCulled=false;this.mesh.renderOrder=5;this.t=new T.Color();}
  // o:{x,y,z,vx,vy,vz,sp(random speed),up,n,life,size,size2,c,c2,g,drag,a,box}
  emit(o){const n=o.n||1;for(let k=0;k<n;k++){const i=this.i;this.i=(i+1)%this.n;const a=Math.random()*6.283,z=Math.random()*2-1,q=Math.sqrt(1-z*z),sp=(o.sp||0)*(.35+.65*Math.random()),bx=o.box||0;
      this.p[i*3]=o.x+(Math.random()-.5)*bx;this.p[i*3+1]=o.y+(Math.random()-.5)*bx*(o.by??1);this.p[i*3+2]=o.z+(Math.random()-.5)*bx;
      this.v[i*3]=(o.vx||0)+Math.cos(a)*q*sp;this.v[i*3+1]=(o.vy||0)+(o.up?Math.abs(z):z)*sp*(o.flat??1);this.v[i*3+2]=(o.vz||0)+Math.sin(a)*q*sp;
      const L=(o.life||.6)*(.6+.4*Math.random());this.l[i]=this.L[i]=L;this.s0[i]=(o.size||.2)*(.6+.8*Math.random());this.s1[i]=o.size2==null?0:o.size2;this.gr[i]=o.g||0;this.dr[i]=o.drag||0;this.al[i]=o.a??1;
      const col=Array.isArray(o.c)?o.c[Math.random()*o.c.length|0]:(o.c||'#fff');this.t.set(col).multiplyScalar(o.hdr||1);this.c0.set([this.t.r,this.t.g,this.t.b],i*3);if(o.c2)this.t.set(o.c2).multiplyScalar(o.hdr||1);this.c1.set([this.t.r,this.t.g,this.t.b],i*3);}}
  update(dt){let any=0;for(let i=0;i<this.n;i++){if(this.l[i]<=0){if(this.s[i]){this.s[i]=0;any=1;}continue;}any=1;this.l[i]-=dt;const k=1-Math.max(0,this.l[i])/this.L[i],j=i*3,d=Math.exp(-this.dr[i]*dt);
      this.v[j]*=d;this.v[j+1]=this.v[j+1]*d-this.gr[i]*dt;this.v[j+2]*=d;this.p[j]+=this.v[j]*dt;this.p[j+1]+=this.v[j+1]*dt;this.p[j+2]+=this.v[j+2]*dt;
      this.s[i]=this.l[i]<=0?0:this.s0[i]*(1-k)+(this.s1[i]||0)*k;const q=i*4;for(let c=0;c<3;c++)this.c[q+c]=this.c0[j+c]*(1-k)+this.c1[j+c]*k;this.c[q+3]=this.al[i]*Math.min(1,(1-k)*2.2);}
    if(any){const a=this.g.attributes;a.position.needsUpdate=a.col.needsUpdate=a.sz.needsUpdate=true;}}
}
// pooled ground rings / discs / sectors for shockwaves and telegraphs
export class Rings{
  constructor(scene,n=40){this.l=[];for(let i=0;i<n;i++){const u={c:{value:new T.Color()},a:{value:0},k:{value:0},mode:{value:0},ang:{value:3.2}};
      const m=new T.Mesh(new T.PlaneGeometry(2,2).rotateX(-Math.PI/2),new T.ShaderMaterial({uniforms:u,transparent:true,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-4,
        vertexShader:`varying vec2 q;void main(){q=position.xz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
        fragmentShader:`varying vec2 q;uniform vec3 c;uniform float a,k,mode,ang;void main(){float r=length(q);if(r>1.)discard;float v=0.;if(mode<.5){v=smoothstep(.72,.95,r)*smoothstep(1.,.96,r);}else{float t=abs(atan(q.x,q.y));if(t>ang)discard;v=.16+.35*step(r,k)+smoothstep(.93,.97,r)*.9;if(ang<3.)v+=smoothstep(ang-.05,ang-.02,t)*.6;}gl_FragColor=vec4(c*v*a,v*a);}`}));
      m.visible=false;m.renderOrder=4;scene.add(m);this.l.push({m,u,t:0,L:1,f:null});}}
  get(){return this.l.find(r=>r.t<=0)||this.l[0];}
  ring(x,y,z,R,c='#fff',L=.45,a=1.4){const r=this.get();r.t=r.L=L;r.R=R;r.kind=0;r.m.visible=true;r.m.position.set(x,y,z);r.m.rotation.y=0;r.u.mode.value=0;r.u.c.value.set(c);r.A=a;return r;}
  // telegraph: fills up over L then vanishes
  warn(x,y,z,R,c='#ff4a2a',L=.8,ang=3.2,ry=0){const r=this.get();r.t=r.L=L;r.R=R;r.kind=1;r.m.visible=true;r.m.position.set(x,y,z);r.m.rotation.y=ry;r.u.mode.value=1;r.u.ang.value=ang;r.u.c.value.set(c);r.A=.9;r.m.scale.setScalar(R);return r;}
  update(dt){for(const r of this.l){if(r.t<=0)continue;r.t-=dt;const k=1-r.t/r.L;if(r.t<=0){r.m.visible=false;continue;}if(r.kind===0){r.m.scale.setScalar(r.R*(1-Math.pow(1-k,3)));r.u.a.value=r.A*(1-k);}else{r.u.k.value=k;r.u.a.value=r.A*(.75+.25*Math.sin(k*30));}}}
  clear(){for(const r of this.l){r.t=0;r.m.visible=false;}}
}
