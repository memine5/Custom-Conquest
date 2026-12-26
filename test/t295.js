// Request JF: several players with the same deck. Player 1 plays every card of a deck that players 1, 2 and 3 all have: the other two
// keep their own hands, piles and marks. Also Black Market's copy is a bonus card, and every map token has its own turning point.
const {JSDOM}=require('jsdom');const h=require('./lib').html(process.argv[2]);let fails=0;const ok=(c,m)=>{if(!c){fails++;console.log('FAIL',m)}else console.log('ok',m)};
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
/* these really change another player's cards */
const TOUCH=/whispering-glass|divine-intervention|scry|jettison|sleight|hostile|embezzle|broker|poisoned|locust|steal|siphon|counterspell|land-swap/;
(async()=>{const w=new JSDOM(h,{runScripts:'dangerously',url:'http://localhost/',pretendToBeVisual:true}).window;await sleep(150);const d=w.document;d.getElementById('m-local').click();await sleep(20);
const D=()=>w.RealmDebug(),G=()=>D().G,L=D().NET.lobby;L.set.bosses=L.set.bigboss=false;for(let k=1;k<=8;k++){L.cfg[k].off=k>3;if(k<4){w.RealmDeckDefaults.set(k,{dk:'beast'});L.cfg[k].rd=true}}
d.getElementById('l-start').click();await sleep(30);const s=d.querySelector('#intro .iskip');if(s)s.click();
const nm=[1,2,3].map(k=>D().F?D().F[k].name:'');if(nm[0])ok(new Set(nm).size===3,'three Beast players have three names: '+nm.join(', '));
const lib=w.RealmCards.get().cards,PH=w.RealmSim().PH,C=D().cells,land=C.map((c,i)=>i).filter(n=>!C[n].sea&&!C[n].dungeon&&!C[n].cap);
[1,2,3].forEach(k=>{for(let i=0;i<4;i++){const n=land[k*4+i];C[n].owner=k;['fighter','wizard','foot'].forEach(q=>G().units.push({id:G().nid++,def:q,owner:k,at:n,hp:1,left:2}))}});
const decks=[...new Set(lib.map(c=>c.deck))].filter(x=>x&&lib.filter(c=>c.deck===x&&!/trophy/.test(c.id)).length>6);let played=0,bad=[];
const start=JSON.stringify(G()),own=C.map(c=>c.owner);
const mine=k=>{const g=G(),o={h:g.cards.hand[k],p:g.cards.pile[k],d:g.cards.disc[k]};['fx'].forEach(()=>['oa','pa','ec','ch','ar','nb','asc','smk','dws'].forEach(z=>{const v=g.fx&&g.fx[z];o[z]=v&&v[k]||0}));return JSON.stringify(o)};
for(const dk of decks)for(const c of lib.filter(c=>c.deck===dk)){const g=G();Object.keys(g).forEach(z=>delete g[z]);Object.assign(g,JSON.parse(start));C.forEach((x,n)=>x.owner=own[n]);
 [1,2,3].forEach(k=>{g.cards.deck[k]=dk;g.cards.hand[k]=[c.id];g.cards.pile[k]=lib.filter(x=>x.deck===dk).slice(0,6).map(x=>x.id);g.cards.disc[k]=[];g.gold[k]=99});g.ph=!c.phase||c.phase==='Any'?PH.indexOf('Recruit'):PH.indexOf(c.phase);
 const a=[mine(2),mine(3)];let r='x';const A=w.RealmSim().api||D().api;
 const p={};const Z=w.RealmSim();try{const x=Z.specOf(c.id,1)||Z.specOf(c.id)||[];x.forEach(q=>{const o=Z.fxOpts(1,q,c.id,p);if(o&&o.length)p[q]=o[0][0]});r=D().applyIntent(1,{a:'playfx',i:0,p})}catch(e){r='ERR '+e.message;bad.push(c.id+' '+r)}
 if(!r){played++;if(!TOUCH.test(c.id)&&(mine(2)!==a[0]||mine(3)!==a[1]))bad.push(c.id)}}
ok(played>60,'cards played: '+played+' of '+lib.length+' in '+decks.length+' decks');ok(!bad.length,'the other two keep their own cards and marks '+bad.slice(0,8).join(', '));
{const g=G();Object.keys(g).forEach(z=>delete g[z]);Object.assign(g,JSON.parse(start));g.ph=PH.indexOf('Recruit');g.cards.deck[1]='greed';g.cards.hand[1]=[];g.cards.disc[1]=[];g.cards.pile[2]=['beast-tribal-drums','beast-hidden-nest','beast-pack-instinct'];
 g.cards.peek=[null,{t:2,ids:['beast-pack-instinct','beast-hidden-nest','beast-tribal-drums']}];D().applyIntent(1,{a:'bmpick',j:2});const got=g.cards.hand[1].includes('beast-tribal-drums');ok(got,'Black Market gives the copy');
 if(got){D().applyIntent(1,{a:'discard',i:0});ok(!g.cards.hand[1].length&&!g.cards.disc[1].length&&g.cards.pile[2].length===3,'the copy is a bonus card: destroyed, not discarded')}}
/* neutral units with Run amok choose for themselves: the game used to wait for an answer nobody could give */
for(const o of [9,1]){const g=G();Object.keys(g).forEach(z=>delete g[z]);Object.assign(g,JSON.parse(start));g.ph=PH.indexOf('Combat');const n=land.find(n=>C[n].nb.some(x=>land.includes(x))),x=C[n].nb.find(x=>land.includes(x));g.units=g.units.filter(u=>u.at!==n&&!C[n].nb.includes(u.at));g.battles=[];
 g.units.push({id:g.nid++,def:'monster',owner:o,at:n,hp:3,left:0,amok:true},{id:g.nid++,def:'fighter',owner:2,at:x,hp:1,left:0});D().commit?D().commit():D().perform({a:'allycancel',as:1,to:3});const m=g.units.find(u=>u.def==='monster'&&u.owner===o);
 if(o===9)ok(!(g.amokQ||[]).length&&m&&m.at===x&&g.battles.some(b=>b.at===x),'a neutral unit runs amok by itself');else ok((g.amokQ||[]).length===1&&m.at===n,'a player is still asked')}
D().api.render();const tk=[...d.querySelectorAll('[data-tok]')];ok(tk.length>3&&tk.every(t=>{const m=/transform-origin: ?([\-\d.]+)px ([\-\d.]+)px/.exec(t.getAttribute('style')||'');return m&&Math.abs(m[1]-t.getAttribute('data-x'))<.1&&Math.abs(m[2]-t.getAttribute('data-y'))<.1}),'every map token turns around its own middle ('+tk.length+')');
console.log(fails?fails+' FAILED':'ALL PASS');process.exit(fails?1:0)})().catch(e=>{console.log('FAIL',e.stack);process.exit(1)});
