// Request IS: elites and bosses can't be Silenced.
const {JSDOM}=require('jsdom');
let h=require('./lib').html(process.argv[2]);
let fails=0;const ok=(c,m)=>{if(!c){fails++;console.log('FAIL',m)}else console.log('ok',m)};
(async()=>{const w=new JSDOM(h,{runScripts:'dangerously',url:'http://localhost/',pretendToBeVisual:true}).window;await new Promise(r=>setTimeout(r,150));
w.document.getElementById('m-sand').click();const D=w.RealmDebug(),C=D.cells,G=()=>w.RealmDebug().G,S=w.RealmSilence;
const X=C.findIndex(c=>!c.sea&&!c.dungeon&&!c.cap);
const mu=(def,o)=>{const u={id:G().nid++,def,owner:o,at:X,hp:5,left:2};G().units.push(u);return u};
const boss=w.RealmRoster().map(u=>u.id);
const els=['general','raider','infiltrator','chimera','juggernaut','archmage','airship','maelstrom','hydra','citadel','faceless','firstguardian','boss-blood','boss-undead'];
els.forEach(d=>{const u=mu(d,1);S.set(u);u.st=u.st||{};u.st.Silenced={u:0};ok(S.immune(u)&&!S.has(u),d+' can’t be Silenced')});
const f=mu('fighter',1);S.set(f);ok(!S.immune(f)&&S.has(f)&&!S.kw(f,'training'),'a Fighter can be Silenced');
G().units=[];const g=mu('general',1),ft=mu('fighter',1);mu('maelstrom',2);
ok(S.mael(ft)&&!S.mael(g),'the Maelstrom silences a Fighter but not an elite');
console.log(fails?fails+' FAIL':'ALL OK');process.exit(fails?1:0)})();
