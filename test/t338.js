// Request KQ: a purchase can be taken back. The whole game is compared before and after, for every unit, elite and construction and every discount.
const {JSDOM}=require('jsdom');const h=require('./lib').html(process.argv[2]);
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
let fails=0;const ok=(c,m)=>{if(!c){fails++;console.log('FAIL',m)}else console.log('ok',m)};
(async()=>{try{
const w=new JSDOM(h,{runScripts:'dangerously',url:'http://localhost/',pretendToBeVisual:true,beforeParse(w){w.matchMedia=q=>({matches:false,addListener(){},removeListener(){},addEventListener(){},removeEventListener(){}})}}).window;await sleep(120);const doc=w.document;
doc.getElementById('m-local').click();await sleep(20);const L=w.RealmDebug().NET.lobby;for(let k=1;k<=8;k++)L.cfg[k].off=k>2;Object.assign(L.set,{bosses:false,bigboss:false,fog:false});w.RealmDebug().perform({a:'newmap'});for(let k=1;k<=2;k++)L.cfg[k].rd=true;doc.getElementById('l-start').click();await sleep(60);
const X=it=>it.a==='buy'?{a:'buy',def:it.id,at:it.z}:it,D=()=>w.RealmDebug(),G=D().G,C=D().cells,S=w.RealmSim(),PH=S.PH,P=it=>D().perform(Object.assign({as:1},X(it)));
for(let i=0;i<12&&PH[G.ph]!=='Recruit';i++){G.gold[1]=G.gold[2]=500;G.art[1]=1;P({a:'next'})}
ok(PH[G.ph]==='Recruit','in Recruit');
G.traps=[];const cap=C.findIndex(c=>c.cap===1);
C.forEach((c,i)=>{if(!c.dungeon&&!c.cap&&(C[cap].nb.includes(i)||i%5===0))c.owner=1});
const clean=()=>{G.units=G.units.filter(u=>u.def==='castle'&&C[u.at].cap);G.placed={};G.castleBought[1]=0;G.gold[1]=5000;G.art[1]=3;delete G.rcp;['bulk','infl','coa'].forEach(q=>G.fx[q]=[]);delete G.fx.arcoa;G.fx.iwall=[];G.fx.dome=[];G.fx.wsea=[];if(G.fx.roads)G.fx.roads[1]=[];P({a:'planvis',on:true})};
/* everything but the running numbers and the log of pictures */
const look=()=>{const g=JSON.parse(JSON.stringify(G));['nid','rcp','cseq','cfxRoad','cfx','ann','annc','mvseq','dfxn'].forEach(k=>delete g[k]);if(g.fx){delete g.fx.cfxs;Object.keys(g.fx).forEach(k=>{if(Array.isArray(g.fx[k])&&!g.fx[k].flat().length)delete g.fx[k]})}Object.keys(g).forEach(k=>{if(Array.isArray(g[k])&&!g[k].length)delete g[k]});if(g.chron)Object.values(g.chron.st||{}).forEach(s=>Object.keys(s).forEach(q=>{if(!s[q])delete s[q]}));(g.units||[]).forEach(u=>Object.keys(u).forEach(q=>{if(u[q]&&typeof u[q]==='object'&&!Object.keys(u[q]).length)delete u[q]}));return g};
const diff=(a,b,p)=>{if(JSON.stringify(a)===JSON.stringify(b))return[];if(!a||!b||typeof a!=='object'||typeof b!=='object')return[p+': '+String(JSON.stringify(a)).slice(0,90)+' -> '+String(JSON.stringify(b)).slice(0,90)];return [...new Set([...Object.keys(a),...Object.keys(b)])].flatMap(k=>diff(a[k],b[k],p+'.'+k))};
const list=()=>w.RealmUnbuy.list(1);
const round=(name,buy,n)=>{P({a:'planvis',on:true});D().api.render();const a=look();let e='';for(let i=0;i<(n||1);i++)e=e||P(buy);if(e){ok(0,name+' could be bought: '+e);return}const r=list(),pay=a.gold[1]-G.gold[1];ok(r.length===(n||1)&&r.every(x=>!x.w),name+' has a receipt ('+pay+'g) '+r.map(x=>x.w));e=P({a:'unbuy',r:r.map(x=>x.id).reverse()});const d=diff(a,look(),'');ok(!e&&!d.length,name+' taken back leaves no trace '+(e||'')+' '+d.slice(0,6).join(' | '))};
clean();look();
/* units */
const sea=C.findIndex((c,i)=>c.sea&&c.nb.some(q=>C[q].cap===1)),where=id=>/ship|sea/.test(id)&&sea>=0?sea:cap;
for(const d of S.roster()){if(!(d.cost>0)||d.elite||/^(ab|worsh|faceless|fort|lich|firstg)/.test(d.id)||d.id==='castle')continue;clean();round(d.name,{a:'buy',id:d.id,z:where(d.id)})}
clean();{const n=C.findIndex((c,i)=>c.owner===1&&!c.sea&&!c.cap&&!c.dungeon);round('Castle',{a:'buy',id:'castle',z:n})}
/* elites; a Citadel gives the old castle back */
for(const id of ['general','raider','archmage','airship','maelstrom','hydra','chimera','juggernaut','infiltrator','lich']){clean();const z=cap;round('elite '+id,{a:'buy',id,z})}
clean();{const n=C.findIndex((c,i)=>c.owner===1&&!c.sea&&!c.cap&&!c.dungeon&&c.nb.length>2);P({a:'buy',id:'castle',z:n});delete G.rcp;const c=G.units.find(u=>u.at===n&&u.def==='castle');ok(!!c,'a castle for the Citadel');round('Citadel',{a:'buy',id:'citadel',z:n});ok(G.units.some(u=>u===c||u.id===c.id),'the same castle stands there again')}
/* constructions */
G.fx.build=G.fx.build||[];G.fx.build[1]=1;G.intro=G.intro||{};G.intro.dk=G.intro.dk||{};G.intro.dk[1]='stone';
for(const t of ['fort','wall','dome','cause','road']){clean();if(t==='road'){const n=C.findIndex(c=>c.owner===1&&!c.sea&&!c.cap&&!c.dungeon);P({a:'build',t:'fort',n});delete G.rcp}let done=0;const e=[];P({a:'planvis',on:true});for(let n=0;n<C.length&&!done;n++){const a=look(),er=P({a:'build',t,n});if(er)continue;done=1;const r=list();ok(r.length===1&&!r[0].w,t+': a receipt');const q=P({a:'unbuy',r:[r[0].id]}),d=diff(a,look(),'');ok(!q&&!d.length,t+' taken back leaves no trace '+(q||'')+d.slice(0,5).join(' | '))}ok(done,t+' could be built')}
/* restoring and giving back */
clean();{let n=C.findIndex(c=>c.owner===1&&!c.sea&&!c.cap&&!c.dungeon);P({a:'build',t:'wall',n});delete G.rcp;const x=G.fx.iwall[0];if(x){x.hp=4;P({a:'build',t:'wall',n});ok(x.hp===10,'restored');P({a:'unbuy',r:[list()[0].id]});ok(G.fx.iwall[0].hp===4,'back to what it was')}}
/* discounts */
const disc={bulk:()=>G.fx.bulk.push({t:G.turn,k:1,left:3}),infl:()=>G.fx.infl.push({t:G.turn,by:2,left:3}),'Call to Arms':()=>G.fx.coa.push({t:G.turn,k:1,left:3,free:1}),'Conjure Army':()=>{G.fx.arcoa=[];G.fx.arcoa[1]={t:G.turn,left:1}},Quarry:()=>{}};
for(const k in disc){clean();disc[k]();round(k,{a:'buy',id:'foot',z:cap},k==='Conjure Army'?1:5)}
clean();G.fx.qfree=[];G.fx.qfree[1]=1;{const n=C.findIndex(c=>c.owner===1&&!c.sea&&!c.cap&&!c.dungeon);round('Quarry',{a:'build',t:'fort',n})}G.fx.qfree[1]=0;
/* Illusion: a hidden copy and a disguise */
for(const q of ['ilsl','ilgl']){clean();G.fx[q]=[];G.fx[q][1]=2;round(q,{a:'buy',id:'fighter',z:cap});G.fx[q][1]=0}
/* Oath and Pact counters */
clean();{const s={on:1,dems:[{id:'spend',x:{m:'ge',n:20},t0:G.turn,end:G.turn,n:0,b:null,fail:0},{id:'nobuy',x:{},t0:G.turn,end:G.turn,n:0,b:null,fail:0},{id:'buy',x:{d:'foot',n:20,nm:'x'},t0:G.turn,end:G.turn,n:0,b:null,fail:0}],bag:{d:[]},bb:[],met:0,failed:null,c:0,seq:0,pop:null,nxt:null,two:0,pq:[]};G.fx.pa=[];G.fx.pa[1]=s;P({a:'planvis',on:true});D().api.render();P({a:'buy',id:'foot',z:cap});P({a:'unbuy',r:[list()[0].id]});P({a:'buy',id:'foot',z:cap});ok(s.dems[2].n===1&&s.dems[1].n===1&&s.dems[0].n>0,'Demands count '+s.dems.map(d=>d.n));P({a:'unbuy',r:[list()[0].id]});P({a:'planvis',on:true});ok(s.dems.every(d=>d.n===0),'and forget again '+s.dems.map(d=>d.n));
s.rnd=1;const e=P({a:'buy',id:'foot',z:cap});if(!e){const r=list()[0];const u=G.units.find(x=>x.id===r.u);ok(!u||u.def==='foot'||/random/.test(r.w),'a rolled type is final: '+r.w)}G.fx.pa=[]}
/* order, touched units, room */
clean();for(let i=0;i<5;i++)P({a:'buy',id:['foot','fighter','rogue','foot','wizard'][i],z:cap});{const g=G.gold[1];let r=list();ok(r.length===5,'five receipts '+r.length);P({a:'unbuy',r:[r[1].id]});ok(list().length===4&&G.gold[1]>g,'the second one goes back first');r=list();const u=G.units.find(x=>x.id===r[0].u);u.st={Slowed:{u:G.turn}};ok(/happened/.test(list()[0].w),'touched: '+list()[0].w);ok(!!P({a:'unbuy',r:[r[0].id]})&&G.units.includes(u),'and it stays');ok(!P({a:'unbuy',r:r.map(x=>x.id)})&&list().length===1,'the others go');G.units.splice(G.units.indexOf(u),1);ok(/gone/.test(list()[0].w),'a unit that is gone')}
/* a new castle whose units came after it */
clean();{const n=C.findIndex(c=>c.owner===1&&!c.sea&&!c.cap&&!c.dungeon);P({a:'buy',id:'castle',z:n});const c=G.units.find(u=>u.at===n&&u.def==='castle');const e=P({a:'buy',id:'foot',z:n});if(!e){ok(/first/.test(list()[0].w),'castle with new units: '+list()[0].w);P({a:'unbuy',r:list().map(x=>x.id).reverse()});ok(!list().length&&!G.units.includes(c),'units first, then the castle')}}
/* others */
clean();P({a:'buy',id:'foot',z:cap});{const s1=D().snapshot(1).G.rcp,s2=D().snapshot(2).G.rcp;ok(s1&&s1[1]&&s1[1].length===1&&s1[1][0].w===''&&!s1[1][0].e,'the buyer knows it');ok(!s2||!s2[1],'nobody else does');const r=list()[0];ok(!!D().applyIntent(2,{a:'unbuy',r:[r.id]})&&list().length===1,'nor can they take it back')}
/* phase over */
const id0=list()[0].id;P({a:'next'});ok(!G.rcp,'the phase is over: final');ok(!!P({a:'unbuy',r:[id0]}),'nothing to take back');
}catch(e){fails++;console.log('FAIL',e.stack)}
console.log(fails?'FAILED '+fails:'ALL PASS');process.exit(fails?1:0)})();
