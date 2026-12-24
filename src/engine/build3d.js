import * as T from 'three';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
export const U={uTime:{value:0},uRim:{value:new T.Color(1,1,1)}};
const _m=new T.Matrix4(),_q=new T.Quaternion(),_e=new T.Euler(),_p=new T.Vector3(),_s=new T.Vector3(),_c=new T.Color(),_c2=new T.Color();
// Geometry builder: many primitives with vertex colours merged in one mesh.
// opts: p[x,y,z] r[rx,ry,rz] s(n|[x,y,z]) e(emission) limb[py,pz,amp,phase] (swing about X) wing[px,py,amp,phase] (flap about Z)
export class B{
  constructor(){this.l=[];this.d={};}
  set(d){this.d=d||{};return this;}
  add(geo,color,o={}){
    o={...this.d,...o};
    let g=geo.index?geo.toNonIndexed():geo.clone(); if(o.flat){g.computeVertexNormals();}
    for(const k of Object.keys(g.attributes))if(k!=='position'&&k!=='normal')g.deleteAttribute(k);
    const n=g.attributes.position.count,col=new Float32Array(n*3),e=new Float32Array(n),L=new Float32Array(n*4),W=new Float32Array(n*4),pos=g.attributes.position;
    let y0=1e9,y1=-1e9;if(Array.isArray(color)){for(let i=0;i<n;i++){const y=pos.getY(i);y0=Math.min(y0,y);y1=Math.max(y1,y);}}
    if(typeof color!=='function')_c.set(Array.isArray(color)?color[0]:color);if(Array.isArray(color))_c2.set(color[1]);
    const base=_c.clone(),top=_c2.clone();
    for(let i=0;i<n;i++){
      if(typeof color==='function'){_c.set(color(pos.getX(i),pos.getY(i),pos.getZ(i)));}
      else if(Array.isArray(color)){_c.copy(base).lerp(top,(pos.getY(i)-y0)/(y1-y0||1));}else _c.copy(base);
      col[i*3]=_c.r;col[i*3+1]=_c.g;col[i*3+2]=_c.b;e[i]=o.e||0;
      if(o.limb)L.set(o.limb,i*4);if(o.wing)W.set(o.wing,i*4);
    }
    g.setAttribute('color',new T.BufferAttribute(col,3));g.setAttribute('aE',new T.BufferAttribute(e,1));g.setAttribute('aL',new T.BufferAttribute(L,4));g.setAttribute('aW',new T.BufferAttribute(W,4));
    const p=o.p||[0,0,0],r=o.r||[0,0,0],s=o.s==null?[1,1,1]:Array.isArray(o.s)?o.s:[o.s,o.s,o.s];
    _m.compose(_p.set(...p),_q.setFromEuler(_e.set(...r)),_s.set(...s));g.applyMatrix4(_m);
    if(o.m)g.applyMatrix4(o.m);
    this.l.push(g);return this;
  }
  box(w,h,d,c,o={}){const r=o.b??Math.min(w,h,d)*.12;return this.add(r>0?new RoundedBoxGeometry(w,h,d,o.bs||2,r):new T.BoxGeometry(w,h,d),c,o);}
  ball(r,c,o={}){return this.add(new T.SphereGeometry(r,o.sg||16,o.sh||12),c,o);}
  ico(r,c,o={}){return this.add(new T.IcosahedronGeometry(r,o.dt||0),c,{flat:1,...o});}
  cyl(a,b,h,c,o={}){return this.add(new T.CylinderGeometry(a,b,h,o.sg||14,o.hs||1,!!o.open),c,o);}
  cone(r,h,c,o={}){return this.add(new T.ConeGeometry(r,h,o.sg||14),c,o);}
  cap(r,h,c,o={}){return this.add(new T.CapsuleGeometry(r,h,5,o.sg||12),c,o);}
  tor(r,t,c,o={}){return this.add(new T.TorusGeometry(r,t,8,o.sg||20,o.arc||Math.PI*2),c,o);}
  lathe(pts,c,o={}){return this.add(new T.LatheGeometry(pts.map(p=>new T.Vector2(p[0],p[1])),o.sg||18),c,o);}
  tube(pts,r,c,o={}){const cv=new T.CatmullRomCurve3(pts.map(p=>new T.Vector3(...p)));const g=new T.TubeGeometry(cv,o.ts||14,r,o.sg||8);
    if(o.taper!=null){const pos=g.attributes.position,N=o.ts||14,S=(o.sg||8)+1;for(let i=0;i<=N;i++){const c0=cv.getPointAt(i/N),k=1+(o.taper-1)*i/N;for(let j=0;j<S;j++){const q=i*S+j;pos.setXYZ(q,c0.x+(pos.getX(q)-c0.x)*k,c0.y+(pos.getY(q)-c0.y)*k,c0.z+(pos.getZ(q)-c0.z)*k);}}}
    return this.add(g,c,o);}
  ext(pts,depth,c,o={}){const s=new T.Shape(pts.map(p=>new T.Vector2(p[0],p[1])));const g=new T.ExtrudeGeometry(s,{depth,bevelEnabled:!!o.bv,bevelSize:o.bv||0,bevelThickness:o.bv||0,bevelSegments:2,steps:1});g.translate(0,0,-depth/2);return this.add(g,c,o);}
  // mirror x: run fn for both sides (sx=1,-1)
  both(fn){fn(1);fn(-1);return this;}
  sub(b,o){const g=b.geo?b.geo():b;const h=g.clone();const p=o.p||[0,0,0],r=o.r||[0,0,0],s=o.s==null?[1,1,1]:Array.isArray(o.s)?o.s:[o.s,o.s,o.s];_m.compose(_p.set(...p),_q.setFromEuler(_e.set(...r)),_s.set(...s));h.applyMatrix4(_m);this.l.push(h);return this;}
  geo(){return this.l.length===1?this.l[0]:mergeGeometries(this.l);}
  mesh(mat){const m=new T.Mesh(this.geo(),mat||vmat());m.castShadow=m.receiveShadow=true;return m;}
}
const NOISE=`
float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*vn(p);p=p*2.03+7.1;a*=.5;}return s;}`;
export {NOISE};
// One material for everything: vertex colours + emission + rim light + limb swing + sway + grain
export function vmat(o={}){
  const m=new T.MeshStandardMaterial({vertexColors:o.vc!==false,roughness:o.rough??.78,metalness:o.metal??0,side:o.side??T.FrontSide,transparent:!!o.transparent,opacity:o.opacity??1,flatShading:!!o.flat,color:o.color??0xffffff});
  const u=m.userData.u={uPhase:{value:0},uAmp:{value:0},uFlash:{value:0},uTint:{value:new T.Color(1,1,1)},uRimS:{value:o.rim??.35},uEm:{value:o.em??1}};
  const sway=o.sway||0,grain=o.grain||0,inst=!!o.inst,glsl=o.frag||'',vglsl=o.vert||'';
  const ex=o.uniforms||{};
  m.onBeforeCompile=s=>{
    Object.assign(s.uniforms,u,ex,{uTime:U.uTime,uRim:U.uRim});
    s.vertexShader=s.vertexShader.replace('#include <common>',`#include <common>
      attribute float aE;attribute vec4 aL;attribute vec4 aW;varying float vE;varying vec3 vWP;uniform float uPhase,uAmp,uTime;${inst?'attribute vec2 iPh;':''}${o.vdecl||''}
      mat2 r2(float a){float c=cos(a),s=sin(a);return mat2(c,s,-s,c);}`)
    .replace('#include <beginnormal_vertex>',`#include <beginnormal_vertex>
      float ph=${inst?'iPh.x':'uPhase'},am=${inst?'iPh.y':'uAmp'};
      float la=aL.z*sin(ph+aL.w)*am, wa=aW.z*sin(ph+aW.w)*am;
      if(aL.z!=0.)objectNormal.yz=r2(la)*objectNormal.yz; if(aW.z!=0.)objectNormal.xy=r2(wa)*objectNormal.xy;`)
    .replace('#include <begin_vertex>',`#include <begin_vertex>
      vE=aE;
      if(aL.z!=0.){transformed.yz=r2(la)*(transformed.yz-aL.xy)+aL.xy;}
      if(aW.z!=0.){transformed.xy=r2(wa)*(transformed.xy-aW.xy)+aW.xy;}
      ${sway?`{vec3 ip=vec3(0.);
      #ifdef USE_INSTANCING
      ip=instanceMatrix[3].xyz;
      #endif
      float sw=${sway.toFixed(3)}*max(0.,transformed.y);transformed.x+=sin(uTime*1.7+ip.x*.5+ip.z*.3+transformed.y*.6)*sw;transformed.z+=cos(uTime*1.3+ip.z*.4)*sw*.6;}`:''}
      ${vglsl}`)
    .replace('#include <project_vertex>',`#include <project_vertex>
      {vec4 wp4=vec4(transformed,1.);
      #ifdef USE_INSTANCING
      wp4=instanceMatrix*wp4;
      #endif
      vWP=(modelMatrix*wp4).xyz;}`);
    s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
      varying float vE;varying vec3 vWP;uniform float uFlash,uRimS,uEm,uTime;uniform vec3 uTint,uRim;${NOISE}${o.fdecl||''}`)
    .replace('#include <color_fragment>',`#include <color_fragment>
      diffuseColor.rgb*=uTint;
      ${grain?`{float gn=fbm(vWP.xz*${(o.gs||.6).toFixed(3)})+.5*vn(vWP.xz*${((o.gs||.6)*9).toFixed(3)});diffuseColor.rgb*=1.+${grain.toFixed(3)}*(gn-.72);}`:''}
      ${glsl}`)
    .replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
      totalEmissiveRadiance+=diffuseColor.rgb*vE*uEm;${o.efrag||''}`)
    .replace('#include <opaque_fragment>',`{float fr=pow(1.-saturate(dot(normal,normalize(vViewPosition))),3.);outgoingLight+=uRim*fr*uRimS*(.35+.65*diffuseColor.rgb);}
      outgoingLight=mix(outgoingLight,vec3(1.6),uFlash);
      #include <opaque_fragment>`);
  };
  m.customProgramCacheKey=()=>'v'+[sway,grain,o.gs,inst,glsl,vglsl,o.vdecl,o.fdecl,o.efrag].join('|');
  return m;
}
export function inst(geo,mat,n,{shadow=true,recv=true}={}){const m=new T.InstancedMesh(geo,mat,n);m.castShadow=shadow;m.receiveShadow=recv;m.frustumCulled=false;m.count=0;
  if(mat.userData.u&&!geo.attributes.iPh){}
  return m;}
