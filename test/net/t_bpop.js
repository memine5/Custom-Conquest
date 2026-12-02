// Declared battle: swords icon in Move (for both players), stays in Combat prep, click opens the small popup with Retreat/Reinforce. No Battles card.
const {setup,nextPh,toPh,info}=require('./harness');(async()=>{const S=await setup();const {H,Gp,errs}=S;let fails=0;const ok=(c,m)=>{if(!c){fails++;console.log('FAIL',m)}else console.log('ok',m)};
await toPh(S,'Move');
await H.evaluate(()=>{const D=window.RealmDebug(),G=D.G;let best=-1,by=1e9;D.cells.forEach((c,i)=>{if(!c.sea&&!c.dungeon&&c.p[1]<by&&!G.units.some(u=>u.at===i)){by=c.p[1];best=i}});
G.units.filter(u=>u.owner===2&&u.def==='fighter').forEach(u=>u.at=best);G.units.filter(u=>u.owner===1&&u.def==='fighter').forEach(u=>{u.at=best;u.moved=true});D.perform({a:'allycancel',to:3})});
const icons=p=>p.evaluate(()=>document.querySelectorAll('#declbat .declic').length);
let n=0;for(let i=0;i<10&&!n;i++){await H.waitForTimeout(300);n=await icons(H)}
ok(n===1,'host sees the swords icon in the Move phase: '+n);
ok(await icons(Gp)===1,'guest sees it too');
await nextPh(S,1);await H.waitForTimeout(800);
ok(await icons(H)===1,'icon stays in Combat prep');
ok(await H.evaluate(()=>!document.getElementById('bsec')&&!document.getElementById('bpop')),'no Battles card or big popup');
await H.evaluate(()=>document.querySelector('#declbat .declic').dispatchEvent(new MouseEvent('click',{bubbles:true})));
await H.waitForTimeout(500);
const t=await H.evaluate(()=>{const b=document.getElementById('rwbar');return b&&!b.hidden?b.textContent:''});
ok(/Battle of/.test(t),'clicking the icon opens the small popup: '+t);
await H.screenshot({path:'decl.png'});
console.log(errs&&errs.length?'ERRS '+errs.slice(0,3).join(' ; '):'no page errors');
await S.b.close();process.exit(fails?1:0)})()
