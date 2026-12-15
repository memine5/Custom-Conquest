// Request ER: unit popups show every change (Treasure options, Forge equipment, tempering, other kingdoms' units)
const {JSDOM}=require('jsdom');
let h=require('./lib').html(process.argv[2]);
let fails=0;const ok=(c,m)=>{if(!c){fails++;console.log('FAIL',m)}else console.log('ok',m)};
(async()=>{try{
const w=new JSDOM(h,{runScripts:'dangerously',url:'http://localhost/',pretendToBeVisual:true}).window;await new Promise(r=>setTimeout(r,150));
w.matchMedia=w.matchMedia||(()=>({matches:false,addListener(){},addEventListener(){}}));
w.document.getElementById('m-sand').click();const D=w.RealmDebug(),C=D.cells,P=D.perform,G=()=>w.RealmDebug().G,R=w.RealmTreasure,U=w.RealmUnitTips;
const land=n=>!C[n].sea&&!C[n].dungeon;const cap=C.findIndex(c=>c.cap===1);const nb=C[cap].nb.filter(land);
const def=id=>w.RealmRoster().find(d=>d.id===id);
const names=d=>d.kw.map(k=>k.n.toLowerCase());
const spawn=(id,o,at)=>{P({a:'sbspawn',def:id,o,n:1,at,as:o});return G().units.filter(u=>u.def===id&&u.owner===o&&u.at===at).pop()};
const hand=(k,key)=>{const c=R.TDEF.find(x=>x.k===key);G().tr.hand[k]=[{row:c.row,k:key}];R.tSync()};
const f=spawn('foot',2,nb[0]);
ok(names(U.uTipDef(f,def('foot'))).includes('strength in numbers'),'no card: Foot Soldier popup is normal');
hand(2,'footT');
let t=U.uTipDef(f,def('foot'));
ok(names(t).includes('tough')&&!names(t).includes('strength in numbers'),'Foot B: Tough instead of Strength in numbers');
ok(t.kw.find(k=>k.n.toLowerCase()==='tough').src==='Treasure','the gained keyword is tagged Treasure');
const f1=spawn('foot',1,nb[1]);
ok(names(U.uTipDef(f1,def('foot'))).includes('strength in numbers'),'the other kingdom\'s Foot Soldier is unchanged (popup follows the owner, not the viewer)');
hand(2,'monhp');const mo=spawn('monster',2,nb[0]);t=U.uTipDef(mo,def('monster'));
ok(t.hp===def('monster').hp+1&&!names(t).includes('run amok')&&t.inf.some(x=>/Thick hide/.test(x.n)),'Monster A: +1 HP, no Run amok, extra line');
hand(2,'shipmv');const sh=spawn('warship',2,nb[0]);t=U.uTipDef(sh,def('warship'));ok(t.move===def('warship').move+1,'Warship B: +1 move shown');
hand(2,'fcrit');const fi=spawn('fighter',2,nb[0]);t=U.uTipDef(fi,def('fighter'));ok(t.inf.some(x=>/Duelling/.test(x.n)),'Fighters A: extra line');
// tempered unit only
G().tr.hand[2]=[];R.tSync();const f3=spawn('foot',2,nb[0]);f3.tmp=['footT'];
ok(names(U.uTipDef(f3,def('foot'))).includes('tough')&&names(U.uTipDef(f,def('foot'))).includes('strength in numbers'),'a tempered unit shows it, its sibling does not');
// Forge equipment
G().foA=[{u:f.id,c:'forge-masterwork-plate',k:2}];f.mhp=0;
t=U.uTipDef(f,def('foot'));ok(t.inf.some(x=>/Masterwork/i.test(x.n)),'Forge equipment gets a line');
// buy buttons
G().tr.hand[1]=[];hand(1,'wizpw');const tb=U.uTipBuy(def('wizard'));
ok(names(tb).includes('powerful attack')&&!names(tb).includes('arcane sight'),'buy popup follows the buying player\'s cards');
// real popup DOM
hand(2,'footT');
{const a=w.document.createElement('div');w.document.body.appendChild(a);const ut=w.document.getElementById('utip');
 if(ut){U.unitTip(U.uTipDef(f3,def('foot')),a);ok(/Tough/.test(ut.textContent)&&/Treasure/.test(ut.textContent)&&!/Strength in numbers/.test(ut.textContent),'the real popup lists Tough (Treasure) and not Strength in numbers')}
 else console.log('skip DOM popup check (no hook)');}
console.log(fails?'fails '+fails:'fails 0');process.exit(fails?1:0)}catch(e){console.log('ERR',e.stack);process.exit(1)}})()
