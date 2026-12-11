// Request DP: Herald out of the Treasure pool, Stay put for Run Amok, Chimera tip, Frozen blocks retreat/reinforce, milestone default, Ctrl multi-space select, Reinforced Walls in Draw.
const {JSDOM}=require('jsdom');
let h=require('./lib').html(process.argv[2]);
let fails=0;const ok=(c,m)=>{if(!c){fails++;console.log('FAIL',m)}else console.log('ok',m)};
(async()=>{try{const w=new JSDOM(h,{runScripts:'dangerously',url:'http://localhost/',pretendToBeVisual:true}).window;await new Promise(r=>setTimeout(r,150));
w.matchMedia=w.matchMedia||(()=>({matches:false,addListener(){},addEventListener(){}}));
const errs=[];w.addEventListener('error',e=>errs.push(e.message));
w.document.getElementById('m-sand').click();const D=w.RealmDebug(),C=D.cells,P=D.perform,G=()=>w.RealmDebug().G,PH=w.RealmSim().PH;
const land=n=>!C[n].sea&&!C[n].dungeon;const empty=n=>!G().units.some(u=>u.at===n)&&!C[n].cap;
const spawn=(d,o,n,at)=>P({a:'sbspawn',def:d,o,n,at,as:o});
const clr=()=>{const g=G();g.units=g.units.filter(u=>u.def==='castle'||u.owner===9);g.battles=[];g.amokQ=[]};
// 2. Treasure pool
{const ro=w.RealmRoster();const bad=ro.filter(d=>/^(abpriest|abherald|abvessel|abmanif|faceless)$/.test(d.id));
 ok(bad.length>=4&&bad.every(d=>!D.api.tEligible({k:'trn',kw:'training',x:1},d)&&!D.api.tEligible({k:'cost',x:1},d)),'the Herald and its forms are never picked for a Treasure card');
 ok(D.api.tEligible({k:'cost',x:1},ro.find(d=>d.id==='fighter')),'ordinary units still are');}
// 3. Run Amok: stay put
clr();{const X=C.findIndex((c,i)=>land(i)&&empty(i)&&c.nb.some(n=>land(n)));spawn('foot',1,2,X);const us=G().units.filter(u=>u.at===X&&u.owner===1);us.forEach(u=>u.amok=true);
 G().amokQ=[{o:1,at:X,ids:us.map(u=>u.id),opts:C[X].nb.filter(land),d:'foot'}];
 const e=D.applyIntent(1,{a:'amok',at:X,skip:1});
 ok(e===''&&!G().amokQ.length&&us.every(u=>u.at===X&&!u.amok),'Stay put: the queue empties and the units stay');
}
// 4. Chimera tip
clr();{spawn('chimera',1,1,G().units.find(u=>u.def==='castle'&&u.owner===1).at);const u=G().units.find(x=>x.def==='chimera');
 u.cb={hp:7,dice:3,mv:2,kws:['flying']};const d0=w.RealmRoster().find(r=>r.id==='chimera'),t=w.RealmChimera.tipDef(u,d0);
 ok(t.hp===7&&t.dmg==='3d20'&&t.move===2&&t.kw.some(k=>/Flying/.test(k.n)),'tip shows the built HP, dice, move and keywords');
 ok(d0.hp===1,'the roster entry is untouched');}
// 5. Frozen blocks retreat and reinforcing, not fighting
clr();{const X=C.findIndex((c,i)=>land(i)&&empty(i)&&c.nb.filter(n=>land(n)&&empty(n)).length>=1);C[X].nb.forEach(n=>{if(land(n)&&empty(n)){C[n].owner=0}});
 spawn('foot',1,2,X);spawn('foot',2,2,X);const us=G().units.filter(u=>u.at===X&&u.owner===1);us.forEach(u=>u.left=0);
 const b={at:X,att:{1:1},round:1,log:[],done:false,sides:[1,2],remote:{},assist:{}};G().battles=[b];G().turn=1;G().ph=PH.indexOf('Combat');G().cs='strike';G().csT=1;
 const api=w.RealmIllusion();
 ok(api.retreatOptions(b,1).length>0,'baseline: can retreat');
 us.forEach(u=>w.RealmStatus.setSt(u,'Frozen',G().turn));
 ok(api.retreatOptions(b,1).length===0,'Frozen units cannot retreat');}
// 6. Milestone default
{const o=w.RealmIllusion().LSET.find(x=>x.k==='milestone');ok(o&&o.def===true,'Milestone effects is on by default');}
// 8. Reinforced Walls is a Draw card
{const card=w.RealmSim().cardById('stone-reinforced-walls');
 ok(card&&card.phase==='Draw','Reinforced Walls is played in the Draw phase ('+(card&&card.phase)+')');}
// 7. Ctrl-click multi-space selection
clr();{G().ph=PH.indexOf('Move');G().ms='move';
 const A=C.findIndex((c,i)=>land(i)&&empty(i)&&c.nb.filter(n=>land(n)&&empty(n)).length>=2);const nbs=C[A].nb.filter(n=>land(n)&&empty(n));const B=nbs[0];
 const T=C[A].nb.find(n=>n!==B&&land(n)&&empty(n)&&C[B].nb.indexOf(n)>=0)||C[B].nb.find(n=>n!==A&&land(n)&&empty(n));
 [A,B,T].forEach(n=>{C[n].owner=1});spawn('foot',1,2,A);spawn('foot',1,2,B);G().sandbox=false;G().units.forEach(u=>{if(u.owner===1&&u.def==='foot'){u.left=3;u.moved=false}});
 const ua=G().units.filter(u=>u.at===A&&u.def==='foot'),ub=G().units.filter(u=>u.at===B&&u.def==='foot');
 const ids={};ua.concat(ub).forEach(u=>ids[u.id]=true);
 const R=w.RealmSim().computeReach(ids,1);
 ok(R&&R.dist[T]>0,'a space both groups can reach is a destination');
 ok(R&&R.dist[A]!==undefined&&R.dist[B]!==undefined,'a group can also join the other one');
 D.api.setMoveSel(ids,A);
 ok(w.RealmMultiSel.origins(ids).length===2,'the selection spans two spaces');
 D.api.moveTo(T);
 ok(ua.every(u=>u.at===T)&&ub.every(u=>u.at===T),'one click moved both groups to the same space');
 // Ctrl-click keeps the other space picked
 G().units.forEach(u=>{if(u.owner===1&&u.def==='foot'){u.left=3;u.at=u===ua[0]||u===ua[1]?A:B}});
 D.api.setMoveSel({},A);const tk=D.api.tokClick;
 D.api.render();G().units.forEach(u=>{u.moved=false});
 const tokAt=n=>[...w.document.querySelectorAll('[data-tok]')].find(e=>(e.getAttribute('data-tok')||'').split('|')[0]==String(n)&&/foot/.test(e.getAttribute('data-tok')));
 const ev=ctrl=>new w.MouseEvent('click',{bubbles:true,ctrlKey:ctrl});
 const ta=tokAt(A);
 if(ta){ta.dispatchEvent(ev(false));D.api.render();const tb=tokAt(B);tb.dispatchEvent(ev(true));
  const sel=D.api.moveSelIds();ok(sel.length===4,'Ctrl-click keeps the first stack and adds the second ('+sel.length+')');
  const tb2=tokAt(B);tb2.dispatchEvent(ev(false));ok(D.api.moveSelIds().length===2,'a plain click on another stack starts a new selection');}
 else ok(false,'found the token to click ('+[...w.document.querySelectorAll('[data-tok]')].slice(0,3).map(e=>e.getAttribute('data-tok'))+')');}
ok(!errs.length,'no page errors '+errs.join('|'));
}catch(e){fails++;console.log('ERR',e.stack)}
console.log(fails?'FAILS '+fails:'ALL OK');process.exit(fails?1:0)})();
