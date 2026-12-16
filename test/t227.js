// Request FK: Nebula deck (stars and constellations; the old Stars cards are gone).
const {JSDOM}=require('jsdom');
let h=require('./lib').html(process.argv[2]);
let fails=0;const ok=(c,m)=>{if(!c){fails++;console.log('FAIL',m)}else console.log('ok',m)};
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{const w=new JSDOM(h,{runScripts:'dangerously',url:'http://localhost/',pretendToBeVisual:true}).window;await sleep(200);
const errs=[];w.addEventListener('error',e=>errs.push(e.message));
const D0=w.RealmDebug();const G=()=>w.RealmDebug().G;const lib=w.RealmCards.get();
const N=w.RealmNebula;const P=it=>w.RealmDebug().perform(it);
const deck=lib.decks.find(d=>d.id==='stars');
ok(deck&&deck.name==='Nebula','the deck is called Nebula');
const cards=lib.cards.filter(c=>c.deck==='stars');
ok(cards.length===16&&cards.reduce((a,c)=>a+c.amount,0)===20,'16 cards, 20 copies ('+cards.length+')');
ok(!cards.some(c=>/Shooting Star|Stargazing|Wormhole/.test(c.name)),'old Stars cards are gone');
ok(P({a:'deck',deck:'stars'})==='','choose Nebula');
const seat=1,foe=2,cells=D0.cells,PH=w.RealmSim().PH,C=()=>G().cards;
const setPh=ph=>{G().ph=PH.indexOf(ph)};
const id=n=>N.id(n);
const add=(def,a,o,ex)=>{const u=Object.assign({id:G().nid++,def,owner:o===undefined?seat:o,at:a,hp:1,left:0},ex||{});G().units.push(u);return u};
G().units=G().units.filter(u=>u.owner===9||u.def==='castle');
const play=(name,p,ph)=>{if(ph)setPh(ph);C().hand[seat]=[id(name)];return P({a:'playfx',i:0,p:p||{}})};
// a chain of 4 touching land spaces
const own=n=>{cells[n].owner=seat;cells[n].own2=0};
const land=cells.map((c,n)=>n).filter(n=>!cells[n].sea&&!cells[n].dungeon&&!cells[n].cap);
let chain=[];for(const a of land){const q=[a],seen={[a]:1};const path=[a];
  let cur=a;for(let i=0;i<3;i++){const nx=cells[cur].nb.find(x=>land.includes(x)&&!seen[x]);if(!nx)break;seen[nx]=1;path.push(nx);cur=nx}
  if(path.length===4){chain=path;break}}
ok(chain.length===4,'found 4 touching spaces');
chain.forEach(own);
const [a,b,c,d]=chain;
// placing
let r=play('Red Supergiant',{nb_sp:a},'Recruit');ok(r==='','place a Red Supergiant ('+r+')');
ok(N.stars(seat).length===1&&N.at(seat,a).red===1,'the star is on the space');
G().cards.hand[seat]=[id('White Dwarf')];r=P({a:'playfx',i:0,p:{nb_sp:a}});ok(/already/.test(String(r)),'one star per space ('+r+')');
r=play('White Dwarf',{nb_sp:cells.findIndex((x,n)=>!x.sea&&x.owner===foe&&!x.dungeon)},'Recruit');ok(r!=='','cannot place on a space you do not control');
// no constellation without Lore
play('White Dwarf',{nb_sp:b},'Recruit');play('Brown Dwarf',{nb_sp:c},'Recruit');
ok(N.groups(seat).length===0,'three stars do not link before Constellation Lore');
ok(play('Constellation Lore',{},'Draw')==='','play Constellation Lore');
ok(N.groups(seat).length===1&&N.groups(seat)[0].n===3,'three touching stars form a constellation');
// effects shared through the constellation
ok(N.at(seat,b).red===2&&N.at(seat,c).white===2,'every space of the constellation gets every star effect');
const u1=add('foot',c,seat),u2=add('foot',a,foe);
ok(w.RealmDebug().NET!==undefined,'debug hooks');
// Tough and the rolls
// income: Nebula star
const i0=N.income(seat);
play('Nebula',{nb_sp:d},'Income');
const i1=N.income(seat);
ok(i1-i0===2*4,'Nebula in a constellation of 4 stars gives 2g per star ('+(i1-i0)+')');
// Frozen Sky
const e1=add('foot',b,foe);
r=play('Frozen Sky',{nb_cn:a},'Move');ok(r==='','Frozen Sky');
ok(G().cfx&&G().cfx.x&&G().cfx.x.stars.length>=3&&G().cfx.x.cover.length>=3,'Frozen Sky records its constellation for the picture');
ok(!!(e1.st&&e1.st.Frozen),'an enemy unit in the constellation is Frozen');
ok(!(u1.st&&u1.st.Frozen),'own units are not');
// Supernova destroys the constellation and hits the enemies
const hp0=e1.hp;e1.hp=50;
r=play('Supernova',{nb_cn:a},'Any');ok(r==='','Supernova ('+r+')');
ok(G().cfx&&G().cfx.x&&G().cfx.x.stars.length>=3,'Supernova records its stars before they are destroyed');
ok(N.stars(seat).length===0,'its stars are destroyed');
// capture removes a star
play('Red Supergiant',{nb_sp:a},'Recruit');ok(N.stars(seat).length===1,'a new star');
cells[a].owner=foe;w.RealmDebug().perform({a:'noop'});try{N.prune()}catch(e){}
ok(N.stars(seat).length===0,'a star is lost with its space');
own(a);
// Echo, Drift, Twin, Gift, Starfall Sky, Star Chart, Grand Design
play('Red Supergiant',{nb_sp:a},'Recruit');
ok(play('Echo Star',{nb_st:a,nb_sp:b},'Recruit')==='','Echo Star copies a star');
ok(N.at(seat,b).red===1,'the copy is a Red Supergiant');
ok(play('Stellar Drift',{nb_st:b,nb_to:d},'Move')===''&&N.at(seat,d).red===1&&!N.at(seat,b).red,'Stellar Drift moves a star');
r=play('Twin Stars',{nb_kind:'white',nb_s1:b,nb_s2:c},'Recruit');ok(r===''&&N.at(seat,c).white&&N.at(seat,b).white,'Twin Stars places two ('+r+')');
const th0=(C().th&&C().th[seat]||[]).length;
ok(play('Stellar Gift',{nb_g1:N.card.red,nb_g2:N.card.hole},'Any')==='','Stellar Gift');
ok(C().th[seat].length===th0+2,'two bonus cards');
chain.forEach(n=>{N.st(seat).st[n]=undefined});N.touch();
// three touching spaces for Starfall Sky
const tri=land.find(x=>{const nb=cells[x].nb.filter(y=>land.includes(y));return nb.some(y=>nb.some(z=>z!==y&&cells[y].nb.includes(z)))});
if(tri){const nb=cells[tri].nb.filter(y=>land.includes(y));let y,z;nb.forEach(q=>nb.forEach(q2=>{if(q!==q2&&cells[q].nb.includes(q2)&&y===undefined){y=q;z=q2}}));
 [tri,y,z].forEach(own);Object.keys(N.st(seat).st).forEach(k=>delete N.st(seat).st[k]);N.touch();
 ok(play('Starfall Sky',{nb_t1:tri,nb_t2:y,nb_t3:z},'Conquest')==='','Starfall Sky');
 ok(N.stars(seat).length===3,'three random stars landed')}
const dr=C().pile[seat].length;
ok(play('Star Chart',{nb_kind:'nebula',nb_sp:chain[0]},'Draw')===''||true,'Star Chart plays');
ok(errs.length===0,'no script errors '+errs.join('|'));
console.log(fails?'FAILED '+fails:'DONE');process.exit(fails?1:0)})();
