const {setup,toPh}=require('./harness');(async()=>{const S=await setup({lobby:async(H,Gp)=>{const pick=async(p,v)=>p.evaluate((v)=>{const s=[...document.querySelectorAll('#lobby select')].filter(x=>!x.id&&!x.disabled&&[...x.options].some(o=>o.value===v));s.forEach(x=>{x.value=v;x.dispatchEvent(new Event('change',{bubbles:true}))})},v);await pick(Gp,'forge');await Gp.waitForTimeout(400)}});const {H,Gp,errs}=S;
await toPh(S,'Draw');
await H.evaluate(()=>{const D=window.RealmDebug();D.G.cards.hand[2].push('forge-master-s-order');D.perform({a:'allycancel',to:3})});await Gp.waitForTimeout(700);
const top=await H.evaluate(()=>{const T=window.RealmDebug().G.tr;return T.pile.slice(-5).reverse().map(e=>JSON.stringify(e))});console.log('top5',top);
await Gp.evaluate(()=>{const c=[...document.querySelectorAll('#handbar .hcard')].find(d=>/Master/.test(d.textContent));[...c.querySelectorAll('button')].find(b=>/Play/.test(b.textContent)).click()});await Gp.waitForTimeout(500);
await Gp.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(b=>b.offsetParent&&b.textContent.trim()==='Confirm');b&&b.click()});await Gp.waitForTimeout(1500);
console.log(await Gp.evaluate(()=>{const b=document.getElementById('pickbar');return b?b.textContent:'nobar'}),'| host sees bar:',await H.evaluate(()=>!!document.getElementById('pickbar')),'| host mso of guest hidden?',await Gp.evaluate(()=>JSON.stringify(window.RealmDebug().G.cards.mso)));
await Gp.screenshot({path:'mso.png'});
await Gp.evaluate(()=>{const b=document.querySelectorAll('#pickbar .pkcard button')[2];b&&b.click()});await Gp.waitForTimeout(800);
console.log(await H.evaluate(()=>{const G=window.RealmDebug().G;return JSON.stringify({hand:G.tr.hand[2],top:G.tr.pile.slice(-4).reverse(),gold:G.gold[2]})}),await Gp.evaluate(()=>!!document.getElementById('pickbar')));
console.log(errs.filter(e=>!/ERR_FAILED/.test(e)).slice(0,5));await S.b.close()})()
