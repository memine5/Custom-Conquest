// Request IW: smaller online updates. The guest's rebuilt state must equal what the host meant to send, always; battles play once; rejoin and resync work.
const {setup,nextPh}=require('./harness');
(async()=>{const S=await setup();let fails=0;const ok=(c,m)=>{if(!c){fails++;console.log('FAIL',m)}else console.log('ok',m)};
const {H,Gp}=S;S.errs.splice(0,S.errs.length,...S.errs.filter(e=>!/ERR_FAILED/.test(e)));
await H.evaluate(()=>{window.__full=0;window.__small=0;
 const N=RealmDebug().NET;const hook=c=>{if(c.__hk)return;c.__hk=1;const s=c.send;c.send=function(d){if(d&&d.t==='state'){window.__small+=JSON.stringify(d).length;const f=RealmDebug().snapshot(c.__seat);window.__full+=JSON.stringify(f).length;delete f.G.mvsnap;d=Object.assign({},d,{__f:JSON.stringify({G:f.G,l:f.logs,o:f.o})})}return s.call(this,d)}};
 window.__hook=()=>N.conns.forEach(c=>c&&hook(c));window.__hook()});
// guest: compare just after unpacking
await Gp.evaluate(()=>{window.__cmp={n:0,bad:0,first:''};const P=RealmPerfNet;const hook=c=>{c.h.data=c.h.data.map(f=>function(m){if(m&&m.t==='state'&&m.__f){const q=JSON.parse(m.__f);const m2=JSON.parse(JSON.stringify(m));const keep=P.mem();let st=null;
   // unpack a copy the way the page does, then let the page do it with its own memory
   try{st=P.unpackWith(m2,keep)}catch(e){}
   window.__cmp.n++;if(!st||JSON.stringify({G:st.G,l:st.logs,o:st.o})!==m.__f){window.__cmp.bad++;if(!window.__cmp.first)window.__cmp.first=st?'differs':'no state'}}return f(m)})};
 window.__hook=()=>hook(RealmDebug().NET.conn);window.__hook()});
// bots play the host's empty seats? two people: walk through the phases with units next to each other and fight
await H.evaluate(()=>{const D=RealmDebug(),G=D.G;const land=D.cells.map((c,i)=>i).filter(i=>!D.cells[i].sea&&!D.cells[i].dungeon&&!D.cells[i].cap);
 for(let q=0;q<3;q++){const at=land[q*9];for(let i=0;i<1;i++){G.units.push({id:70000+q*20+i,def:'fighter',owner:1,at,hp:1,left:0},{id:70010+q*20+i,def:'fighter',owner:2,at,hp:1,left:0})}}D.commit?D.commit():RealmDebug().perform({a:'nothing'})});
for(let i=0;i<220&&await H.evaluate(()=>RealmDebug().G.turn)<3;i++){for(const p of [H,Gp])await p.evaluate(()=>{const b=[...document.querySelectorAll('button')].filter(x=>x.offsetParent&&/^\W*(Fight on|Skip|Stay|Done|Continue)/.test(x.textContent.trim()));if(b[0])b[0].click();const n=document.getElementById('nextph');const D=RealmDebug(),me=D.NET.seat||1;if(n&&!n.disabled&&!(D.G.ready&&D.G.ready[me]))n.click()});await H.waitForTimeout(250)}
await H.waitForTimeout(1500);
let c=await Gp.evaluate(()=>window.__cmp),z=await H.evaluate(()=>({full:window.__full,small:window.__small,st:RealmPerfNet.st,b:(RealmDebug().G.battles||[]).length,t:RealmDebug().G.turn}));
ok(c.n>12&&!c.bad,'the guest sees exactly what the host sent ('+c.n+' updates, '+c.bad+' wrong) '+c.first);
ok(z.st.packed>5&&z.small<z.full,'updates are smaller: '+Math.round(z.small/1024)+' KB instead of '+Math.round(z.full/1024)+' KB, turn '+z.t);
const g0=await Gp.evaluate(()=>RealmPerfNet.st.resync);
await Gp.evaluate(()=>RealmPerfNet.lose());
await H.evaluate(()=>{const G=RealmDebug().G;G.gold[1]++;document.getElementById('nextph').click();document.getElementById('nextph').click()});await H.waitForTimeout(900);
const same=await Promise.all([H,Gp].map(p=>p.evaluate(()=>RealmDebug().G.turn+'|'+RealmDebug().G.ph+'|'+RealmDebug().G.units.length)));
ok(await Gp.evaluate(()=>RealmPerfNet.st.resync)===g0+1,'a page missing a piece asks once for everything');
ok(same[0].split('|').slice(0,2).join()===same[1].split('|').slice(0,2).join(),'and is up to date again '+same);
ok(await Gp.evaluate(()=>!RealmDebug().G.mvsnap),'the undo record stays with the host');
ok(!S.errs.length,'no page errors '+S.errs.slice(0,3).join(' ; '));
console.log(fails?'FAILED '+fails:'ALL OK');await S.b.close();process.exit(fails?1:0)})().catch(e=>{console.log('ERR',e);process.exit(1)});
