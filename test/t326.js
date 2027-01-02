// New cards and deck screen: every deck has a skin, scenes and an animal or playing card where it needs one; the right look per card; switches; the old cards stay as they were
const {JSDOM}=require('jsdom');const sleep=ms=>new Promise(r=>setTimeout(r,ms));
let fails=0;const ok=(c,m)=>{if(!c){fails++;console.log('FAIL',m)}else console.log('ok',m)};const errs=[];
const ctx=()=>new Proxy({},{get:(o,k)=>k in o?o[k]:k==='measureText'?(s=>({width:String(s).length*7,fontBoundingBoxAscent:9,fontBoundingBoxDescent:3})):/Gradient|Pattern/.test(k)?(()=>({addColorStop(){}})):k==='canvas'?{width:10,height:10}:()=>{},set:(o,k,v)=>{o[k]=v;return true}});
const page=async(opt)=>{const w=new JSDOM(require('./lib').html(process.argv[2],opt),{runScripts:'dangerously',url:'http://localhost/',pretendToBeVisual:true,beforeParse(w){w.matchMedia=q=>({matches:false,media:q,addEventListener(){},addListener(){},removeEventListener(){}});w.console.error=(...a)=>errs.push(a.join(' '));w.addEventListener('error',e=>errs.push(e.message));w.HTMLCanvasElement.prototype.getContext=ctx;w.Path2D=function(){return ctx()}}}).window;await sleep(200);w.document.getElementById('m-sand').click();await sleep(20);return w};
(async()=>{try{
const w=await page({deck:true}),D=()=>w.RealmDebug(),G=()=>D().G,R=w.RealmDeckCards,L=w.RealmCards.get(),K=R.kit(),q=s=>[...w.document.querySelectorAll(s)];
ok(R.on()&&w.RealmDeckDeals.on(),'both switches are on at the start');
const DK=L.decks.filter(d=>!d.kind).map(d=>d.id);
DK.concat('treasure').forEach(id=>{let s=K.SKIN[id];const e=K.DEAL[id];if(s.of)s=s.of({v:0,nm:''});ok(s&&s.f&&s.bg&&s.bn&&s.pad.length===4&&s.n&&s.t&&s.bt,id+' has a look');ok(e&&e.draw&&e.draw.fx&&e.disc&&e.disc.fx,id+' has a drawing and a discarding scene')});
// the hand
P=it=>D().perform(it);P({a:'deck',deck:'eclipse'});const C=D().api.ensureCards?D().api.ensureCards():G().cards,seat=1;
const hand=(ids,tr)=>{G().cards.hand[seat]=ids;G().tr.hand[seat]=tr||[];D().api.render()};
const one=DK.map(d=>L.cards.find(c=>c.deck===d).id);
hand(one.slice(0,10),[{row:'foot',k:'sn8'},{row:'wizard'}]);
ok(q('#handbar .hcard').length===12&&q('#handbar .hcard.dlc').length===12,'every card in the hand is dressed: '+q('#handbar .hcard.dlc').length);
one.slice(0,10).forEach((id,i)=>{const e=q('#handbar .hcard')[i];if(!e.classList.contains('dlk-'+DK[i]))ok(false,id+' looks like '+e.className)});ok(q('#handbar .dlk-treasure').length===2,'Treasure cards too');
ok(q('#handbar .hcard .hb button').some(b=>b.textContent==='Play')&&q('#handbar .hcard .hb button').some(b=>b.textContent==='Discard'),'the buttons are still real buttons');
// each player sees Day or Night of their own
G().fx.ec=G().fx.ec||{};G().fx.ec[seat]={on:1,v:-2};hand([L.cards.find(c=>c.deck==='eclipse').id]);ok(q('#handbar .dlk-eclipse.dln').length===1,'Night: the Eclipse card turns silver');
G().fx.ec[seat].v=1;D().api.render();ok(q('#handbar .dlk-eclipse').length===1&&!q('#handbar .dln').length,'Day: gold again');
// the style of each deck once
hand(one.slice(0,3));D().api.render();const css=[...w.document.head.querySelectorAll('style')].filter(s=>s.textContent.includes('.hcard.dlc.dlk-'+DK[0]+'{'));ok(css.length===1,'letters and colours of a deck are written once');
// piles
G().cards.disc=G().cards.disc||{};G().cards.disc[seat]=one.slice(3,8);D().api.render();const n0=w.RealmDeckDeals.st.n;q('.pvtab[data-pile=disc]')[0].click();await sleep(30);
ok(q('#handbar .pilec').length===5&&q('#handbar .pilec.dlc').length===5,'the discard pile is dressed');ok(w.RealmDeckDeals.st.n===n0,'and looking at it plays no scene');q('.pvtab[data-pile=hand]')[0].click();
// tiles and names
const mk=(n,p,x)=>{const d=w.document.createElement('div');d.className='hcard pkcard';d.innerHTML='<b></b><span class="hph"></span><span class="ht">x</span><button>Choose</button>';d.querySelector('b').textContent=n;d.querySelector('.hph').textContent=p;w.document.body.appendChild(d);return d};
let t=mk(L.cards.find(c=>c.deck==='greed').name,'Trap card');ok(R.dress(t)&&t.classList.contains('dlk-greed')&&t.querySelector('.cd1'),'a pick tile finds its deck by the name');
t=mk('A: Last spell','Treasure card');ok(R.dress(t)&&t.classList.contains('dlk-treasure'),'a Treasure option too');
t=mk('Strike an enemy space','6 Faith');ok(!R.dress(t)&&!t.classList.contains('dlc'),'a tile that is no card stays as it is');
t=mk('Last spell','Wizard');ok(!R.dress(t),'a name like a Treasure option alone is not enough');
// off and on in the middle
const set=(id)=>{D().api.helpOpen('settings');w.document.getElementById(id).click()};
set('set-dcard');await sleep(20);ok(!R.on()&&!q('#handbar .dlc').length&&q('#handbar .hcard').length===3,'off: the old cards');ok(JSON.parse(w.localStorage.getItem('realm-settings')).dcard===false,'and remembered');
set('set-dcard');await sleep(20);ok(R.on()&&q('#handbar .dlc').length===3,'on again');
set('set-ddeal');ok(!w.RealmDeckDeals.on()&&R.on(),'the scenes have a switch of their own');
// deck screen: whose look, the state of the pieces, off and on
{const Z=w.RealmDeckScreen,B=w.document.body,rd=()=>D().api.render(),dk=d=>{G().cards.deck=G().cards.deck||{};G().cards.deck[seat]=d;rd()};dk('eclipse');
ok(Z.on()&&B.classList.contains('dlook')&&B.dataset.look==='eclipse','the screen has the look of the own deck: '+B.dataset.look);
const vars=()=>['--ka','--kb','--kf','--kst'].map(v=>B.style.getPropertyValue(v));ok(vars().every(x=>x),'its colours and letters are set '+vars());
G().fx.ec[seat].v=-2;rd();ok(Z.st.v===1,'Night '+Z.look()+Z.st.v);G().fx.ec[seat].v=1;rd();ok(Z.st.v===0,'Day');
ok(q('#handbar>.dskrow>.dskin').length===1&&q('.dskin .pvtabs').length===1&&q('.dskin #eclbar').length===1,'one row with bar and tabs');rd();rd();ok(q('.dskin .pvtabs').length===1&&q('.dskin .pvtab:not(.hosort)').length===3,'still one after more redraws '+q('.dskin .pvtab').length);
const nx=w.document.getElementById('nextph');ok(nx&&nx.__dsk&&nx.__dsk.k==='next','Next phase has its plate');
const seen=[];for(const d of DK.concat('none','chaos')){const e=DK.indexOf(d);dk(d);seen.push(Z.look()===(e<0?'neutral':d))}
ok(seen.every(x=>x),'every deck has its look, No deck and Chaos the war camp '+DK.concat('none','chaos').filter((d,i)=>!seen[i]));
B.classList.add('spec');ok(Z.look()==='neutral','spectators see the war camp');B.classList.remove('spec');
set('set-dscr');ok(!Z.on()&&!B.classList.contains('dlook')&&!B.dataset.look&&!q('.dskb,.dskrow,#dskhand,.dskcv').length,'off: nothing of it is left');ok(q('#handbar .pvtab:not(.hosort)').length===3,'and the tabs are back');
set('set-dscr');ok(B.classList.contains('dlook')&&q('.dskb').length>5,'on again')}
// pop-ups, menus, Codex, Settings and battle window (998-deck-popups.js)
{const V=w.RealmDeckPopups,$=i=>w.document.getElementById(i),dk=d=>{G().cards.deck[seat]=d;D().api.render()},wait=()=>new Promise(r=>setTimeout(r,60));dk('stone');await wait();
$('setbtn').click();await wait();ok(!$('setov').hidden&&$('set-dscr')&&!q('#helpov [data-cx="settings"]').length,'Settings is a window of its own, outside the Codex');
ok(q('#setov .hpnl')[0].dataset.dlk==='neutral','and has the look of the war camp');$('set-x').click();ok($('setov').hidden,'its button closes it');
D().api.helpOpen('decks');await wait();ok(q('#helpov .hpnl')[0].dataset.dlk==='neutral','the Codex too');ok(q('#helpov details.cxdeck').length>0&&q('#helpov details.cxdeck').every(e=>e.dataset.dlk===(DK.includes(e.dataset.dk)?e.dataset.dk:'neutral')),'each deck in it has its own look');
ok(q('#helpov .hptabs button').every(b=>b.__dsk&&b.__dsk.k==='tab'),'its tabs are tabs of the war camp');$('helpov').hidden=true;
const pop=w.document.createElement('div');pop.id='rtpop';pop.innerHTML='<b>x</b><button type="button">Go</button>';w.document.body.appendChild(pop);await wait();
ok(pop.dataset.dlk==='stone'&&pop.lastChild.__dsk,'a new pop-up gets the look of the own deck, its button too '+pop.dataset.dlk);
const nb=w.document.createElement('button');nb.textContent='new';pop.appendChild(nb);await wait();ok(!!nb.__dsk,'a button added later as well');
dk('fate');await wait();ok(pop.dataset.dlk==='fate','it follows the own deck');w.document.body.classList.add('spec');V.sync();ok(pop.dataset.dlk==='neutral','spectators: war camp');w.document.body.classList.remove('spec');D().api.render();
const L2=V.sides();ok(L2.length===2&&L2[0]==='neutral','no battle: nothing known about the sides');
set('set-dscr');await wait();ok(!V.st.on&&!q('[data-dlk],.dlp,.dlpi,.dskb').length&&pop.lastChild.textContent==='new','off: nothing of it is left');set('set-dscr');await wait();ok(V.st.on&&pop.dataset.dlk==='fate','on again');pop.remove()}
// every card is drawn once without an error
let bad=[];L.cards.forEach(c=>{if(!K.SKIN[c.deck])return;try{K.skcard(ctx(),c.deck,{w:138,h:180,C:{n:c.name,p:'',t:c.text,b:[],col:'#888'},btn:[{x:9,y:150,w:50,h:21}]},0.5,1,{l:[0,0],v:0})}catch(e){bad.push(c.name+' '+e.message)}});ok(!bad.length,'every card can be painted '+bad.slice(0,3));
const o=await page();ok(!o.RealmDeckCards.on()&&!o.RealmDeckDeals.on()&&!o.RealmDeckScreen.on()&&!o.document.querySelector('.dskb'),'the other tests keep the old cards');
ok(!errs.filter(e=>!/Not impl/.test(e)).length,'no errors '+errs.filter(e=>!/Not impl/.test(e)).slice(0,2));
}catch(e){fails++;console.log('FAIL',e.stack)}
console.log(fails?fails+' FAILED':'ALL OK');process.exit(fails?1:0)})();
var P;
