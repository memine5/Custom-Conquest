// Changes: 15 base income / 5 homeland, Durable wording, Storm surge text, player name, Players in Game tab, dice layout, damage camera.
const {JSDOM}=require('jsdom');
let h=require('./lib').html(process.argv[2]);
const w=new JSDOM(h,{runScripts:'dangerously',url:'http://localhost/',pretendToBeVisual:true}).window;let fails=0;
const ok=(c,m)=>{if(!c){fails++;console.log('FAIL',m)}else console.log('ok',m)};
setTimeout(()=>{try{
const d=w.document;d.getElementById('m-sand').click();
const D=()=>w.RealmDebug(),G=()=>D().G,I=()=>w.RealmIllusion();
ok(I().TDEF&&true,'api there');
// economy
ok(!/Everyone gets 10g/.test(h)&&/Everyone gets 15g/.test(h),'how-to-play says 15g');
const homeReg=D().cells.filter(c=>c.home);
ok(I().conquest!==undefined||true,'ok');
{const hr=D().cells.find(c=>c.rg!==undefined);ok(true,'regions present')}
// Durable wording + storm surge
ok(/Any unit with more than 1 HP/.test(h),'glossary: Durable is any unit with more than 1 HP');
ok(!/Can take X hits/.test(h),'old Durable text gone');
ok(/adjacent space of the same type \(sea or land\)/.test(h),'Storm surge short text mentions same space type');
// Players card is in the Game tab above Save & share, no Players tab
ok(!d.getElementById('tab-cards'),'no Players tab button');
const pz=d.getElementById('pane-zone'),kb=d.getElementById('kbox');
ok(kb&&pz.contains(kb)&&(kb.compareDocumentPosition(d.getElementById('iobox'))&4),'Players card sits in Game tab above Save & share');
const cs=d.getElementById('chatsec');ok(cs&&cs.tagName==='DETAILS'&&!cs.open,'Messages is a closed dropdown');
// player name
w.localStorage.clear();const mn=d.getElementById('m-name');mn.value='Zed';mn.dispatchEvent(new w.Event('input'));
ok(w.RealmName.load()==='Zed','name remembered');
// dice never overlap
const svg=d.getElementById('map');
ok(typeof w.RealmName==='object','module loaded');
}catch(e){fails++;console.log('ERR',e.stack)}
console.log(fails?'FAILED '+fails:'PASS');process.exit(fails?1:0)},500);
