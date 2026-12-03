// Card space picking: Banish/Misdirection by map click, Esc cancels, reasons, dim class, confirm popup at the space, "Choose..." lists.
const {JSDOM}=require('jsdom');
let h=require('./lib').html(process.argv[2]);
const w=new JSDOM(h,{runScripts:'dangerously',url:'http://localhost/',pretendToBeVisual:true}).window;let fails=0;
const ok=(c,m)=>{if(!c){fails++;console.log('FAIL',m)}else console.log('ok',m)};
setTimeout(()=>{try{
const D=()=>w.RealmDebug(),G=()=>D().G,cells=D().cells,api=D().api,d=w.document;
api.showScreen('game');
G().units=G().units.filter(u=>u.owner===9||u.def==='castle');G().traps=[];
const free=n=>!cells[n].sea&&!cells[n].dungeon&&!cells[n].cap&&!G().units.some(u=>u.at===n);
const add=(def,at,o)=>{const u={id:G().nid++,def,owner:o,at,hp:3,left:3};G().units.push(u);return u};
const lands=cells.map((c,i)=>i).filter(free);const A=lands[0],B=lands[5];
const lib=w.RealmCards.get();const gd=lib.decks.find(x=>/illusion/i.test(x.name));D().perform({a:'deck',deck:gd.id});
G().ph=2;G().sandbox=true;G().turn=1;
add('foot',A,1);add('foot',B,2);
G().cards.hand[1]=['illusion-banish'];
api.openFx(0,'illusion-banish','');
ok(api.fxState()&&api.fxState().pick==='il_bg','Banish now asks for a space on the map');
ok(d.body.classList.contains('fxpick'),'map gets the dim/pulse class while picking');
ok(d.querySelectorAll('.cell.fxok').length>=2,'groups you can banish glow');
ok(!d.getElementById('fxbanner').hidden&&/Pick a space/.test(d.getElementById('fxbanner').textContent),'banner on the map');
ok(!d.getElementById('handbar').style.display,'hand stays visible while picking');
const nb=lands.find(n=>n!==A&&n!==B);
api.fxPickCell(nb);
ok(api.fxState().p.il_bg===undefined&&/glowing|group|space/i.test(api.fxState().err),'a wrong space gives a reason: '+api.fxState().err);
api.fxPickCell(B);
ok(api.fxState().p.il_bg===B+'|2'&&api.fxState().pick===null,'clicking the space picks its group '+api.fxState().p.il_bg);
const cp=d.getElementById('fxconf');
ok(cp&&!cp.hidden&&/Play .* on /.test(cp.textContent)&&/Confirm/.test(cp.textContent)&&/Cancel/.test(cp.textContent),'confirm popup with Cancel at the space');
ok(d.querySelectorAll('#fxmarks text').length===1,'picked space is marked');
// two groups on one space: ask which
add('foot',B,3);
api.openFx(0,'illusion-banish','');api.fxPickCell(B);
ok(api.fxState().chs&&api.fxState().chs.opts.length===2&&api.fxState().p.il_bg===undefined,'two groups share the space: asks which');
// Esc cancels
d.dispatchEvent(new w.KeyboardEvent('keydown',{key:'Escape',bubbles:true}));
ok(api.fxState()===null,'Esc cancels the card');
ok(d.getElementById('fxbanner').hidden&&!d.body.classList.contains('fxpick'),'banner and dim gone');
// reasons
const sea=cells.findIndex(c=>c.sea);
ok(/sea/i.test(w.RealmCardPick.why('sat','x',lands[0])),'sea reason: '+w.RealmCardPick.why('sat','x',lands[0]));
ok(/castle/i.test(w.RealmCardPick.why('to','x',lands[0])),'castle reason');
// every dropdown that still shows is not about a space
G().cards.hand[1]=['illusion-misdirection'];
G().battles=[{at:B,att:{},round:0,log:[],remote:{},assist:{},sides:[2,3]}];
api.openFx(0,'illusion-misdirection','');
ok(api.fxState()&&api.fxState().pick==='il_eg','Misdirection picks on the map too');
console.log('done');
}catch(e){fails++;console.log('ERR',e.stack)}
console.log(fails?'FAILED '+fails:'ALL OK');process.exit(fails?1:0)},400);
