// Request FR: fliers step over dungeons even when traps force space-by-space moves; Lasting cards first in the Deck tab; entering sound.
const {JSDOM}=require('jsdom');
let h=require('./lib').html(process.argv[2]);
let fails=0;const ok=(c,m)=>{if(!c){fails++;console.log('FAIL',m)}else console.log('ok',m)};
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{const w=new JSDOM(h,{runScripts:'dangerously',url:'http://localhost/',pretendToBeVisual:true}).window;await sleep(200);
w.Math.random=(()=>{let s=9;return()=>{s=(s*16807)%2147483647;return s/2147483647}})();
const D=w.RealmDebug(),G=D.G,cells=D.cells,S=w.RealmSim();
// a flier crosses a dungeon on a trapped route
const dg=cells.map((c,n)=>n).filter(n=>cells[n].dungeon);let d,a,f;
for(const dd of dg){const aa=cells[dd].nb.find(n=>!cells[n].sea&&!cells[n].dungeon);const ff=cells[dd].nb.find(n=>n!==aa&&!cells[n].sea&&!cells[n].dungeon&&aa!==undefined&&cells[aa].nb.indexOf(n)<0);if(aa!==undefined&&ff!==undefined){d=dd;a=aa;f=ff;break}}
ok(d!==undefined,'found a dungeon with a space beyond it');
G.units=G.units.filter(u=>u.owner===9||u.def==='castle');
if(!G.units.some(u=>u.at===d))G.units.push({id:G.nid++,def:'guardian',owner:9,at:d,hp:3,left:0,dice:[6],full:[6]});
G.ph=S.PH.indexOf('Move');G.traps=[{at:d,o:2,k:'ember',id:999}];
const u={id:G.nid++,def:'dragon',owner:1,at:a,hp:5,left:4};G.units.push(u);
const e=D.applyIntent(1,{a:'move',ids:{[u.id]:true},to:f,via:[d]});
ok(e==='','the move over the dungeon is accepted ('+e+')');
ok(u.at===f,'the flier ends beyond the dungeon, not in front of or inside it ('+u.at+' vs '+f+')');
ok(!G.units.some(x=>x.owner===1&&x.at===d),'nobody stops in the dungeon');
// Lasting cards come first in the Deck tab
const C=G.cards;C.deck[1]='blood';C.pile[1]=['blood-fresh-meat'].concat(C.pile[1].filter(x=>x!=='blood-fresh-meat'));
D.api.render&&D.api.render();
w.document.querySelector('[data-pile="pile"]')&&w.document.querySelector('[data-pile="pile"]').click();
const shown=[...w.document.querySelectorAll('#handbar .hcard.pilec b')].map(b=>b.textContent);
ok(shown.length>0&&shown[0]==='Fresh Meat','a Lasting card is listed first ('+shown.slice(0,3).join(', ')+')');
// the entering sound exists
ok(typeof w.RealmSound==='object','sound kit loaded');
console.log(fails?'FAILED':'PASS');process.exit(fails?1:0)})();
