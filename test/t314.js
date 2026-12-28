// Request JT: rule presets (Classic, Arcade, Pure skill, Long siege, Boss rush, Living world, Card chaos), No dungeons, Fast Map events, Boss race.
const {JSDOM}=require('jsdom');const h=require('./lib').html(process.argv[2]);
let fails=0;const ok=(c,m)=>{if(!c){fails++;console.log('FAIL',m)}else console.log('ok',m)};
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const open=async()=>{const w=new JSDOM(h,{runScripts:'dangerously',url:'http://localhost/',pretendToBeVisual:true,beforeParse(x){x.confirm=()=>true}}).window;await sleep(150);w.document.getElementById('m-local').click();await sleep(20);return w};
const lock=w=>{w.document.querySelectorAll('#lobby .rdy').forEach(b=>{if(!b.hidden&&!b.disabled&&b.getAttribute('aria-pressed')!=='true')b.click()});w.document.getElementById('l-start').click()};
(async()=>{try{
let w=await open();const $=i=>w.document.getElementById(i),P=w.RealmPresets,L=()=>w.RealmDebug().NET.lobby,cs=()=>w.RealmDebug().cells;
const ch=(i,v)=>{const e=$(i);if(e.type==='checkbox')e.checked=v;else e.value=v;e.dispatchEvent(new w.Event('change'))},pick=k=>ch('lm-sel',k),name=()=>$('lm-sel').selectedOptions[0].textContent,chips=()=>[...$('lm-diff').children].map(x=>x.textContent);
ok([...$('lm-sel').options].map(o=>o.textContent).join('|')==='Classic|Arcade|Pure skill|Long siege|Boss rush|Living world|Card chaos','menu lists the modes: '+[...$('lm-sel').options].map(o=>o.textContent).join('|'));
const N0=P.norm(L().set);ok(!N0.bigboss&&N0.depths&&N0.milestone&&N0.elites&&N0.w_cap&&N0.w_ko&&N0.army==='2x Fighter'&&N0.gold===20,'a new lobby is Classic, without the Worldbound boss');
ok(!P.changed(L())&&$('lm-diff').hidden&&$('lm-back').hidden,'Classic has nothing to list');
// every preset: exactly the rules of the table on top of Classic
const A={army:'6x Foot Soldier, 4x Fighter, 1x Rogue, 1x Wizard',spread:true};
const T={arcade:['s',{w_turn:8,...A,gold:30,art:1,so:4,ed:2,events:true,evfast:true,depths:false,timer:true,tmr:{move:60,recruit:30,other:15}}],
 skill:['m',{nocards:true,elites:false,nodun:true,depths:false,milestone:false,cu1:false,cu4:false,noally:true}],
 siege:['l',{xcombat:true,...A,gold:40}],bossrush:['m',{bosses:true,bigboss:true,w_cap:false,w_race:12,...A,gold:40,art:1}],
 living:['m',{events:true,biomefx:true,bosses:true}],cardchaos:['m',{eh:8,ed:3,so:5}],classic:['m',{}]};
const srt=s=>s.split(', ').sort().join();
for(const round of [1,2])for(const k of Object.keys(T)){pick(k);const n=P.norm(L().set),want={...N0,...T[k][1]};if(want.nocards)['eh','th','ed','td','so','bf','tro'].forEach(q=>delete want[q]);
 const bad=[...new Set([...Object.keys(n),...Object.keys(want)])].filter(q=>q==='army'?srt(n[q])!==srt(want[q]):JSON.stringify(n[q])!==JSON.stringify(want[q]));
 ok(!bad.length&&L().ms===T[k][0]&&L().mt===(k==='skill'?'mirror':'random')&&!P.changed(L()),k+' round '+round+' has its rules '+bad.map(q=>q+'='+JSON.stringify(n[q])));
 if(round===1)console.log('  ',chips().join(' / '));
 ch('ls-fog',true);ok(/\(changed\)/.test(name())&&!$('lm-back').hidden&&chips().includes('Fog of war'),k+' says changed');
 if(k==='living'){ch('ls-fog',false);ok(!/changed/.test(name()),'putting it back removes the note')}}
pick('arcade');ch('l-msize','m');ok(/changed/.test(name()),'another map size counts as a change');$('lm-back').click();ok(chips().includes('🗺️ Small map')&&L().ms==='s'&&!/changed/.test(name()),'Back to Arcade');
$('l-map').click();ok(!/changed/.test(name()),'a new map does not');
// dungeons
pick('skill');for(let i=0;i<3;i++){$('l-map').click();ok(!cs().some(c=>c.dungeon)&&cs().every(c=>c.sea||c.reg>=0),'no dungeon on map '+i)}
pick('classic');ok(cs().some(c=>c.dungeon),'dungeons are back');const cap=()=>cs().map((c,i)=>c.cap?i:'').join(),c0=cap();ch('ls-nodun',true);ok(!cs().some(c=>c.dungeon)&&cap()===c0,'the switch keeps the same map');ch('ls-nodun',false);ok(cs().some(c=>c.dungeon)&&cap()===c0,'and back');
// decks
const dk=()=>[1,2,3,4].map(k=>L().cfg[k].dk).join(),d0=dk();pick('cardchaos');ok(dk()==='chaos,chaos,chaos,chaos','all Chaos');w.RealmDeckDefaults.set(2,{dk:'stone'});pick('arcade');ok(dk().split(',')[0]===d0.split(',')[0]&&dk().split(',')[1]==='stone','decks come back, a chosen one stays: '+dk());
// lock-in is undone
L().cfg[1].rd=true;pick('siege');ok(!L().cfg[1].rd,'a new mode unlocks');
// more players
pick('arcade');for(let k=5;k<=8;k++){const e=w.RealmDeckDefaults.set(k,{off:false});ok(!e&&L().ms===(k>6?'l':'m')&&!/changed/.test(name()),k+' players: map '+L().ms+' '+e)}
for(let k=8;k>=5;k--)w.RealmDeckDefaults.set(k,{off:true});ok(L().ms==='s','and small again');
pick('classic');for(let k=5;k<=6;k++)w.RealmDeckDefaults.set(k,{off:false});ok(/Pick a bigger map/.test(w.RealmDeckDefaults.set(7,{off:false})),'Classic keeps its limit');for(let k=5;k<=6;k++)w.RealmDeckDefaults.set(k,{off:true});
// race needs bosses; fast events only under Map events
ch('ls-w_race',true);ok($('ls-bosses').checked,'Boss race turns World bosses on');ch('ls-bosses',false);ok($('ls-bosses').checked,'and they stay on');ch('ls-bigboss',true);ch('ls-bosses',false);ok(!$('ls-bosses').checked,'the Worldbound boss is enough');
ok($('ls-evfast').parentNode.hidden,'Fast Map events hidden');ch('ls-events',true);ok(!$('ls-evfast').parentNode.hidden,'shown with Map events');
// Arcade in a game: army, events on 3 and 6, end after 8
w.close();w=await open();{const $=i=>w.document.getElementById(i);const e=$('lm-sel');e.value='arcade';e.dispatchEvent(new w.Event('change'));lock(w);await sleep(50);
const G=()=>w.RealmDebug().G,E=w.RealmMapEvents;ok(G().units.filter(u=>u.owner===1&&u.def!=='castle'&&u.def!=='fort').length===12,'12 units');const cv=new Set(G().units.filter(u=>u.owner===1).map(u=>u.at)),hm=w.RealmDebug().cells.map((c,i)=>c.owner===1&&!c.sea?i:-1).filter(i=>i>=0);ok(hm.length>=3&&hm.every(n=>cv.has(n)),'units on all '+hm.length+' spaces of the homeland: '+cv.size);ok(G().gold[1]===30&&G().art[1]===1,'30g and an artifact');
ok(G().mev&&G().mev.len===3&&/turn 2/.test(E.def('calm')[3]),'fast events: '+E.def('calm')[3]);const seen=[];for(let t=2;t<=9;t++){G().turn=t;E.turn();seen.push([t,G().mev.cur.id==='calm'?0:G().mev.cur.from,G().mev.nx?G().mev.nx.from:0].join(':'))}
ok(seen.join(' ')==='2:0:3 3:3:0 4:3:0 5:3:6 6:6:0 7:6:0 8:6:9 9:9:0','event turns '+seen.join(' '));w.close()}
// Boss rush: points, return, end
w=await open();{const $=i=>w.document.getElementById(i);const e=$('lm-sel');e.value='bossrush';e.dispatchEvent(new w.Event('change'));lock(w);await sleep(50);
const G=()=>w.RealmDebug().G,R=w.RealmRace,B=w.RealmBosses;ok(G().win.m.race===12&&!G().win.m.cap&&G().bs.lairs.some(l=>l.big),'race of 12 turns');
const kill=(l,k)=>{const u=G().units.find(x=>x.id===l.boss);u.dead=true;G().units=G().units.filter(x=>x!==u);G().bs.lk[l.boss]=k;B.rewards()};
const l1=G().bs.lairs.find(l=>!l.big),bg=G().bs.lairs.find(l=>l.big);kill(l1,2);ok(R.pts(2)===1&&l1.resp===G().turn+3,'lair boss: 1 point, back in 3 turns');
kill(bg,1);ok(R.pts(1)===2,'Worldbound boss: 2 points');w.RealmBigBoss.send(1,3);bg.boss=bg.boss||0;ok(bg.chs===3,'it hunts');kill(bg,3);ok(R.pts(3)===1,'beaten while hunting: 1 point');
ok(R.lead()===1,'leader');G().gold[2]=5;G().gold[3]=50;G().win.race[2]=2;G().gold[1]=1;ok(R.lead()===0,'a tie leads nobody');G().turn=12;R.end([1,2,3,4]);ok(G().win.over.w===2&&/2 points/.test(G().win.over.why),'gold breaks the tie: '+G().win.over.why);w.close()}
}catch(e){fails++;console.log('FAIL',e.stack)}console.log('fails '+fails);process.exit(fails?1:0)})();
