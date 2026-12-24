const D=[[0,-1],[1,0],[0,1],[-1,0]];
export function move(L,st,d){ // st: array of cell or -1 (home). all slide together until blocked. returns {st,gull}
  const {w,h,g}=L,[dx,dy]=D[d];const a=st.slice();const idx=a.map((c,i)=>i).filter(i=>a[i]>=0).sort((p,q)=>{const P=a[p],Q=a[q];return (Q%w-P%w)*dx+((Q/w|0)-(P/w|0))*dy;});let used=new Set(L.used||[]);const bur=st.home?new Set(st.home):new Set();let bad=false;const occ=new Set(a.filter(c=>c>=0));
  for(const i of idx){let c=a[i];occ.delete(c);for(;;){const x=c%w+dx,y=(c/w|0)+dy;if(x<0||y<0||x>=w||y>=h)break;const n=y*w+x,t=g[n];if(t==='#')break;if(occ.has(n))break;if(t==='o'&&bur.has(n))break;c=n;if(t==='g'){bad=true;break;}if(t==='o'){bur.add(n);c=-1;break;}if(t==='~')break;}a[i]=c;if(c>=0)occ.add(c);}
  a.home=[...bur].sort((x,y)=>x-y);a.bad=bad;return a;}
