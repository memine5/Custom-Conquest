// Request JC online: who gets which marks (three players and a watcher).
const {setup}=require('./harness');
(async()=>{const S=await setup({nostart:true});const {H,Gp,ctx,b,errs,code}=S;let bad=0;const ok=(c,m)=>{if(!c)bad++;console.log(c?'ok':'FAIL',m)};
const join=async(name,store,w)=>{const p=await ctx.newPage();p.on('pageerror',e=>errs.push(name+': '+e.message));await p.goto('http://cc.test/');await p.waitForTimeout(300);await p.evaluate(s=>{localStorage.clear();if(s)Object.keys(s).forEach(k=>localStorage.setItem(k,s[k]))},store||null);await p.fill('#m-name',name);await p.fill('#m-code',code);await p.click('#m-join');await p.waitForTimeout(w||1100);return p};
await Gp.close();await H.waitForTimeout(200);await H.evaluate(()=>{const D=RealmDebug(),L=D.NET.lobby;D.NET.conns[2]&&D.NET.conns[2].close();for(let k=1;k<=8;k++)L.cfg[k].off=k>3;L.set.bosses=false;L.set.bigboss=false;L.set.fog=true;D.perform({a:'newmap'})});
const B=await join('Bo');let A=await join('Ann');
for(const p of [H,B,A])await p.evaluate(()=>document.querySelectorAll('#lobby .rdy').forEach(x=>{if(!x.disabled&&!x.hidden)x.click()}));await H.waitForTimeout(400);await H.evaluate(()=>document.getElementById('l-start').click());await H.waitForTimeout(1500);
for(const p of [H,B,A])await p.evaluate(()=>{const k=document.querySelector('#intro .iskip');if(k)k.click()});
const seat=p=>p.evaluate(()=>RealmDebug().NET.seat);ok(await seat(B)===2&&await seat(A)===3,'kingdoms 2 and 3');
const W=await join('Watch',null,1500);await W.evaluate(()=>{const o=document.getElementById('seatpick');if(o){const x=[...o.querySelectorAll('button,.spopt')].find(e=>/watch|spectat/i.test(e.textContent));x&&x.click()}});await W.waitForTimeout(900);ok(await W.evaluate(()=>!!RealmDebug().NET.spec),'a watcher');
// everything the host sends is written down, per player
const tap=()=>H.evaluate(()=>{window.__out=window.__out||[];(RealmDebug().NET.conns||[]).concat(RealmDebug().NET.specs||[]).forEach(c=>{if(!c||c.__tap||!c.send)return;c.__tap=1;const s=c.send.bind(c),q=(RealmDebug().NET.conns||[]).indexOf(c);c.send=m=>{const find=(v,d)=>{if(!v||typeof v!=='object'||d>6)return;if(v.marks)__out.push([q,'map',JSON.stringify(v.marks)]);if(v.t==='marks')__out.push([q,'marks',JSON.stringify(v.v),JSON.stringify(m).length]);for(const k in v)if(typeof v[k]==='object'&&k!=='marks')find(v[k],d+1)};find(m,0);return s(m)}})});await tap();
const out=()=>H.evaluate(()=>window.__out.splice(0)),set=(p,x)=>p.evaluate(x=>RealmMarks.send(x),x),list=p=>p.evaluate(()=>RealmMarks.list().map(q=>q.o+q.k+q.at).sort().join()),w=()=>H.waitForTimeout(250);
const cap=await H.evaluate(()=>[1,2,3].map(k=>RealmDebug().cells.findIndex(c=>c.cap===k))),far=await H.evaluate(()=>RealmDebug().cells.map((c,i)=>i).filter(i=>!RealmDebug().G.units.some(u=>u.at===i)).slice(0,4));
await set(B,{a:'set',at:cap[2],k:'hid'});await w();await set(A,{a:'set',at:far[0],k:'flag'});await set(H,{a:'set',at:far[1],k:'ask'});await w();
ok(await list(B)==='2hid'+cap[2],'Bo sees the own mark: '+await list(B));ok(await list(A)==='3flag'+far[0],'Ann the own mark');ok(await list(H)==='1ask'+far[1],'the host the own mark');ok(await list(W)==='','the watcher none');
await H.evaluate(()=>{RealmDebug().G.gold[1]+=30;RealmDebug().G.gold[2]+=30;RealmDebug().commit?RealmDebug().commit():RealmDebug().perform({a:'log'})});await H.evaluate(()=>RealmDebug().perform({a:'ready'}));await w();
let O=await out();const only=(O,q,s)=>O.filter(o=>o[0]===q).every(o=>Object.keys(JSON.parse(o[2])).every(k=>s.includes(+k)));
ok(O.some(o=>o[1]==='marks')&&O.some(o=>o[1]==='map'),'messages were seen ('+O.length+')');ok(only(O,2,[2])&&only(O,3,[3])&&O.filter(o=>o[0]!==2&&o[0]!==3).every(o=>o[2]==='{}'),'nobody is sent the marks of others');ok(O.every(o=>!/"[uts]":/.test(o[2])),'nor what the host remembers');ok(O.filter(o=>o[3]).every(o=>o[3]<200),'a mark is a tiny message');
await set(W,{a:'set',at:far[2],k:'trap'});await W.evaluate(n=>{const c=RealmDebug().NET.conn;c&&c.send({t:'mark',x:{a:'set',at:n,k:'trap'}})},far[2]);await w();ok(await H.evaluate(n=>!Object.values(RealmDebug().G.marks).some(M=>M.m[n]),far[2]),'a watcher cannot mark');await out();
// an alliance and sharing
const ally=on=>H.evaluate(on=>{const D=RealmDebug();if(on){D.G.gold[1]+=50;RealmMarkTest(1,{a:'allyreq',to:2});RealmMarkTest(2,{a:'allyans',to:1,yes:1})}else D.G.ally=[];D.perform({a:'ready'})},on);
await H.evaluate(()=>{window.RealmMarkTest=(k,it)=>RealmDebug().applyIntent(k,it)});await ally(1);await w();ok(await H.evaluate(()=>(RealmDebug().G.ally||[]).length)===1,'kingdoms 1 and 2 are allied');
ok(await list(H)==='1ask'+far[1]&&await list(B)==='2hid'+cap[2],'allies see nothing until it is shared');O=await out();ok(only(O,2,[2])&&only(O,3,[3]),'and are sent nothing');
await set(B,{a:'on',on:true});await w();const both=['1ask'+far[1],'2hid'+cap[2]].sort().join();ok(await list(H)===both,'the host sees the shared mark of Bo: '+await list(H));ok(await list(A)==='3flag'+far[0],'Ann does not');
await set(H,{a:'on',on:true});await set(H,{a:'set',at:far[3],k:'trap'});await w();ok((await list(B)).split(',').length===3,'Bo sees both of the host, new ones too: '+await list(B));
O=await out();ok(only(O,2,[1,2])&&only(O,3,[3]),'Ann is still sent only the own marks');
await set(H,{a:'on',on:false});await w();ok(await list(B)==='2hid'+cap[2],'sharing off: gone at once');await set(H,{a:'on',on:true});await w();
// rejoining keeps them, and shared ones come back too
const tk=await B.evaluate(k=>({[k]:localStorage.getItem(k)}),'cc-room-'+code);await B.evaluate(()=>RealmDebug().NET.conn.close());await B.waitForTimeout(200);await B.close();const B2=await join('Bo',tk,1800);ok(await seat(B2)===2&&(await list(B2)).split(',').length===3,'rejoining: '+await list(B2));
await tap();await out();await ally(0);await w();await set(H,{a:'set',at:far[0],k:'flag'});await set(H,{a:'set',at:far[0],k:'flag'});await w();ok(await list(H)===['1ask'+far[1],'1trap'+far[3]].sort().join()&&await list(B2)==='2hid'+cap[2],'the alliance ends: gone at once on both sides');
ok(await list(W)==='','the watcher still sees none');O=await out();ok(O.some(o=>o[0]===2)&&only(O,2,[2]),'and nothing is sent any more');
const E=errs.filter(e=>!/Failed to load resource/.test(e));ok(!E.length,'no page errors '+E.slice(0,3));await b.close();console.log(bad?'FAILS '+bad:'PASS');process.exit(bad?1:0)})().catch(e=>{console.log('FAIL',e.stack);process.exit(1)});
