const {JSDOM}=require('jsdom');const fs=require('fs');
let h=fs.readFileSync(process.argv[2]||'build/realm-map.html','utf8');
const d3=fs.readFileSync('node_modules/d3/dist/d3.min.js','utf8');
h=h.replace(/<script src="https:\/\/cdnjs[^>]*><\/script>/,()=>'<script>'+d3+'</script>');
let fails=0;const ok=(c,m)=>{if(!c){fails++;console.log('FAIL',m)}else console.log('ok',m)};
(async()=>{const w=new JSDOM(h,{runScripts:'dangerously',url:'http://localhost/',pretendToBeVisual:true}).window;await new Promise(r=>setTimeout(r,150));
const errs=[];w.addEventListener('error',e=>errs.push(e.message));
w.document.getElementById('m-sand').click();const D=w.RealmDebug(),C=D.cells,P=D.perform,G=()=>w.RealmDebug().G;
const land=n=>!C[n].sea&&!C[n].dungeon;const cap=C.findIndex(c=>c.cap===1);const nb=C[cap].nb.filter(land);
const give=(id,k)=>P({a:'sbcard',id,as:k||1}),hi=(id,k)=>G().cards.hand[k||1].lastIndexOf(id);
const play=(id,p,k)=>{k=k||1;give(id,k);return P({a:'playfx',i:hi(id,k),p:p||{},as:k})};
const cnt=(o,at,d)=>G().units.filter(u=>!u.dead&&u.owner===o&&(at===undefined||u.at===at)&&(!d||u.def===d)).length;
const clr=()=>{const g=G();g.units=g.units.filter(u=>u.def==='castle');g.battles=[];g.traps=[]};
ok(w.RealmDebug().G&&true,'loaded');
// raise fortifications
nb.forEach(n=>C[n].owner=1);clr();
let e=play('stone-raise-fortifications',{st_own:nb[0]});ok(e===''&&cnt(1,nb[0],'fort')===1,'fortification raised '+e);
// toll gates
e=play('stone-toll-gates',{});ok(e==='','toll gates '+e);ok(/collects \d+g at their Toll Gates/.test(w.document.getElementById('log').textContent),'tolls logged');
// reinforced walls
const fu=G().units.find(u=>u.def==='fort'&&u.owner===1),hp0=fu.hp;e=play('stone-reinforced-walls',{});ok(e===''&&G().units.find(u=>u.id===fu.id).hp===hp0+2,'walls +2hp');
P({a:'sbround',as:1});ok(G().units.find(u=>u.id===fu.id).hp===hp0,'walls hp back next round');
// garrison
e=play('stone-garrison',{});ok(e==='','garrison '+e);const kwf=w.RealmDebug().api.kw;ok(kwf(G().units.find(u=>u.id===fu.id),'place pieces'),'fort can place pieces');
// boiling oil
P({a:'sbspawn',def:'siege',o:2,n:1,at:nb[1]||nb[0],as:2});const se=G().units.find(u=>u.def==='siege'&&u.owner===2);ok(kwf(se,'powerful attack'),'siege has keyword before');
e=play('stone-boiling-oil',{});ok(e===''&&!kwf(G().units.find(u=>u.id===se.id),'powerful attack'),'oil strips keywords');
// high ground
P({a:'sbspawn',def:'foot',o:1,n:2,at:nb[0],as:1});const fo=G().units.find(u=>u.def==='foot'&&u.owner===1&&u.at===nb[0]);ok(!kwf(fo,'arcane sight'),'no arcane sight before');
e=play('stone-high-ground',{});ok(e===''&&kwf(G().units.find(u=>u.id===fo.id),'arcane sight'),'high ground arcane sight');
// razorwire
e=play('stone-razorwire',{});ok(e===''&&kwf(G().units.find(u=>u.id===fu.id),'storm surge'),'razorwire storm surge');
// entrench
e=play('stone-entrench',{st_grp:nb[0]});ok(e===''&&kwf(G().units.find(u=>u.id===fo.id),'fortress'),'entrench fortress');
// dig in
clr();P({a:'sbspawn',def:'foot',o:1,n:2,at:cap,as:1});P({a:'sbspawn',def:'foot',o:2,n:2,at:nb[0],as:2});const df=G().units.find(u=>u.def==='foot'&&u.owner===1),dh=df.hp;
e=play('stone-dig-in',{});ok(e===''&&G().units.find(u=>u.id===df.id).hp===dh+1,'dig in +1hp');
{const ids={};G().units.filter(u=>u.owner===1&&u.def==='foot').forEach(u=>{ids[u.id]=true;u.left=2});const em=P({a:'move',ids,to:nb[0],as:1});ok(em!=='','dug-in units cannot attack: '+em)}
P({a:'sbround',as:1});
// watchtowers
clr();P({a:'sbspawn',def:'foot',o:2,n:1,at:nb[0],as:2});G().units.filter(u=>u.owner===2&&u.at===nb[0]).forEach(u=>u.hid=true);G().traps=[{id:999,t:'sinkhole',o:2,at:nb[0],hid:true}];
e=play('stone-watchtowers',{});ok(e===''&&!G().units.some(u=>u.owner===2&&u.at===nb[0]&&u.hid)&&!G().traps.length,'watchtowers reveal and clear '+e);
// muster
clr();const far=C[nb[0]].nb.filter(n=>land(n)&&n!==cap);P({a:'sbspawn',def:'foot',o:1,n:3,at:nb[0],as:1});
e=play('stone-muster',{st_cas:cap});ok(e===''&&cnt(1,cap,'foot')===3,'muster pulls units to castle '+e);
// annexation
clr();C.forEach((c,n)=>{if(n!==cap&&!c.cap&&C[cap].nb.includes(n)&&land(n))c.owner=0});
P({a:'sbround',as:1});e=play('stone-annexation',{});ok(e===''&&nb.every(n=>C[n].owner===1||C[n].cap),'annexation captures '+e);
// trench line: enemy must stop next to castle
clr();P({a:'sbround',as:1});e=play('stone-trench-line',{});ok(e==='','trench '+e);
const two=C.findIndex((c,n)=>land(n)&&!C[cap].nb.includes(n)&&n!==cap&&c.nb.some(m=>C[cap].nb.includes(m)));

P({a:'sbspawn',def:'fighter',o:2,n:1,at:two,as:2});
{const near=n=>n===cap||C[cap].nb.includes(n);const two2=C[two].nb;let tgt=-1;C.forEach((c,n)=>{if(tgt>=0||!land(n)||near(n)||n===two||two2.includes(n))return;const mids=c.nb.filter(m=>two2.includes(m));if(mids.length&&mids.every(m=>near(m)))tgt=n});
if(tgt>=0){const ids={};G().units.filter(u=>u.owner===2&&u.def==='fighter').forEach(u=>{ids[u.id]=true;u.left=2});const e1=P({a:'move',ids,to:tgt,as:2});ok(e1!=='','enemy cannot pass through the trench zone: '+e1)}else console.log('   (no suitable trench test path)')}
// quarry
clr();G().cards.hand[1]=[];G().cards.pile[1]=['stone-raise-fortifications','greed-interest','momentum-sprint'];e=play('stone-quarry',{});ok(e===''&&G().cards.hand[1].includes('stone-raise-fortifications')&&G().cards.hand[1].length===2,'quarry draws '+JSON.stringify(G().cards.hand[1]));
// stone roads
clr();P({a:'sbround',as:1});const fz=C.findIndex((c,n)=>land(n)&&n!==cap&&!C[cap].nb.includes(n)&&c.nb.some(m=>C[cap].nb.includes(m)&&land(m)));C[fz].owner=1;play('stone-raise-fortifications',{st_own:fz});
e=play('stone-stone-roads',{});ok(e===''&&(G().fx.roads[1]||[]).length>=2,'roads built '+e);ok(!G().cards.disc[1].includes('stone-stone-roads'),'roads card destroyed');
{P({a:'sbspawn',def:'foot',o:1,n:1,at:fz,as:1});const u=G().units.find(u=>u.def==='foot'&&u.owner===1&&u.at===fz);u.left=1;const ids={};ids[u.id]=true;const em=P({a:'move',ids,to:cap,as:1});ok(em==='','road gives +1 move (2 spaces with 1 move): '+em)}
// unyielding vs bribe
clr();P({a:'sbround',as:1});P({a:'sbspawn',def:'foot',o:1,n:2,at:nb[0],as:1});P({a:'sbspawn',def:'foot',o:2,n:2,at:nb[0],as:2});
e=play('stone-unyielding',{},2);ok(e==='','unyielding '+e);
const tu=G().units.find(u=>u.owner===2&&u.at===nb[0]);e=play('greed-bribe',{euid:tu.id},1);ok(e==='','bribe played');ok(G().units.find(u=>u.id===tu.id).at===nb[0],'unit not moved');ok(G().cfx&&G().cfx.cid==='stone-unyielding'&&G().cfx.k===2,'unyielding popup shown');
ok(errs.length===0,'no errors '+errs.join('|'));console.log(fails?'fails '+fails:'fails 0');process.exit(0)})().catch(e=>{console.log('CRASH',e);process.exit(1)})
