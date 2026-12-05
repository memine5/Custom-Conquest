// Treasure: No deck discards for no gold, one copy of each multi-unit card, Ward of Clouds ignores first hits per space.
const {JSDOM}=require('jsdom');
let h=require('./lib').html(process.argv[2]);
const w=new JSDOM(h,{runScripts:'dangerously',url:'http://localhost/',pretendToBeVisual:true}).window;let fails=0;
const ok=(c,m)=>{if(!c){fails++;console.log('FAIL',m)}else console.log('ok',m)};
setTimeout(async()=>{try{
const D=()=>w.RealmDebug(),G=()=>D().G,cells=D().cells,api=D().api;
api.showScreen('game');
const lib=w.RealmCards.get();
const nd=lib.decks.find(x=>x.kind==='none'),bd=lib.decks.find(x=>/blood/i.test(x.name));
D().perform({a:'deck',deck:nd.id});
const T=()=>G().tr;
G().sandbox=false;
// sell price
T().hand[1]=[{k:'inc5'}];const g0=G().gold[1];
const r=D().perform({a:'tsell',i:0});
ok(r===''&&G().gold[1]===g0,'No deck: discarding a Treasure gives no gold ('+(G().gold[1]-g0)+')');
D().perform({a:'deck',deck:bd.id});
T().hand[1]=[{k:'inc5'}];const g1=G().gold[1];D().perform({a:'tsell',i:0});
ok(G().gold[1]===g1+5,'other decks still sell for 5g');
// one copy of a multi-unit card
T().hand[1]=[{k:'fly',x:'foot'}];T().pile=[{k:'cost',x:'foot'},{k:'inc5'},{k:'fly',x:'archer'}];
const n=api.tDraw(1);
ok(n===1&&T().hand[1].length===2&&T().hand[1].filter(x=>x.k==='fly').length===1&&T().hand[1].some(x=>x.k==='inc5'),'second Wings of the Wind is skipped, next card drawn');
ok(T().pile.some(x=>x.k==='fly'),'the skipped copy is shuffled back into the deck');
// Ward of Clouds
const R=Object.values(w.RealmRoster||{});console.log('roster',typeof w.RealmRoster);
const ids=D().api.defIds?D().api.defIds():null;
const stormId=(G().units.map(u=>u.def).concat(['storm','stormelemental','storm_elemental'])).find(d=>d&&D().api.kw({def:d,owner:1},'storm surge'));
console.log('storm id',stormId);
G().units=G().units.filter(u=>u.def==='castle');
const X=cells.map((c,i)=>i).find(n=>!cells[n].sea&&!cells[n].dungeon&&!cells[n].cap&&!G().units.some(u=>u.at===n));
const add=(def,at,o)=>{const u={id:G().nid++,def,owner:o,at,hp:3,left:3};G().units.push(u);return u};
if(stormId){
T().hand[1]=[{k:'ssh'}];
const st=add(stormId,X,1),f=add('foot',X,1);f.hp=9;const en=add('foot',X,2);
G().turn=7;
const x={o:2,u:en};const res={kill:[],cap:[]};
api.applyHit(x,f,res,1);ok(f.hp===9,'first hit is ignored (hp '+f.hp+')');
api.applyHit(x,f,res,1);ok(f.hp===8,'second hit lands (hp '+f.hp+')');
const st2=add(stormId,X,1);G().turn=8;
api.applyHit(x,f,res,1);api.applyHit(x,f,res,1);ok(f.hp===8,'two Storm Elementals ignore two hits next turn (hp '+f.hp+')');
api.applyHit(x,f,res,1);ok(f.hp===7,'then hits land (hp '+f.hp+')');
}else ok(false,'found a Storm surge unit');
// action cam sits over the map
{const at=cells.findIndex(c=>!c.sea);w.RealmInset().open(at,{lab:'Test',h:[],g:[]});
const cam=w.document.getElementById('dmgcam');
ok(cam&&cam.parentNode.classList.contains('mapwrap'),'action cam is inside the map area');}
}catch(e){fails++;console.log('ERR',e.stack)}
console.log(fails?'FAILED '+fails:'ALL OK');process.exit(fails?1:0)},600);
