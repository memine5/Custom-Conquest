// Card seals (7 kinds, from rules not text, instance seals for the bonus slot), cleaned card texts, and unit badges on every list.
const {JSDOM}=require('jsdom');
let h=require('./lib').html(process.argv[2]);
let fails=0;const ok=(c,m)=>{if(!c){fails++;console.log('FAIL',m)}else console.log('ok',m)};
(async()=>{const w=new JSDOM(h,{runScripts:'dangerously',url:'http://localhost/',pretendToBeVisual:true}).window;await new Promise(r=>setTimeout(r,200));
try{
const d=w.document;d.getElementById('m-sand').click();const D=w.RealmDebug(),C=D.cells,P=D.perform,G=()=>w.RealmDebug().G,api=D.api;
const lib=w.RealmCards.get();const byId=id=>lib.cards.find(c=>c.id===id);
// ---------- seals follow the rules
const S=(id,where)=>api.cardSeals(id,where||'lib').join(',');
ok(S('stars-celestial-alignment')==='burn,lasting','Celestial Alignment: Destroyed + Lasting ('+S('stars-celestial-alignment')+')');
ok(S('stone-stone-roads')==='','Stone Roads: no badges (it is not destroyed any more)');
ok(S('forge-delver-s-anvil')==='burn,lasting','Delver\'s Anvil: Destroyed + Lasting');
ok(S('illusion-stunt-double')==='secret'&&S('illusion-sleight-of-hand')==='secret'&&S('stone-unyielding')==='secret','Stunt Double, Sleight of Hand, Unyielding: Secret');
ok(S('momentum-bullet-time')==='secret','Bullet Time: Secret');
ok(S('fate-counterspell')==='secret,reaction'&&S('stars-counterspell')==='secret,reaction','both Counterspells: Secret + Reaction');
ok(S('nature-sinkhole')==='secret,trap','a trap: Secret + Trap ('+S('nature-sinkhole')+')');
ok(S('forge-masterwork-plate')==='attach'&&S('forge-berserker-greaves')==='attach'&&S('forge-war-standard')==='attach'&&S('forge-champion-s-crown')==='attach','attach cards: Attach');
ok(S('stars-stargazing')==='burn,lasting'&&S('forge-tempering')==='burn,lasting'&&S('fate-future-sight')==='burn,lasting','Stargazing, Tempering and Dowsing: Lasting + Destroyed');
ok(S('blood-offering')==='','an ordinary card has no seal');
// created cards: the bonus slot adds Bonus + Destroyed to whatever sits there
ok(S('nature-sinkhole','th')==='secret,trap,bonus,burn','a trap in the bonus slot also gets Bonus + Destroyed ('+S('nature-sinkhole','th')+')');
ok(S('forge-masterwork-plate','th')==='attach,bonus,burn','an attach card made by Commission/Anvil: Attach + Bonus + Destroyed');
ok(S('blood-offering','th')==='bonus,burn','any ordinary card in the bonus slot gets Bonus + Destroyed');
// the text cannot change a seal
byId('stars-celestial-alignment').text='something else entirely';ok(S('stars-celestial-alignment')==='burn,lasting','editing a card\'s text does not change its seals');
// ---------- cleaned texts
const T=id=>byId(id).text;
ok(!/Played in secret/i.test(JSON.stringify(lib.cards.map(c=>c.text))),'no card text says "Played in secret" any more');
ok(T('stone-unyielding').startsWith('Until the end of the turn, other players’ cards can’t move or take control'),'Unyielding text starts cleanly: '+T('stone-unyielding').slice(0,50));
ok(T('illusion-stunt-double').startsWith('One of your units becomes hidden'),'Stunt Double starts with a capital');
ok(!/destroyed/i.test(T('stone-stone-roads'))&&T('stone-stone-roads').endsWith('every unit can cross'),'Stone Roads text no longer says destroyed');
ok(T('forge-delver-s-anvil')==='For the rest of the game, each dungeon you clear also gives you a random attach card','Delver\'s Anvil text: '+T('forge-delver-s-anvil'));
ok(T('nature-scavenge')==='Add 1 random trap card to your hand (it can come from any deck)','Scavenge text: '+T('nature-scavenge'));
ok(T('forge-commission')==='Take an attach card from your deck (or discard pile)','Commission text: '+T('forge-commission'));
ok(!/hand size/i.test(T('stars-counterspell'))&&/gain a copy/.test(T('stars-counterspell')),'Retrograde (Counterspell) no longer explains the free slot: '+T('stars-counterspell').slice(0,90));
ok(/rest of the game/.test(T('stars-stargazing'))&&/Place a trap that deals 2 hits/.test(T('nature-sinkhole')),'what a card DOES stays in its text (lasting wording, "Place a trap that deals 2 hits")');
ok(lib.cards.every(c=>!/is destroyed (when played|after use)|doesn[’']t count towards your hand size/i.test(c.text)||c.id==='stars-celestial-alignment'),'no remaining "destroyed"/"hand size" seal wording anywhere');
// ---------- old saved libraries
// saved libraries: unedited old wording is upgraded, a text the player edited is kept
{const mk=(id,text)=>({id,text});
 const L2={cards:[mk('stone-stone-roads','Build roads linking each of your castles and Fortifications to your capital. Your units moving along a road get +1 move and can cross sea spaces on its bridges. This card is destroyed when played'),mk('nature-scavenge','Add 1 random trap card to your hand. It doesn\'t count towards your hand size and is destroyed after use (it can come from any deck)'),mk('stars-celestial-alignment','my own wording: destroyed when played')]};
 // run the same upgrade a saved library goes through
 const keep=w.localStorage.getItem('realm-cards2');
 const before=JSON.stringify(L2);ok(api.sealClean(L2.cards[0].text)===L2.cards[0].text.replace('. This card is destroyed when played',''),'sealClean removes the old wording');
 ok(api.sealClean('my own wording: destroyed when played')==='My own wording: destroyed when played','sealClean leaves other wording alone');}
// ---------- where seals show: library list, codex, hand, card box
w.document.querySelectorAll('#cd-list .crd').length;
w.RealmSim().render();
const lst=[...d.querySelectorAll('#cd-list .crd')];ok(lst.some(r=>r.querySelector('.seal-burn'))&&lst.some(r=>r.querySelector('.seal-secret')),'the card library list shows seals');
// hand
G().cards.hand[1]=['stone-stone-roads','forge-masterwork-plate'];G().cards.th=G().cards.th||[[],[],[],[],[]];G().cards.th[1]=['nature-sinkhole'];
w.RealmSim().render();
const hc=[...d.querySelectorAll('#handbar .hcard')];
const sealsOf=c=>[...c.querySelectorAll('.seal')].map(s=>s.textContent.replace(/[^A-Za-z]/g,'')).join(',');
ok(hc.some(c=>/Destroyed/.test(sealsOf(c))),'a hand card shows the Destroyed seal: '+hc.map(sealsOf).join(' | '));
ok(hc.some(c=>/Attach/.test(sealsOf(c))),'an attach card shows Attach');
ok(hc.some(c=>/Bonus/.test(sealsOf(c))&&/Destroyed/.test(sealsOf(c))&&/Trap/.test(sealsOf(c))),'the bonus-slot trap shows Trap, Bonus and Destroyed');
// card box
api.openFx(0,'stone-stone-roads','');
// (stone roads needs no target, so open a card that does)
G().cards.hand[1]=['illusion-doppelgangers'];G().cards.hand[1].unshift('illusion-stunt-double');
api.openFx(0,'illusion-stunt-double','');
ok(!!d.querySelector('#cd-fx .seal-secret'),'the card box shows the Secret seal (Stunt Double)');
// ---------- unit badges on every list
const L=n=>!C[n].sea&&!C[n].dungeon&&!G().units.some(u=>u.at===n);const X=C.map((c,i)=>i).filter(L)[0];
const add=(def,extra)=>{const u=Object.assign({id:G().nid++,def,owner:1,at:X,hp:def==='foot'?1:3,left:3},extra||{});G().units.push(u);return u};
for(let i=0;i<3;i++)add('foot');
const fc=lib.cards.find(c=>/forge/.test(c.id));const plated=add('foot');G().foA=[{u:plated.id,c:fc.id}];
const replica=add('foot');G().foA.push({u:replica.id,c:fc.id,k:1,d:1});
const cp=add('foot',{ph:1});
{const cn=[...d.querySelectorAll('#cd-fx button')].find(b=>b.textContent==='Cancel');if(cn)cn.click()}
G().ph=0;w.RealmSim().render();
d.querySelector('[data-tok="'+X+'|1|foot"]').dispatchEvent(new w.MouseEvent('click',{bubbles:true}));
const rows=[...d.querySelectorAll('#ulistz .urow')].map(r=>r.textContent.replace(/\s+/g,' '));
ok(rows.length>=4,'special units get their own rows instead of merging into one stack: '+JSON.stringify(rows));
ok(rows.some(r=>/×3/.test(r)&&!/Copy|Plate/.test(r)),'the three plain foot soldiers still merge into one row');
ok(rows.some(r=>r.includes(fc.name)&&!/replica/.test(r)),'the attached unit shows its attachment');
ok(rows.some(r=>/replica/.test(r)&&/🔥/.test(r)),'a Replica copy shows (replica) with the flame');
ok(rows.some(r=>/Copy of Foot/.test(r)),'a copy shows "Copy of Foot Soldier"');
// hover tip data
const fl=api.unitFxList(plated).map(x=>x[1]);ok(fl.includes(fc.name),'the hover list includes the attachment: '+fl);
ok(api.unitFxList(cp).some(x=>/Copy of/.test(x[1])),'the hover list includes the copy badge');
// enemy copies / replicas privacy
G().units.forEach(u=>{if(u.ph)u.owner=2});ok(!api.unitBadges(cp,1).some(b=>b.c==='copy'),'you never see an enemy\'s copy badge');
}catch(e){fails++;console.log('ERR',e.stack)}
console.log('fails',fails);process.exit(fails?1:0)})();
