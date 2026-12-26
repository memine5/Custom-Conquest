// Request JD: card history: what is written down, secrets, traps, counters, 3 turns, the row in the log, online size and secrecy.
const {JSDOM}=require('jsdom');let h=require('./lib').html(process.argv[2]);
{const i=h.lastIndexOf('})();');h=h.slice(0,i)+';window.__EV=function(s){return eval(s)};\n'+h.slice(i)}
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
let fails=0;const ok=(c,m)=>{if(!c){fails++;console.log('FAIL',m)}else console.log('ok',m)};
(async()=>{try{
const w=new JSDOM(h,{runScripts:'dangerously',url:'http://localhost/',pretendToBeVisual:true,beforeParse(w){w.matchMedia=q=>({matches:false,addListener(){},removeListener(){},addEventListener(){},removeEventListener(){}})}}).window;await sleep(120);const doc=w.document,EV=s=>w.__EV(s);
doc.getElementById('m-local').click();await sleep(20);const L=w.RealmDebug().NET.lobby;for(let k=1;k<=8;k++)L.cfg[k].off=k>3;Object.assign(L.set,{bosses:false,bigboss:false,fog:false});w.RealmDebug().perform({a:'newmap'});for(let k=1;k<=3;k++)L.cfg[k].rd=true;doc.getElementById('l-start').click();await sleep(30);
const D=()=>w.RealmDebug(),G=()=>D().G,C=D().cells,PH=w.RealmSim().PH,H=()=>G().chist||[],last=()=>H()[H().length-1],hand=(k,...ids)=>{G().cards.hand[k]=ids},P=(k,it)=>{const e=D().applyIntent(k,it);EV('commit()');return e};
const phase=p=>{for(let i=0;i<30&&PH[G().ph]!==p;i++){D().perform({a:'next',as:1});}return PH[G().ph]===p};
G().tr&&(G().tr.off=true);
/* a plain play through the same path as the game */
const play=(k,cid,fn)=>{hand(k,cid);w.__f=fn||(()=>'');return EV('wrapPlay('+k+',{i:0},window.__f)')};
ok(!H().length,'empty at the start');
const at=C.findIndex(c=>!c.sea&&!c.cap&&!c.dungeon);
ok(!play(1,'greed-tribute',()=>{EV('log("Everyone pays.");plog(1,"You peek at a secret.");log("<b>10g</b> in total.")');return ''})&&H().length===1,'a played card is written down');
ok(last().k===1&&last().c==='greed-tribute'&&last().y==='p'&&last().t===G().turn&&last().l==='Everyone pays. 10g in total.','who, what, and what it did from public lines only: '+JSON.stringify(last()));
play(1,'greed-tribute',()=>'No.');ok(H().length===1,'a refused card is not');
{const s=play(1,'greed-tribute',()=>{w.__EV('log("'+'word '.repeat(80)+'")');return ''});ok(last().l.length<=170&&/…$/.test(last().l),'long lines are cut')}
/* secrets */
const n1=H().length;for(const c of ['stone-unyielding','illusion-stunt-double','illusion-sleight-of-hand','nature-ambush','nature-sinkhole','undead-rot','spark-ember-trap','smoke-watching-eyes','sleet-tentacle-snare','pact-wicked-reflection'].filter(c=>EV('!!cardById("'+c+'")')))play(1,c,()=>{EV('log("x")');return ''});
ok(H().length===n1,'secret cards and hidden traps are not listed: '+H().slice(n1).map(x=>x.c));
ok(!/unyield|stunt|sleight|ambush|sinkhole|rot|ember-trap/.test(JSON.stringify(H())),'not even a trace');
EV('annCard(1,"stone-unyielding",true)');ok(last().c==='stone-unyielding','listed when it is revealed');
/* traps */
G().traps=[{id:1,t:'sinkhole',o:1,at}];const u={id:G().nid++,def:'fighter',owner:2,at,hp:1,left:1};G().units.push(u);let nn=H().length;w.__m=[u];EV('trigTraps('+at+',2,window.__m)');ok(H().length===nn+1&&last().y==='t'&&last().c==='nature-sinkhole'&&last().k===1&&last().at===at,'a trap that goes off: '+JSON.stringify(last()));
/* Counter: Premonition */
hand(2,'fate-counterspell');nn=H().length;ok(!play(1,'greed-tribute',()=>{EV('log("Taxed.")');return ''}),'played');hand(2,'fate-counterspell');const e=EV('doCounter(2)');ok(!e&&H().length===nn+1&&last().y==='x'&&last().c==='greed-tribute'&&last().k===1&&last().b==='fate-counterspell'&&last().bk===2&&!last().l,'countered: one entry, with the card that stopped it: '+e+JSON.stringify(last()));
EV('G.pend=null;UNDO=null');hand(2);
/* the row */
EV('render()');const row=()=>doc.getElementById('chist'),cs=()=>[...row().querySelectorAll('.chc')];ok(row()&&!row().hidden&&cs().length===H().length,'a small card each: '+cs().length);ok(/Tribute/.test(cs()[0].textContent)&&cs()[0].classList.contains('off')&&/Premonition/.test(cs()[0].textContent),'newest first, crossed out: '+cs()[0].textContent);ok(/^⚠/.test(cs()[1].textContent),'the trap');
ok(row().nextElementSibling.id==='logf','above the log filters');const one=cs()[0];EV('render()');ok(one===cs()[0],'not built again when nothing changed');
cs()[1].dispatchEvent(new w.Event('pointerenter'));const pop=()=>doc.getElementById('chpop');ok(pop()&&/Set by/.test(pop().textContent)&&/Sinkhole/.test(pop().textContent),'pointing at it shows the card: '+(pop()||{}).textContent);cs()[1].dispatchEvent(new w.Event('pointerleave'));ok(!pop(),'and hides it');
w.PointerEvent=w.PointerEvent||w.MouseEvent;{const ev=new w.Event('pointerdown',{bubbles:true});ev.pointerType='touch';cs()[1].dispatchEvent(ev);cs()[1].click();ok(pop()&&/Show on map/.test(pop().textContent),'on a phone the first tap opens it with a button');pop().querySelector('button').click();ok(!pop(),'which closes it')}
doc.getElementById('logf').querySelectorAll('button').forEach(b=>/Gold/i.test(b.textContent)&&b.click());ok(cs().length===H().length,'the filters leave it alone');
/* Treasure is not in it */
nn=H().length;
/* 3 turns and at most 60 */
H().forEach((x,i)=>{x.t=G().turn});G().turn+=2;play(1,'greed-tribute');ok(H().length===nn+1,'three turns are kept');EV('render()');ok(row().querySelectorAll('.cht').length===2,'a divider per turn');G().turn+=1;play(1,'greed-tribute');ok(H().length===2,'older ones go: '+H().length);for(let i=0;i<70;i++)play(1,'greed-tribute',()=>{EV('log("Everyone pays '+i+'g to the crown and grumbles about it all evening.")');return ''});ok(H().length===60,'60 at most');
const t0=w.performance.now();EV('CHISTD.sig="";chistDraw()');console.log('ok row of 60 built in '+(w.performance.now()-t0).toFixed(1)+' ms (jsdom)');
/* online: only sent when it changed, and it comes back whole */
const c={__seat:2,open:true},J=x=>JSON.parse(JSON.stringify(x));let st=EV('snapshot(2)'),m=J(EV('window.__c={open:true},zPack(window.__c,snapshot(2))'));ok(m.st.G.chist.length===60,'the first message has it');const ga=EV('window.__m0=null,1');w.__msg=m;ok(EV('ZMEM=null,zUnpack(window.__msg).G.chist.length')===60,'guest has it');
m=J(EV('zPack(window.__c,snapshot(2))'));ok(!m.st.G.chist&&m.z.h===1,'left out when it is the same');w.__msg=m;ok(EV('zUnpack(window.__msg).G.chist.length')===60,'and put back by the guest');play(1,'greed-tribute');m=J(EV('zPack(window.__c,snapshot(2))'));ok(m.st.G.chist.length===60&&!m.z.h,'sent again after a change');
play(1,'nature-ambush');play(1,'stone-unyielding');const bad=[2,3,12].filter(k=>/nature-ambush|stone-unyielding/.test(JSON.stringify(EV('snapshot('+k+')').G.chist)));ok(!bad.length,'no secret card in what others are sent');
/* saves */
w.dispatchEvent(new w.Event('pagehide'));EV('save()');await sleep(2200);ok(/"chist":\[/.test(w.localStorage.getItem('realm-map20')||''),'kept in saves');delete G().chist;EV('render()');ok(row().hidden,'an older save starts empty');
}catch(e){fails++;console.log('FAIL',e.stack)}
console.log(fails?'FAILED '+fails:'ALL PASS');process.exit(fails?1:0)})();
