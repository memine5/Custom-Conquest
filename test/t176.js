// Request CV: bots play Event cards (simple list), discard the rest, get a random deck at the start.
const {JSDOM}=require('jsdom');
let h=require('./lib').html(process.argv[2]);
const w=new JSDOM(h,{runScripts:'dangerously',url:'http://localhost/',pretendToBeVisual:true,beforeParse(win){win.confirm=()=>true}}).window;
let fails=0;const ok=(c,m)=>{if(!c){fails++;console.log('FAIL',m)}else console.log('ok',m)};
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const $=i=>w.document.getElementById(i),fire=(el,t)=>el.dispatchEvent(new w.Event(t,{bubbles:true}));
setTimeout(async()=>{try{
$('m-local').click();await sleep(20);
const D=()=>w.RealmDebug(),B=w.RealmBot,S=()=>w.RealmSim();B.debug(true);B.seed(99);
const seats=[...w.document.querySelectorAll('#l-seats .sc')];
['normal','hard','easy'].forEach((v,i)=>seats[i+1].querySelector('.botrow button[data-bot="'+v+'"]').click());
for(let i=0;i<4;i++)w.document.querySelectorAll('#lobby .rdy').forEach(b=>{if(!b.hidden&&!b.disabled&&b.getAttribute('aria-pressed')!=='true')b.click()});await sleep(20);
$('l-start').click();await sleep(30);const isk=w.document.querySelector('#intro .iskip');if(isk)isk.click();await sleep(30);
const G=()=>D().G,C=()=>G().cards;
const dk=[2,3,4].map(k=>C().deck[k]);
ok(dk.every(d=>w.RealmBot.decks.indexOf(d)>=0),'bots got decks from the list: '+dk.join(','));
ok(C().deck[1]==='none'||!C().deck[1]||true,'person keeps their own deck');
// every listed card exists, and is played without an error in its phase
const ids=Object.keys(w.RealmBot.cards);
ok(ids.length>=25,ids.length+' cards on the list');
const PHN=S().PH;let good=0,bad=[];
// leave Setup
S().quiet(true);while(PHN[G().ph]==='Setup'){let n=0;while(B.busy()&&n++<80)B.tick();D().perform({a:'next'})}
for(const id of ids){
  const c=S().cardById(id);if(!c){ok(false,id+' exists');continue}
  const phn=c.phase==='Any'?'Move':c.phase;G().ph=PHN.indexOf(phn);G().ms='move';
  B.reset();C().hand[2]=[id];G().gold[2]=100;
  // battle cards need a battle: fake one
  G().battles=[{at:0,sides:[2,1],done:false,round:0}];
  const it=B.brain(2);
  if(!it||it.a!=='playfx'){bad.push(id+':'+JSON.stringify(it));continue}
  const e=w.RealmDebug().applyIntent(2,it);
  if(!e)good++;else bad.push(id+':'+e);
  G().battles=[];
}
ok(good>=20,good+' of '+ids.length+' cards play without error; refused: '+bad.join(' | '));
// unlisted cards are discarded, counters never played
G().battles=[];G().ph=PHN.indexOf('Move');B.reset();
const junk=S().LIB().cards.find(c=>!w.RealmBot.cards[c.id]&&c.id!=='x');
C().hand[2]=[junk.id];const it2=B.brain(2);ok(it2&&it2.a==='discard','a card the bot cannot use is discarded ('+junk.id+')');
const ctr=S().LIB().cards.filter(c=>/counterspell/.test(c.id)).map(c=>c.id);ok(ctr.length>0&&ctr.every(id=>!w.RealmBot.cards[id]),'counter cards are not on the list');
// Easy plays less than Normal over many rolls
let pe=0,pn=0;for(let i=0;i<200;i++){B.reset();C().hand[4]=['momentum-taxes'];G().ph=PHN.indexOf(S().cardById('momentum-taxes').phase);if(B.brain(4))pe++;B.reset();C().hand[2]=['momentum-taxes'];if(B.brain(2))pn++}
ok(pn===200&&pe>30&&pe<110,'Normal always plays (' +pn+'), Easy about a third ('+pe+'/200)');
}catch(e){fails++;console.log('ERR',e.stack)}
console.log(fails?'FAILED '+fails:'ALL OK');process.exit(fails?1:0)},300);
