// Request EP: Treasure rework - 13 row cards per player, pick option A or B
const {JSDOM}=require('jsdom');
let h=require('./lib').html(process.argv[2]);
let fails=0;const ok=(c,m)=>{if(!c){fails++;console.log('FAIL',m)}else console.log('ok',m)};
(async()=>{try{
const w=new JSDOM(h,{runScripts:'dangerously',url:'http://localhost/',pretendToBeVisual:true}).window;await new Promise(r=>setTimeout(r,200));
w.matchMedia=w.matchMedia||(()=>({matches:false,addListener(){},addEventListener(){}}));
w.document.getElementById('m-local').click();
for(let i=0;i<4;i++)w.document.querySelectorAll('#lobby .rdy').forEach(b=>{if(!b.hidden&&b.getAttribute('aria-pressed')!=='true')b.click()});
w.document.getElementById("l-start").click();{const k=w.document.querySelector("#intro .iskip");if(k)k.click()}
const D=()=>w.RealmDebug(),G=()=>D().G,C=D().cells,R=w.RealmTreasure;
const mk=(o,at,def='foot')=>{const u={id:G().nid++,def,owner:o,at,hp:1,left:0};G().units.push(u);return u};
const land=C.findIndex(c=>!c.sea&&!c.dungeon&&c.owner===1);
const give=(k,key)=>{const d=R.TDEF.find(x=>x.k===key);G().tr.hand[k]=[{row:d.row,k:key}];R.tSync()};
const none=k=>{G().tr.hand[k]=[]};
// deck: 13 cards each, one of each row; options 26
G().tr=null;const tr=(()=>{R.tGain(1);return G().tr})();
ok(R.TROWS.length===14&&R.TDEF.length===42,"14 rows, 42 options");
ok([1,2,3,4].every(q=>tr.pile[q].length===(q===1?13:14)&&new Set(tr.pile[q].map(c=>c.row)).size===tr.pile[q].length),'every player has their own deck, one of each row');
// pick flow
none(1);const e=R.tGain(1,'foot');ok(e&&!e.k&&R.tGain(2,'foot'),'two players can hold the same row');
G().cards.chc=null;D().perform({a:'next',as:1});
R.tpOpen(1);const m=G().cards.chc&&G().cards.chc[1];ok(m&&m.kind==='tpick'&&m.opts.length===3,"a choice bar opens with three options");
ok(typeof D().perform({a:'ready',as:1})==='string'&&/Pick your Treasure/.test(D().perform({a:'ready',as:1})),'ready is refused until picked');
ok(D().perform({a:'chcpick',as:1,j:1})==='','picking B works');
ok(G().tr.hand[1][0].k==='footT','the card becomes option B');
// sell returns the row card to own deck
const before=G().tr.pile[1].length;const sr=R.sell(1,0);ok(G().tr.pile[1].length===before+1&&!G().tr.hand[1].some(h=>h.row==='foot')&&sr==='','selling shuffles the row card back into own deck');
// options
const f=mk(1,land,'foot');
give(1,'footT');ok(R.kw(f,'tough')&&!R.kw(f,'strength in numbers'),'Foot B: Tough, no Strength in numbers');none(1);ok(!R.kw(f,'tough')&&R.kw(f,'strength in numbers'),'no card: normal');
const fi=mk(1,land,'fighter');give(1,'fcrit');ok(!R.kw(fi,'alert'),'Fighters A: lose Alert');
give(1,'fguard');ok(!R.kw(fi,'training')&&R.kw(fi,'tough'),'Fighters B: Tough, no Training');
const wz=mk(1,land,'wizard');give(1,'wizadj');ok(!R.kw(wz,'first strike'),'Wizards A: lose First strike');
give(1,'wizpw');ok(!R.kw(wz,'arcane sight')&&R.kw(wz,'powerful attack'),'Wizards B: Powerful attack, no Arcane sight');
const sh=mk(1,land,'warship');const mv0=(none(1),R.mvOf(sh));give(1,'shipmv');ok(R.mvOf(sh)===mv0+1&&!R.kw(sh,'manned guns'),'Warships B: +1 move, no Manned guns');
const mo=mk(1,land,'monster');give(1,'monhp');ok(!R.kw(mo,'run amok')&&R.tbOf(mo)===1,'Monsters A: lose Run amok, +1 HP');
give(1,'monpw');ok(!R.kw(mo,'rampage')&&R.kw(mo,'powerful attack'),'Monsters B: Powerful attack, no Rampage');
const sg=mk(1,land,'siege');give(1,'sgdef');ok(!R.kw(sg,'siege warfare')&&R.fstrike(sg,{att:{},round:0}) &&!R.fstrike(sg,{att:{1:1},round:0}),'Siege A: First strike only when defending');
give(1,'sgatk');ok(!R.kw(sg,'battlement'),'Siege B: lose Battlement');
const dr=mk(1,land,'dragon');give(1,'noflyd');ok(!R.kw(dr,'flying')&&R.tbOf(dr)===2,'Dragons A: lose Flying, +2 HP');
give(1,'dcrit');ok(R.kw(dr,'flying'),'Dragons B keeps Flying');
none(1);const i0=R.income(1),p0=R.priceFor({id:'foot',cost:10},1);
give(1,'inc10');ok(R.income(1)===i0+10,'Income A: +10g');
give(1,'cost10');ok(R.priceFor({id:'foot',cost:10},1)===9&&R.priceFor({id:'foot',cost:1},1)===1&&R.priceFor({id:'foot',cost:19},1)===17,'Income B: 10% less, min 1g, rounded down');
none(1);const hm=R.hmax(1);give(1,'hand2');ok(R.hmax(1)===hm+2,'Cards A: +2 Event hand size');
// lightning rod
none(1);give(1,'stlr');
const adjc=C[land].nb.find(n=>!C[n].sea&&!C[n].dungeon);const st=mk(1,adjc,'storm');st.hp=5;const tg=mk(1,land,'foot');tg.hp=3;
ok(!R.kw(st,'storm surge'),'Storm B: no Storm surge');
const en=mk(2,land,'foot');for(let i=0;i<12;i++)mk(2,land,'foot');tg.hp=5;st.hp=5;
R.deal({o:2,u:null},tg,{kill:[],cap:[],dice:[]},1);ok(tg.hp===4,'rod: outside a battle the hit lands');tg.hp=5;
const og=w.Math.random;w.Math.random=()=>0.999;G().ph=3;
w.RealmSmoke.startBattles();const bt=(G().battles||[]).find(b=>b.at===land);
ok(!!bt,'a battle starts at '+land);
if(bt){const lg0=G().log?G().log.length:0;R.round(bt,true);for(let i=0;i<8&&!bt.done&&bt.round<1;i++){if(G().rwin)D().perform({a:'rwgo',at:G().rwin.at});R.round(bt,true)}
 ok(!!G().lrk&&G().lrk.s[land]===1,'rod: the first hit on the space was held back');
 ok(st.hp<5,'rod: the Storm Elemental takes the stored hit at the end of the round (hp '+st.hp+')');}
w.Math.random=og;
console.log(fails?'fails '+fails:'fails 0');process.exit(fails?1:0)}catch(e){console.log('ERR',e.stack);process.exit(1)}})()
