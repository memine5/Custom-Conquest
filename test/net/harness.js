const {chromium}=require('playwright');
const SCR=require('path').resolve(__dirname,'../..')+'/';
async function setup(opts){opts=opts||{};const b=await chromium.launch(process.env.PW_CHROMIUM?{executablePath:process.env.PW_CHROMIUM}:{});const ctx=await b.newContext(Object.assign({viewport:{width:1400,height:900}},opts.ctx||{}));
 if(process.env.DECKLOOK)await ctx.addInitScript(()=>{window.__DECK=1});
 if(process.env.SCENE)await ctx.addInitScript(()=>{window.__SCENE=1});
 if(process.env.ENH)await ctx.addInitScript(()=>{window.__ENH=1});
 await ctx.addInitScript(()=>{window.__LOBFAST=true;window.__LOGNOW=true;window.__NOKO=!window.__KO;window.__NOENH=!window.__ENH;window.__NODECK=!window.__DECK;window.__NOSCENE=!window.__SCENE});
 await ctx.route('**/fonts.googleapis.com/**',r=>r.abort());
 await ctx.route('**/unpkg.com/**',r=>r.fulfill({path:SCR+'test/net/fakepeer.js',contentType:'text/javascript'}));
 await ctx.route('http://cc.test/**',r=>r.fulfill({path:opts.file||SCR+'dist/index.html',contentType:'text/html'}));
 const errs=[];const mk=async(n)=>{const p=await ctx.newPage();p.on('pageerror',e=>errs.push(n+': '+e.message));p.on('console',m=>{if(m.type()==='error')errs.push(n+' console: '+m.text().slice(0,300))});await p.goto('http://cc.test/');await p.waitForTimeout(600);return p};
 const H=await mk('host'),Gp=await mk('guest');
 await H.click('#m-host');await H.waitForTimeout(600);
 const code=await H.evaluate(()=>window.RealmDebug().NET.code);
 await Gp.fill('#m-code',code);await Gp.click('#m-join');await Gp.waitForTimeout(1200);
 if(opts.lobby)await opts.lobby(H,Gp);
 if(opts.nostart)return {b,ctx,H,Gp,errs,code};
 // start: host readies everyone
 await H.evaluate(()=>{document.querySelectorAll('#lobby .rdy').forEach(b=>b.click())});await Gp.evaluate(()=>{document.querySelectorAll('#lobby .rdy').forEach(b=>{if(!b.disabled)b.click()})});await H.waitForTimeout(400);
 await H.evaluate(()=>{const s=document.getElementById('l-start');s&&s.click()});await H.waitForTimeout(1500);
 for(const p of [H,Gp])await p.evaluate(()=>{const k=document.querySelector('#intro .iskip');if(k)k.click()});await H.waitForTimeout(500);
 return {b,ctx,H,Gp,errs,code}}
module.exports={setup};
async function nextPh(S,n){n=n||1;for(let i=0;i<n;i++){const ph0=await S.H.evaluate(()=>window.RealmDebug().G.ph+'|'+window.RealmDebug().G.turn);for(const p of [S.H,S.Gp])await p.evaluate(()=>{const b=document.getElementById('nextph');if(b&&!/Waiting/.test(b.textContent))b.click()});
 for(let t=0;t<40;t++){await S.H.waitForTimeout(150);const ph=await S.H.evaluate(()=>window.RealmDebug().G.ph+'|'+window.RealmDebug().G.turn);if(ph!==ph0)break}await S.H.waitForTimeout(500)}}
async function info(p){return p.evaluate(()=>{const D=window.RealmDebug(),G=D.G,S=window.RealmSim();return{ph:S.PH[G.ph],turn:G.turn,acting:typeof acting!=='undefined'?acting:null}})}
module.exports.nextPh=nextPh;module.exports.info=info;
async function toPh(S,name,max){for(let i=0;i<(max||12);i++){const f=await info(S.H);if(f.ph===name){if(name==='Move'&&await S.H.evaluate(()=>window.RealmDebug().G.ms==='prep'))await nextPh(S,1);return info(S.H)}await nextPh(S,1)}return info(S.H)}
module.exports.toPh=toPh;
