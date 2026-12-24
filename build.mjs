import {build} from 'esbuild';import fs from 'fs';import path from 'path';
export const GAMES=JSON.parse(fs.readFileSync('games.json','utf8'));
const only=process.argv.slice(2);
const b64=(p)=>fs.readFileSync(p).toString('base64');
const f=(pkg,w,s='normal')=>{const base=`node_modules/@fontsource/${pkg}/files/${pkg}-latin-${w}-${s}.woff2`;return b64(base);};
const lic=n=>fs.readFileSync(`licenses/${n}.txt`,'utf8').replace(/--+/g,m=>'='.repeat(m.length)).trim();
const ofl=n=>lic(n+'-OFL').split('\n').find(l=>/^Copyright/i.test(l)).trim();
const notice=g=>`This file includes three.js:\n\n${lic('three-MIT')}\n\nIt also includes these fonts, under the SIL Open Font License 1.1 (https://openfontlicense.org):\n${[...new Set([g.font,'rubik'])].map(ofl).join('\n')}`;
for(const g of GAMES){ if(only.length&&!only.some(o=>g.dir.includes(o)))continue;
  const src=`src/games/${g.dir}/main.js`; if(!fs.existsSync(src)){console.log('missing',g.dir);continue;}
  const r=await build({entryPoints:[src],bundle:true,minify:true,write:false,format:'iife',target:'es2021',loader:{'.css':'text'},legalComments:'none',logLevel:'warning'});
  const js=r.outputFiles[0].text.replace(/<\/script/g,'<\\/script');
  const fonts=`@font-face{font-family:Disp;src:url(data:font/woff2;base64,${f(g.font,g.fw||400)}) format("woff2");font-weight:100 900}`+[400,500,700].map(w=>`@font-face{font-family:Rubik;src:url(data:font/woff2;base64,${f('rubik',w)}) format("woff2");font-weight:${w}}`).join('');
  const html=`<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,viewport-fit=cover"><meta name="mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-capable" content="yes"><meta name="theme-color" content="#000"><meta name="description" content="${g.desc}"><title>${g.title}</title><style>${fonts}</style></head><body>
<!-- ${g.title}. Built from src/games/${g.dir}.
${notice(g)} -->
<script>${js}</script></body></html>`;
  fs.mkdirSync(`games/${g.dir}`,{recursive:true});fs.writeFileSync(`games/${g.dir}/index.html`,html);console.log(g.dir,(html.length/1024|0)+'KB');}
