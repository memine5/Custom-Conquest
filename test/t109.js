// Card choices as a popup next to the space: unit pickers open for the clicked space, single space opens at once, bottom box stays small.
const {JSDOM}=require('jsdom');
let h=require('./lib').html(process.argv[2]);
const w=new JSDOM(h,{runScripts:'dangerously',url:'http://localhost/',pretendToBeVisual:true}).window;let fails=0;
const ok=(c,m)=>{if(!c){fails++;console.log('FAIL',m)}else console.log('ok',m)};
setTimeout(()=>{try{
const D=()=>w.RealmDebug(),G=()=>D().G,cells=D().cells,api=D().api,d=w.document;
const lib=w.RealmCards.get();const ild=lib.decks.find(x=>/illusion/i.test(x.name));D().perform({a:'deck',deck:ild.id});
G().sandbox=true;G().units=G().units.filter(u=>u.owner===9||u.def==='castle');
const free=cells.map((c,i)=>i).filter(n=>!cells[n].sea&&!cells[n].dungeon&&!G().units.some(u=>u.at===n));
const X=free[0],Y=free[1];
const add=(def,at,o)=>{const u={id:G().nid++,def,owner:o,at,hp:3,left:3};G().units.push(u);return u};
add('fighter',X,1);add('wizard',X,1);
G().cards.hand[1]=['illusion-doppelgangers'];G().ph=2;
api.openFx(0,'illusion-doppelgangers','');
const M=()=>d.getElementById('fxmenu');
ok(M()&&!M().hidden&&M().querySelector('.uprow')&&M().querySelector('button'),'one space with units: the popup opens straight away with the list');
ok(!d.querySelector('#cd-fx .uprow'),'the bottom box no longer holds the unit list');
ok(/Choose in the box next to/.test(d.getElementById('cd-fx').textContent),'bottom box points at the popup');
ok(!!d.querySelector('#fxmenu')&&[...M().querySelectorAll('button')].some(b=>b.textContent==='Cancel'),'Cancel is in the popup');
[...M().querySelectorAll('button')].find(b=>b.textContent==='Cancel').click();
ok(!api.fxState(),'Cancel closes the card');
// two spaces: nothing opens until a space is chosen
add('fighter',Y,1);
api.openFx(0,'illusion-doppelgangers','');
ok(!M().hidden===false&&/Click a space with a unit/.test(d.getElementById('cd-fx').textContent),'two spaces: bottom box asks to click a space');
api.fxState().narrowAt=Y;api.render&&api.render();
w.RealmDebug().api.renderFx&&w.RealmDebug().api.renderFx();
ok(!M().hidden&&M().querySelectorAll('.uprow').length>=1,'after choosing a space the popup lists only its units');
console.log('done');
}catch(e){fails++;console.log('ERR',e.stack)}
console.log(fails?'FAILED '+fails:'ALL OK');process.exit(fails?1:0)},600);
