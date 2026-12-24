// Builds the front page (index.html) from games.json and the map outline.
import fs from 'fs';const G=JSON.parse(fs.readFileSync('games.json','utf8')),AUS=JSON.parse(fs.readFileSync('promo/aus.json','utf8'));
const LL={'01':[151.2,-33.9],'02':[145.2,-38.5],'03':[149.1,-35.3],'04':[118.6,-31.1],'05':[134.75,-29],'06':[151.2,-33.9],'07':[145.4,-16.2],'08':[147.2,-36.9],'09':[147.6,-19.3],'10':[130.84,-12.46]};
const COL={'01':'#ffd23f','02':'#ffc46b','03':'#ff9ec4','04':'#ffbf3f','05':'#63e6ff','06':'#ffd23f','07':'#a5f05a','08':'#ffd9a0','09':'#8ff0e0','10':'#ffcf2f'};
const P=([lo,la])=>[((lo-133.8)*.891*20+420),(-(la+27.2)*20+370)].map(v=>+v.toFixed(1));const path=AUS.map(r=>'M'+r.map(p=>P(p).join(' ')).join('L')+'Z').join('');
const NUDGE={'06':[30,-26],'01':[30,14],'03':[-26,-14],'08':[-30,12],'02':[0,8]};
const pins=G.map((g,i)=>{const id=g.dir.slice(0,2),q=P(LL[id]),n=NUDGE[id]||[0,0];return `<a href="games/${g.dir}/index.html" aria-label="Play ${g.title}, ${g.place}"><g class="pin" style="--c:${COL[id]};--d:${(.3+i*.07).toFixed(2)}s">${n[0]||n[1]?`<path d="M${q[0]} ${q[1]}L${q[0]+n[0]} ${q[1]+n[1]}" class="ld"/><circle cx="${q[0]}" cy="${q[1]}" r="3.5" class="dt"/>`:''}<circle cx="${q[0]+n[0]}" cy="${q[1]+n[1]}" r="15"/><text x="${q[0]+n[0]}" y="${q[1]+n[1]+5}">${i+1}</text></g></a>`;}).join('');
const fonts=[...new Map(G.map(g=>[g.font,g.fw||400])).entries()].map(([f,w])=>`@font-face{font-family:"${f}";src:url(assets/fonts/${f}-${w}.woff2) format("woff2");font-weight:${w};font-display:swap}`).join('')+[500,700].map(w=>`@font-face{font-family:Rubik;src:url(assets/fonts/rubik-${w}.woff2) format("woff2");font-weight:${w};font-display:swap}`).join('');
const cards=G.map((g,i)=>{const id=g.dir.slice(0,2);return `<li><a class="card" href="games/${g.dir}/index.html" style="--c:${COL[id]}"><img src="media/shots/${g.dir}.jpg" width="960" height="540" alt="${g.title} in play" loading="${i<2?'eager':'lazy'}"><span class="n">${i+1}</span><span class="b"><span class="t" style="font-family:'${g.font}';font-weight:${g.fw||400}">${g.title}</span><span class="d">${g.desc}</span><span class="m"><b>${g.genre}</b> ${g.place}, ${g.state}</span></span></a></li>`;}).join('\n');
fs.writeFileSync('index.html',`<!DOCTYPE html>
<html lang="en-AU"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><title>Ten Down Under</title><meta name="description" content="Ten browser games set in real Australian places and events."><meta name="theme-color" content="#0b0f2a"><style>${fonts}
*{box-sizing:border-box}html{background:#0b0f2a;color-scheme:dark}body{margin:0;color:#fff3dc;font:500 17px/1.5 Rubik,system-ui,sans-serif;background:linear-gradient(#0b0f2a,#241a3f 900px,#2c1a3a 60%,#6b2a33 92%,#a84829)}
main,header,footer{max-width:1240px;margin:0 auto;padding:0 max(20px,env(safe-area-inset-right)) 0 max(20px,env(safe-area-inset-left))}
header{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.05fr);gap:24px 48px;align-items:center;padding-top:44px;padding-bottom:44px}
h1{font:400 clamp(46px,7.4vw,98px)/.98 "dela-gothic-one",sans-serif;margin:0 0 20px;text-wrap:balance}h1 em{font-style:normal;color:#ff9a3c;display:block}
header p{margin:0 0 26px;max-width:34ch;font-size:clamp(18px,1.6vw,21px)}
.go{display:inline-block;background:#ff9a3c;color:#1c0f22;font-weight:700;text-decoration:none;padding:14px 26px;border-radius:999px;font-size:18px}.go:hover{background:#ffb765}
svg{width:100%;height:auto;display:block;overflow:visible}.land{fill:url(#g);stroke:#ffb765;stroke-width:2.2;stroke-linejoin:round}
.pin{cursor:pointer}.pin circle{fill:var(--c);stroke:#1a1230;stroke-width:2.5}.pin .dt{stroke-width:1.5}@media(max-width:760px){.pin circle:not(.dt){r:21px}.pin text{font-size:20px}}.pin .ld{stroke:#fff3dc;stroke-width:2}.pin text{font:700 15px Rubik,sans-serif;text-anchor:middle;fill:#1a1230}svg a:hover circle,svg a:focus-visible circle{fill:#fff}svg a:focus{outline:none}
@media (prefers-reduced-motion:no-preference){.pin{animation:in .5s var(--d) backwards cubic-bezier(.2,1.6,.4,1)}@keyframes in{from{opacity:0;transform:translateY(-26px)}}.card img{transition:transform .5s cubic-bezier(.2,.8,.2,1)}.card:hover img{transform:scale(1.045)}}
video{width:100%;aspect-ratio:16/9;border-radius:18px;background:#000;display:block;margin-bottom:56px}
h2{font:400 clamp(28px,3.4vw,44px)/1.1 "dela-gothic-one",sans-serif;margin:0 0 22px}
ul{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:24px}
.card{position:relative;display:block;border-radius:18px;overflow:hidden;color:#fff;text-decoration:none;aspect-ratio:16/10.4;background:#120d24;isolation:isolate}
.card img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}.card:after{content:"";position:absolute;inset:0;background:linear-gradient(transparent 34%,rgba(12,8,28,.62) 62%,rgba(12,8,28,.94))}
.card:focus-visible,.go:focus-visible{outline:4px solid #fff;outline-offset:3px}
.n{position:absolute;z-index:1;top:16px;left:16px;width:36px;height:36px;border-radius:50%;background:var(--c);color:#1a1230;font-weight:700;display:grid;place-items:center}
.b{position:absolute;z-index:1;left:22px;right:22px;bottom:18px;display:grid;gap:5px}.t{font-size:clamp(28px,3.1vw,42px);line-height:1.05;color:var(--c)}.d{font-size:17px;line-height:1.35}.m{font-size:15px;color:#f3e6d4}.m b{color:#fff;margin-right:8px}
footer{padding-top:44px;padding-bottom:48px;font-size:15px}footer p{margin:0 0 6px;max-width:70ch}
@media(max-width:760px){header{grid-template-columns:1fr;padding-top:30px;padding-bottom:32px;gap:20px}ul{grid-template-columns:1fr;gap:18px}.card{aspect-ratio:16/11.5}video{margin-bottom:42px;border-radius:12px}}
</style></head><body>
<header><div><h1>Ten Down <em>Under</em></h1><p>Ten games, each set in a real Australian place at a real Australian moment. They run in your browser, on a phone or a computer.</p><a class="go" href="#games">Pick a game</a></div>
<svg viewBox="44 10 716 730" role="group" aria-label="Map of Australia with a pin for each game"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#e0793a"/><stop offset=".5" stop-color="#b8452b"/><stop offset="1" stop-color="#6d2338"/></linearGradient></defs><path class="land" d="${path}"/>${pins}</svg></header>
<main><video controls playsinline preload="metadata" poster="media/poster.jpg" src="media/ten-down-under.mp4"></video>
<h2 id="games">The games</h2><ul>
${cards}
</ul></main>
<footer><p>Every state gets a visit, and so do the ACT and the Northern Territory. The art, sound and music are generated by the games themselves.</p><p>If you visit the real places, watch the penguins, the moths and the reef from a respectful distance.</p></footer>
</body></html>`);console.log('hub ok');
