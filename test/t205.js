// Request EJ: what a dungeon / boss reward gives (cards, Trophy holders, steal pop-up, choice bars) waits for the reward text, like the gold.
const {JSDOM}=require('jsdom');
let h=require('./lib').html(process.argv[2]);
const w=new JSDOM(h,{runScripts:'dangerously',url:'http://localhost/',pretendToBeVisual:true}).window;let fails=0;
const ok=(c,m)=>{if(!c){fails++;console.log('FAIL',m)}else console.log('ok',m)};
setTimeout(async()=>{try{
const D=()=>w.RealmDebug(),G=()=>D().G,cells=D().cells,api=D().api,d=w.document,H=w.RealmRewardHold;
api.showScreen('game');G().sandbox=false;G().units=G().units.filter(u=>u.owner===9||u.def==='castle');
const X=G().units.find(u=>u.def==='castle'&&u.owner===1).at;
const C=G().cards;C.deck[1]='stone';C.hand[1]=['stone-toll-gates'];G().ph=2;G().dfxn=899;api.render();
ok(!H.busy(),'no fight is being played at the start');
// a reward gives an Event card: the mark/get pair sees it
const m=H.mark(1);C.hand[1].push('stone-unyielding');const c=H.get(m);
ok(c.e.length===1&&c.e[0]==='stone-unyielding'&&c.t.length===0,'the card a reward gave is recorded: '+JSON.stringify(c));
G().dfx=[{at:X,k:1,t:G().turn,s:900,g:0,a:0,c:c,tx:'+card'}];G().dfxn=900;api.render();
const cardsShown=()=>[...d.querySelectorAll('#handbar .hcard')].map(e=>e.getAttribute('data-card')).filter(Boolean);
ok(!cardsShown().includes('stone-unyielding')&&cardsShown().includes('stone-toll-gates'),'the new card is not in the shown hand yet: '+cardsShown());
ok(C.hand[1].includes('stone-unyielding'),'but the game state has it');
H.played(G().dfx[0]);
ok(cardsShown().includes('stone-unyielding'),'when the reward text plays the card is shown');
ok(C.hand[1].filter(x=>x==='stone-unyielding').length===1,'and the hand is whole afterwards');
// a Trophy card that changed hands waits too
G().bs=G().bs||{lairs:[],pw:{},lk:{},tf:[],tfn:0};G().bs.pw={};
G().bs.pw['Mountain Warden']=1;
G().dfx.push({at:X,k:1,t:G().turn,s:901,g:0,a:0,c:{e:[],t:[]},tp:{pw:{'Mountain Warden':0},tf:0},tx:'+trophy'});G().dfxn=901;api.render();
ok(G().bs.pw['Mountain Warden']===1,'the game keeps the Trophy holder');
ok(d.querySelectorAll('#handbar .hcard.tro').length===0,'the Trophy card is not in the shown hand yet');
ok(H.held().some(x=>x.s===901),'the Trophy reward is held');
H.played(G().dfx[1]);
ok(G().bs.pw['Mountain Warden']===1&&!H.held().some(x=>x.s===901),'released after its text');
ok(d.querySelectorAll('#handbar .hcard.tro').length===1,'the Trophy card is in the hand when its text has played');
// a snapshot for a guest does not carry other seats' reward cards
const sn=D().snapshot(2);
const e0=(sn.G.dfx||[]).find(x=>x.s===900);ok(!e0||!e0.c||e0.c.e.length===0,'other seats get no card ids: '+JSON.stringify(e0&&e0.c));
console.log(fails?'FAILED '+fails:'ALL OK');process.exit(fails?1:0)}catch(e){console.log('ERR',e.stack);process.exit(1)}},300);
