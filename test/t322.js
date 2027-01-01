// Request KC: cardboard copies and masks with figures: who sees what, on this screen and in what is sent to others; the round tokens keep hat and badge
delete process.env.ENH;/* it looks at both */
const {JSDOM}=require('jsdom');const lib=require('./lib');
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
let fails=0;const ok=(c,m)=>{if(!c){fails++;console.log('FAIL',m)}else console.log('ok',m)};
const errs=[];
const page=async enh=>{const w=new JSDOM(lib.html(process.argv[2],{enh}),{runScripts:'dangerously',url:'http://localhost/',pretendToBeVisual:true,beforeParse(w){w.matchMedia=q=>({matches:false,media:q,addEventListener(){},addListener(){},removeEventListener(){}});w.console.error=(...a)=>errs.push(String(a[0]))}}).window;await sleep(60);w.document.getElementById('m-sand').click();await sleep(20);return w};
(async()=>{try{
const w=await page(true),F=w.RealmFigures,Q=w.RealmDisguise,I=w.RealmIllusion(),D=()=>w.RealmDebug(),G=()=>D().G,draw=()=>D().api.render();
G().fogOn=false;G().hideUnits=false;const land=D().cells.map((c,i)=>i).filter(i=>!D().cells[i].sea&&!D().cells[i].dungeon&&!D().cells[i].cap),A=land[3],B=land[9];
const add=(def,owner,at,x)=>{const u=Object.assign({id:G().nid++,def,owner,at,hp:1,left:3},x);G().units.push(u);return u};
const tok=(at,o,d)=>w.document.querySelector('[data-tok="'+at+'|'+o+'|'+d+'"]'),fig=(at,o,d)=>(tok(at,o,d)||{}).__fig||{};
add('foot',1,A);const c1=add('foot',1,A,{ph:1}),g1=add('wizard',1,A,{gl:'dragon'}),cg=add('monster',1,A,{ph:1,gl:'priest'});add('foot',2,B,{ph:1});add('wizard',2,B,{gl:'dragon'});draw();
ok(!fig(A,1,'foot').cut&&fig(A,1,'foot~ph').cut===1,'the own copy is cardboard, the real one is not');
ok(fig(A,1,'wizard~gdragon').mask==='dragon'&&fig(A,1,'wizard~gdragon').id==='wizard','a disguised unit wears the mask');
const m=fig(A,1,'monster~ph~gpriest');ok(m.cut&&m.mask==='priest','a disguised copy is both');
ok(!w.document.querySelector('.ilhat')&&!w.document.querySelector('.ildis'),'no hat, no badge on figures');
ok(!fig(B,2,'foot').cut&&fig(B,2,'dragon').id==='dragon'&&!fig(B,2,'dragon').mask,'units of others look normal');
/* art: folded parts stay hidden, no text left that the canvas cannot read, a mask is one part */
const art=(id,x)=>F.art(F.of(Object.assign({id:5,def:id,owner:1,at:A,jm:'ram'},x),1,id));
const K=F.kit(),bad=[];Object.keys(K.UNITART).filter(i=>!K.UNITART[i].gu&&!K.UNITART[i].ct&&!K.UNITART[i].bs&&i!=='firstguardian').forEach(id=>{const a=art(id,{ph:1}),b=art(id,{gl:id==='foot'?'rogue':'foot'});if(/NaN|undefined/.test(a+b)||/class=/.test(a)||(b.match(/k-mask/g)||[]).length!==1||(a.match(/<g/g)||[]).length!==(a.match(/<\/g>/g)||[]).length)bad.push(id)});ok(!bad.length,'every unit as cardboard and with a mask '+bad);
ok((art('juggernaut',{ph:1}).match(/opacity="0"/g)||[]).length>=3*2,'the folded shape of the Juggernaut has no cardboard');
ok(F.key(F.of(c1,1,'foot'))!==F.key(F.of({id:3,def:'foot',owner:1,at:A},1,'foot')),'cardboard is a picture of its own');
/* what is sent */
const snap=k=>JSON.parse(JSON.stringify(D().snapshot(k).G)),of=(s,u)=>s.units.find(x=>x.id===u.id);
let s=snap(2);ok(!('ph' in of(s,c1))&&!('gl' in of(s,g1))&&of(s,g1).def==='dragon'&&!('glr' in of(s,g1)),'others are sent the disguise and nothing else');
/* a hit copy */
G().ilpf=[];I.dealHit({u:add('foot',2,B),n:6},cg,[],1);let e=G().ilpf[0];ok(cg.dead&&e&&e.us&&e.us[0].d==='monster'&&e.us[0].gl==='priest','the hit copy leaves a note for its scene');
s=snap(2);ok(s.ilpf[0].us[0].d==='priest'&&!s.ilpf[0].us[0].gl,'others learn it was a copy, not what it was a copy of');ok(snap(1).ilpf[0].us[0].d==='monster','its owner sees it as it was');
let q=Q.seen({d:'monster',o:1,gl:'priest',hp:1,i:cg.id});ok(q.own&&q.cf.mask==='priest','on the screen of the owner');q=Q.seen({d:'monster',o:2,gl:'priest',hp:1,i:9});ok(!q.own&&q.f.id==='priest'&&!q.f.cut&&q.cf.cut&&!q.cf.mask,'on the screen of another player');
/* a disguise ends */
const h=add('abherald',1,A,{gl:'foot',hp:3});I.dealHit({u:add('foot',2,B),n:6},h,[],1);ok(!h.gl&&G().ilmk&&G().ilmk[0].gl==='foot'&&G().ilmk[0].d==='abherald','a disguise that is broken leaves a note');ok(snap(2).ilmk.length===1,'others get it, because the disguise is over');
h.hid=1;G().hideUnits=true;const hs=snap(2).ilmk.length;h.hid=0;G().hideUnits=false;console.log('hidden:',hs);
for(let i=0;i<20;i++){h.gl='foot';h.dead=false;Q.note(h)}ok(G().ilmk.length===8,'the list stays short');
/* seeing through disguises */
G().fx=G().fx||{};G().fx.rvall={2:{t:G().turn,ph:G().ph}};s=snap(2);ok(of(s,g1).def==='wizard'&&of(s,g1).glr==='dragon','who sees through disguises learns which mask to let fall');G().fx.rvall={};
/* Smoke and Mirrors */
G().fx.ilsmk={1:G().turn};draw();const r1=I.randDef(g1),t1=[...w.document.querySelectorAll('.figtok[data-tok^="'+A+'|1|"]')].map(t=>t.__fig);
ok(t1.length&&t1.every(f=>f.mask||f.id===I.randDef({id:0,def:f.id}))&&t1.some(f=>f.id==='wizard'&&(f.mask===r1||r1==='wizard')),'who cast Smoke and Mirrors sees masks on the own units');
ok(!fig(B,2,'foot').mask,'and the enemies as before');
G().fx.ilsmk={2:G().turn};draw();ok([...w.document.querySelectorAll('.figtok')].every(t=>!t.__fig.mask&&!t.__fig.cut),'under the smoke of another player no mask gives anything away');G().fx.ilsmk={};
/* the round tokens */
const z=await page(false);{const D=()=>z.RealmDebug(),G=D().G;G.fogOn=false;const a=D().cells.findIndex(c=>!c.sea&&!c.dungeon&&!c.cap);G.units.push({id:G.nid++,def:'foot',owner:1,at:a,hp:1,ph:1},{id:G.nid++,def:'wizard',owner:1,at:a,hp:1,gl:'dragon'});D().api.render();ok(z.document.querySelectorAll('.ilhat').length===1&&z.document.querySelectorAll('.ildis').length===1,'the round tokens keep hat and badge')}
ok(!errs.filter(e=>!/Not impl/.test(e)).length,'no errors '+errs.filter(e=>!/Not impl/.test(e)).slice(0,2));
}catch(e){fails++;console.log('FAIL',e.stack)}
console.log(fails?fails+' FAILED':'ALL OK');process.exit(fails?1:0)})();
