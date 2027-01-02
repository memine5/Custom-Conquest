// Request JF: Command arrivals, Walls inside your land, pontoons slow enemy ships only, Stone Road routes, single targets,
// names and colours by deck, fort drawings, Dungeon depths by default.
const {JSDOM}=require('jsdom');
const h=require('./lib').html(process.argv[2]);
let fails=0;const ok=(c,m)=>{if(!c){fails++;console.log('FAIL',m)}else console.log('ok',m)};
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const page=async()=>{const w=new JSDOM(h,{runScripts:'dangerously',url:'http://localhost/',pretendToBeVisual:true}).window;await sleep(150);w.confirm=()=>true;return w};
(async()=>{
{ /* ---- rules, in the sandbox ---- */
const w=await page();w.document.getElementById('m-sand').click();const D=w.RealmDebug(),C=D.cells,P=D.perform,G=()=>w.RealmDebug().G,B=w.RealmBuild,PH=w.RealmSim().PH;
const cap=C.findIndex(c=>c.cap===1),land=n=>!C[n].sea&&!C[n].dungeon;
const spawn=(def,o,at)=>{const u={id:G().nid++,def,owner:o,at,hp:1,left:0};G().units.push(u);return u};
const steps=from=>{const d={[from]:0},q=[from];for(let i=0;i<q.length;i++)C[q[i]].nb.forEach(n=>{if(d[n]===undefined&&!C[n].dungeon){d[n]=d[q[i]]+1;q.push(n)}});return d};
/* Walls: I own the capital and everything within 3 steps */
const d=steps(cap);C.forEach((c,n)=>{if(land(n)&&!c.cap)c.owner=d[n]<=3?1:0});C[cap].owner=1;
G().fx=G().fx||{};G().fx.build={1:1};G().ph=PH.indexOf('Recruit');
const mine=n=>C[n].owner===1||w.RealmSleet&&false;
const SL=w.RealmSleet||w.RealmSalt||{};
const inside=C.map((c,n)=>n).filter(n=>land(n)&&C[n].owner===1&&n!==cap&&C[n].nb.every(x=>!C[x].dungeon&&land(x)&&C[x].owner===1));
const opts=B.opts(1,'wall').map(x=>+x[0]);
ok(opts.length>0&&opts.every(n=>C[n].owner===1),'Walls can only go on spaces you control');
ok(inside.every(n=>opts.includes(n)),'also deep inside your land ('+inside.length+')');
let bad=0;inside.forEach(n=>{B.build(1,'wall',n);const wl=G().fx.iwall.find(x=>x.a===n);if(!wl||wl.ns.length<1||wl.ns.length>3||wl.ns.length>=C[n].nb.length||wl.ns.some(x=>d[x]<d[n]))bad++});
ok(!bad,'inside: 1 to 3 borders, never a loop, none towards the capital');
const edge=opts.find(n=>!inside.includes(n)&&n!==cap&&C[n].nb.some(x=>land(x)&&C[x].owner!==1));
B.build(1,'wall',edge);const we=G().fx.iwall.find(x=>x.a===edge);
ok(C[edge].nb.filter(x=>land(x)&&C[x].owner!==1).every(x=>we.ns.includes(x))&&we.ns.every(x=>C[x].owner!==1),'on the edge: every border with land that is not yours');
ok(B.build(1,'wall',cap)===''&&G().fx.iwall.find(x=>x.a===cap).ns.length<=C[cap].nb.length,'on the capital too');
G().fx.iwall=[];
/* fort drawing */
const fn=inside[0]===undefined?edge:inside[0];B.build(1,'fort',fn);const fo=G().units.find(u=>u.def==='fort'&&u.at===fn);
D.api.render();let art=w.document.querySelector('[data-fort="'+fn+'|1"]');ok(!!art&&!art.querySelector('.lbl'),'a Fortification is a drawing on the map');
fo.hp=1;D.api.render();art=w.document.querySelector('[data-fort="'+fn+'|1"]');ok(art&&/1/.test(art.querySelector('.lbl').textContent),'damaged: shows its HP');
const tk=w.document.querySelector('[data-tok="'+fn+'|1|fort"]');ok(!tk||/opacity:\s*0/.test(tk.getAttribute('style')||''),'its token is not shown');
G().units=G().units.filter(u=>u!==fo);D.api.render();ok(!w.document.querySelector('[data-fort]'),'gone when it falls');
/* roads: over land if that takes 3 moves or fewer, else the shortest way (t334) */
const ld={[cap]:0};for(let q=[cap],i=0;i<q.length;i++)C[q[i]].nb.forEach(x=>{if(ld[x]===undefined&&land(x)){ld[x]=ld[q[i]]+1;q.push(x)}});
let worse=0,tested=0;C.forEach((c,n)=>{if(!land(n)||n===cap||d[n]===undefined||tested>25)return;tested++;const old=C[n].owner;C[n].owner=1;const u=spawn('fort',1,n);G().fx.roads=null;
 if(B.build(1,'road',n)==='')if(G().fx.roads[1].length!==(ld[n]<=3?ld[n]:d[n]))worse++;G().units=G().units.filter(x=>x!==u);C[n].owner=old});
ok(tested>5&&!worse,'every road is as short as the rule allows ('+tested+' tried)');
G().fx.roads=null;
/* pontoons: free for the owner, 1 extra for an enemy; every sea space of a road shows a pontoon under the road */
const sea=C.findIndex((c,n)=>c.sea&&!c.dungeon&&C[n].nb.some(x=>C[x].owner===1)&&C[n].nb.some(x=>C[x].sea&&!C[x].dungeon));
ok(B.build(1,'cause',sea)==='','Pontoon built');const from=C[sea].nb.find(x=>C[x].sea&&!C[x].dungeon);
G().units=G().units.filter(u=>u.def==='castle');G().ph=PH.indexOf('Move');G().gold[1]=G().gold[2]=100;G().sandbox=false;
const go=o=>{const u=spawn('warship',o,from);u.hp=3;u.left=3;P({a:'move',ids:{[u.id]:true},to:sea,as:o});const v=G().units.find(x=>x.id===u.id);const r=[v.at===sea,v.left];G().units=G().units.filter(x=>x.id!==u.id);return r};
const a1=go(1),a2=go(2);ok(a1[0]&&a1[1]===2,'your own ship pays 1 move ('+a1+')');ok(a2[0]&&a2[1]===1,'an enemy ship pays 2 ('+a2+')');G().sandbox=true;
G().fx.roads=G().off.map(()=>[]);G().fx.roads[1]=[[sea,C[sea].nb.find(land)]];D.api.render();
const pl=w.document.getElementById('ponlayer'),rl=w.document.getElementById('roadlayer');
ok(pl&&pl.querySelectorAll('[data-pon]').length===1&&!!(pl.compareDocumentPosition(rl)&4),'the pontoon is drawn under the road');
G().fx.wsea=[];D.api.render();ok(!!w.document.querySelector('[data-pon="'+sea+'"]'),"the road's own pontoon stays when the older one ends");
}
{ /* ---- Command: go to a space ---- */
const w=await page();w.document.getElementById('m-sand').click();const D=w.RealmDebug(),C=D.cells,P=D.perform,G=()=>w.RealmDebug().G,PH=w.RealmSim().PH,Be=w.RealmBeast;
const land=n=>!C[n].sea&&!C[n].dungeon;G().units=G().units.filter(u=>u.def==='castle'&&u.owner===1);
let S;C.some((c,a)=>{if(!land(a)||c.cap)return false;const b=c.nb.find(x=>land(x)&&!C[x].cap);if(b===undefined)return false;const e=C[b].nb.find(x=>land(x)&&!C[x].cap&&x!==a&&!c.nb.includes(x));if(e===undefined)return false;S=[a,b,e];return true});
const g=Be.spawn?Be.allies(1):[];const u={id:G().nid++,def:'guardian',owner:1,ag:1,at:S[0],hp:1,dice:6,full:6,left:2};G().units.push(u);
const f={id:G().nid++,def:'foot',owner:2,at:S[2],hp:1,left:0};G().units.push(f);
u.ord={t:'go',at:S[1]};Be.moveAll();const v=()=>G().units.find(x=>x.id===u.id);
ok(!v().ord&&v().at===S[2],'arrives with 1 step left and hunts on with it');
ok(v().mv&&v().mv.r&&v().mv.r.length===3,'one walk of two steps on the map');
v().at=S[0];v().ord={t:'def',at:S[0]};G().units=G().units.filter(x=>x.id!==f.id);Be.moveAll();ok(v().at===S[0]&&!!v().ord,'Defend stays');
}
{ /* ---- lobby names and colours ---- */
const w=await page();w.document.getElementById('m-local').click();await sleep(20);const D=w.RealmDebug(),L=()=>w.RealmDebug().NET.lobby,DD=w.RealmDeckDefaults,pal=DD.pal();
const set=(k,p)=>DD.set(k,p);
const col=dk=>pal.findIndex(x=>x.dk===dk);
ok(L().set.depths===true,'Dungeon depths is on by default');
L().cfg[1].knm=false;L().cfg[1].colm=false;
set(1,{dk:'beast'});ok(L().cfg[1].kn===DD.names.beast&&L().cfg[1].col===col('beast'),'deck picked: its name and colour');
set(2,{dk:'beast'});ok(L().cfg[2].kn===DD.names.beast+' II'&&L().cfg[2].col!==col('beast'),'the same deck again: "II", and the colour stays');
set(1,{kn:'My Realm'});set(1,{dk:'pact'});ok(L().cfg[1].kn==='My Realm'&&L().cfg[1].col===col('pact'),'a typed name stays');
set(1,{kn:''});ok(L().cfg[1].kn===DD.names.pact,'an empty name follows the deck again');
const fr=pal.findIndex((x,i)=>!x.x&&![1,2,3,4].some(k=>L().cfg[k].col===i));set(1,{col:fr});set(1,{dk:'chord'});ok(L().cfg[1].col===fr&&L().cfg[1].kn===DD.names.chord,'a picked colour stays');
set(3,{dk:'none'});ok(L().cfg[3].kn===DD.names[DD.deck(3)],'No deck: the default name of the seat');
set(4,{bot:'easy'});ok(/^Bot /.test(L().cfg[4].kn),'a bot has its bot name in the lobby');set(4,{bot:''});ok(!/^Bot /.test(L().cfg[4].kn),'a person again: name of the deck');
set(4,{bot:'easy'});const cfg=L().cfg;[1,2,3].forEach(k=>set(k,{rd:true}));w.document.getElementById('l-start').click();await sleep(60);
const G=w.RealmDebug().G;ok(G&&!w.RealmDebug().NET.lobby,'the game starts');
ok(!/^Bot /.test(cfg[4].kn)&&cfg[4].kn.indexOf(DD.names[cfg[4].dk])===0,'the bot plays as '+cfg[4].kn);
}
{ /* ---- single targets ---- */
const w=await page();w.document.getElementById('m-sand').click();const D=w.RealmDebug(),C=D.cells,G=()=>w.RealmDebug().G,A=w.RealmAutoPick,PH=w.RealmSim().PH;
const cap=C.findIndex(c=>c.cap===1),land=n=>!C[n].sea&&!C[n].dungeon;
C.forEach((c,n)=>{if(!c.cap)c.owner=0});G().units=G().units.filter(u=>u.def==='castle');
const press=(id,ph)=>{G().ph=PH.indexOf(ph);G().cards.hand[1]=[id];D.api.render();const c=w.document.querySelector('#handbar .hcard[data-key="h:0"]');const b=c&&c.querySelector('.hb button, button');if(b)b.click();return !!b};
/* a card with one step */
press('stone-stonemasons','Recruit');
const f=G().fx||{};
/* Radiant-like: find real cards that need one space and have exactly one */
const SP=w.RealmCardTargets;let one=0,left=0,many=0,wrong=[];
SP.all().forEach(id=>{const c=w.RealmCards.get().cards.find(x=>x.id===id);if(!c||!c.phase||!PH.includes(c.phase))return;const z=(()=>{G().ph=PH.indexOf(c.phase);return SP.spaces(id)})();SP.st.memo={};
 if(!z.length)return;const before=(G().cards.disc[1]||[]).length;press(id,c.phase);const st=A.st();
 if(z.length===1){one++;if(st&&st.pick&&Object.keys(st.p).length===0)wrong.push(id)}else{many++;if(!st&&(G().cards.disc[1]||[]).length>before)wrong.push(id+' played itself')}
 const cn=[...w.document.querySelectorAll('#cd-fx button')].find(b=>b.textContent==='Cancel');if(A.st()&&cn)cn.click();
 G().units=G().units.filter(u=>u.def==='castle');});
ok(one>3&&!wrong.length,'one possible space is filled in ('+one+' cards), several are asked ('+many+') '+wrong.slice(0,6).join(', '));
}
console.log(fails?fails+' FAILED':'ALL PASS');process.exit(fails?1:0)})().catch(e=>{console.log('FAIL',e.stack);process.exit(1)});
