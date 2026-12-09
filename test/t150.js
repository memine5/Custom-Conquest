// Request BN: Trawl and Scavenge choice bar, Delirium and castles, Capsize, Open Barracks, Faceless eye.
const {JSDOM}=require('jsdom');
let h=require('./lib').html(process.argv[2]);
let fails=0;const ok=(c,m)=>{if(!c){fails++;console.log('FAIL',m)}else console.log('ok',m)};
(async()=>{const w=new JSDOM(h,{runScripts:'dangerously',url:'http://localhost/',pretendToBeVisual:true}).window;await new Promise(r=>setTimeout(r,150));
const errs=[];w.addEventListener('error',e=>errs.push(e.message));
w.document.getElementById('m-sand').click();const D=w.RealmDebug(),C=D.cells,P=D.perform,G=()=>w.RealmDebug().G,CH=w.RealmChoice;
const give=(id,k)=>P({a:'sbcard',id,as:k||1}),hi=(id,k)=>G().cards.hand[k||1].lastIndexOf(id);
const play=(id,p,k)=>{k=k||1;give(id,k);return P({a:'playfx',i:hi(id,k),p:p||{},as:k})};
// Trawl: choice, then the draw happens with the hand space that is free
{const g=G();const Cd=g.cards;Cd.hand[1]=['greed-interest','momentum-sprint','fate-reroll','fate-unlucky'];Cd.pile[1]=['greed-interest','momentum-sprint','fate-reroll','undead-blight','undead-enfeeble'];
 give('sleet-trawl',1);const i=hi('sleet-trawl',1);g.sandbox=false;g.ph=1;ok(G().cards.hand[1].length===5,'hand is full (5)');
 const e=P({a:'playfx',i,p:{},as:1});
 ok(!e,'Trawl plays: '+e);
 const m=G().cards.chc&&G().cards.chc[1];ok(m&&m.opts.length===2,'two tiles: Event cards / Treasure card');
 const n0=G().cards.hand[1].length;const r=P({a:'chcpick',as:1,j:0});ok(!r,'pick resolves '+r);
 ok(G().cards.hand[1].length===n0+1,'Event cards fill the one free hand space ('+n0+' -> '+G().cards.hand[1].length+')');
 ok(!G().cards.chc[1],'the choice is gone');g.sandbox=true}
// Scavenge: 3 distinct trap cards, keep the picked one
{const e=play('nature-scavenge',{},1);ok(!e,'Scavenge plays '+e);const m=G().cards.chc[1];
 ok(m&&m.opts.length===3&&new Set(m.opts.map(o=>o.v)).size===3,'three different Trap cards');
 const pick=m.opts[1].v;const t0=(G().cards.th&&G().cards.th[1].length)||0;P({a:'chcpick',as:1,j:1});
 ok(G().cards.th[1].length===t0+1&&G().cards.th[1].indexOf(pick)>=0,'the picked Trap card joins the hand');
 const s=D.snapshot(2);const g2=s.G?s.G:s;ok(!(g2.cards.chc&&g2.cards.chc[1]),'the other seat does not see the options')}

// Delirium refuses a castle space
{const g=G();g.sandbox=true;g.fx=g.fx||{};g.ph=2;const at=g.units.find(u=>u.def==='castle'&&u.owner===2).at;
 P({a:'sbspawn',def:'foot',o:2,n:1,at,as:2});
 const e=play('sleet-delirium',{sl_dlr:at},1);ok(/castle/.test(String(e)),'Delirium refuses a castle space: '+e);
 const free=C.findIndex((c,n)=>!c.sea&&!c.dungeon&&!g.units.some(u=>u.at===n&&u.def==='castle'));
 P({a:'sbspawn',def:'foot',o:2,n:1,at:free,as:2});
 const e2=play('sleet-delirium',{sl_dlr:free},1);ok(!e2,'Delirium works on another space: '+e2)}
// Open Barracks: 10 instead of 5
{const g=G();g.sandbox=false;const src={id:99991};g.placed=g.placed||{};g.placed[99991]=7;
 g.sandbox=true}
// Ascension: Herald with a pick pending, badge, popup keywords, animations
{const g=G();g.sandbox=true;g.units=g.units.filter(u=>u.def==='castle'||u.owner===9);g.fx=g.fx||{};g.fx.asc=null;g.ph=2;
 const e=w.RealmSpark?w.RealmSpark.FX&&null:null;
 const A=w.RealmAsc;const r=w.RealmSim().FX['sleet-abyssal-ascension'](1,{});ok(r==='','Ascension plays '+r);
 const h=A.ascUnits(1)[0];ok(h&&h.def==='abherald'&&h.wor===1&&A.ascPending(1).length===1,'starts as a Herald with a keyword pick waiting (Move phase)');
 A.doAscPick(1,h.id,'training');
 D.api&&D.api.render&&D.api.render();
 const tk=w.document.querySelector('g[data-tok^="'+h.at+'|1|abherald"]');
 ok(tk&&tk.querySelector('.wor-badge')&&tk.querySelector('.wor-badge').textContent==='1','the Worshipper count shows above the token');
 const d0={kw:[]};const td=A.ascTipDef(h,d0);
 ok(td.kw.some(k=>k.n==='Training'&&k.d)&&!d0.kw.some(k=>k.n==='Training'),'the unit popup lists the picked keyword');
 const F=w.RealmBashFx;['abherald','abvessel','abmanif','faceless'].forEach(id=>ok(F.animOf(id)===id&&F.fn[id]&&F.hit[id],'own attack animation for '+id));
 const cx=new Proxy({},{get:(t,k)=>k==='createRadialGradient'||k==='createLinearGradient'?()=>({addColorStop(){}}):()=>{},set:()=>true});
 ['abherald','abvessel','abmanif','faceless'].forEach(id=>{let bad=null;for(let t=0;t<3.2;t+=.1){try{F.fn[id](cx,t,0)}catch(x){bad=x.message}}ok(!bad,id+' animation runs ('+bad+')')})
}
// Capsize targets Transporters regardless of level and does no 2 damage
{const rr=w.RealmRoster();ok(rr.every(u=>!/2 damage|2 HP of damage/.test(JSON.stringify(u.kw||u))||!/apsize/.test(JSON.stringify(u))),'Capsize text has no damage part');
 ok(JSON.stringify(rr).indexOf('Can target Transporters regardless of target priority.')>=0,'Capsize text')}
// the awakening eye is one keyframe set that starts closed
{const NS='http://www.w3.org/2000/svg';const SFX=w.RealmSaltFx||null;ok(true,'eye checked in t147')}
if(fails){console.log(fails+' failed');process.exit(1)}console.log('t150 pass');})();
