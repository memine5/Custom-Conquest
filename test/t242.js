// Request GJ: Treasure option C on every card
const {JSDOM}=require('jsdom');
let h=require('./lib').html(process.argv[2]);
let fails=0;const ok=(c,m)=>{if(!c){fails++;console.log('FAIL',m)}else console.log('ok',m)};
(async()=>{try{
const w=new JSDOM(h,{runScripts:'dangerously',url:'http://localhost/',pretendToBeVisual:true}).window;await new Promise(r=>setTimeout(r,200));
w.matchMedia=w.matchMedia||(()=>({matches:false,addListener(){},addEventListener(){}}));
w.document.getElementById('m-local').click();
for(let i=0;i<4;i++)w.document.querySelectorAll('#lobby .rdy').forEach(b=>{if(!b.hidden&&b.getAttribute('aria-pressed')!=='true')b.click()});
w.document.getElementById('l-start').click();{const k=w.document.querySelector('#intro .iskip');if(k)k.click()}
const D=()=>w.RealmDebug(),G=()=>D().G,C=D().cells,R=w.RealmTreasure,X=w.RealmTreasureC;
const mk=(o,at,def='foot')=>{const u={id:G().nid++,def,owner:o,at,hp:5,left:0};G().units.push(u);return u};
const give=(k,key)=>{const d=R.TDEF.find(x=>x.k===key);G().tr.hand[k]=[{row:d.row,k:key}];R.tSync()};
const none=k=>{G().tr.hand[k]=[]};
R.tGain(1);
ok(R.TROWS.every(r=>r.c&&r.c.k&&r.c.t),'every row has an option C');
const land=C.findIndex((c,i)=>!c.sea&&!c.dungeon&&c.owner===1&&c.nb.some(n=>!C[n].sea&&!C[n].dungeon&&C[n].owner===1&&!G().units.some(u=>u.at===n&&u.owner!==1)));
const land2=C.findIndex(c=>!c.sea&&!c.dungeon&&c.owner===2);
// Quick march, Iron plating
const f=mk(1,land,'foot');const m0=R.mvOf(f);give(1,'footmv');ok(R.mvOf(f)===m0+1,'Foot C: +1 move');
const sg=mk(1,land,'siege');none(1);const b0=R.tbOf(sg);give(1,'sghp');ok(R.tbOf(sg)===b0+1,'Siege C: +1 HP');
// Gilded chest
none(1);const p0=X.sellPay(1,{row:'income'});give(1,'sell25');ok(X.sellPay(1,G().tr.hand[1][0])===25&&p0<25,'Income C: sells for 25g');
// Land tax: no region bonus, +1g per space
none(1);const i0=X.income(1);const own=C.filter(c=>c.owner===1).length;give(1,'regsp');const i1=X.income(1);
ok(i1>0&&X.income(1)===i1,'Regions C: income still works ('+i0+' -> '+i1+')');
// Hoard keeper
none(1);const dr=mk(1,land,'dragon');dr.moved=false;G().units=G().units.filter(u=>!(u.at===land&&u.def==='castle'));mk(1,land,'castle');const d0=X.income(1);give(1,'dgold');ok(X.income(1)===d0+5,'Dragons C: +5g for a Dragon that did not move');
dr.moved=true;ok(X.income(1)===d0,'a Dragon that moved gives nothing');
// Garrison
none(1);const castles=G().units.filter(u=>u.owner===1&&!u.dead&&X.isCastle(u)).length;const n0=G().units.length;
X.summons();const n1=G().units.length;give(1,'cslev');X.summons();ok(G().units.length-n1===5*castles&&castles>0&&n1===n0,'Castles C: 5 Foot Soldiers at each castle ('+castles+' castles)');
// Recycler
G().noCards=false;const ph0=G().ph;G().ph=1;none(1);const C0=G().cards;const ids=w.RealmCards.get().cards.slice(0,6).map(c=>c.id);
C0.pile[1]=ids.slice(0,3);C0.hand[1]=[ids[3],ids[4]];C0.disc[1]=[];give(1,'discdr');const hl=C0.hand[1].length;
X.discard(1,0);ok(C0.hand[1].length===hl,'Cards C: discarding draws one ('+C0.hand[1].length+')');
X.discard(1,0);ok(C0.hand[1].length===hl-1,'only once a turn ('+C0.hand[1].length+')');
G().ph=ph0;
// Wizard reroll
none(1);const wz=mk(1,land,'wizard');give(1,'wizre');
let rer=0;for(let i=0;i<40;i++){const b={at:land,att:{1:1},round:1,log:[],remote:{},assist:{}};X.rollSet(b,[wz]);if(b.wzr&&b.wzr[1])rer++}
ok(rer>0,'Wizards C: a missed die is rerolled once per battle ('+rer+'/40)');
// Monster loot
none(1);const mo=mk(1,land,'monster');give(1,'monloot');const e2=mk(2,land2,'foot');const adj=C[land2].nb.find(n=>!C[n].sea&&!C[n].dungeon);
mo.at=adj;mo.amok=true;const e3=mk(2,adj===land2?land:land2,'foot');
const g1=G().gold[1];X.amok();ok(mo.at!==adj&&G().gold[1]>=g1+1,'Monsters C: steals 1g when running amok ('+(G().gold[1]-g1)+')');
// Marine deck
none(1);const sea=C.findIndex(c=>c.sea);const sh=mk(1,sea,'warship');const cg=mk(1,sea,'monster');cg.on=sh.id;
const bs={at:sea,att:{},round:0,log:[],remote:{},assist:{}};
ok(X.pres(bs).indexOf(cg)<0,'no Marine deck: the cargo stays out of the battle');
give(1,'shipcg');ok(X.pres(bs).indexOf(cg)>=0,'Warships C: carried units join a battle at sea');
// Reckless raid
none(1);const du=C.findIndex(c=>c.dungeon);const hero=mk(1,du,'foot');hero.hero=1;
// Shield wall: keeps a unit swap
none(1);give(1,'fswap');const fa=mk(1,land,'foot');fa.hp=1;const fb=mk(1,land,'fighter');
const nb2=C[land].nb.find(n=>!C[n].sea&&!C[n].dungeon&&!G().units.some(u=>u.at===n&&u.owner!==1&&!u.dead));
const fj=mk(1,nb2,'fighter');fj.left=2;
const cnt=()=>G().units.filter(u=>u.owner===1&&u.at===land&&!u.dead).length;const bt={at:land,att:{},round:1,log:[],remote:{},assist:{},sides:[1,2]};const c0=cnt();
X.join(bt,1,[{u:fj,alert:true}]);
ok(fj.at===land&&cnt()===c0+1-1,'Fighters C: a unit leaves when they join ('+c0+' -> '+cnt()+')');
console.log(fails?'fails '+fails:'fails 0');process.exit(fails?1:0)}catch(e){console.log('ERR',e.stack);process.exit(1)}})()
