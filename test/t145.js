// Request BG: Salt's new cards (Siren Song, Delirium, Drowned Dominion, Sea Monster, Spreading Madness dice tier).
const {JSDOM}=require('jsdom');
let h=require('./lib').html(process.argv[2]);
let fails=0;const ok=(c,m)=>{if(!c){fails++;console.log('FAIL',m)}else console.log('ok',m)};
(async()=>{const w=new JSDOM(h,{runScripts:'dangerously',url:'http://localhost/',pretendToBeVisual:true}).window;await new Promise(r=>setTimeout(r,150));
const errs=[];w.addEventListener('error',e=>errs.push(e.message));
w.document.getElementById('m-sand').click();const D=w.RealmDebug(),C=D.cells,P=D.perform,G=()=>w.RealmDebug().G,SA=w.RealmSalt;
const give=(id,k)=>P({a:'sbcard',id,as:k||1}),hi=(id,k)=>G().cards.hand[k||1].lastIndexOf(id);
let PHN=null;const play=(id,p,k)=>{k=k||1;G().ph=PHN===null?2:PHN;return w.RealmSpark.FX[id](k,p||{})};
const clr=()=>{const g=G();g.sandbox=true;g.units=g.units.filter(u=>u.def==='castle'||u.owner===9);g.battles=[];g.traps=[];g.fx=g.fx||{};g.fx.wsea=[];g.fx.smk={};g.fx.iwall=[];g.fx.dome=[]};
const land=n=>!C[n].sea&&!C[n].dungeon;const empty=n=>!G().units.some(u=>u.at===n&&!u.dead)&&!C[n].cap;
const spawn=(d,o,n,at)=>P({a:'sbspawn',def:d,o,n,at,as:o});
const mine=(o,at)=>G().units.filter(u=>!u.dead&&u.owner===o&&u.at===at&&u.def!=='castle');
// ---- deck

const sl=w.RealmSpark.LIB.cards.filter(c=>c.deck==='sleet');
const ids=['sleet-siren-song','sleet-delirium','sleet-drowned-dominion','sleet-sea-monster'];
ok(ids.every(i=>sl.some(c=>c.id===i))&&sl.find(c=>c.id==='sleet-sea-monster').amount===2&&sl.find(c=>c.id==='sleet-spreading-madness').amount===2,'new Salt cards in the deck, Sea Monster x2, Spreading Madness x2');
ok(sl.reduce((a,c)=>a+(c.amount||1),0)===20,'Salt has 20 cards');
// ---- dice tiers
{const b={mad:{1:1}};const e={owner:2},f={owner:1};
 ok(SA.madTier(b,e,10)===8&&SA.madTier(b,e,8)===6&&SA.madTier(b,e,6)===6&&SA.madTier(b,e,20)===12&&SA.madTier(b,e,12)===10,'dice tier goes one down, never below d6');
 ok(SA.madTier(b,f,10)===10&&SA.madTier({},e,10)===10,'the caster is not affected and no mark means no change');}
// ---- Delirium
clr();{const a=C.findIndex((c,n)=>land(n)&&empty(n)&&!C[n].cap);spawn('foot',2,2,a);PHN=2;
 const e=play('sleet-delirium',{sl_fgz:a},1);ok(e==='','Delirium played '+e);
 const us=G().units.filter(u=>u.at===a&&!u.dead&&u.st&&u.st.Delirious);ok(us.length===2&&us.every(u=>u.owner===9&&u.st.Delirious.o===2),'the group is neutral and remembers its owner');
 G().turn+=1;SA.saDelirTick();ok(us.every(u=>u.owner===9),'still neutral on the next turn');
 G().turn+=1;SA.saDelirTick();ok(us.every(u=>u.owner===2&&!(u.st&&u.st.Delirious)),'back with its owner after 2 turns');}
// ---- Drowned Dominion
clr();{const seas=C.map((c,n)=>n).filter(n=>C[n].sea&&!C[n].dungeon);
 const s=seas.find(n=>C[n].nb.some(w=>land(w)&&!C[w].cap));ok(s!==undefined,'found a sea space next to land');
 const l=C[s].nb.find(w=>land(w));C[l].owner=1;C[s].owner=0;PHN=4;
 const e=play('sleet-drowned-dominion',{},1);ok(e===''&&C[s].owner===1,'Drowned Dominion captures an empty sea space next to your land '+e);
 const s2=seas.find(n=>n!==s&&C[n].owner!==1&&C[n].nb.some(w=>land(w)&&C[w].owner===1));
 if(s2!==undefined){C[s2].owner=0;spawn('warship',2,1,s2);play('sleet-drowned-dominion',{},1);ok(C[s2].owner!==1,'a sea space with units is not captured');}}
// ---- Siren Song
clr();{const seas=C.map((c,n)=>n).filter(n=>C[n].sea&&!C[n].dungeon);
 const s=seas.find(n=>C[n].nb.some(w=>land(w)&&empty(w)&&C[w].nb.some(x=>land(x)&&empty(x)&&x!==n)));
 if(s!==undefined){C[s].owner=1;const l=C[s].nb.find(w=>land(w)&&empty(w));const far=C[l].nb.find(x=>land(x)&&empty(x)&&x!==s);
  spawn('foot',2,2,far);const us=mine(2,far);us.forEach(u=>{u.left=u.left||3});PHN=2;
  C[s].owner=1;const e=play('sleet-siren-song',{sl_fgz:far,sl_sgs:s},1);ok(e==='','Siren Song played '+e);
  ok(us.every(u=>u.left===0),'the group has used all its moves');
  ok(us.every(u=>u.at!==far&&u.at===us[0].at),'the units really moved towards the sea space, together, as in a normal move');}}
// ---- Sea Monster
clr();{const seas=C.map((c,n)=>n).filter(n=>C[n].sea&&!C[n].dungeon);
 const l=C.findIndex((c,n)=>land(n)&&empty(n)&&!C[n].cap&&C[n].nb.some(w=>C[w].sea&&!C[w].dungeon));
 const sea=C[l].nb.find(w=>C[w].sea&&!C[w].dungeon);C[sea].owner=1;C[l].owner=1;PHN=5;
 const e=play('sleet-sea-monster',{sl_mon:l},1);ok(e==='','Sea Monster trap placed '+e);ok((G().traps||[]).some(t=>t.at===l&&t.t==='seamon'),'trap is on the space');
 const from=C[l].nb.find(w=>land(w)&&empty(w));
 if(from!==undefined){PHN=2;G().ph=2;spawn('foot',2,2,from);const us=mine(2,from);us.forEach(u=>{u.left=3;u.moved=false});
  P({a:'move',ids:Object.fromEntries(us.map(u=>[u.id,true])),to:l,atk:0,as:2});
  ok(G().units.some(u=>!u.dead&&u.def==='monster'&&u.owner===1&&u.at===l),'a Monster leaps out and stands on the space');
  ok((G().fx.mleap||[]).length===1,'the leap is queued for the animation');}}
// pick lists
clr();{const seas=C.map((c,n)=>n).filter(n=>C[n].sea&&!C[n].dungeon);const s=seas[0];C[s].owner=1;const o=SA.opts(1,'sl_sgs');ok(o.indexOf(s)>=0&&o.every(n=>C[n].sea),'Siren Song lists your sea spaces');
 const l=C.findIndex((c,n)=>land(n)&&empty(n)&&!C[n].cap&&C[n].nb.some(x=>C[x].sea&&!C[x].dungeon));const sea=C[l].nb.find(x=>C[x].sea&&!C[x].dungeon);C[l].owner=1;C[sea].owner=1;const m=SA.opts(1,'sl_mon');ok(m.indexOf(l)>=0&&m.every(n=>land(n)),'Sea Monster lists empty land spaces next to your sea');}
ok(errs.length===0,'no errors '+errs.join('|'));
console.log(fails?'FAILS '+fails:'ALL OK');process.exit(fails?1:0)})();
