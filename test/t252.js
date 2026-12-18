// Request GX: star pickers show what each star does, a clicked space lists its stars, links use the kingdom colour, no trap wording.
const {JSDOM}=require('jsdom');
let h=require('./lib').html(process.argv[2]);
let fails=0;const ok=(c,m)=>{if(!c){fails++;console.log('FAIL',m)}else console.log('ok',m)};
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{const w=new JSDOM(h,{runScripts:'dangerously',url:'http://localhost/',pretendToBeVisual:true}).window;await sleep(200);
const errs=[];w.addEventListener('error',e=>errs.push(e.message));
const D0=w.RealmDebug();const G=()=>w.RealmDebug().G;const N=w.RealmNebula;const P=it=>w.RealmDebug().perform(it);
const cells=D0.cells,PH=w.RealmSim().PH,seat=1;
ok(P({a:'deck',deck:'stars'})==='','choose Nebula');
['nb_g1','nb_kind'].forEach(kind=>{const o=N.opts(seat,kind,N.id('Stellar Gift'));
  ok(o.length===6&&o.every(x=>x[2]&&x[2].length>20),kind+': six stars, each with its text ('+o.length+')')});
ok(/Tough/.test(N.text('red'))&&/-1 move/.test(N.text('hole')),'star texts say what they do');
// a space with a star
G().units=G().units.filter(u=>u.owner===9||u.def==='castle');
const land=cells.map((c,n)=>n).filter(n=>!cells[n].sea&&!cells[n].dungeon&&!cells[n].cap);
let path=[];for(const a of land){const p=[a];let cur=a;for(let i=0;i<2;i++){const nx=cells[cur].nb.find(x=>land.includes(x)&&!p.includes(x));if(!nx)break;p.push(nx);cur=nx}if(p.length===3){path=p;break}}
path.forEach(n=>{cells[n].owner=seat;cells[n].own2=0});
G().ph=PH.indexOf('Recruit');
const play=(name,p)=>{G().cards.hand[seat]=[N.id(name)];return P({a:'playfx',i:0,p})};
ok(play('Red Supergiant',{nb_sp:path[0]})==='','place Red Supergiant');
let t=N.mark(path[0]);ok(/Red Supergiant/.test(t)&&/Tough/.test(t)&&!/through a constellation/.test(t),'clicked space lists the star ('+t.slice(0,90)+')');
ok(N.mark(path[1])==='','a space without stars adds nothing');
play('White Dwarf',{nb_sp:path[1]});play('Brown Dwarf',{nb_sp:path[2]});
G().ph=PH.indexOf('Draw');ok(play('Constellation Lore',{})==='','play Lore');
t=N.mark(path[2]);ok(/constellation of 3 stars/.test(t)&&/Red Supergiant/.test(t)&&/White Dwarf/.test(t)&&/Brown Dwarf/.test(t),'a constellation space lists every star in it ('+t.slice(0,60)+')');
// two Nebula stars add up in the text
const s0=w.RealmDebug().G.fx.nb[seat].st;s0[path[1]]='nebula';s0[path[2]]='nebula';w.RealmNebula.touch();
t=N.mark(path[0]);ok(/Nebula x2/.test(t)&&/Gain 6g/.test(t),'two of a kind: x2 and the gold grows with the stars ('+t.slice(-120)+')');
// link colour
w.RealmDebug().api.render();
const lines=[...w.document.querySelectorAll('#starlayer line')];
ok(lines.length>0&&lines.every(l=>l.getAttribute('stroke')!=='#fff'),'star links use the kingdom colour ('+lines.length+')');
// no trap wording
const lib=w.RealmCards.get().cards.filter(c=>c.deck==='stars');
ok(lib.every(c=>!N.seals(c.id).includes('trap')),'no star card has the Trap seal');
// unit type tiles describe the unit
ok(/HP/.test(N.tileText('foot','Foot Soldier')),'a unit option gets a stats line ('+N.tileText('foot','Foot Soldier')+')');
ok(N.tileText(7,'x')==='','space options get none');
ok(errs.length===0,'no page errors '+errs.join('|'));
console.log(fails?'FAILED '+fails:'ALL OK');process.exit(fails?1:0)})();
