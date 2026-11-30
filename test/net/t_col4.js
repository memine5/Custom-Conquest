const {setup}=require('./harness');(async()=>{let L;
const S=await setup({lobby:async(H,Gp)=>{await H.waitForTimeout(500);L=await H.evaluate(()=>{const s=window.RealmSim();return JSON.stringify(window.RealmDebug().NET.lobby.cfg.map(x=>x&&x.col))})}});
const r=await S.H.evaluate(()=>{const g=window.RealmDebug().G;return JSON.stringify({fac:g.fac||g.F||null})});
console.log(L,r);
for(const p of [S.H,S.Gp])console.log(await p.evaluate(()=>{const cs=getComputedStyle(document.documentElement);return [1,2,3,4].map(k=>cs.getPropertyValue('--c'+k)).join(' ')}));
await S.b.close()})()
