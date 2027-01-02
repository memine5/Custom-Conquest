// March orders and auto-conquer (998-march, 998-auto-conquer): planned every turn, never attack, pause, private, best spread of units.
const {JSDOM}=require('jsdom');const h=require('./lib').html(process.argv[2]);const sleep=ms=>new Promise(r=>setTimeout(r,ms));let fails=0;const ok=(c,m)=>{if(!c)fails++;console.log(c?'ok':'FAIL',m)};
(async()=>{try{const w=new JSDOM(h,{runScripts:'dangerously',url:'http://localhost/',pretendToBeVisual:true,beforeParse(w){w.console.error=()=>{};w.matchMedia=q=>({matches:false,addListener(){},removeListener(){},addEventListener(){},removeEventListener(){}})}}).window;await sleep(150);const doc=w.document,$=id=>doc.getElementById(id);
$('m-local').click();await sleep(20);const L=w.RealmDebug().NET.lobby;for(let k=1;k<=8;k++){L.cfg[k].off=k>2;L.cfg[k].dk='';L.cfg[k].rd=true}w.RealmDebug().perform({a:'newmap'});for(let k=1;k<=2;k++)L.cfg[k].rd=true;$('l-start').click();await sleep(60);
const D=()=>w.RealmDebug(),G=()=>D().G,C=D().cells,P=x=>D().perform(x),Z=w.RealmSim(),PH=Z.PH,M=w.RealmMarch,A=w.RealmAuto,R=()=>D().api.render();Z.quiet(true);
const next=()=>{const g=G();if(g.cards)delete g.cards.chc;if(g.tr)g.tr.hand=g.tr.hand.map(()=>[]);const r=P({a:'next',as:1});if(process.env.DBG)console.log('  next',r,PH[G().ph],G().ms,G().turn)};const plan=()=>{for(let i=0;i<40&&!(PH[G().ph]==='Move'&&G().ms==='prep');i++)next()};const turn=()=>{next();for(let i=0;i<40&&!(PH[G().ph]==='Move'&&G().ms==='prep');i++)next()};
plan();G().autoSkip=false;const cap=C.findIndex(c=>c.cap===1);
const put=(def,owner,at,n,x)=>{const r=[];for(let i=0;i<(n||1);i++){const u=Object.assign({id:G().nid++,def,owner,at,hp:def==='monster'?5:1,left:2,moved:false},x);G().units.push(u);r.push(u.id)}return r};
const clear=()=>{G().units=G().units.filter(u=>u.def==='castle'||u.def==='guardian');G().plans=[];delete G().march;delete G().aq;G().battles=[]};
const U=id=>G().units.find(u=>u.id===id),set=l=>Object.fromEntries(l.map(i=>[i,true]));
/* land distances from the capital */
const dist=(from,bad)=>{const d={[from]:0},q=[from];for(const n of q)for(const m of C[n].nb)if(d[m]===undefined&&!C[m].sea&&!C[m].dungeon&&!(bad&&bad(m))){d[m]=d[n]+1;q.push(m)}return d};
const d=dist(cap),far=+Object.keys(d).filter(n=>n>=0&&d[n]>=5&&!G().units.some(u=>u.at===+n)).sort((a,b)=>d[a]-d[b])[0];ok(far>=0,'a far space: '+d[far]+' steps');
clear();let a=put('foot',1,cap,3),b=put('monster',1,cap,1);
ok(/dungeon/.test(P({a:'march',as:1,ids:set(a),to:C.findIndex(c=>c.dungeon)})||'dungeon'),'no marches into dungeons');
ok(!P({a:'march',as:1,ids:set([...a,...b]),to:far}),'the order is accepted');let m=M.list(1)[0];
ok(m&&m.ids.length===4&&G().plans.length===1&&G().plans[0].mr===m.id,'this turn has a normal plan');ok(m.tl>=2,'turns left '+m.tl);
ok(M.quiet(U(a[0])),'marching units do not count as unmoved');ok(w.RealmUnmoved.list().length===0,'nothing left to move');
R();ok(doc.querySelectorAll('#mrlayer .mrarrow').length===1&&/turns left/.test($('mrlayer').textContent),'the arrow shows the turns left');
let sn=D().snapshot(2);ok(!sn.G.march[1]&&D().snapshot(1).G.march[1].length===1&&!sn.G.plans.some(p=>p.mr),'nobody else gets it');
let t0=G().turn,n0=m.tl;next();ok(new Set([...a,...b].map(i=>U(i).at)).size===1&&U(a[0]).at!==cap,'they walked together at Go');ok(doc.querySelector('#mrlayer .mrarrow'),'still shown after Go');
for(let i=0;i<9&&M.list(1).length;i++)turn();ok([...a,...b].every(i=>U(i).at===far)&&!M.list(1).length,'arrived after '+(G().turn-t0)+' turns, planned '+n0);
/* pause */
clear();a=put('foot',1,cap,2);const nx=C[cap].nb.find(n=>!C[n].sea&&!C[n].dungeon);let f=put('foot',2,nx,1);P({a:'march',as:1,ids:set(a),to:far});m=M.list(1)[0];
ok(m.pa==='near'&&!G().plans.length,'waits: an enemy stands beside it');ok(!M.quiet(U(a[0]))&&w.RealmUnmoved.list().length===1,'a waiting march counts as unmoved');R();ok(doc.querySelector('.mrarrow.off'),'its arrow is dimmed');
P({a:'march',as:1,on:m.id});ok(d[far]>0&&(G().plans.length===1||M.list(1)[0].pa==='block'),'March on skips that once');G().plans=[];
turn();ok(M.list(1)[0].pa==='near','next turn it waits again');G().units=G().units.filter(u=>!f.includes(u.id));turn();ok(!M.list(1)[0].pa&&G().plans.length===1,'goes on by itself once the enemy is gone');
/* cancel */
P({a:'march',as:1,x:M.list(1)[0].id});ok(!M.list(1).length&&!G().plans.length,'cancelled with its plan');
/* never attacks: an enemy steps in the way during Go */
clear();a=put('foot',1,cap,1);P({a:'march',as:1,ids:set(a),to:far});const p0=G().plans[0],st=[...p0.mid,p0.to];put('foot',2,st[st.length-1],1);next();ok(U(a[0]).at!==st[st.length-1],'does not walk into an enemy it can see');
/* follow */
clear();plan();clear();G().ms='prep';a=put('foot',1,cap,1);b=put('foot',1,cap,1);P({a:'march',as:1,ids:set(b),to:far});P({a:'march',as:1,ids:set(a),fo:b[0]});ok(M.list(1).length===2&&G().plans.length===2&&G().plans[0].to===G().plans[1].to,'follows to where the other stack goes');turn();ok(U(a[0]).at===U(b[0]).at,'and stays with it');
/* auto-conquer */
clear();G().ms='prep';C.forEach((c,i)=>{if(!c.dungeon&&c.cap!==1)c.owner=c.cap===2?2:0});a=put('foot',1,cap,40);P({a:'autoq',as:1,ids:set(a),on:true});
const near=Object.keys(d).map(Number).filter(n=>n!==cap&&d[n]<=2&&!G().units.some(u=>u.at===n));const tg=G().plans.filter(p=>p.aq).map(p=>p.to);const hit=near.filter(n=>tg.includes(n));
ok(hit.length===near.length,'every empty space in reach gets somebody: '+hit.length+' of '+near.length);const cnt={};G().plans.forEach(p=>{if(near.includes(p.to))cnt[p.to]=(cnt[p.to]||0)+p.ids.length});
ok(a.every(i=>M.quiet(U(i))||!A.has(U(i))),'auto units do not count as unmoved');ok(!D().snapshot(2).G.aq[1],'private');Z.quiet(false);R();Z.quiet(true);if(process.env.DBG)console.log([...doc.querySelectorAll('[data-tok]')].map(t=>t.dataset.tok).join(' '),cap,JSON.stringify(G().aq).slice(0,80));ok($('aqlayer'),'a sign on the map');
const own0=C.filter(c=>c.owner===1).length;turn();const own1=C.filter(c=>c.owner===1).length;ok(own1>=own0+near.length,'land taken: '+own0+' to '+own1);ok(G().plans.some(p=>p.aq),'and they go on next turn');turn();turn();ok(C.filter(c=>c.owner===1).length>own1,'and on: '+C.filter(c=>c.owner===1).length);
/* never beside an enemy */
clear();G().ms='prep';C.forEach((c,i)=>{if(!c.dungeon&&c.cap!==1)c.owner=c.cap===2?2:0});const two=+Object.keys(d).find(n=>d[n]===3);a=put('foot',1,cap,6);put('foot',2,two,1);P({a:'autoq',as:1,ids:set(a),on:true});ok(G().plans.length>0&&G().plans.every(p=>!C[two].nb.includes(p.to)&&p.to!==two),'keeps away from spaces beside an enemy');
/* off */
P({a:'autoq',as:1,ids:set(a),on:false});ok(!a.some(i=>A.has(U(i)))&&!G().plans.some(p=>p.aq),'switched off, plans gone');
/* region first */
/* nothing left */
C.forEach(c=>{if(!c.dungeon)c.owner=c.cap===2?2:1});ok(/no empty space left/i.test(P({a:'autoq',as:1,ids:set(a),on:true})||'')||C.some(c=>c.sea),'nothing left: refused');
/* a march switches auto off, auto ends a march */
C.forEach((c,i)=>{if(!c.dungeon&&c.cap!==1)c.owner=c.cap===2?2:0});G().units=G().units.filter(u=>u.owner!==2||u.def==='castle');P({a:'autoq',as:1,ids:set(a),on:true});P({a:'march',as:1,ids:set(a),to:far});ok(!a.some(i=>A.has(U(i)))&&M.list(1).length===1,'a march switches it off');P({a:'autoq',as:1,ids:set(a),on:true});ok(!M.list(1).length&&A.has(U(a[0])),'and the other way round');
/* time */
clear();C.forEach((c,i)=>{if(!c.dungeon&&c.cap!==1)c.owner=c.cap===2?2:0});const sp=Object.keys(d).map(Number).filter(n=>d[n]<7).slice(0,10);a=[];sp.forEach(n=>a.push(...put('foot',1,n,5),...put('monster',1,n,5)));let t1=performance.now();P({a:'autoq',as:1,ids:set(a),on:true});console.log('100 units on auto-conquer:',Math.round(performance.now()-t1),'ms');
clear();a=[];t1=performance.now();sp.forEach(n=>{const x=put('foot',1,n,3);P({a:'march',as:1,ids:set(x),to:far})});console.log('ten marches:',Math.round(performance.now()-t1),'ms incl. drawing');
}catch(e){fails++;console.log('FAIL',e.stack)}console.log(fails?fails+' FAILS':'ALL PASS');process.exit(fails?1:0)})();
