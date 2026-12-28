// The drawn range of Storm surge and of the Maelstrom includes the unit's own space; the rules and the space info don't change.
const {JSDOM}=require('jsdom');const h=require('./lib').html(process.argv[2]);let fails=0;const ok=(c,m)=>{if(!c){fails++;console.log('FAIL',m)}else console.log('ok',m)};
const ei=h.lastIndexOf('})();'),src=h.slice(0,ei)+';window.__EV=function(s){return eval(s)};\n'+h.slice(ei);
const w=new JSDOM(src,{runScripts:'dangerously',url:'http://localhost/',pretendToBeVisual:true}).window;
setTimeout(()=>{try{
w.document.getElementById('m-sand').click();const EV=w.__EV,G=w.RealmDebug().G,C=w.RealmDebug().cells;
const ds=()=>[...w.document.querySelectorAll('.aoe')].map(e=>e.getAttribute('d')),has=n=>ds().includes(C[n].d);
const put=(def,at,o)=>{const u={id:G.nid++,def,owner:o||1,at,hp:3,left:2};G.units.push(u);return u};
const info=n=>EV('spaceFx('+n+')').map(x=>x.n).join();
const L=C.findIndex(c=>!c.sea&&!c.dungeon&&c.nb.filter(n=>!C[n].sea&&!C[n].dungeon).length>=3);
G.units=[];const st=put('storm',L);EV('render()');
const near=C[L].nb.filter(n=>!C[n].sea&&!C[n].dungeon);
ok(has(L)&&near.every(has)&&ds().length===near.length+1,'the Storm Elemental: own space and the spaces around it, each drawn once');
const p=[...w.document.querySelectorAll('.aoe')];ok(new Set(p.map(e=>e.getAttribute('style'))).size===1,'all spaces look the same');
ok(!info(L).includes('Storm surge')&&info(near[0]).includes('Storm surge range'),'the space info names the range around it, not in its own space');
put('storm',L);EV('render()');ok(ds().length===near.length+1,'two units in one space draw it once');
/* the rules: an enemy unit in the own space is not attacked */
G.units=[st];const en=put('foot',L,2);en.hp=1;const mr=w.Math.random;w.Math.random=()=>0.999;
EV('stormSurge('+L+',2,['+en.id+'])');ok(!en.dead&&en.hp===1,'nothing happens to an enemy unit in the own space');
en.at=near[0];EV('stormSurge('+near[0]+',2,['+en.id+'])');ok(en.dead||en.hp<1||!G.units.includes(en),'but one next to it is hit');
w.Math.random=mr;
/* the Maelstrom, and its range that lingers */
const S=C.findIndex(c=>c.sea&&c.nb.filter(n=>C[n].sea).length>=2);G.units=[];const m=put('maelstrom',S);EV('render()');
ok(has(S)&&C[S].nb.filter(n=>C[n].sea).every(has),'the Maelstrom: own space too');
const T=C.findIndex((c,i)=>c.sea&&i!==S&&!C[S].nb.includes(i)&&!c.nb.some(n=>C[S].nb.includes(n))&&c.nb.some(n=>C[n].sea));
if(T>=0){const mo=EV('maelAnch');w.__A=[T,S];EV('maelAnch=function(){return window.__A}');m.at=T;EV('render()');ok(has(T)&&has(S),'also where its range lingers');ok(!info(S).includes('Maelstrom')&&!info(T).includes('Maelstrom'),'no info text in either');w.__mo=mo;EV('maelAnch=window.__mo')}
/* fog */
G.units=[put('storm',L)];w.__of=EV('fogged');EV('fogged=function(n){return n==='+near[0]+'}');EV('render()');ok(has(L)&&!has(near[0]),'a space under fog stays hidden');
EV('fogged=function(n){return n==='+L+'}');EV('render()');ok(!ds().length,'a unit under fog shows no range at all');EV('fogged=window.__of');
}catch(e){fails++;console.log('FAIL',e.stack)}
console.log(fails?'FAILED '+fails:'fails 0');process.exit(fails?1:0)},300);
