// Request KX: the sounds of the game itself (units, bosses, battles, dice, map, events, turns, gold, menus): everything that can happen has one with a measured loudness, and its recordings are in the page.
// Without a sound engine or with the switch off every caller still plays the sound of before
const {JSDOM}=require('jsdom');
const w=new JSDOM(require('./lib').html(process.argv[2]),{runScripts:'dangerously',url:'http://localhost/',pretendToBeVisual:true}).window;let fails=0;
const ok=(c,m)=>{console.log(c?'ok':'FAIL',m);if(!c)fails++};
setTimeout(()=>{try{
const K=w.RealmSoundKit(),C=K.SDECK.units.cards,W=w.RealmSoundWorld,has=k=>!!C[k],no=L=>L.filter(k=>!has(k));
const ids=w.RealmRoster().map(d=>d.id).filter(i=>!/^(castle|fort|abpriest|guardian|worshipper)$/.test(i));
const need=[...new Set(['foot','fighter','wizard','rogue','priest','warship','monster','siege','storm','dragon','general','raider','infiltrator','lich','archmage','airship','maelstrom','hydra','chimera','juggernaut','abomination','abherald','abvessel','abmanif','faceless','firstguardian','gskel','ggolem','gspider','gslime','gghost','gmimic','ggoblin','gwolf','gsentry','swolf','sbear','sjaguar','seagle',
 ...['stone','sleet','smoke','spark','nature','arcana','forge','illusion','fate','momentum','blood','greed','undead','stars','beast','chord','eclipse','oath','pact']])];
ok(!no(need.flatMap(u=>['atk','last','def','die','come','mv'].map(x=>u+'-'+x))).length,need.length+' units and bosses: attack, last attack, block, fall, arrival, move '+no(need.flatMap(u=>['atk','last','def','die','come','mv'].map(x=>u+'-'+x))));
ok(!ids.filter(i=>!has(i+'-come')&&!/^ab/.test(i)).length,'everything in the unit list ('+ids.length+') has an arrival '+ids.filter(i=>!has(i+'-come')));
ok(!no(['castle','citadel'].flatMap(u=>['atk','last','def','die','come'].map(x=>u+'-'+x))).length,'castles');
const AB=w.RealmFigures&&w.RealmFigures.kit?w.RealmFigures.kit().ABIL:null;
if(AB){const n=Object.keys(AB).filter(i=>!W.abKey(i,null)||!has(W.abKey(i,null)));ok(Object.keys(AB).length>50&&!n.length,Object.keys(AB).length+' abilities have a sound '+n)}else ok(false,'the kit of the abilities is reachable');
const ev=Object.keys(W.snd.ev).map(k=>'ev-'+k.replace('#s','-s'));ok(ev.length>17&&!no(ev).length,'every map event '+no(ev));
const decks=w.RealmCards.get().decks.filter(d=>!d.kind&&!/^(none|chaos)$/.test(d.id)).map(d=>d.id).concat(['neutral','corrupt']),ui=decks.flatMap(d=>['click','tab','open','close'].map(x=>'ui-'+d+'-'+x));ok(decks.length===21&&!no(ui).length,'buttons, tabs and pop-ups of every look '+no(ui));
const g=[],c=[];let n=0;for(const k in C)for(let v=0;v<5;v++){if(v&&!C[k]['v'+v])continue;n++;const q='units/'+k+(v||'');if(!(K.SDGAIN[q]>0))g.push(q);K.sdNeeds(K.sdEntry('units',k,v)).forEach(x=>{if(!K.CLIPS[x])c.push(x)})}
ok(n>600&&!g.length,n+' sounds, all measured (GAME=1 scripts/make-sound-gains.js) '+g.slice(0,5));ok(!c.length,'all recordings are there '+c.slice(0,5));
ok(!W.on()&&!W.deck()&&W.play('foot-atk',0,{})===null,'no sound engine: the sounds of before');
let err=0;for(const t of ['bt','mv','ui','uim'])for(const k in W.snd[t])try{W.snd[t][k](1,6,0,1)}catch(e){err++;console.log(t,k,e.message)}ok(!err&&!W.st.err,'every recipe of before still runs '+(W.st.err||''));
}catch(e){fails++;console.log('FAIL',e.stack)}console.log(fails?fails+' FAILED':'ALL OK');process.exit(fails?1:0)},900);
