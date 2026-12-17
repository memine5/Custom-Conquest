// Card reworks batch: castle/fort hp, Shooting Star, dungeon reveals, Dowsing, lasting cards destroyed, Encore morph,
// Banish enemies, Stone Roads bridges, Pick a Card, multi Bribe / Hostile Takeover, game timer.
const {JSDOM}=require('jsdom');
let h=require('./lib').html(process.argv[2]);
const w=new JSDOM(h,{runScripts:'dangerously',url:'http://localhost/',pretendToBeVisual:true}).window;let fails=0;
const ok=(c,m)=>{if(!c){fails++;console.log('FAIL',m)}else console.log('ok',m)};
setTimeout(()=>{try{
const D=()=>w.RealmDebug(),G=()=>D().G,cells=D().cells,api=D().api,d=w.document,C=()=>G().cards;
api.showScreen('game');G().sandbox=false;G().noCards=false;
const lib=w.RealmCards.get();const deck=n=>lib.decks.find(x=>new RegExp(n,'i').test(x.name));
const free=n=>!cells[n].sea&&!cells[n].dungeon&&!G().units.some(u=>u.at===n);
G().units=G().units.filter(u=>u.owner===9||u.def==='castle');
const add=(def,at,o,ex)=>{const u=Object.assign({id:G().nid++,def,owner:o,at,hp:3,left:3},ex||{});G().units.push(u);return u};
const give=(k,id)=>{C().hand[k]=[id]};
const play=(k,p)=>D().perform({a:'playfx',i:0,p:p||{}, as:k});
// ---- 9. hp
const R=w.RealmRoster();ok(R.find(x=>x.id==='castle').hp===3&&R.find(x=>x.id==='fort').hp===5,'castles have 3 hp, Fortifications 5');
// ---- 3. shooting star
D().perform({a:'deck',deck:deck('nebula').id});
const X=cells.map((c,i)=>i).filter(free)[0];
const f1=add('fighter',X,2,{hp:3});G().ph=2;
const origR=w.Math.random;w.Math.random=()=>0;w.RealmArcana.st(1).on=1;w.RealmArcana.st(1).mana=50;G().cards.deck[1]='arcana';
let e=D().perform({a:'arcast',id:w.RealmArcana.id('Disintegrate'),p:{s_hit:X},as:1});w.Math.random=origR;
ok(!e&&f1.hp===1,'Disintegrate: 1d4 roll of 1 = 1 hit of 2 damage (fighter 3 -> 1): '+e+' hp '+f1.hp);
w.RealmArcana.st(1).on=0;
// ---- 5. dowsing draw
G().cards.deck[1]='stars';
D().perform({a:'deck',deck:deck('fate').id});
give(1,'fate-future-sight');e=play(1,{});
ok(!e&&C().dws&&C().dws[1]===1,'Dowsing gives a permanent buff: '+e);
ok(!C().disc[1].includes('fate-future-sight')&&!C().hand[1].includes('fate-future-sight'),'a lasting card is removed from the game when played (not in discard)');
C().hand[1]=[];C().disc[1]=[];C().pile[1]=['a-card','b-card','c-card','d-card','e-card'].map((x,i)=>['blood-offering','greed-embezzlement','fate-scry','momentum-sprint','nature-ambush'][i]);
const top3=C().pile[1].slice(-3).reverse();
api.drawFor(1,1);
ok(C().dpk&&C().dpk[1]&&C().dpk[1].ids.join()===top3.join(),'drawing shows the top 3 cards to pick from: '+(C().dpk&&C().dpk[1]&&C().dpk[1].ids));
e=D().perform({a:'dowsepick',j:1,as:1});
ok(!e&&C().hand[1].length===1&&C().hand[1][0]===top3[1]&&C().pile[1].length===4&&!C().dpk[1],'picking draws that card and shuffles the other two back: hand '+C().hand[1]+' pile '+C().pile[1].length);
// ---- 2. dungeon reveals
const dun=cells.map((c,i)=>i).filter(i=>cells[i].dungeon);
dun.forEach(n=>{if(!G().units.some(u=>u.at===n&&u.owner===9))G().units.push({id:G().nid++,def:'guardian',owner:9,at:n,hp:3,left:0,dice:[6,6,6],full:[6,6,6]})});
D().perform({a:'deck',deck:deck('forge').id});
give(1,'forge-prospector-s-claim');e=play(1,{});
ok(!e&&G().units.filter(u=>u.owner===9&&u.def==='guardian').every(u=>(u.seen||[]).includes(1)),'Prospector\'s Claim reveals every dungeon to you: '+e);
// ---- 4. encore morph
D().perform({a:'deck',deck:deck('illusion').id});
G().ilLast=[0,'greed-embezzlement',0,0,0];C().hand[1]=['illusion-encore'];G().ph=2;api.render();
const ec=d.querySelector('#handbar .hcard.encmorph');
ok(ec&&/Embezzlement/i.test(ec.querySelector('b').textContent),'Encore in hand shows the last played card: '+(ec&&ec.querySelector('b').textContent));
// ---- 1. Banish an enemy
const Y=cells.map((c,i)=>i).filter(free)[1];
const en=add('foot',Y,2),en2=add('foot',Y,2);
give(1,'illusion-banish');e=play(1,{il_bg:Y+'|2'});
ok(!e&&!G().units.includes(en)&&(G().ilban||[]).length>=2,'Banish takes an enemy group off the map until next turn: '+e);
// ---- 6. stone roads: bridges for everyone
const seaCell=cells.findIndex((c,i)=>c.sea&&c.nb.filter(n=>!cells[n].sea&&!cells[n].dungeon).length>=2&&c.nb.every(n=>!G().units.some(u=>u.at===n&&u.owner!==9&&u.def!=='castle')));
if(seaCell>=0){const ln=cells[seaCell].nb.filter(n=>!cells[n].sea&&!cells[n].dungeon);let A=ln[0],B=-1;
 for(const n of ln.slice(1)) if(!cells[A].nb.includes(n)){B=n;break}
 if(B>=0){G().fx=G().fx||{};G().fx.roads=[[],[[A,seaCell],[seaCell,B]],[],[],[]];
  G().units=G().units.filter(u=>u.owner===9||u.def==='castle');G().ph=2;G().ms='move';
  const man=add('foot',A,2,{left:3});
  const rr=w.RealmSim().reach?null:null;
  const idm={[man.id]:true};
  const sv=D().api.setMoveSel; sv(idm,A);
  const r=w.RealmSim().reachFor?0:0;
  // use the game's own reach through a move
  const e2=D().perform({a:'move',ids:idm,to:B,as:2});
  ok(!e2&&man.at===B,'an enemy of the road owner crosses the road bridge over the sea: '+e2+' at '+man.at+' wanted '+B);
 }}
// ---- 7. Pick a Card
const t7=C().hand[2]=['blood-offering','greed-embezzlement'];
D().perform({a:'deck',deck:deck('illusion').id});
G().ph=6;give(1,'illusion-pick-a-card');e=play(1,{il_pl:2});
ok(!e&&C().ilpk&&C().ilpk[1]&&C().ilpk[1].ids.join()===t7.join(),'Pick a Card reveals the target\'s hand to you: '+e);
D().perform({a:'ilpickcard',j:0,as:1});
const q=(G().ilq||[])[0];
ok(q&&q.kind==='pick'&&q.a==='blood-offering','you picked one of their cards');
D().perform({a:'ilans',id:q.id,v:1,as:2});
ok(!C().hand[2].includes('blood-offering')&&C().disc[2].includes('blood-offering')&&C().th[1].includes('blood-offering'),'a different pick: they keep a copy in their discard, you get it in the destroyed-after-use slot');
// ---- 8. multi Hostile Takeover
G().units=G().units.filter(u=>u.owner===9||u.def==='castle');G().ph=2;
const Z=cells.map((c,i)=>i).filter(free);
const a1=add('foot',Z[2],3),a2=add('foot',Z[2],3),a3=add('fighter',Z[3],4);G().gold[1]=100;
give(1,'greed-hostile-takeover');
const g0=G().gold[1];
e=play(1,{tkn:{[Z[2]+'|foot']:2,[Z[3]+'|fighter']:1}});
ok(!e&&[a1,a2,a3].every(u=>u.owner===1)&&G().gold[1]===g0-(2*1*2+2*3*1),'Hostile Takeover buys units in two spaces for 2x their combined cost: '+e+' gold '+G().gold[1]);
// ---- roads are one shape per road
const ch1=api.stRoadChains([[1,2],[2,3],[3,4]]);ok(ch1.length===1&&ch1[0].join()==='1,2,3,4'||ch1[0].join()==='4,3,2,1','a road across several spaces is one chain: '+JSON.stringify(ch1));
const ch2=api.stRoadChains([[1,2],[2,3],[2,4]]);ok(ch2.length===3,'a junction splits roads into one line per stretch: '+ch2.length);
// ---- roads are drawn under the tokens and effects
G().fx=G().fx||{};G().fx.roads=[[],[[cells.findIndex(c=>!c.sea&&!c.dungeon),cells.findIndex(c=>!c.sea&&!c.dungeon)+1]],[],[],[]];api.render();
const rl=d.getElementById('roadlayer'),kids=[...d.getElementById('map').children];
const tokIdx=kids.findIndex(e=>e.querySelector&&e.querySelector('[data-tok]')||e.id==='tokG'),rlIdx=kids.indexOf(rl);
ok(!!rl&&rl.querySelectorAll('.proad').length>=1,'roads are drawn on their own layer');
ok(rlIdx>=0&&(tokIdx<0||rlIdx<tokIdx)&&rlIdx<kids.indexOf(d.getElementById('pfxt')||kids[kids.length-1]),'the road layer sits under the tokens and the top effects');
// ---- 12. timer
G().pt=1*3600000+23*60000+5000;G().turn=4;G().ph=2;api.render();
ok(/Turn 4 . 1h 23m/.test(d.getElementById('tt').textContent),'the turn label shows the play time: '+d.getElementById('tt').textContent);
ok(api.clockText(23*60000)==='23m','under an hour it is just minutes');
}catch(e){fails++;console.log('ERR',e.stack)}
console.log(fails?fails+' FAILED':'ALL OK');process.exit(fails?1:0)},2500);