export function instAnim(geo,mat,n,o){const g=geo.clone();g.setAttribute('iPh',new T.InstancedBufferAttribute(new Float32Array(n*2),2).setUsage(T.DynamicDrawUsage));const m=inst(g,mat,n,o);m.instanceMatrix.setUsage(T.DynamicDrawUsage);return m;}
const D=new T.Object3D();
export function put(m,i,x,y,z,ry=0,s=1,rx=0,rz=0){D.position.set(x,y,z);D.rotation.set(rx,ry,rz,'YXZ');if(typeof s==='number')D.scale.set(s,s,s);else D.scale.set(...s);D.updateMatrix();m.setMatrixAt(i,D.matrix);}
// Terrain from a height function, coloured per vertex
export function terrain(w,d,sx,sz,hf,cf,mat,ox=0,oz=0){const g=new T.PlaneGeometry(w,d,sx,sz);g.rotateX(-Math.PI/2);g.translate(ox,0,oz);const p=g.attributes.position,n=p.count,col=new Float32Array(n*3);
  for(let i=0;i<n;i++)p.setY(i,hf(p.getX(i),p.getZ(i)));g.computeVertexNormals();const nn=g.attributes.normal;
  for(let i=0;i<n;i++){_c.set(cf(p.getX(i),p.getZ(i),p.getY(i),nn.getY(i)));col[i*3]=_c.r;col[i*3+1]=_c.g;col[i*3+2]=_c.b;}
  g.setAttribute('color',new T.BufferAttribute(col,3));g.setAttribute('aE',new T.BufferAttribute(new Float32Array(n),1));g.setAttribute('aL',new T.BufferAttribute(new Float32Array(n*4),4));g.setAttribute('aW',new T.BufferAttribute(new Float32Array(n*4),4));
  const m=new T.Mesh(g,mat||vmat({grain:.3}));m.receiveShadow=true;return m;}
export const mix=(a,b,t)=>'#'+new T.Color(a).lerp(new T.Color(b),t<0?0:t>1?1:t).getHexString();
export function canvasTex(w,h,fn,o={}){const c=document.createElement('canvas');c.width=w;c.height=h;fn(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;if(o.rep){t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(...o.rep);}return t;}
export function sign(text,{w=2,h=.6,bg='#134',fg='#fff',font='700 90px Rubik',px=512,e=0}={}){const t=canvasTex(px,Math.round(px*h/w),(c,W,H)=>{c.fillStyle=bg;c.fillRect(0,0,W,H);c.fillStyle=fg;c.font=font;c.textAlign='center';c.textBaseline='middle';const L=text.split('\n');L.forEach((l,i)=>c.fillText(l,W/2,H*(i+.5)/L.length+4));});
  return new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshStandardMaterial({map:t,emissiveMap:t,emissive:0xffffff,emissiveIntensity:e,roughness:.8,side:T.DoubleSide}));}
