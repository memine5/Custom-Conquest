const {setup,nextPh}=require('./harness');(async()=>{const S=await setup({lobby:async(H,Gp)=>{
 const pick=async(p,v)=>p.evaluate((v)=>{const s=[...document.querySelectorAll('#lobby select')].filter(x=>!x.id&&!x.disabled&&[...x.options].some(o=>o.value===v));s.forEach(x=>{x.value=v;x.dispatchEvent(new Event('change',{bubbles:true}))});return s.length},v);
 console.log(await pick(Gp,'fate'));await Gp.waitForTimeout(500);console.log(await pick(H,'blood'));await H.waitForTimeout(500)}});const {H,Gp,errs}=S;
const st=async()=>{const h=await H.evaluate(()=>{const G=window.RealmDebug().G;return JSON.stringify({ph:G.ph,t:G.turn,deck:G.cards&&G.cards.deck,hand:G.cards&&[1,2,3,4].map(k=>G.cards.hand[k].length),tr:G.tr&&[1,2,3,4].map(k=>G.tr.hand[k].length)})});const g=await Gp.evaluate(()=>{const G=window.RealmDebug().G;return JSON.stringify({ph:G.ph,hand:G.cards&&[1,2,3,4].map(k=>(G.cards.hand[k]||[]).length),dom:document.querySelectorAll('#handbar .hcard,#handbar .card').length})});return h+' || '+g};
console.log(await st());for(let i=0;i<7;i++){await nextPh(S,1);console.log(await st())}
console.log(errs.filter(e=>!/ERR_FAILED/.test(e)).slice(0,5));await S.b.close()})()
