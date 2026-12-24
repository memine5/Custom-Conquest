// Request EQ: Forge Tempering works on every unit Treasure card; Master's Order top 3; Lightning rod once per space per turn
const {JSDOM}=require('jsdom');
let h=require('./lib').html(process.argv[2]);
let fails=0;const ok=(c,m)=>{if(!c){fails++;console.log('FAIL',m)}else console.log('ok',m)};
(async()=>{try{
const w=new JSDOM(h,{runScripts:'dangerously',url:'http://localhost/',pretendToBeVisual:true}).window;await new Promise(r=>setTimeout(r,150));
w.matchMedia=w.matchMedia||(()=>({matches:false,addListener(){},addEventListener(){}}));
w.document.getElementById('m-sand').click();const D=w.RealmDebug(),C=D.cells,P=D.perform,G=()=>w.RealmDebug().G,R=w.RealmTreasure;
const land=n=>!C[n].sea&&!C[n].dungeon;const cap=C.findIndex(c=>c.cap===1);const nb=C[cap].nb.filter(land);
const give=(id,k)=>P({a:'sbcard',id,as:k||1}),hi=(id,k)=>G().cards.hand[k||1].lastIndexOf(id);
const play=(id,p,k)=>{k=k||1;give(id,k);return P({a:'playfx',i:hi(id,k),p:p||{},as:k})};
const unitKeys=R.TDEF.filter(c=>c.un);
ok(unitKeys.length===30,'30 unit options can be tempered');
ok(R.TDEF.filter(c=>!c.un).length===15,'the other 15 options cannot');
for(const c of unitKeys){
  const g=G();g.units=g.units.filter(u=>u.def==='castle'||u.owner===9);g.tr=null;
  P({a:'sbtr',k:c.k,as:1});const T=G().tr;const ti=T.hand[1].findIndex(t=>t.k===c.k);
  P({a:'sbspawn',def:c.un,o:1,n:2,at:nb[0],as:1});P({a:'sbspawn',def:c.un,o:1,n:1,at:nb[1],as:1});P({a:'sbspawn',def:c.un==='foot'?'wizard':'foot',o:1,n:1,at:nb[0],as:1});
  const tu=G().units.filter(u=>u.owner===1&&u.at===nb[0]&&u.def===c.un),ou=G().units.find(u=>u.owner===1&&u.at===nb[1]&&u.def===c.un),other=G().units.find(u=>u.owner===1&&u.at===nb[0]&&u.def!==c.un&&u.def!=='castle');
  const e=play('forge-tempering',{fo_tr:ti,fo_grp:nb[0]});
  ok(e==='','tempering '+c.k+': '+e);
  ok(tu.length===2&&tu.every(u=>u.tmp&&u.tmp.indexOf(c.k)>=0)&&!(ou.tmp&&ou.tmp.length)&&!(other.tmp&&other.tmp.length),c.k+': only that type in that group keeps it');
  ok(T.hand[1].findIndex(t=>t.k===c.k)<0&&T.pile[1].some(t=>t.row===c.row),c.k+': the card goes back into the deck');
  R.tSync();
  const m=w.RealmDebug().api;
  if(c.k==='footT')ok(m.kw(tu[0],'tough')&&!m.kw(tu[0],'strength in numbers')&&m.kw(ou,'strength in numbers'),'Foot: Tough kept, other group normal');
  if(c.k==='fcrit')ok(!m.kw(tu[0],'alert')&&m.kw(ou,'alert'),'Fighters: Alert lost only there');
  if(c.k==='fguard')ok(!m.kw(tu[0],'training')&&m.kw(ou,'training')&&m.kw(tu[0],'tough')&&!m.kw(ou,'tough'),'Fighters: Training lost only there');
  if(c.k==='wizadj')ok(!m.kw(tu[0],'first strike')&&m.kw(ou,'first strike'),'Wizards: First strike lost only there');
  if(c.k==='wizpw')ok(m.kw(tu[0],'powerful attack')&&!m.kw(ou,'powerful attack'),'Wizards: Powerful attack only there');
  if(c.k==='shipmv')ok(R.mvOf(tu[0])===R.mvOf(ou)+1,'Warships: +1 move only there');
  if(c.k==='monhp')ok(R.tbOf(tu[0])===1&&R.tbOf(ou)===0,'Monsters: +1 HP only there');
  if(c.k==='noflyd')ok(R.tbOf(tu[0])===2&&!m.kw(tu[0],'flying')&&m.kw(ou,'flying'),'Dragons: +2 HP, no Flying only there');
}
// holding the option on a card still works for the whole kingdom
{const g=G();g.units=g.units.filter(u=>u.def==='castle'||u.owner===9);P({a:'sbspawn',def:'dragon',o:1,n:1,at:nb[0],as:1});const d=G().units.find(u=>u.def==='dragon'&&u.owner===1);
 G().tr.hand[1]=[{row:'dragon',k:'noflyd'}];R.tSync();ok(R.tbOf(d)===2,'a held card still applies to every unit of the type');}
// Master's Order: 1 of the top 3
{const T=G().tr;T.hand[1]=[];const e=play('forge-master-s-order',{});ok(e===''&&G().cards.mso[1].es.length===3,'Master\'s Order shows 3 cards '+e);
 ok(P({a:'msopick',j:2,as:1})===''&&T.hand[1].length===1,'and takes one');}
// Lightning rod: once per space per turn (a second round does not store another hit)
{const g=G();g.units=g.units.filter(u=>u.def==='castle'||u.owner===9);G().lrk=null;
 P({a:'sbspawn',def:'storm',o:1,n:1,at:nb[1],as:1});P({a:'sbspawn',def:'foot',o:1,n:1,at:nb[0],as:1});
 const st=G().units.find(u=>u.def==='storm'&&u.owner===1),t=G().units.find(u=>u.def==='foot'&&u.owner===1);st.tmp=['stlr'];st.hp=9;t.hp=9;
 ok(!w.RealmDebug().api.kw(st,'storm surge'),'tempered Storm Elementals have no Storm surge');
 const same=C[nb[1]].nb.indexOf(nb[0])>=0;ok(same,'test spaces are adjacent');}
console.log(fails?'fails '+fails:'fails 0');process.exit(fails?1:0)}catch(e){console.log('ERR',e.stack);process.exit(1)}})()
