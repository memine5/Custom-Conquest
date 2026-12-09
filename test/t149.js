// Request BM(a): statuses derived from unit flags, shown as chips, hover entries and Glossary terms.
const {JSDOM}=require('jsdom');
let h=require('./lib').html(process.argv[2]);
let fails=0;const ok=(c,m)=>{if(!c){fails++;console.log('FAIL',m)}else console.log('ok',m)};
(async()=>{const w=new JSDOM(h,{runScripts:'dangerously',url:'http://localhost/',pretendToBeVisual:true}).window;await new Promise(r=>setTimeout(r,150));
w.document.getElementById('m-sand').click();const G=()=>w.RealmDebug().G,S=w.RealmStatus;
const u=G().units.find(x=>!x.dead&&x.def!=='castle');
ok(S.unitStatuses(u).length===0,'clean unit has no status');
u.stuck=G().turn;u.enf=G().turn;u.sil=1;
const s=S.unitStatuses(u);
ok(s.indexOf('Frozen')>=0&&s.indexOf('Slowed')>=0&&s.indexOf('Silenced')>=0,'flags give statuses: '+s);
ok(S.hasStatus(u,'Frozen'),'hasStatus');
u.stuck=G().turn-1;
ok(!S.hasStatus(u,'Frozen'),'Frozen ends with the turn');
if(fails){console.log(fails+' failed');process.exit(1)}console.log('t149 pass');})();
