const {setup}=require('./harness');(async()=>{let L;
const sw=async(p,seat,ix)=>p.evaluate(([seat,ix])=>{const cards=[...document.querySelectorAll('#lobby .seat, #lobby section, #lobby .lcard')].filter(c=>c.querySelectorAll('.sw, button[data-c], .colsw button').length);const c=cards[seat-1];if(!c)return 'nocard '+cards.length;const bs=[...c.querySelectorAll('.sw, button[data-c], .colsw button')];bs[ix]&&bs[ix].click();return bs.length},[seat,ix]);
const S=await setup({lobby:async(H,Gp)=>{await H.waitForTimeout(500);
 console.log(await sw(Gp,2,3));await Gp.waitForTimeout(500);console.log(await sw(H,1,0));await H.waitForTimeout(500);console.log(await sw(H,3,8));await H.waitForTimeout(500);
 L=await H.evaluate(()=>JSON.stringify(window.RealmDebug().NET.lobby.cfg.map(x=>x&&x.col)))+' '+await Gp.evaluate(()=>JSON.stringify(window.RealmDebug().NET.lobby.cfg.map(x=>x&&x.col)))}});
const fc=p=>p.evaluate(()=>{const D=window.RealmDebug();const out={};D.cells.forEach(c=>{const m=/^home(\d)/.exec(c.t||'');if(m&&c.g){const pa=c.g.querySelector('path')||c.g;out[m[1]]=getComputedStyle(pa).fill}});return JSON.stringify(out)+' '+getComputedStyle(document.documentElement).getPropertyValue('--c1')+getComputedStyle(document.documentElement).getPropertyValue('--c2')});
console.log(L,'\nH',await fc(S.H),'\nG',await fc(S.Gp));await S.b.close()})()
