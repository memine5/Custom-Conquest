// Treasure: No deck discards for no gold.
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
T().hand[1]=[{row:'income',k:'inc10'}];const g0=G().gold[1];
const r=D().perform({a:'tsell',i:0});
ok(r===''&&G().gold[1]===g0,'No deck: discarding a Treasure gives no gold ('+(G().gold[1]-g0)+')');
D().perform({a:'deck',deck:bd.id});
T().hand[1]=[{row:'income',k:'inc10'}];const g1=G().gold[1];D().perform({a:'tsell',i:0});
ok(G().gold[1]===g1+5,'other decks still sell for 5g');
// action cam sits over the map
{const at=cells.findIndex(c=>!c.sea);w.RealmInset().open(at,{lab:'Test',h:[],g:[]});
const cam=w.document.getElementById('dmgcam');
ok(cam&&cam.parentNode.classList.contains('mapwrap'),'action cam is inside the map area');}
}catch(e){fails++;console.log('ERR',e.stack)}
console.log(fails?'FAILED '+fails:'ALL OK');process.exit(fails?1:0)},600);
