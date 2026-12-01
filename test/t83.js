// Artifacts (max one, none with an elite), Seven-League Boots limit, Strength in Numbers cap, artifact icon by gold,
// reinforce explainer, battle popup replaces the Battles card, keyword icons on tokens.
const {JSDOM}=require('jsdom');
let h=require('./lib').html(process.argv[2]);
const w=new JSDOM(h,{runScripts:'dangerously',url:'http://localhost/',pretendToBeVisual:true}).window;let fails=0;
const ok=(c,m)=>{if(!c){fails++;console.log('FAIL',m)}else console.log('ok',m)};
setTimeout(()=>{try{
const D=()=>w.RealmDebug(),G=()=>D().G,cells=D().cells,api=D().api,d=w.document;
G().units=G().units.filter(u=>u.owner===9||u.def==='castle');G().elites=true;
const land=cells.map((c,i)=>i).filter(n=>!cells[n].sea&&!cells[n].dungeon&&!G().units.some(u=>u.at===n));
const dun=cells.map((c,i)=>i).find(n=>cells[n].dungeon);
const add=(def,at,o,extra)=>{const u=Object.assign({id:G().nid++,def,owner:o,at,hp:3,left:3},extra||{});G().units.push(u);return u};
// ---- 1. artifacts
const origRand=w.Math.random;w.Math.random=()=>0.999; // every artifact roll succeeds
const clear=()=>{G().units=G().units.filter(u=>!(u.at===dun));G().dCD={};G().dRe={};G().dTok={};};
const run=()=>{G().units=G().units.filter(u=>u.at!==dun);add('fighter',dun,1);G().dCD={};G().dRe={};try{api.dungeons()}catch(e){console.log('ERR',e.message)}};
G().art[1]=0;run();
const gotNormal=G().art[1];
G().art[1]=1;G().dTok={};run();
const gotWhileHolding=G().art[1];
G().art[1]=0;G().dTok={};add('knight',land[0],1);
G().units.push({id:G().nid++,def:(w.RealmRoster().find(x=>x.elite)||{}).id,owner:1,at:land[1],hp:3,left:1});
G().dTok={};run();
const gotWithElite=G().art[1];
w.Math.random=origRand;
ok(gotNormal===1,'a normal dungeon clear can give an artifact: '+gotNormal);
ok(gotWhileHolding===1,'holding an artifact: no second one (stays 1): '+gotWhileHolding);
ok(gotWithElite===0,'with an elite on the board: no artifact: '+gotWithElite);
// ---- 2. boots
const R=w.RealmRoster();
const boots={k:'mv'};
const elig=R.filter(x=>x.id!=='fort'&&x.id!=='guardian').filter(x=>api.tEligible(boots,x)).map(x=>x.id);
ok(!['fighter','warship','monster','dragon','hydra','general'].some(i=>elig.includes(i)),'Boots never target a base move of 3+: '+elig);
ok(elig.includes('foot')&&elig.includes('wizard'),'Boots still target 2-move units');
ok(api.tEligible({k:'fly'},R.find(x=>x.id==='fighter')),'other treasure cards are unchanged (Flying can still go on a Fighter)');
// ---- 3. strength in numbers cap
G().units=G().units.filter(u=>u.owner===9||u.def==='castle');
const X=land[2];
for(let i=0;i<60;i++)add('foot',X,1,{hp:1});
add('foot',X,2,{hp:1});
const b={at:X,sides:[1,2],round:0,log:[]};
const rs=api.rollSet(b,G().units.filter(u=>u.at===X&&u.owner===1));
ok(rs.length===60+10,'60 foot soldiers roll 60 dice + at most 10 extra: '+rs.length);
// ---- 5. icon by the gold, no number
G().art[1]=1;api.render();
const hud=d.getElementById('hud');
ok(/✨/.test(hud.textContent)&&!/✨1/.test(hud.textContent),'hud shows a sparkle (no number) while holding an artifact: '+hud.textContent);
G().art[1]=0;api.render();
ok(!/✨/.test(d.getElementById('hud').textContent),'no sparkle without an artifact');
// ---- 4. explainer
ok(!!d.querySelector('#buybox #spawnhelp')&&/Ambush/.test(d.getElementById('spawnhelp').textContent)&&/castle/i.test(d.getElementById('spawnhelp').textContent),'Reinforce card has a "How placing units works" fold-out');
// ---- 6. battle popup
ok(!d.getElementById('bsec'),'the Battles card is gone from the Game tab');
const bp=d.getElementById('bpop');ok(!!bp&&bp.contains(d.getElementById('battles')),'#battles now lives in the battle popup');
ok(bp.hidden,'popup hidden with no battle');
// ---- 7. keyword icons
G().units=G().units.filter(u=>u.owner===9||u.def==='castle');
const f1=add('fighter',land[3],1),f2=add('fighter',land[3],1);
ok(api.tokenKwIcons([f1,f2]).length===0,'an unmodified unit has no token icons');
G().noCards=false;G().tr={pile:[],hand:[[],[{k:'fst',x:'fighter'}],[],[],[]],pk:[0,0,0,0,0],br:[0,0,0,0,0]};
const ic=api.tokenKwIcons([f1,f2]);
ok(ic.length===1&&ic[0].all&&/\u26a1/.test(ic[0].ic),'fighters given First strike get exactly one icon: '+JSON.stringify(ic));
const f3=add('wizard',land[4],1); // wizards already have First strike by default
ok(api.tokenKwIcons([f3]).length===0,'a keyword a unit already has is not shown on its token');
api.render();
const tk=[...d.querySelectorAll('#map g[data-tok]')].find(g=>g.getAttribute('data-tok')===land[3]+'|1|fighter');
ok(tk&&tk.querySelectorAll('.tokkw').length===1,'the fighter token carries one icon under it');
const tk2=[...d.querySelectorAll('#map g[data-tok]')].find(g=>g.getAttribute('data-tok')===land[4]+'|1|wizard');
ok(tk2&&tk2.querySelectorAll('.tokkw').length===0,'the unmodified wizard token has none');
console.log('done');
}catch(e){fails++;console.log('ERR',e.stack)}
console.log(fails?fails+' FAILED':'ALL OK');process.exit(fails?1:0)},2500);
