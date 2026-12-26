// Request JB online: Knocked out for a guest, the scenes on both screens once, the host out keeps watching, war marks only where seen.
const {setup,toPh}=require('./harness');(async()=>{const S=await setup({lobby:async H=>H.evaluate(()=>{const L=RealmDebug().NET.lobby;L.set.bosses=false;L.set.bigboss=false;document.querySelectorAll('#l-seats .sc').forEach((e,i)=>{if(i>1&&!L.cfg[i+1].off)RealmDebug().perform&&(L.cfg[i+1].off=true)})})});const {H,Gp,errs}=S;
let fails=0;const ok=(c,m)=>{if(!c){fails++;console.log('FAIL',m)}else console.log('ok',m)};
const wait=(p,f,ms)=>p.waitForFunction(f,null,{timeout:ms||8000}).then(()=>true).catch(()=>false),both=async(f,ms)=>(await Promise.all([H,Gp].map(p=>wait(p,f,ms)))).every(Boolean);
await toPh(S,'Move');await H.waitForTimeout(800);
const n=await H.evaluate(()=>{const G=RealmDebug().G;return [1,2,3,4].filter(k=>!G.off[k]).length});
await H.evaluate(()=>{window.__NOKO=false;const G=RealmDebug().G;G.units.filter(u=>u.owner===2&&u.def==='castle').forEach(u=>u.owner=1);RealmDebug().perform({a:'ready'})});
ok(await both(()=>!!document.querySelector('.momtx.cap')),'both see the capital fall');
if(n>2)ok(await both(()=>!!document.querySelector('.momtx.out')),'both see the kingdom go out');
ok(await H.evaluate(()=>RealmDebug().G.off[2]===true),'the guest is out');
ok(await H.evaluate(()=>{const G=RealmDebug().G;return !G.gold[2]&&G.units.every(u=>u.owner!==2)}),'with nothing left');
ok(await both(()=>!!document.querySelector('.momtx.end'),12000),'then the end scene on both');
ok(await both(()=>!!document.getElementById('polwin'),12000),'and the standings on both');
const lg=await Promise.all([H,Gp].map(p=>p.evaluate(()=>RealmMoments.st.log.join())));ok(lg.every(l=>l==='capital,out,end'),'once each, in order: '+lg.join(' / '));
ok(await Gp.evaluate(()=>/spectat|watch/i.test(document.body.innerText)||RealmDebug().NET.spec===true),'the guest keeps watching');
const er=errs.filter(e=>!/ERR_FAILED/.test(e));ok(!er.length,'no errors '+er.slice(0,3));await S.b.close();console.log(fails?'FAILS '+fails:'PASS');process.exit(fails?1:0)})().catch(e=>{console.log('FAIL',e.stack);process.exit(1)});
