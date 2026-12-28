// Rule presets online (Request JT): the guest sees the mode and its list, boss points, the win line and the end screen.
const {setup}=require('./harness');
(async()=>{let bad=0;const ok=(c,m)=>{if(!c)bad++;console.log(c?'ok':'FAIL',m)};
const see=p=>p.evaluate(()=>({n:document.getElementById('lm-sel').selectedOptions[0].textContent,l:[...document.querySelectorAll('#lm-diff span')].map(x=>x.textContent),dis:document.getElementById('lm-sel').disabled,bk:document.getElementById('lm-back').hidden,m:RealmDebug().cells.map(c=>c.sea?0:1).join('')}));
const S=await setup({lobby:async(H,B)=>{
 await B.evaluate(()=>{const b=[...document.querySelectorAll('#lobby .rdy')].find(x=>!x.disabled&&!x.hidden);b.click()});await H.waitForTimeout(400);
 ok(await H.evaluate(()=>RealmDebug().NET.lobby.cfg[2].rd),'the guest has locked in');
 await H.selectOption('#lm-sel','bossrush');await H.waitForTimeout(1200);
 ok(!await H.evaluate(()=>RealmDebug().NET.lobby.cfg[2].rd),'a new mode unlocks the guest');
 let h=await see(H),g=await see(B);ok(g.n==='Boss rush'&&g.l.join()===h.l.join()&&g.l.some(x=>/Boss race \(12 turns\)/.test(x)),'the guest sees the mode and its list: '+g.l.join(' / '));ok(g.m===h.m,'and the same map');ok(g.dis&&g.bk,'but can not change it');
 await H.evaluate(()=>{const e=document.getElementById('ls-fog');e.checked=true;e.dispatchEvent(new Event('change'))});await H.waitForTimeout(500);
 g=await see(B);ok(g.n==='Boss rush (changed)'&&g.l.includes('Fog of war')&&g.bk,'the guest sees that it was changed');await H.click('#lm-back');await H.waitForTimeout(1000);g=await see(B);h=await see(H);ok(g.n==='Boss rush'&&g.m===h.m,'and put back');
 await H.selectOption('#lm-sel','skill');await H.waitForTimeout(900);ok(await B.evaluate(()=>!RealmDebug().cells.some(c=>c.dungeon)),'no dungeons on the guest’s map');await H.selectOption('#lm-sel','bossrush');await H.waitForTimeout(900);
}});const {H,Gp:B,b,errs}=S;
ok(await B.evaluate(()=>RealmDebug().G.win.m.race===12&&/Boss points: you 0/.test(document.getElementById('winbar').textContent)),'the race is in the win line');
await H.evaluate(()=>{const G=RealmDebug().G,l=G.bs.lairs.find(l=>l.big);RealmRace.point(1,l,0);RealmRace.point(2,{},0);G.gold[1]=50;RealmCr.sync()});await H.waitForTimeout(700);
const wb=await B.evaluate(()=>document.getElementById('winbar').textContent);ok(/you 1 \(leader .+ 2\)/.test(wb),'points on the guest: '+wb);
await H.evaluate(()=>{RealmRace.end([1,2]);RealmCr.sync()});await H.waitForTimeout(9000);
for(const [n,p] of [['host',H],['guest',B]]){const t=await p.evaluate(()=>{const o=RealmDebug().G.win.over;return {w:o&&o.w,t:[...document.querySelectorAll('table')].map(x=>x.innerText).find(x=>/Boss points/i.test(x))||''}});ok(t.w===1&&/boss points/i.test(t.t),n+' sees the end table: '+t.t.replace(/\s+/g,' ').slice(0,160))}
if(process.env.SHOTS)await B.screenshot({path:process.env.SHOTS+'/presets_end.png'});
const E=errs.filter(e=>!/Failed to load resource|ERR_/.test(e));ok(!E.length,'no page errors '+E.slice(0,3));await b.close();console.log(bad?'FAILS '+bad:'PASS');process.exit(bad?1:0)})().catch(e=>{console.log('FAIL',e.stack);process.exit(1)});
