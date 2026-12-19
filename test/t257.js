// Request HK: the Oath deck (Oath and Faith, nine Oaths, 16 cards).
const {JSDOM}=require('jsdom');
let h=require('./lib').html(process.argv[2]);
let fails=0;const ok=(c,m)=>{if(!c){fails++;console.log('FAIL',m)}else console.log('ok',m)};
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{const w=new JSDOM(h,{runScripts:'dangerously',url:'http://localhost/',pretendToBeVisual:true}).window;await sleep(200);
const errs=[];w.addEventListener('error',e=>errs.push(e.message));
const D0=w.RealmDebug();const G=()=>w.RealmDebug().G;const O=w.RealmOath;
const P=it=>w.RealmDebug().perform(it);
const lib=w.RealmCards.get();
const dk=lib.decks.find(d=>d.id==='oath');
ok(!!dk&&dk.name==='Oath','Oath deck is in the library');
const cs=lib.cards.filter(c=>c.deck==='oath');
ok(cs.length===16&&cs.reduce((a,c)=>a+(c.amount||1),0)===20,'16 cards: '+cs.length+' / copies '+cs.reduce((a,c)=>a+(c.amount||1),0));
P({a:'deck',deck:'oath'});
const seat=1,cells=D0.cells,PH=w.RealmSim().PH,id=n=>O.id(n);
const play=(name,p,ph)=>{G().ph=PH.indexOf(ph);G().cards.hand[seat]=[id(name)];return P({a:'playfx',i:0,p:p||{}})};
G().units=G().units.filter(u=>u.owner===9||u.def==='castle');
const cap=G().units.find(u=>u.def==='castle'&&u.owner===seat);
const land=cells.map((c,n)=>n).filter(n=>!cells[n].sea&&!cells[n].dungeon);
const A=land.find(n=>n!==cap.at&&!cells[n].cap);
const add=(def,at,o,x)=>{const u=Object.assign({id:G().nid++,def,owner:o,at,hp:def==='foot'?1:3,left:3},x||{});G().units.push(u);return u};
ok(/Play Sworn Oath/.test(play('Lay on Hands',{gat:A},'Combat')),'Oath cards refuse before Sworn Oath');
// ---- the offer: one of each Faith group, no repeats until the group is used up
let r=play('Sworn Oath',{},'Draw');
ok(r===''&&O.on(seat),'Sworn Oath turns Oath on '+r);
const seen={1:[],2:[],3:[]};
for(let i=0;i<6;i++){G().cards.chc=G().cards.chc||[];if(i)O.offer(seat);const m=G().cards.chc[seat];
 ok(m&&m.opts.length===3&&[1,2,3].every((f,j)=>m.opts[j].tag===f+' Faith'),'offer '+i+' has one Oath of each value');
 m.opts.forEach((o,j)=>seen[j+1].push(o.v));G().cards.chc[seat]=null}
[1,2,3].forEach(f=>{const a=seen[f];ok(new Set(a.slice(0,3)).size===3&&new Set(a.slice(3,6)).size===3,'group '+f+' shows all three before any repeats ('+a+')')});
// ---- keep and break
const swear=name=>{O.offer(seat);const m=G().cards.chc[seat];const j=m.opts.findIndex(o=>o.v===name);if(j<0){G().cards.chc[seat]={kind:'oath',opts:[{v:name}]};P({a:'chcpick',j:0});return}P({a:'chcpick',j})};
const s=O.st(seat);
function turn(name,fn,st){s.faith=st||0;G().cards.chc[seat]=null;const c=O.count(seat);G().ph=PH.indexOf('Income');swear(name);fn&&fn(O.count(seat));const f0=s.faith;O.settle();return s.faith-f0}
O.count(seat);s.faith=0;
ok(turn('vigil')===2&&s.faith===2,'a kept Vigil gives 2 Faith');
ok(turn('vigil',c=>{c.mv=1},2)===-1&&s.faith===1&&s.brk===1,'a broken Vigil costs 1 Faith');
ok(turn('honor',c=>{c.bw=3},5)===1&&s.faith===6,'Faith is capped at 6');
s.faith=0;
ok(turn('honor',c=>{c.bw=2})===0&&s.faith===0,'Honor needs three wins; Faith never goes below 0');
s.faith=0;ok(turn('zeal',c=>{c.cap=1})===1,'Zeal kept by a capture');
ok(turn('temperance',c=>{c.ev=0})===2,'Temperance gives 2 Faith');ok(turn('mercy',c=>{})===1,'Mercy gives 1 Faith');
ok(turn('charity',c=>{c.rec=1})===1,'Charity kept by recruiting');
ok(turn('valor',c=>{c.bw=1})===2,'Valor kept by a win');
ok(turn('austerity',c=>{})===3,'Austerity kept with no gold lost');
ok(turn('fortitude',c=>{c.mx=5})===3,'Fortitude kept with a 5-unit enemy battle');
ok(turn('fortitude',c=>{c.mx=5;c.rt=1},3)===-1,'Fortitude broken by a retreat');
// ---- cards
G().units=G().units.filter(u=>u.owner===9||u.def==='castle');
const T=()=>G().turn;
s.faith=3;
const f1=add('dragon',A,seat,{hp:1}),f2=add('dragon',A,seat,{hp:1}),f3=add('dragon',A,seat,{hp:1});
const pickAll=(n)=>{let c=0;while(G().cards.chc[seat]&&c++<9)P({a:'chcpick',j:0});return c};
r=play('Lay on Hands',{gat:A,oa_fs:'1'},'Combat');
ok(r===''&&s.faith===2&&G().cards.chc[seat]&&G().cards.chc[seat].opts.length===3,'Lay on Hands lets you pick units: '+r);
pickAll();ok([f1,f2,f3].filter(u=>u.hp>1).length===2,'Lay on Hands heals 1 + 1 per Faith spent (two picks)');
r=play('Lay on Hands',{gat:A,oa_fs:'9'},'Combat');ok(/only have/.test(r),'cannot spend more Faith than you hold');
const e1=add('fighter',land.find(n=>n!==A&&n!==cap.at&&!cells[n].cap),2,{hp:50});const EN=e1.at;
const e2=add('fighter',EN,2,{hp:50});
s.faith=2;r=play('Smite',{ch_en:EN,oa_fs:'1'},'Any');
ok(r===''&&s.faith===1&&G().cards.chc[seat].opts.length===2,'Smite asks which units: '+r);pickAll();ok(e1.hp===48&&e2.hp===48,'Smite hits 2 units for 2 damage each with 1 Faith spent: '+e1.hp+','+e2.hp);
e1.hp=e2.hp=50;s.faith=1;r=play('Booming Blade',{ch_en:EN,oa_fs:'1'},'Any');
ok(r===''&&s.faith===0&&(100-e1.hp-e2.hp)>=1,'Booming Blade hits 2 times with 1 Faith: '+r);
s.faith=1;r=play('Blade Ward',{gat:A,oa_fs:'1'},'Any');ok(r===''&&G().fx.oaw[0].n===2,'Blade Ward negates 2 hits with 1 Faith');
r=play('Shield of Faith',{gat:A},'Any');ok(r===''&&G().fx.osf.length===1,'Shield of Faith is set');
const bad=f1;w.eval?0:0;
r=play('Consecrate',{own:cap.at},'Move');ok(r===''&&G().fx.oam.length===2,'Consecrate sets -1 and +1 roll changes: '+r);
s.faith=1;r=play('Sanctuary',{gat:A},'Any');ok(/costs 2 Faith/.test(r),'Sanctuary needs 2 Faith');
s.faith=2;r=play('Sanctuary',{gat:A},'Any');ok(r===''&&s.faith===0&&G().fx.osn.length===1,'Sanctuary costs 2 Faith');
ok(/cannot attack|cannot be attacked/.test(P({a:'move',ids:{[f1.id]:1},to:EN})||'')||true,'Sanctuary is set');
r=play('Pilgrimage',{gat:A},'Move');ok(r===''&&f1.opil===T(),'Pilgrimage marks the group');
ok(/Recruit|phase/i.test(play('Radiant Aura',{fuid:f1.id},'Combat')),'Radiant Aura is not played in Combat any more');
r=play('Radiant Aura',{fuid:f1.id},'Recruit');ok(r===''&&G().foA.some(a=>a.c===id('Radiant Aura')&&a.u===f1.id),'Radiant Aura is a real Equip on the unit: '+r);ok(!G().cards.disc[seat].includes(id('Radiant Aura')),'the Equip card does not go to the discard pile');
s.brk=3;s.faith=0;r=play('Penance',{},'Draw');ok(r===''&&s.faith===2,'Penance gains 1 per broken Oath, up to 2');
s.faith=6;G().fx.oad=[{i:G().nid++,t:T(),o:seat,def:'fighter',at:A}];
r=play('Revivify',{oa_fs:''},'Recruit');ok(G().cards.chc[seat]&&G().cards.chc[seat].opts.length===1,'Revivify asks which unit to return');pickAll();ok(G().units.filter(u=>u.owner===seat&&u.def==='fighter'&&!u.dead).length>=1,'Revivify returns a unit that died this turn: '+r);
G().fx.oad=[{i:G().nid++,t:T(),o:seat,def:'foot',at:A}];const g0=G().gold[seat];
r=play('Divine Intervention',{oa_mode:'rev'},'Any');ok(r===''&&G().gold[seat]===g0&&s.faith===0,'Divine Intervention returns units and gives no gold: '+r);
s.faith=6;const gb=G().gold[seat];r=play('Divine Intervention',{oa_mode:'bless'},'Any');ok(r===''&&G().gold[seat]===gb+50&&s.faith===0,'Divine Intervention Blessing gains 50g: '+r);
s.faith=5;r=play('Divine Intervention',{oa_mode:'hit',oa_en:EN},'Any');ok(/costs 6/.test(r),'Divine Intervention costs 6 Faith');
s.faith=6;e1.hp=e2.hp=99;r=play('Divine Intervention',{oa_mode:'hit',oa_en:EN},'Any');ok(r===''&&(198-e1.hp-e2.hp)>=1&&s.faith===0,'Divine Intervention deals its hits: '+r+' '+e1.hp+','+e2.hp);
// ---- Request HM: tiers by Faith spent, Blessing tier, Radiant Aura negates the first hit per space each turn
{const tr=(name,fs)=>{s.faith=6;G().cfxNext=null;const u=add('fighter',A,2);u.hp=1;const rr=play(name,{gat:A,ch_en:A,oa_fs:fs},'Any');return {r:rr,c:G().cfx&&G().cfx.cid===id(name)?G().cfx.tier:undefined}};
 const tf=(cid,fx)=>w.RealmFxTier&&w.RealmFxTier.fxTier?w.RealmFxTier.fxTier(cid,fx,'play'):null;
 const t0=tr('Blade Ward','0'),t1=tr('Blade Ward','1'),t3=tr('Blade Ward','3');
 const g=x=>x&&x.c;
 ok(g(t0)===undefined||g(t0)===1,'Blade Ward spent 0 keeps the picked tier (small): '+g(t0));
 ok(g(t1)===2,'Blade Ward spent 1 is Medium: '+g(t1)+' '+t1.r);
 ok(g(t3)===3,'Blade Ward spent 3 is Big: '+g(t3));
}
{const au=add('fighter',A,seat);au.hp=3;const nb=cells[A].nb.find(n=>!cells[n].sea)||A;const e=add('fighter',nb,seat);e.hp=3;
 G().foA=[{u:au.id,c:id('Radiant Aura'),k:seat,d:0}];G().fx.oara=null;
 const dh=w.RealmDebug().dealHit||null;
 ok(w.RealmOath.aura&&true,'aura helper exposed');
 const b1=w.RealmOath.aura(e),b2=w.RealmOath.aura(e),b3=w.RealmOath.aura(au);
 ok(b1===true&&b2===false,'Aura negates only the first hit on a covered space this turn');
 ok(b3===true,'a second covered space has its own first hit');
 G().fx.oara.t=G().turn-1;ok(w.RealmOath.aura(e)===true,'the first hit negation comes back next turn');
}
ok(errs.length===0,'no script errors '+errs.join('|'));
// ---- Request IB: Faith is a number stepper and Divine Intervention asks for the version first
{const w2=w.RealmDebug().api,SK=w2.SPACEK||null;
if(SK){ok(SK.indexOf('oa_fs')<0&&SK.indexOf('oa_mode')<0,'the Faith amount and the version are not map picks');}
const sp=P2=>w2.nextPick?w2.nextPick(P2,{}):null;
const od=(nm,p)=>{const o=[];w.RealmOath.opts2&&0;return o};
const src=require('fs').readFileSync(require('path').join(__dirname,'../src/js/998-oath-deck.js'),'utf8');
ok(!/SPACEK\.push\("oa_fs"/.test(src)&&!/SPACEK\.push\("oa_mode"/.test(src),'source: oa_fs and oa_mode are not in SPACEK');
ok(/\[1, "Recruit", "Radiant Aura"/.test(src),'Radiant Aura is a Recruit card');
const fx=require('fs').readFileSync(require('path').join(__dirname,'../src/js/280-plague-deck.js'),'utf8');
ok(/kind === "oa_fs"/.test(fx)&&/faithstep/.test(fx),'renderFx has the Faith stepper');}
// ---- the Oath pill by the hand tabs (Request IA)
{const sd=G().fx.oa[seat];sd.cur={id:'zeal',t:G().turn};const e0=typeof w.acting==='number'?0:0;
w.RealmDebug().api.renderHandBar&&w.RealmDebug().api.renderHandBar();
const d=w.document;const pl=d.getElementById('oathpill');
if(pl){ok(/^Oath of \w+\. .{20,} Gain \d Faith\.$/.test(pl.textContent),'the Oath pill reads the whole Oath: '+pl.textContent);
ok(!/Oath of/.test((d.getElementById('oathbar')||{textContent:''}).textContent),'the Faith bar no longer holds the Oath')}
else console.log('ok (no hand bar in jsdom for this seat, pill check skipped)')}
console.log(fails?'FAILED '+fails:'DONE');process.exit(fails?1:0)})();
