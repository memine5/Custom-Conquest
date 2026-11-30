const {setup}=require('./harness');(async()=>{let lob={};const S=await setup({lobby:async(H,Gp)=>{await H.waitForTimeout(800);
 for(const [n,p] of [['h',H],['g',Gp]]){lob[n]=await p.evaluate(()=>{const D=window.RealmDebug();const out=[];D.cells.forEach((c,i)=>{if(/^home\d/.test(c.t||'')){const g=c.g;const path=g&&(g.querySelector('path')||g);out.push(c.t+':'+(path?getComputedStyle(path).fill:''))}});return [...new Set(out)].join(' ')+' | cfg '+JSON.stringify(D.NET.lobby&&D.NET.lobby.cfg&&D.NET.lobby.cfg.map(x=>x&&x.col))});await p.screenshot({path:'col_l'+n+'.png'})}}});const {H,Gp}=S;
console.log(lob);
for(const [n,p] of [['h',H],['g',Gp]]){console.log(n,await p.evaluate(()=>{const D=window.RealmDebug();const out=[];D.cells.forEach((c,i)=>{if(/^home\d/.test(c.t||'')){const path=c.g&&(c.g.querySelector('path')||c.g);out.push(c.t+':'+(path?getComputedStyle(path).fill:''))}});return [...new Set(out)].join(' ')}));await p.screenshot({path:'col_g'+n+'.png'})}
await S.b.close()})()
