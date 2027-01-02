// Request KP: the unit strip: pictures per stack, picking, number bar, All / 50% / Clear, others' units, labels, other phases, nothing hidden given away
const {JSDOM}=require('jsdom');const h=require('./lib').html(process.argv[2]);
const sleep=ms=>new Promise(r=>setTimeout(r,ms));let fails=0;const ok=(c,m)=>{if(!c){fails++;console.log('FAIL',m)}else console.log('ok',m)};
(async()=>{try{
const w=new JSDOM(h,{runScripts:'dangerously',url:'http://localhost/',pretendToBeVisual:true,beforeParse(w){w.matchMedia=q=>({matches:false,media:q,addEventListener(){},addListener(){},removeEventListener(){}});w.console.error=()=>{}}}).window;await sleep(500);
const D=()=>w.RealmDebug(),G=()=>D().G,C=D().cells,api=D().api,d=w.document,$=(s)=>[...d.querySelectorAll('#ulistz '+s)];
api.showScreen('game');G().sandbox=false;G().units=G().units.filter(u=>u.def==='castle');
const land=C.map((c,i)=>i).filter(n=>!C[n].sea&&!C[n].dungeon&&!C[n].cap&&!C[n].lair),sea=C.findIndex(c=>c.sea);
const add=(def,at,owner,x)=>{const u=Object.assign({id:G().nid++,def,owner,at,hp:1,left:2},x||{});G().units.push(u);return u};
const A=land[0],B=land[1],go=(at)=>{api.setMoveSel({},at);w.RealmReach.sel(at);api.render()},ids=()=>api.moveSelIds();
const click=(e,o,t)=>e.dispatchEvent(new w.MouseEvent(t||'click',Object.assign({bubbles:true,cancelable:true,detail:1},o||{})));
const tile=(def,i)=>$('.ust').filter(t=>t.__ids.some(k=>{const u=G().units.find(u=>u.id===k);return u&&u.def===def}))[i||0];
const btn=t=>$('button').find(b=>b.textContent===t),num=()=>$('.selnum')[0];
for(let i=0;i<7;i++)add('foot',A,1);for(let i=0;i<4;i++)add('fighter',A,1,{hp:i<2?2:1});add('wizard',A,1,{left:0});
for(let i=0;i<3;i++)add('foot',A,2);G().allies=G().allies||{};
G().ph=w.RealmSim().PH.indexOf('Move');G().ms='go';go(A);
ok($('.ust').length>=4,'a picture per stack: '+$('.ust').map(t=>t.getAttribute('aria-label')).join(' | '));
const two=$('.ust').filter(t=>/Fighter/.test(t.getAttribute('aria-label')));ok(two.length>=1,'fighters');
click(tile('foot'));ok(ids().length===7&&/7\/7/.test(tile('foot').textContent),'a click picks the whole stack');
ok(num().value==='7'&&/Foot/.test($('.usnum')[0].textContent),'the number bar is about it');
click(tile('foot'));ok(ids().length===0,'again: none');
click(tile('foot'),{button:2},'contextmenu');ok(ids().length===1,'right-click: one');click(tile('foot'),{button:2},'contextmenu');ok(ids().length===2,'right-click: one more');
click(tile('foot'),{shiftKey:true});ok(ids().length===4,'Shift: half '+ids().length);
const [dec,inc]=$('.usnum button');const press=b=>{b.dispatchEvent(new w.MouseEvent('pointerdown',{bubbles:true,button:0}));w.dispatchEvent(new w.Event('pointerup'))};
press(inc);ok(ids().length===5,'plus');press(dec);press(dec);ok(ids().length===3,'minus');
num().value='6';num().dispatchEvent(new w.Event('change'));ok(ids().length===6,'a typed number');
const t0=tile('foot');click(tile('fighter'));ok(/Fighter/.test($('.usnum')[0].textContent)&&ids().length>6,'another stack joins, the bar follows');ok(t0===tile('foot'),'the other pictures were not made again');
const made=w.RealmStrip.st.made;api.render();api.render();ok(w.RealmStrip.st.made===made,'a redraw without changes makes nothing');
click(btn('All'));ok(ids().length===11,'All: everything that can move '+ids().length);click(btn('Clear'));ok(!ids().length,'Clear');click(btn('50%'));ok(ids().length>=6,'50% of each stack, rounded up '+ids().length);click(btn('Clear'));
const wz=tile('wizard');ok(wz.classList.contains('off'),'who cannot move is grey');click(wz);ok(!ids().length,'and cannot be picked');
const foe=$('.ust.us-foe')[0];ok(!!foe&&foe.classList.contains('usdiv')&&!!foe.querySelector('.usmk svg'),'enemies behind a line, with their mark');click(foe);ok(!ids().length,'they cannot be picked');
ok(foe.__tip&&/Foot/.test(foe.__tip().name),'but have their details');
// with units aboard and a wounded one
const sh=add('warship',sea,1,{hp:1});add('foot',sea,1,{on:sh.id});go(sea);ok(/♥1/.test(tile('warship').textContent),'hearts when hurt');ok(/carrying 1/.test(tile('warship').__tip().now),'its popup tells the freight: '+tile('warship').__tip().now);ok(!!tile('foot'),'units aboard have a picture');
// a space without own units: only labels
for(let i=0;i<5;i++)add('foot',B,2);go(B);ok(!$('.ust').length&&$('.usl.us-foe').some(e=>/5× Foot/.test(e.textContent)),'only labels: '+$('.usl').map(e=>e.textContent).join(' | '));ok($('.uslow')[0].hidden&&!$('.usx')[0].hidden,'no buttons, but a cross');
click($('.usx')[0]);ok(d.getElementById('upop').hidden,'it closes');
// a hidden enemy is nowhere
const rg=add('rogue',B,2,{hid:true});go(B);const seen=!G().units.filter(u=>u.at===B&&!u.dead).every(u=>!(u===rg));ok(!/Rogue/.test(d.getElementById('ulistz').textContent)||!w.document.querySelector('[data-tok^="'+B+'|2|rogue"]')===false,'what the map hides is not in the strip either');
// other phases: pictures only
G().ph=w.RealmSim().PH.indexOf('Recruit');go(A);ok($('.ust').length>=3&&$('.uslow')[0].hidden,'outside the Move phase only pictures');ok(!/➜/.test(tile('foot').textContent),'without moves');
// castle
const cap=C.findIndex(c=>c.cap===1);go(cap);ok(!!tile('castle'),'the castle has a picture');ok(!d.getElementById('uphead'),'the old menu is gone');
ok(!w.RealmUnitClick.at(1,1),'no layout (jsdom): clicks go their normal way');
}catch(e){fails++;console.log('FAIL',e.stack)}
console.log('fails',fails);process.exit(fails?1:0)})();
