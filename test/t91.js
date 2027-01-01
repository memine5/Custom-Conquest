// Type-in unit amount, artifact popup, lasting win screen + ranking, citadel hidden on capital, smoke inside the map, deck descriptions.
const {JSDOM}=require('jsdom');
let h=require('./lib').html(process.argv[2]);
const w=new JSDOM(h,{runScripts:'dangerously',url:'http://localhost/',pretendToBeVisual:true}).window;let fails=0;
const ok=(c,m)=>{if(!c){fails++;console.log('FAIL',m)}else console.log('ok',m)};
setTimeout(async()=>{try{
const D=()=>w.RealmDebug(),G=()=>D().G,cells=D().cells,api=D().api,d=w.document;
api.showScreen('game');G().sandbox=false;G().units=G().units.filter(u=>u.owner===9||u.def==='castle');
const land=cells.map((c,i)=>i).filter(n=>!cells[n].sea&&!cells[n].dungeon&&!cells[n].cap&&!G().units.some(u=>u.at===n));
const add=(def,at,o)=>{const u={id:G().nid++,def,owner:o,at,hp:3,left:3};G().units.push(u);return u};
// ---- 1. type-in amount
const X=land[0];for(let i=0;i<10;i++)add('foot',X,1);
G().ph=2;G().ms='move';api.setMoveSel({},X);w.RealmReach.sel(X);api.render();
let inp=d.querySelector('#ulistz .selnum, #units .selnum, .selnum');
ok(!!inp,'the selection count is an input box');
const typeIt=v=>{inp.value=v;inp.dispatchEvent(new w.Event('change'));inp=d.querySelector('.selnum')};
typeIt('7');ok(api.moveSelIds().length===7,'typing 7 selects 7 of 10: '+api.moveSelIds().length);
typeIt('99');ok(api.moveSelIds().length===10,'typing 99 clamps to the 10 there are');
typeIt('0');ok(api.moveSelIds().length===0,'typing 0 selects none');
ok([...d.querySelectorAll('#ulistz .usn')].some(e=>/\/10/.test(e.textContent)),'the total stays shown as /10');
// ---- 2. artifact popup (only the finder, and only once the reward text plays after the fight)
G().units.push({id:G().nid++,def:'foot',owner:1,at:X,hp:3,left:3});G().gold[1]=10;
G().dfx=[{at:X,k:2,t:G().turn,s:900,g:4,a:1,tx:'+4g  ✨+1 artifact'}];G().dfxn=900;api.render();
await new Promise(r=>setTimeout(r,800));
G().gold[1]=14;G().dfx.push({at:X,k:1,t:G().turn,s:901,g:4,a:1,tx:'+4g  ✨+1 artifact'});G().dfxn=901;api.render();
ok(/\b10g/.test(d.body.textContent)&&!/\b14g/.test(d.body.textContent.slice(0,4000)),'my gold on screen waits for the reward text (shows 10g, the game has 14)');
ok(!d.getElementById('artpop'),'no popup yet');
await new Promise(r=>setTimeout(r,3500));
ok(!d.getElementById('artpop'),'an artifact found by someone else gives no popup');
await new Promise(r=>setTimeout(r,4500));
ok(!!d.getElementById('artpop')&&/Artifact found/.test(d.getElementById('artpop').textContent),'my artifact shows the popup when its reward text plays');
ok(d.getElementById('artpop').parentNode.classList.contains('mapwrap'),'it sits over the map');
ok(/\b14g/.test(d.body.textContent),'and the gold number goes up with it (14g)');
// ---- 3. win screen
G().win={m:{cap:1,dom:60,turn:10},hill:-1,hold:{t:[0,0,0,0,0]},over:{w:2,why:'holds every capital.',kind:'cap'}};
api.polWin(2,'holds every capital.');
const pw=d.getElementById('polwin');ok(!!pw&&/wins/.test(pw.textContent),'the win screen shows');
const rows=[...pw.querySelectorAll('table.pwrank tr')].slice(1);
ok(rows.length>=2&&/^2\b|1/.test(rows[0].children[0].textContent)&&/Wild|Iron|Ashen|Crown/.test(rows[0].textContent)&&rows[0].classList.contains('pwwin'),'the winner is ranked first: '+rows.map(r=>r.textContent.replace(/\s+/g,' ')).join(' | '));
ok(/Capitals/.test(pw.textContent)&&/Land/.test(pw.textContent)&&/Spaces/.test(pw.textContent),'a column for each active win condition');
pw.dispatchEvent(new w.MouseEvent('click',{bubbles:true}));
await new Promise(r=>setTimeout(r,700));
ok(d.getElementById('polwin')&&!d.getElementById('polwin').classList.contains('out'),'clicking the screen does not close it');
const btns=[...pw.querySelectorAll('button')].map(b=>b.textContent);
ok(btns.includes('Return to menu')&&btns.includes('View the map'),'it has Return to menu and View the map: '+btns);
[...pw.querySelectorAll('button')].find(b=>b.textContent==='View the map').click();
ok(pw.hidden&&!!d.getElementById('winres')&&!d.getElementById('winres').hidden,'View the map hides it and leaves a Results button');
d.getElementById('winres').click();ok(!pw.hidden,'the Results button brings it back');
[...pw.querySelectorAll('button')].find(b=>b.textContent==='Return to menu').click();
ok(!d.getElementById('polwin')&&!d.getElementById('menu').hidden,'Return to menu leaves the game and shows the menu');
api.showScreen('game');
// ---- 4. citadel on the capital is hidden like the castle
const cap=cells.findIndex(c=>c.cap&&c.owner);G().ph=1;
add('citadel',cap,cells[cap].owner);api.setMoveSel({},-1);api.render();
const tok=[...d.querySelectorAll('#map g[data-tok]')].find(g=>g.getAttribute('data-tok')===cap+'|'+cells[cap].owner+'|citadel');
ok(!tok||tok.style.opacity==='0','the citadel icon is hidden on the capital ('+(tok&&tok.style.opacity)+')');
// ---- 5. smoke only over the map
api.ilSmokeScreen();const sm=d.getElementById('ilsm');
ok(!sm||sm.parentNode.classList.contains('mapwrap'),'the smoke is inside the map area, not over the whole window');
// ---- 6. deck descriptions on collapsed Codex decks
api.showScreen('menu');api.helpOpen('decks');
const subs=d.querySelectorAll('#hp-body .cxdeck summary .cxsub');
ok(subs.length>=3,'collapsed decks show their description next to the card count: '+subs.length);
ok([...d.querySelectorAll('#hp-body .cxdeck summary .cxsub')].every(e=>e.textContent&&!/:/.test(e.textContent)&&e.textContent.length<45),'only the first part of the description is shown: '+[...subs].slice(0,3).map(e=>e.textContent).join(' / '));
}catch(e){fails++;console.log('ERR',e.stack)}
console.log(fails?fails+' FAILED':'ALL OK');process.exit(fails?1:0)},2500);
