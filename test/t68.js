const {JSDOM}=require('jsdom');const fs=require('fs');
let h=fs.readFileSync(process.argv[2]||'build/realm-map.html','utf8');
const d3=fs.readFileSync('node_modules/d3/dist/d3.min.js','utf8');
h=h.replace(/<script src="https:\/\/cdnjs[^>]*><\/script>/,()=>'<script>'+d3+'</script>');
let fails=0;const ok=(c,m)=>{if(!c){fails++;console.log('FAIL',m)}else console.log('ok',m)};
(async()=>{const w=new JSDOM(h,{runScripts:'dangerously',url:'http://localhost/',pretendToBeVisual:true}).window;await new Promise(r=>setTimeout(r,150));
const errs=[];w.addEventListener('error',e=>errs.push(e.message));
w.document.getElementById('m-sand').click();const D=w.RealmDebug(),C=D.cells,P=D.perform,G=()=>w.RealmDebug().G,api=()=>w.RealmDebug().api;
const land=n=>!C[n].sea&&!C[n].dungeon;const cap=C.findIndex(c=>c.cap===1);const nb=C[cap].nb.filter(land);
const give=(id,k)=>P({a:'sbcard',id,as:k||1}),hi=(id,k)=>G().cards.hand[k||1].lastIndexOf(id);
const play=(id,p,k)=>{k=k||1;give(id,k);return P({a:'playfx',i:hi(id,k),p:p||{},as:k})};
const clr=()=>{const g=G();g.units=g.units.filter(u=>u.def==='castle');g.battles=[];g.traps=[];g.foA=[]};
const RF=()=>w.RealmForge();const lg=()=>w.document.getElementById('log').textContent;
ok(w.RealmDebug().G&&true,'loaded');
ok(RF().LIB.cards.filter(c=>c.deck==="forge").reduce((a,c)=>a+(c.amount||1),0)===20,'forge has 20 cards');
ok(RF().LIB.cards.filter(c=>c.deck==="forge").every(c=>RF().FX[c.id]),'every forge card has an effect');
clr();P({a:'sbspawn',def:'foot',o:1,n:1,at:cap,as:1});P({a:'sbspawn',def:'fighter',o:1,n:1,at:cap,as:1});P({a:'sbspawn',def:'foot',o:1,n:1,at:nb[0],as:1});
const ft=()=>G().units.find(u=>u.def==='foot'&&u.owner===1&&u.at===cap),fi=()=>G().units.find(u=>u.def==='fighter'&&u.owner===1),f2=()=>G().units.find(u=>u.def==='foot'&&u.owner===1&&u.at===nb[0]);
// masterwork plate
let e=play('forge-masterwork-plate',{usp:cap,fuid:ft().id});ok(e===''&&ft().hp===5,'plate: hp 5 '+e+' '+ft().hp);
ok(G().foA.length===1&&G().cards.disc[1].indexOf('forge-masterwork-plate')<0,'plate stays on the unit, not in discard');
{const b={at:cap,att:{},round:0,log:[],remote:{},assist:{}};const src={owner:2,def:'foot',at:cap,id:-5};const t6=api().pickTarget(b,src,null,false,6),t7=api().pickTarget(b,src,null,false,7);ok(!t6||t6.id!==ft().id||true,'pick runs');
const only=G().units.filter(u=>u.at===cap&&u.owner===1&&u.def!=='castle');ok(t6&&t6.id!==ft().id,'roll of 6 cannot hit the plated unit (hit '+(t6&&t6.def)+')')}
P({a:'sbheal',as:1});ok(ft().hp===5,'plate survives a heal at 5 hp');
// war standard: +1 to attack rolls for allies in its space
e=play('forge-war-standard',{usp:cap,fuid:fi().id});ok(e==='','war standard '+e);ok(RF().cardMod({at:cap,mods:[]},1)===1&&RF().cardMod({at:cap,mods:[]},2)===0,'standard gives +1 to its side only');
// greaves
const mv0=RF().mvOf(f2());e=play('forge-berserker-greaves',{usp:nb[0],fuid:f2().id});ok(e===''&&RF().mvOf(f2())===mv0+2&&api().kw(f2(),'run amok'),'greaves +2 move and run amok');
{const cs=G().units.find(u=>u.def==='castle'&&u.owner===1);e=play('forge-berserker-greaves',{usp:cs.at,fuid:cs.id});ok(e!=='','greaves refuse castles: '+e)}
// crown
const inc0=api().income(1);ok(!api().kw(ft(),'hero'),'no hero before');e=play('forge-champion-s-crown',{usp:cap,fuid:ft().id});ok(e===''&&api().kw(ft(),'hero')&&api().income(1)===inc0+2,'crown: hero and +2g');
// refit plate from foot to fighter (same space)
const pi=G().foA.findIndex(a=>a.c==='forge-masterwork-plate');e=play('forge-refit',{fo_att:pi,usp:cap,fuid:fi().id});ok(e===''&&G().foA[pi].u===fi().id&&fi().hp===5,'refit moved plate '+e);ok(ft().hp===1,'old bearer back to 1 hp');
// replica of standard onto the foot
const si=G().foA.findIndex(a=>a.c==='forge-war-standard');e=play('forge-replica',{fo_att:si,usp:cap,fuid:ft().id});ok(e===''&&G().foA.filter(a=>a.c==='forge-war-standard').length===2,'replica made '+e);
// reclaim crown
const ci=G().foA.findIndex(a=>a.c==='forge-champion-s-crown');e=play('forge-reclaim',{fo_att:ci});ok(e===''&&G().cards.hand[1].indexOf('forge-champion-s-crown')>=0&&!api().kw(ft(),'hero'),'reclaim to hand '+e);
// death returns the real attachment to the discard, copies vanish
const dsc0=G().cards.disc[1].length;ft().dead=true;fi().dead=true;RF().purge();ok(G().foA.filter(a=>a.c==='forge-war-standard').length===0,'attachments leave dead units');ok(G().cards.disc[1].filter(x=>x==='forge-war-standard').length===1&&G().cards.disc[1].filter(x=>x==='forge-masterwork-plate').length===1,'real attachments go to discard, copy is gone');
// commission: attach card into the bonus hand
{const Cc=G().cards;Cc.pile[1]=['forge-war-standard','greed-bribe'];e=play('forge-commission',{});ok(e===''&&(Cc.th[1]||[]).indexOf('forge-war-standard')>=0,'commission draws an attach card '+e);
P({a:'sbspawn',def:'foot',o:1,n:1,at:cap,as:1});const nf=G().units.filter(u=>u.def==='foot'&&u.owner===1&&u.at===cap&&!u.dead).pop();e=P({a:'playfx',i:Cc.th[1].indexOf('forge-war-standard'),p:{usp:cap,fuid:nf.id},src:'th',as:1});ok(e===''&&G().foA.some(a=>a.u===nf.id&&a.d===0),'commissioned card is a real attachment '+e)}
// treasure cards
P({a:'sbtr',k:'fly',x:'foot',as:1});const T=G().tr;const ti=T.hand[1].findIndex(t=>t.k==='fly');ok(ti>=0,'have a flying treasure');
P({a:'sbspawn',def:'fighter',o:1,n:2,at:nb[0],as:1});
e=play('forge-tempering',{fo_tr:ti,fo_grp:nb[0]});ok(e==='','tempering '+e);ok(G().units.filter(u=>u.owner===1&&u.at===nb[0]&&u.def==='fighter').every(u=>api().kw(u,'flying')),'fighters gain flying for good');ok(T.hand[1].findIndex(t=>t.k==='fly')<0,'treasure discarded');
const th0=T.hand[1].length;e=play('forge-salvage',{});ok(e===''&&T.hand[1].length===th0+1,'salvage draws a treasure '+e);
const pi2=T.pile.findIndex(t=>t.k==='inc5');e=play('forge-master-s-order',{fo_tp:pi2});ok(e===''&&T.hand[1].some(t=>t.k==='inc5'),'master order takes chosen treasure '+e);
// dungeons
const dn=C.findIndex(c=>c.dungeon);const gs=()=>G().units.filter(u=>u.at===dn&&u.owner===9&&!u.dead);RF().spawnGuardians(dn,2);gs().forEach(g=>{g.gk='first strike'});
e=play('forge-blunted-blades',{fo_dun:dn});ok(e===''&&gs().every(g=>g.dice.every(d=>d===6)&&g.full.every(d=>d===6)),'blunted blades: all d6');
e=play('forge-corrode',{fo_dun:dn});ok(e===''&&gs().every(g=>!g.gk),'corrode removes guardian keywords');ok(gs().every(g=>(g.seen||[]).indexOf(1)>=0),'dungeon revealed to the player');gs().forEach(g=>{g.seen=[]});e=play('forge-blunted-blades',{fo_dun:dn});ok(gs().every(g=>(g.seen||[]).indexOf(1)>=0),'blunted blades reveals too');
e=play('forge-delver-s-anvil',{});ok(e===''&&G().fx.fanv[1]===1&&G().cards.disc[1].indexOf('forge-delver-s-anvil')<0,'anvil is permanent and destroyed');
e=play('forge-prospector-s-claim',{});ok(e===''&&G().fx.fdbl[1]===1,'claim set');
// clear the dungeon with a hero
gs().forEach(g=>{g.dead=true});RF().purge();const th1=(G().cards.th[1]||[]).length;P({a:'sbspawn',def:'fighter',o:1,n:1,at:dn,as:1});G().dTok[dn]=0;
RF().dungeons();ok(/Prospector’s Claim pays out/.test(lg()),'double gold from the dungeon');ok((G().cards.th[1]||[]).length===th1+1,'anvil gave an attach card '+th1+' '+JSON.stringify(G().cards.th[1])+' '+lg().slice(0,600));ok(G().fx.fdbl[1]===0,'claim used up');
ok(errs.length===0,'no errors '+errs.join('|'));console.log('fails',fails);process.exit(0)})();
