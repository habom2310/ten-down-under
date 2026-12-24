// node tools/cap.mjs <out dir> <game> <query> <pre-seconds> <seconds> [w h] : deterministic 30fps capture of a shot
import {launch} from '../chrome.mjs';import fs from 'fs';
const [,,out,id,q,pre,sec,w=1920,h=1080]=process.argv;const d=fs.readdirSync('games').find(x=>x.startsWith(id));fs.mkdirSync(out,{recursive:true});
const b=await launch(+w,+h);const p=await b.newPage();p.on('pageerror',e=>console.log(id,'[pe]',e.message));
await p.goto(`file://${process.cwd()}/games/${d}/index.html?cap=1&demo=1&${q}`);await p.waitForFunction('window.__ready');
await p.evaluate(async s=>{const n=Math.round(s*60);for(let i=0;i<n;i+=30){__cap.skip(Math.min(30,n-i));__cap.step(1);await new Promise(r=>setTimeout(r,0));}__cap.log.length=0;window.T0=__cap.t;},+pre);
const n=Math.round(sec*30),t0=Date.now();const c=await p.createCDPSession();
for(let i=0;i<n;i++){const f=`${out}/${String(i).padStart(4,'0')}.jpg`;await p.evaluate(()=>__cap.step(2));const s=await c.send('Page.captureScreenshot',{format:'jpeg',quality:94,captureBeyondViewport:false});fs.writeFileSync(f,Buffer.from(s.data,'base64'));}
fs.writeFileSync(out+'/log.json',JSON.stringify(await p.evaluate(()=>__cap.log.map(e=>[e[0]-T0,...e.slice(1)]))));console.log(out,n,'frames',((Date.now()-t0)/n)|0,'ms/frame');await b.close();
