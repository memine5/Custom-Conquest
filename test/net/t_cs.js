const {setup,nextPh,toPh,info}=require('./harness');(async()=>{const S=await setup();const {H,Gp,errs}=S;
await toPh(S,'Move');
await H.evaluate(()=>{const D=window.RealmDebug(),G=D.G;const g2=G.units.find(u=>u.owner===2&&u.def==='fighter');const g3=G.units.find(u=>u.owner===3&&u.def==='fighter');G.units.filter(u=>u.owner===1&&u.def==='fighter').forEach((u,i)=>{u.at=i?g3.at:g2.at;u.moved=true});D.perform({a:'allycancel',to:3})});
await H.waitForTimeout(500);
const st=async()=>H.evaluate(()=>{const G=window.RealmDebug().G;return JSON.stringify({ph:G.ph,cs:G.cs,b:(G.battles||[]).map(b=>[b.at,b.done,b.round])})});
const lab=async p=>p.evaluate(()=>[document.getElementById('nextph').textContent,document.querySelector('#phases .ph.on').textContent,document.getElementById('phelp')&&document.getElementById('phelp').textContent].join(' | '));
await nextPh(S,1);console.log(await st(),'\n',await lab(Gp));
console.log('fight err',await Gp.evaluate(()=>window.RealmDebug().perform({a:'fight',at:window.RealmDebug().G.battles[0].at})));
await Gp.screenshot({path:'cs_prep.png'});
for(const p of [H,Gp])await p.evaluate(()=>document.getElementById('nextph').click());
for(let i=0;i<10;i++){await Gp.waitForTimeout(500);await Gp.screenshot({path:'cs_s'+i+'.png'})}
console.log(await st(),'\n',await lab(Gp));
await nextPh(S,1);console.log(await st());
console.log(await H.evaluate(()=>[...document.querySelectorAll('#log li')].slice(0,8).map(l=>l.textContent).join('\n')));
console.log(errs.filter(e=>!/ERR_FAILED/.test(e)).slice(0,5));await S.b.close()})()
