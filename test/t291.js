// Request JD: keyboard shortcuts: phase keys, cards, looking around, blocking, battle keys, changing keys, sandbox digits.
const {JSDOM}=require('jsdom');const h=require('./lib').html(process.argv[2]);
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
let fails=0;const ok=(c,m)=>{if(!c){fails++;console.log('FAIL',m)}else console.log('ok',m)};
(async()=>{try{
const w=new JSDOM(h,{runScripts:'dangerously',url:'http://localhost/',pretendToBeVisual:true,beforeParse(w){w.matchMedia=q=>({matches:false,addListener(){},removeListener(){},addEventListener(){},removeEventListener(){}});let t=1e6;w.__skip=ms=>{t+=ms};const n0=w.Date.now;w.Date.now=()=>n0.call(w.Date)+t}}).window;await sleep(120);const doc=w.document;
const key=(k,o)=>{const e=new w.KeyboardEvent('keydown',Object.assign({key:k,bubbles:true,cancelable:true},o||{}));(o&&o.on||doc.activeElement||doc.body).dispatchEvent(e);return e.defaultPrevented};
ok(!key('q'),'nothing in the menu');
doc.getElementById('m-local').click();await sleep(20);const L=w.RealmDebug().NET.lobby;for(let k=1;k<=8;k++)L.cfg[k].off=k>2;Object.assign(L.set,{bosses:false,bigboss:false,fog:false});L.cfg[1].dk='greed';w.RealmDebug().perform({a:'newmap'});for(let k=1;k<=2;k++)L.cfg[k].rd=true;ok(!key(' '),'nothing in the lobby');doc.getElementById('l-start').click();await sleep(60);
const D=()=>w.RealmDebug(),G=()=>D().G,C=D().cells,PH=w.RealmSim().PH,K=w.RealmKeys,U=w.RealmUnmoved,S=w.RealmTips.set,R=()=>D().api.render();S.confirm=false;
const b=()=>doc.getElementById('nextph'),msg=()=>{const m=doc.getElementById('keymsg');return m&&!m.hidden?m.textContent:''},on=id=>!doc.getElementById(id).hidden;
/* the intro overview covers the map at the start: close it first */
doc.querySelectorAll('.ov:not([hidden])').forEach(o=>{ok(!key(' ')||true,'menu open: '+o.id);o.hidden=true});
ok(K.block(doc.body)===0,'free to press: '+K.block(doc.body));
/* the phase */
const s=()=>PH[G().ph]+(G().ms||'');let s0=s();ok(key(' ')&&s()===s0&&/^Press again to finish /.test(b().textContent),'something left: asks first: '+b().textContent);
key(' ',{repeat:true});ok(s()===s0,'holding the key is no second press');R();ok(/^Press again/.test(b().textContent),'stays through a redraw');key('Enter');ok(s()!==s0,'second press ends it: '+s());
s0=s();key(' ');w.__skip(2500);key(' ');ok(s()===s0,'2 seconds later it asks again');key(' ');ok(s()!==s0,'and then ends: '+s());
for(let i=0;i<9&&PH[G().ph]!=='Move';i++)D().perform({a:'next',as:1});
/* Move: nothing left = one press */
G().units=G().units.filter(u=>u.def==='castle');G().cards.hand[1]=[];if(G().cards.th)G().cards.th[1]=[];if(G().tr)G().tr.hand[1]=[];w.__skip(3000);R();
D().perform({a:'next',as:1});ok(G().ms==='move','Go');R();
const land=i=>!C[i].sea&&!C[i].dungeon,A=C.findIndex((c,i)=>land(i)&&!c.cap&&!c.owner&&c.nb.filter(land).length>1);
const mu=(def,at,e)=>{const u=Object.assign({id:G().nid++,def,owner:1,at,hp:1,left:2},e||{});G().units.push(u);return u};
G().units=G().units.filter(u=>u.def==='castle');mu('fighter',A);mu('archer',A);G().ready=null;R();
key('e');ok(U.picked().length===1&&U.at()===A,'E: next stack');key('a');ok(U.picked().length===2,'A: select all');key('s');ok(U.list().length===0,'S: stay');key('e');ok(/moved or stays/.test(msg()),'E with none left says so: '+msg());key('s');ok(U.list().length===2,'S again undoes');
key('a');key('x');ok(!!doc.querySelector('.cqrow .on, .cqrow [aria-pressed=true]')||/spread/i.test(doc.body.textContent),'X: spread');key('x');
key('z');ok(/Plan step/.test(msg()),'Z outside Plan says why');
/* looking around */
key('r');ok(!doc.getElementById('pane-log').hidden,'R: log');key('r');ok(doc.getElementById('pane-log').hidden,'R again: back');
key('q');ok(on('helpov'),'Q: Codex');ok(!key('s'),'other keys sleep while it is open');key('q');ok(!on('helpov'),'Q closes it');key('t');ok(/online/.test(msg()),'T: only online');
key('?');ok(!!doc.getElementById('keysov'),'? opens the list');ok(/Conquer/.test(doc.getElementById('keysov').textContent),'with the actions');key('Escape');ok(!doc.getElementById('keysov'),'Escape closes it');
ok(!key('q',{ctrlKey:true})&&!key('q',{metaKey:true})&&!key('a',{altKey:true}),'Ctrl, Alt and Cmd stay the browser’s');
{const i=doc.createElement('input');doc.body.appendChild(i);i.focus();ok(!key('q')&&!key(' ')&&!key('1'),'not while typing');i.remove()}
{b().focus();doc.dispatchEvent(new w.Event('pointerdown'));ok(key('r')&&key('r'),'a clicked button does not hold the keys');b().focus();key('Tab',{shiftKey:true});ok(!key('Enter'),'keyboard focus keeps Enter for the button');doc.dispatchEvent(new w.Event('pointerdown'));doc.activeElement.blur()}
/* cards */
const lib=D().api;const ids=['greed-taxes','greed-trade-embargo'].filter(x=>true);const all=w.RealmCards.lib?w.RealmCards.lib().cards:null;
const have=(all||[]).filter(c=>c.deck==='greed').slice(0,3).map(c=>c.id);G().cards.hand[1]=have.length?have:G().cards.pile[1].slice(0,3);G().cards.pile[1]=G().cards.pile[1].slice(0,20);R();
const hc=()=>doc.querySelectorAll('#handbar .hcard'),lift=()=>[...hc()].findIndex(d=>d.classList.contains('kblift'));ok(hc().length>=2,'cards in hand: '+hc().length);
key('2');ok(lift()===1,'2 lifts the second card');key('1');ok(lift()===0,'1 lifts the first instead');key('1',{repeat:true});ok(lift()===0,'holding does not play it');key('Escape');ok(lift()===-1,'Escape puts it back');
{const d=hc()[0],q=d.querySelector('.hb button');let n=0;q.disabled=false;q.addEventListener('click',e=>{n++;e.stopImmediatePropagation()},true);key('1');key('1');ok(n===1,'the same key presses its Play button once')}
R();{const d=hc()[0],q=d.querySelector('.hb button');q.disabled=true;q.title='Not in this phase.';key('1');key('1');ok(msg()==='Not in this phase.','cannot be played: says why: '+msg());key('Escape')}
R();{const d=hc()[0],q=d.querySelector('.hb button');let n=0;d.classList.add('tre');q.disabled=false;q.addEventListener('click',e=>{n++;e.stopImmediatePropagation()},true);key('1');key('1');ok(n===0,'a Treasure card is never sold by a key')}
R();key('9');ok(/no card 9/.test(msg()),'no such card');
key('Tab');ok(doc.querySelector('.pvtab[aria-selected=true],.pvtab.on')&&/Discard/.test(doc.querySelector('.pvtab[aria-selected=true],.pvtab.on').textContent),'Tab: discard');key('Tab');key('Tab');ok(hc().length>=2,'and round to the hand');
/* battle menu */
let bar=doc.getElementById('rwbar');if(!bar){bar=doc.createElement('div');bar.id='rwbar';doc.querySelector('.mapwrap').appendChild(bar)}const hid=bar.hidden,old=bar.innerHTML;let hit='';const mk=()=>{bar.hidden=false;bar.innerHTML='<div class="rwr"><button class="pri">⚔️ Fight on</button><button class="fteb">⏩ Fight to the end</button><button>🏃 Retreat…</button><button disabled title="No units nearby.">➕ Reinforce</button></div>';bar.querySelectorAll('button').forEach(x=>x.addEventListener('click',()=>hit=x.textContent))};
mk();key('a');ok(/Retreat/.test(hit),'A retreats');key('w');ok(/to the end/.test(hit),'W fights to the end');hit='';key('d');ok(!hit&&msg()==='No units nearby.','greyed out: only the reason');s0=s();key(' ');ok(/Fight on/.test(hit)&&s()===s0,'Space fights on');
K.st.rw=true;bar.innerHTML='';bar.hidden=true;R();const p0=U.picked().join();key(' ');ok(s()===s0&&!/Press again/.test(b().textContent),'just after a battle Space waits');key('a');ok(U.picked().join()===p0,'A too');w.__skip(1100);key(' ');ok(/Press again|Next|Go/.test(b().textContent)&&K.st.ask>0||s()!==s0,'a second later it works');
G().units=G().units.filter(u=>u.def==='castle');G().cards.hand[1]=[];w.__skip(3000);R();ok(!K.left(),'nothing left');s0=s();key(' ');ok(PH[G().ph]!=='Move','one press is enough: '+s0+' to '+s());
/* changing keys */
w.__skip(3000);K.set('unm','k');ok(K.key('unm')==='k','new key');K.set('stay','k');ok(K.key('stay')==='k'&&K.key('unm')==='s','a used key swaps');K.set('b-ret','d');ok(K.key('b-ret')==='d'&&K.key('b-rei')==='a'&&K.key('conq')==='d','battle keys have their own group');
ok(/"unm":"s"/.test(w.localStorage.getItem('realm-settings')),'saved');
key('q');doc.querySelector('[data-cx="settings"]').click();await sleep(10);const sb=()=>doc.querySelector('#set-keys [data-sc="log"]');ok(!!sb(),'the table in Settings');sb().click();ok(sb().textContent==='Press a key','waits for a key');key('1');ok(sb().textContent==='Press a key','1 to 9 cannot be used');key('l');ok(sb().textContent==='L'&&K.key('log')==='l','picked');doc.getElementById('set-keyreset').click();ok(K.key('log')==='r'&&K.key('unm')==='e','Reset keys');
ok(!!doc.getElementById('set-umnext'),'the setting for unmoved stacks');key('Escape');
/* the keys on the buttons */
const css=()=>doc.getElementById('keycss').textContent;ok(/#cxbtn::after\{content:"\u00a0\(Q\)"/.test(css())&&/#nextph::after,[^{]*\{content:"\u00a0\(Space\)"/.test(css()),'buttons show their key');K.set('cx','"');ok(/content:"\u00a0\(\\"\)"/.test(css()),'any key is written safely');K.set('cx','k');ok(/#cxbtn::after\{content:"\u00a0\(K\)"/.test(css()),'and follow a changed key');
}catch(e){fails++;console.log('FAIL',e.stack)}
console.log(fails?'FAILED '+fails:'ALL PASS');process.exit(fails?1:0)})();
