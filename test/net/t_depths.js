// Request IM: online game with Dungeon depths. The guest gets the Leave / Go deeper bar, the host applies the choice.
const {setup}=require('./harness');(async()=>{
const S=await setup({lobby:async(H)=>{await H.evaluate(()=>{const N=window.RealmDebug().NET;N.lobby.set=N.lobby.set||{};N.lobby.set.depths=true})}});
const {H,Gp,errs}=S;let bad=0;const ok=(c,m)=>{if(!c){bad++;console.log('FAIL',m)}else console.log('ok',m)};
ok(await H.evaluate(()=>!!window.RealmDebug().G.dd),'host: Dungeon depths on');
const d=await H.evaluate(()=>{const D=window.RealmDebug(),G=D.G,C=D.cells;const d=C.findIndex(c=>c.dungeon);G.turn=5;
 for(let i=0;i<2;i++)G.units.push({id:G.nid++,def:'fighter',owner:2,at:d,hp:1,left:0});
 G.units.forEach(u=>{if(u.at===d&&u.owner===9)u.dead=true});window.RealmDepths.resolve(d);G.ph=4;
 D.perform({a:'ready'});return d});
await H.waitForTimeout(2500);const t0=Date.now();await Gp.waitForSelector('#ddbar',{timeout:20000}).catch(()=>{});console.log('bar after extra ms',Date.now()-t0);
ok(await Gp.evaluate(()=>!!document.getElementById('ddbar')),'guest sees the choice bar');
ok(await H.evaluate(()=>!document.getElementById('ddbar')),'host does not see the guest\u2019s choice');
const g0=await H.evaluate(()=>window.RealmDebug().G.gold[2]);
await Gp.click('#ddbar [data-dd=leave]');
await H.waitForTimeout(2000);
const r=await H.evaluate(d=>{const G=window.RealmDebug().G;return{gold:G.gold[2],inside:G.units.filter(u=>u.at===d&&!u.dead&&u.owner===2).length,pend:G.dd.s[d].pend||0}},d);
ok(r.gold===g0+4&&r.inside===0&&!r.pend,'guest left with the bank and walked out '+JSON.stringify(r)+' from '+g0);
ok(await Gp.evaluate(()=>!document.getElementById('ddbar')),'guest bar closed');
const e=errs.filter(x=>!/ERR_FAILED/.test(x));ok(!e.length,'no errors '+e.slice(0,4).join('\n'));
await S.b.close();process.exit(bad?1:0)})()
