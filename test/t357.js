// Request KZ: the eight core Lasting cards can be played in every phase, do what they say, and the game goes on for two turns without an error
const {JSDOM}=require('jsdom');const h=require('./lib').html(process.argv[2]);const sleep=ms=>new Promise(r=>setTimeout(r,ms));
let fails=0;const ok=(c,m)=>{if(!c){fails++;console.log('FAIL',m)}else console.log('ok',m)};
(async()=>{const w=new JSDOM(h,{runScripts:'dangerously',url:'http://localhost/',pretendToBeVisual:true}).window;const errs=[];w.addEventListener('error',e=>errs.push(e.message));w.console.error=(...a)=>errs.push(a.map(x=>x&&x.stack||x).join(' ').slice(0,300));await sleep(200);
const D=()=>w.RealmDebug(),G=()=>D().G,PH=w.RealmSim().PH,lib=w.RealmCards.get();
const L=[['stars','Constellation Lore',g=>g.fx.nb&&g.fx.nb[1]&&g.fx.nb[1].on],['smoke','Choking Smoke',g=>g.fx.chk&&g.fx.chk[1]],['chord','Take the Stage',g=>g.fx.ch[1].on],['eclipse','Twilight Pact',g=>g.fx.ec[1].on],['arcana','Arcane Pact',g=>g.fx.ar[1].on],['oath','Sworn Oath',g=>g.fx.oa[1].on],['pact','Seal the Bargain',g=>g.fx.pa[1].on],['greed','Open the Books',g=>g.fx.bet[1].on]];
for(const [dk,name,on] of L){const c=lib.cards.find(c=>c.deck===dk&&c.name===name);if(!c){ok(false,name+' is missing');continue}
 ok(c.phase==='Any',name+' says any phase');const bad=[];let asked=[];
 for(const ph of ['Draw','Move','Combat','Conquest','Recruit','Income']){
  w.document.getElementById('m-local')&&D().perform({a:'x'});
  const Lb=(w.document.getElementById('m-local').click(),D().NET.lobby);for(let k=1;k<=8;k++){Lb.cfg[k].off=k>2;Lb.cfg[k].dk=['',dk,'stone'][k]||''}Object.assign(Lb.set,{intro:false,depths:false,bosses:false});D().perform({a:'newmap'});for(let k=1;k<=2;k++)Lb.cfg[k].rd=true;w.document.getElementById('l-start').click();await sleep(15);
  const g=G();g.autoSkip=false;const answer=()=>{const C=g.cards;for(let i=0;i<9&&C.chc&&C.chc[1];i++){asked.push(PH[g.ph]);const r=D().perform({a:'chcpick',i:0,as:1});if(typeof r==='string'&&r)break}};
  const next=()=>{answer();g.pend=null;D().perform({a:'next',as:1});answer()};
  for(let i=0;i<9&&PH[g.ph]!==ph;i++)next();
  if(PH[g.ph]!==ph){bad.push(ph+': not reached');continue}
  g.cards.hand[1]=[c.id];asked=[];const r=D().perform({a:'playfx',i:0,p:{},as:1});g.pend=null;
  if(typeof r==='string'&&r){bad.push(ph+': '+r);continue}
  if(!on(g))bad.push(ph+': not on');
  const t=g.turn;const first=asked.slice();answer();if((dk==='oath'||dk==='pact')&&ph==='Draw'&&!asked.length)bad.push('Draw: asks nothing at once');
  for(let i=0;i<18&&g.turn<t+2;i++)next();
  if(g.turn<t+2)bad.push(ph+': stuck in '+PH[g.ph]);if((dk==='oath'||dk==='pact')&&!asked.includes('Draw'))bad.push(ph+': no choice in the next Draw phase');
  if(dk==='arcana'&&!(g.fx.ar[1].mana>0))bad.push(ph+': no mana');
 }
 ok(!bad.length,name+' works in all six phases '+bad.join(' | '))}
ok(!errs.length,'no errors '+errs.slice(0,3).join(' | '));
console.log(fails?fails+' FAILED':'ALL OK');process.exit(fails?1:0)})();
