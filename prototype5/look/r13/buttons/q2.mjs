// q2.mjs see|final <dir>
import { createServer } from '/private/tmp/claude-501/s/535169588876/scratchpad/btn.koMt/new/game/node_modules/vite/dist/node/index.js'; import { createRequire } from 'node:module'; import fs from 'node:fs';
const { chromium } = createRequire('/private/tmp/claude-501/s/535169588876/scratchpad/pw/')('playwright'), W='/private/tmp/claude-501/s/535169588876/scratchpad/btn.koMt',D=process.argv[2];fs.mkdirSync(D,{recursive:true});
const s=await createServer({root:W+'/new/game',configFile:W+'/new/game/vite.config.ts',logLevel:'error',cacheDir:W+'/new-cache',server:{port:0,host:'127.0.0.1',hmr:false,watch:null,fs:{strict:false}}});await s.listen();
const b=await chromium.launch({executablePath:'/Users/nicksmacair/Library/Caches/ms-playwright/chromium_headless_shell-1228/chrome-headless-shell-mac-arm64/chrome-headless-shell'}),p=await b.newPage();p.on('pageerror',e=>console.log('ERR',e.stack?.slice(0,500)));
await p.goto(`http://127.0.0.1:${s.httpServer.address().port}/shots.html`);await p.waitForSelector('body[data-ready]',{timeout:60000,state:'attached'});
const put=(f,u)=>fs.writeFileSync(`${D}/${f}.png`,Buffer.from(u.split(',')[1],'base64')),AIM=[294,242,184,28],AW=[151,73,282,114];
put('new-aim-pick',await p.evaluate(a=>window.crop(a),[['fight',AIM],['fight head',AIM],['fight tail',AIM]]));
put('new-names',await p.evaluate(a=>window.crop(a),[['who',[106,94,374,66]],['settings',null,'Rex']]));
put('new-award',await p.evaluate(a=>window.crop(a),[['award dogwolf',AW],['award kiss',AW],['award poacher',AW]]));
const n=await p.evaluate(()=>window.TOAST.end);for(const id of (process.argv[3]||'dogwolf,poacher,ghost').split(','))for(let t=0;t<=n;t++){if(process.argv[4]==='few'&&![3,7,9,11,14,17,24,62].includes(t))continue;put(`toast-${id}-${String(t).padStart(2,'0')}`,await p.evaluate(([i,t])=>window.toast(i,t,2),[id,t]));}
if(process.argv[4]==='few'){const ids=process.argv[3].split(','),q=await b.newPage({viewport:{width:1220,height:100}});await q.setContent('<body style="margin:0;background:#f0f;display:grid;grid-template-columns:600px 600px;gap:6px">'+ids.flatMap((id,i)=>(i?[24]:[3,7,9,11,14,17,24,62]).map(t=>`<img style="display:block" src="data:image/png;base64,${fs.readFileSync(`${D}/toast-${id}-${String(t).padStart(2,'0')}.png`).toString('base64')}">`)).join(''));await q.screenshot({path:D+'/sheet.png',fullPage:true});}
const long=await p.evaluate(()=>0);await b.close();await s.close();process.exit(0);
