// Card box unit picker: rows with badges (copies, attachments, disguises, hidden, aboard, temporary), grouping, clicking rows and map tokens.
const {JSDOM}=require('jsdom');
let h=require('./lib').html(process.argv[2]);
const w=new JSDOM(h,{runScripts:'dangerously',url:'http://localhost/',pretendToBeVisual:true}).window;let fails=0;
const ok=(c,m)=>{if(!c){fails++;console.log('FAIL',m)}else console.log('ok',m)};
setTimeout(()=>{try{
const D=()=>w.RealmDebug(),G=()=>D().G,cells=D().cells,api=D().api,d=w.document;
const lib=w.RealmCards.get();const ild=lib.decks.find(x=>/illusion/i.test(x.name));D().perform({a:'deck',deck:ild.id});
G().sandbox=true;G().units=G().units.filter(u=>u.owner===9||u.def==='castle');
const L=n=>!cells[n].sea&&!cells[n].dungeon&&!G().units.some(u=>u.at===n);
const free=cells.map((c,i)=>i).filter(L);const X=free[0],Y=free[1],Z=free[2];
const add=(def,at,o,extra)=>{const u=Object.assign({id:G().nid++,def,owner:o,at,hp:def==='foot'?1:3,left:3},extra||{});G().units.push(u);return u};
for(let i=0;i<4;i++)add('foot',X,1);
const disg=add('foot',X,1,{gl:'dragon'});
const att=add('fighter',X,1);const fc=lib.cards.find(c=>/forge/.test(c.id));G().foA=[{u:att.id,c:fc.id}];
const hid=add('fighter',X,1,{hid:true});
const ph=add('fighter',X,1,{ph:1});
const solo=add('wizard',Y,1);
const R=w.RealmSim();
const BX=()=>{const m=d.getElementById('fxmenu');return m&&m.children.length?m:d.getElementById('cd-fx')};
// ---- badges
const names=u=>api.unitBadges(u,1).map(b=>b.t);
ok(names(ph).some(t=>/Copy of Fighter/.test(t)),'a copy is badged "Copy of Fighter" for its owner: '+names(ph));
ok(names(disg).some(t=>/Disguised as Dragon/.test(t)),'own disguised unit shows "Disguised as Dragon": '+names(disg));
ok(names(att).some(t=>t===fc.name),'attachment name is shown: '+names(att));
ok(names(hid).includes('Hidden'),'hidden unit is badged Hidden');
const boat=add('warship',cells.findIndex(c=>c.sea),1);const aboard=add('foot',boat.at,1,{on:boat.id});
ok(names(aboard).some(t=>/Aboard Warship/.test(t)),'aboard a ship: '+names(aboard));
const tmp=add('foot',Z,1,{exp:G().turn});ok(names(tmp).includes('Temporary'),'temporary summons are badged');
ok(api.unitBadges(ph,2).every(b=>b.c!=='copy'),'an enemy never sees "copy" badges');
// ---- the popup
G().cards.hand[1]=['illusion-doppelgangers'];G().ph=2;
api.openFx(0,'illusion-doppelgangers','');
let box=BX();
ok(!box.querySelector('select'),'no plain dropdown for the unit choice');
let rows=[...box.querySelectorAll('.uprow')];
const txt=r=>r.textContent.replace(/\s+/g,' ');
ok(rows.some(r=>/Foot Soldier ×4/.test(txt(r))||/×4/.test(txt(r))),'four identical foot soldiers are one row "×4": '+rows.map(txt).join(' || '));
ok(rows.some(r=>/Disguised as Dragon/.test(txt(r))),'the disguised unit has its own row with its badge');
ok(rows.some(r=>txt(r).includes(fc.name)&&/Fighter/.test(txt(r))),'the attached fighter shows its attachment');
ok(rows.some(r=>/Hidden/.test(txt(r))),'the hidden fighter shows Hidden: '+rows.map(txt).join(' || ')+' narrow='+api.fxState().narrowAt);
ok(!rows.some(r=>/Copy of/.test(txt(r))),'(copies are not valid targets for this card, so they are not listed)');
ok(rows.every(r=>/❤/.test(txt(r))),'every row shows HP');
// click the attached fighter's row, confirm, check the card hit exactly that unit
const ar=rows.find(r=>txt(r).includes(fc.name)&&/Fighter/.test(txt(r)));ar.click();
box=BX();ok(box.querySelector('.uprow.chosen')&&txt(box.querySelector('.uprow.chosen')).includes(fc.name),'the clicked row is highlighted');
ok(api.fxState().p.il_u===att.id,'the card is aimed at that exact unit');
const before=G().units.filter(u=>u.ph).length;
[...box.querySelectorAll('button')].find(b=>b.textContent==='Confirm').click();
ok(G().units.filter(u=>u.ph).length===before+2,'Confirm played the card on it (2 copies created)');
// confirming without a choice is refused
G().cards.hand[1]=['illusion-doppelgangers'];api.openFx(0,'illusion-doppelgangers','');
[...BX().querySelectorAll('button')].find(b=>b.textContent==='Confirm').click();
ok(/Pick a unit first/.test(BX().textContent),'Confirm with nothing chosen asks you to pick a unit first');
// ---- picking on the map
R.render();
ok(d.querySelectorAll('.fxtok').length>=1,'pickable units glow on the map ('+d.querySelectorAll('.fxtok').length+')');
let tok=d.querySelector('[data-tok="'+Y+'|1|wizard"]');tok&&tok.dispatchEvent(new w.MouseEvent('click',{bubbles:true}));
ok(api.fxState()&&api.fxState().p.il_u===solo.id,'clicking a lone unit on the map chooses it');
// a stack of different units narrows the list instead
api.fxState().p.il_u=undefined;R.render();
tok=d.querySelector('[data-tok="'+X+'|1|fighter"]');tok&&tok.dispatchEvent(new w.MouseEvent('click',{bubbles:true}));
const fs=api.fxState();ok(fs.narrowAt===X&&/Show all units/.test(BX().textContent),'a stack with different units narrows the list to that space');
// ---- an enemy disguise shows what you can see
G().units=G().units.filter(u=>u.owner!==2||u.def==='castle');const en=add('fighter',Z,2,{gl:'dragon'});add('wizard',Y,2); // a second target: a single one is picked by itself

G().cards.hand[1]=['illusion-polymorph'];api.openFx(0,'illusion-polymorph','');
rows=[...BX().querySelectorAll('.uprow')];
ok(rows.some(r=>/Dragon/.test(txt(r)))&&!rows.some(r=>/Fighter/.test(txt(r))&&/Halvale|Z/.test('')),'a disguised enemy is listed as what it looks like (Dragon): '+rows.map(txt).join(' || '));
ok(!rows.some(r=>/Disguised as/.test(txt(r))),'and the secret ("disguised") is not revealed');
// ---- a big army stays one row
for(let i=0;i<36;i++)add('foot',Y,1);
G().cards.hand[1]=['illusion-doppelgangers'];api.openFx(0,'illusion-doppelgangers','');
rows=[...BX().querySelectorAll('.uprow')];
ok(rows.some(r=>/×36/.test(txt(r))),'36 identical units are a single row ×36');
}catch(e){fails++;console.log('ERR',e.stack)}
console.log('fails',fails);process.exit(fails?1:0)},500);
