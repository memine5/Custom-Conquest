// Glossary words are bold + right-click opens the glossary; the browser menu is off everywhere except typing fields.
const {JSDOM}=require('jsdom');
let h=require('./lib').html(process.argv[2]);
const w=new JSDOM(h,{runScripts:'dangerously',url:'http://localhost/',pretendToBeVisual:true}).window;let fails=0;
const ok=(c,m)=>{if(!c){fails++;console.log('FAIL',m)}else console.log('ok',m)};
setTimeout(async()=>{try{
const d=w.document;w.RealmDebug().api.showScreen('game');
const dv=d.createElement('div');dv.className='hcard';const sp=d.createElement('span');sp.className='ht';sp.textContent='Gives a unit Flying and First strike for the turn.';dv.appendChild(sp);d.body.appendChild(dv);
await new Promise(r=>setTimeout(r,200));
const gt=[...sp.querySelectorAll('b.gterm')].map(b=>b.dataset.term);
ok(gt.length>=2&&gt.some(x=>/flying/i.test(x))&&gt.some(x=>/first strike/i.test(x)),'glossary words in card text are wrapped in bold: '+gt);
ok(sp.textContent==='Gives a unit Flying and First strike for the turn.','the text itself is unchanged');
const ev=new w.MouseEvent('contextmenu',{bubbles:true,cancelable:true});
sp.querySelector('b.gterm').dispatchEvent(ev);
ok(ev.defaultPrevented,'browser menu is suppressed on a glossary word');
const ho=d.getElementById('helpov');
ok(ho&&!ho.hidden,'the Codex opened');
const hit=d.querySelector('#hp-body .hpterm.hit');
ok(hit&&/flying|first strike/i.test(hit.querySelector('b').textContent),'it is on the Glossary tab with the term highlighted: '+(hit&&hit.querySelector('b').textContent));
const ev2=new w.MouseEvent('contextmenu',{bubbles:true,cancelable:true});d.getElementById('map').dispatchEvent(ev2);
ok(ev2.defaultPrevented,'the browser menu is off over the map too');
const inp=d.createElement('input');d.body.appendChild(inp);const ev3=new w.MouseEvent('contextmenu',{bubbles:true,cancelable:true});inp.dispatchEvent(ev3);
ok(!ev3.defaultPrevented,'typing fields keep their menu (paste)');
}catch(e){fails++;console.log('ERR',e.stack)}
console.log(fails?fails+' FAILED':'ALL OK');process.exit(fails?1:0)},2500);
