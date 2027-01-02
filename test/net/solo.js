// a local game for two in one window: openGame(browser, {deck, deck2, w, h, dpr, ph, wait, enh, ctx}) -> page (p.errs = its errors); loads build/
const path=require('path');
exports.openGame=async(b,o)=>{o=o||{};const ctx=await b.newContext(Object.assign({viewport:{width:o.w||1100,height:o.h||760},deviceScaleFactor:o.dpr||1},o.ctx||{}));const p=await ctx.newPage();p.errs=[];
await p.addInitScript(o=>{window.__LOBFAST=true;window.__NOKO=1;if(o.enh===false)window.__NOENH=1},{enh:o.enh});
p.on('pageerror',e=>p.errs.push(e.message));p.on('console',m=>{if(m.type()==='error'&&!/ERR_|Failed to load/.test(m.text()))p.errs.push(m.text().slice(0,400))});
await p.goto('file://'+(o.file||process.env.BUILD||path.join(__dirname,'../../build/realm-map.html')));await p.waitForTimeout(500);await p.evaluate(()=>document.getElementById('m-local').click());await p.waitForTimeout(300);
await p.evaluate(o=>{const D=RealmDebug(),L=D.NET.lobby;for(let k=1;k<=8;k++)L.cfg[k].off=k>2;Object.assign(L.set,{bosses:false,bigboss:false,fog:false,intro:false});L.cfg[1].dk=o.deck||'stone';L.cfg[2].dk=o.deck2||'blood';D.perform({a:'newmap'});for(let k=1;k<=2;k++)L.cfg[k].rd=true;document.getElementById('l-start').click()},{deck:o.deck,deck2:o.deck2});await p.waitForTimeout(900);
await p.evaluate(()=>{const k=document.querySelector('#intro .iskip');k&&k.click()});await p.waitForTimeout(400);
await p.evaluate(o=>{const D=RealmDebug(),PH=RealmSim().PH;for(let i=0;i<8&&PH[D.G.ph]!==(o.ph||'Move');i++)D.perform({a:'next',as:1})},{ph:o.ph});await p.waitForTimeout(o.wait||1500);return p};
