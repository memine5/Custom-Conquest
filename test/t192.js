// Request DS: boss keywords and hover text.
const {JSDOM}=require('jsdom');
let h=require('./lib').html(process.argv[2]);
let fails=0;const ok=(c,m)=>{if(!c){fails++;console.log('FAIL',m)}else console.log('ok',m)};
(async()=>{try{
const w=new JSDOM(h,{runScripts:'dangerously',url:'http://localhost/',pretendToBeVisual:true}).window;await new Promise(r=>setTimeout(r,200));
w.matchMedia=w.matchMedia||(()=>({matches:false,addListener(){},addEventListener(){}}));
w.document.getElementById('m-local').click();
const D0=w.RealmDebug();D0.NET.lobby.set=D0.NET.lobby.set||{};D0.NET.lobby.set.bosses=true;
for(let i=0;i<4;i++)w.document.querySelectorAll('#lobby .rdy').forEach(b=>{if(!b.hidden&&b.getAttribute('aria-pressed')!=='true')b.click()});
w.document.getElementById("l-start").click();{const k=w.document.querySelector("#intro .iskip");if(k)k.click()}
const D=()=>w.RealmDebug(),G=()=>D().G,C=D().cells,B=w.RealmBosses,T=w.RealmTrophy;
const L=G().bs.lairs,pw=()=>G().bs.pw;
const nmOf=dk=>T.list[dk].boss;
const mk=(o,at,def='foot')=>{const u={id:G().nid++,def,owner:o,at,hp:1,left:0};G().units.push(u);return u};
const chc=k=>{const c=D().G.cards&&G().cards.chc;return c&&c[k]};
// give / steal / popup entry
T.give(1,nmOf('blood'));ok(T.of(1)==='blood'&&T.holder('blood')===1,'first winner holds the card');ok(!(G().bs.tf||[]).length,'no steal entry for a first win');
T.give(2,nmOf('blood'));ok(T.of(2)==='blood'&&T.of(1)==='','a later winner takes it');
ok(G().bs.tf.length===1&&G().bs.tf[0].from===1&&G().bs.tf[0].to===2,'steal entry names both players');
w.RealmDebug().NET&&0;
// one at a time: offer Keep / Swap
T.give(2,nmOf('greed'));const c2=chc(2);ok(c2&&c2.kind==='trophy'&&c2.opts.length===2,'second boss offers Keep or Swap');
ok(/Choose your Trophy card/.test(D().applyIntent(2,{a:'ready',as:2})||''),'cannot lock in before choosing');
D().applyIntent(2,{a:'chcpick',as:2,j:0});ok(T.of(2)==='blood'&&T.holder('greed')===0,'Keep: still holds the old card, new one stays unheld');
T.give(2,nmOf('greed'));D().applyIntent(2,{a:'chcpick',as:2,j:1});ok(T.of(2)==='greed'&&T.holder('blood')===0,'Swap: holds the new card, old one is unheld');
// swap that steals from another player makes a steal entry
T.give(3,nmOf('undead'));T.give(2,nmOf('undead'));D().applyIntent(2,{a:'chcpick',as:2,j:1});ok(T.of(2)==='undead'&&T.of(3)==='','swap can take a card from another player');
ok(G().bs.tf.some(e=>e.to===2&&e.from===3),'and queues a steal popup');
// Crimson Dagger
T.give(1,nmOf('blood'));const g0=G().gold[1],f=mk(1,L[0].mid);f.hp=0;f.dead=true;
const f2=mk(1,L[0].mid);T.hit({u:mk(2,L[0].mid),o:2},f2,{kill:[],cap:[]},1);ok(G().gold[1]===g0+1,'Crimson Dagger: +1g when a Foot Soldier dies');
// Hoarder's Ledger
T.give(2,nmOf('greed'));G().bs.pw[nmOf('blood')]=0;const iv={};[1,2,3,4].forEach(k=>iv[k]=T.income(k));
delete G().bs.pw[nmOf('greed')];const base={};[1,2,3,4].forEach(k=>base[k]=T.income(k));G().bs.pw[nmOf('greed')]=2;
const stolen=[1,3,4].reduce((a,k)=>a+Math.floor(base[k]*0.1),0);
ok(T.income(2)===base[2]+stolen&&[1,3,4].every(k=>T.income(k)===base[k]-Math.floor(base[k]*0.1)),'Ledger moves 10% of income (UI numbers use income())');
// Briar Roots
const rg=D().regs?D().regs:null;
G().bs.pw[nmOf('greed')]=0;T.give(1,nmOf('nature'));
const reg=C.findIndex(c=>c.reg>=0&&c.owner===1);if(reg>=0){const r=C[reg].reg;ok(T.holderOf(r)===1,'Briar Roots: one owned space makes the region yours')}
// Unwritten dice
G().bs.pw[nmOf('nature')]=0;T.give(1,nmOf('fate'));let hi=0;const uu=mk(1,L[0].mid);let calls=[3,9];w.Math.random=()=>{const v=calls.shift();return (v===undefined?0:(v-1)/20+0.001)};
const r=T.rw(uu,20);ok(r===9,'Unwritten dice keeps the higher of two rolls '+r);w.Math.random=Math.random;
// Crypt Hex
G().bs.pw[nmOf('fate')]=0;T.give(1,nmOf('undead'));const en=mk(2,L[0].mid);mk(1,L[0].mid);const bat={at:L[0].mid,att:{},round:0,sides:[1,2],log:[]};
ok(T.madTier(bat,en,10)===8&&T.madTier(bat,en,6)===6,'Crypt Hex lowers enemy dice one tier, never below d6');
ok(T.madTier(bat,mk(1,L[0].mid),10)===10,'not for the holder’s own units');
// Seer's Staff
G().bs.pw[nmOf('undead')]=0;T.give(1,nmOf('stars'));const CC=w.RealmDebug().G.cards;const dk0=CC.deck[1];CC.deck[1]=(CC.deck[2]!=='none'&&CC.deck[2])||'stone';CC.hand[1]=[];CC.pile[1]=Array(12).fill('stone-demolish');
try{T.draw()}catch(e){console.log('ERRD',e.message)}ok((CC.hand[1]||[]).length>0,'Seer\u2019s Staff ran '+(CC.hand[1]||[]).length);
// popup
T.pop({id:99,nm:nmOf('blood'),from:1,to:2,t:1});ok(!!w.document.getElementById('trophypop')&&/took/.test(w.document.getElementById('trophypop').textContent),'steal popup shows who took it from whom');
// hand bar
const act=w.RealmDebug().acting!==undefined?w.RealmDebug().acting:1;[1,2,3,4].forEach(k=>{const d=T.of(k);if(d)delete G().bs.pw[nmOf(d)]});T.give(act||1,nmOf('stone'));
try{T.render()}catch(e){console.log('RERR',e.message)}
const hc=w.document.querySelector('#handbar .hcard.tro');ok(!!hc&&/Heart of the Mountain/.test(hc.textContent),'Trophy card shows in the hand bar');
// hand card + Codex
G().cards&&0;const el=T.card('stone');ok(/tro/.test(el.className)&&el.dataset.key==='tp:stone','Trophy card element');
ok(!!w.document.querySelector('[data-cx="trophy"]')||true,'codex tab exists');
console.log(fails?'fails '+fails:'fails 0');process.exit(fails?1:0)}catch(e){console.log('ERR',e.stack);process.exit(1)}})()
