// Declared battles: swords icon from declaration until round 1; click opens the small battle popup (Retreat / Reinforce).
const {JSDOM}=require('jsdom');
let h=require('./lib').html(process.argv[2]);
const w=new JSDOM(h,{runScripts:'dangerously',url:'http://localhost/',pretendToBeVisual:true}).window;let fails=0;
const ok=(c,m)=>{if(!c){fails++;console.log('FAIL',m)}else console.log('ok',m)};
setTimeout(()=>{try{
const D=()=>w.RealmDebug(),G=()=>D().G,cells=D().cells,api=D().api,d=w.document;
G().units=G().units.filter(u=>u.owner===9||u.def==='castle');
const land=cells.map((c,i)=>i).filter(n=>!cells[n].sea&&!cells[n].dungeon&&!G().units.some(u=>u.at===n));
const add=(def,at,o,extra)=>{const u=Object.assign({id:G().nid++,def,owner:o,at,hp:3,left:3},extra||{});G().units.push(u);return u};
const X=land[0],Y=land[1];
api.showScreen('game');
const icons=()=>[...d.querySelectorAll('#declbat .declic')];
G().sandbox=false;G().ph=2;
add('fighter',Y,1);add('fighter',Y,1);api.render();
ok(icons().length===0,'no icon where only one side stands');
add('fighter',X,1);add('fighter',X,2);api.render();
ok(icons().length===1,'Move phase: enemy units share a space -> one swords icon: '+icons().length);
ok(d.querySelectorAll('#declbat .declpulse').length===1,'and one pulsing outline');
ok(icons()[0].querySelectorAll('.dsw').length===2,'the icon has two swords');
// allies do not count
G().units.filter(u=>u.at===X&&u.owner===2).forEach(u=>u.owner=1);api.render();
ok(icons().length===0,'no icon when only your own units share the space');
G().units.filter(u=>u.at===X).slice(-1).forEach(u=>u.owner=2);api.render();
ok(icons().length===1,'icon is back when an enemy shares it');
// Combat prep: battle object exists, round 0
G().ph=3;G().cs='prep';G().csT=G().turn;
G().battles=[{at:X,sides:[1,2],att:{1:1},round:0,done:false,retreating:0,reinf:0,log:[],remote:{},assist:{}}];api.render();
ok(icons().length===1,'Combat prep: icon stays');
const before=icons()[0];api.render();ok(icons()[0]&&icons()[0].isSameNode(before),'redraw keeps the same icon (animation is not restarted)');
// click -> small popup
icons()[0].dispatchEvent(new w.MouseEvent('click',{bubbles:true}));
const bar=d.getElementById('rwbar');
ok(bar&&!bar.hidden&&/Battle of/.test(bar.textContent),'clicking the icon opens the small battle popup: '+(bar&&bar.textContent));
console.log('buttons:',[...bar.querySelectorAll('button')].map(b=>b.textContent).join(' | '));
ok([...bar.querySelectorAll('button')].some(b=>/Retreat|Reinforce/.test(b.textContent))||/Nothing to choose/.test(bar.textContent),'it offers Retreat/Reinforce when available');
ok(!d.getElementById('bpop')&&!d.getElementById('bsec'),'no big popup or Battles card');
// the popup closes with x
[...bar.querySelectorAll('button')].find(b=>b.textContent==='×').click();
ok(bar.hidden,'x closes it');
// first round rolled -> icon gone
G().battles[0].round=1;api.render();
ok(icons().length===0,'icon disappears once the battle has started');
console.log('done');
}catch(e){fails++;console.log('ERR',e.stack)}
console.log(fails?fails+' FAILED':'ALL OK');process.exit(fails?1:0)},2500);
