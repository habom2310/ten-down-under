// plays each level to its real end screen with the autopilot on the normal (non-demo) rules
import {launch} from '../chrome.mjs';import path from 'path';import fs from 'fs';
const [,,max,...jobs]=process.argv;const b=await launch(1280,720);
for(const j of jobs){const [id,lv]=j.split(':');const d=fs.readdirSync('games').find(x=>x.startsWith(id));const p=await b.newPage();p.on('pageerror',e=>console.log(id,'[pe]',e.message));
 await p.goto('file://'+path.resolve(`games/${d}/index.html`)+`?cap=1&demo=0&lv=${lv}&seed=3`);await p.waitForFunction('window.__ready');
 const r=await p.evaluate(async max=>{const g=__g,u=g.def.update;g.def.update=function(q,dt){const I=q.in;I.x=I.y=0;I.hit={};I.held={};I.swipe=null;I.tap=null;g.def.demo(q,dt);return u.call(this,q,dt);};const c=g.choose.bind(g);g.choose=(t,o,cb)=>{c(t,o,cb);window.PK=(window.PK||0)+1;setTimeout(()=>{},0);};const t0=performance.now();while(__cap.t<max&&g.state==='play'&&performance.now()-t0<50000){__cap.skip(60);if(g.picking)g.picking(g.def.demoPick?g.def.demoPick(g):0);await 0;}g.render();await new Promise(r=>setTimeout(r,2500));return[g.state,__cap.t|0,document.querySelector('#end h2').textContent,document.querySelector('#end .ln').innerText.replace(/\n/g,' / '),document.querySelector('#end .st').textContent,'picks '+(window.PK||0),localStorage['aus10.'+g.def.id]].join(' | ');},+max);
 console.log(j,r);await p.screenshot({path:`shots/e_${id}_${lv}.jpg`,type:'jpeg',quality:80});await p.close();}
await b.close();
