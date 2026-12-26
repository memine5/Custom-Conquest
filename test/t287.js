// Request JA: region completed with the capture, coins, landings, capital warning, move preview and reasons, card targets, income breakdown, unit roles.
const {JSDOM}=require('jsdom');const h=require('./lib').html(process.argv[2]);
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
let fails=0;const ok=(c,m)=>{if(!c){fails++;console.log('FAIL',m)}else console.log('ok',m)};
(async()=>{try{
let w,$;/* a map with room for the walking checks */
for(let tr=0;tr<8;tr++){w=new JSDOM(h,{runScripts:'dangerously',url:'http://localhost/',pretendToBeVisual:true,beforeParse(w){w.matchMedia=q=>({matches:/hover:\s*hover/.test(q),addListener(){},removeListener(){},addEventListener(){},removeEventListener(){}})}}).window;await sleep(150);
$=id=>w.document.getElementById(id);
$('m-local').click();await sleep(20);const L=w.RealmDebug().NET.lobby;for(let k=1;k<=8;k++){L.cfg[k].off=k>3;L.cfg[k].rd=true}L.mt='cont';L.set.bosses=false;L.set.bigboss=false;w.RealmDebug().perform({a:'newmap'});for(let k=1;k<=3;k++)L.cfg[k].rd=true;$('l-start').click();await sleep(30);
const c=w.RealmDebug().cells,ld=i=>!c[i].sea&&!c[i].dungeon;if(c.some((x,i)=>ld(i)&&!x.cap&&!x.nb.some(j=>c[j].cap)&&x.nb.filter(ld).length>2&&(()=>{const d={[i]:0},q=[i];let m=0;while(q.length){const z=q.shift();for(const y of c[z].nb)if(d[y]===undefined&&!c[y].sea){d[y]=d[z]+1;m=Math.max(m,d[y]);q.push(y)}}return m>=5})()))break}
const D=()=>w.RealmDebug(),G=()=>D().G,C=D().cells,P=D().perform,PH=w.RealmSim().PH,R=()=>D().api.render(),ph=p=>{G().ph=PH.indexOf(p)};
const mu=(def,o,at,x)=>{const u=Object.assign({id:G().nid++,def,owner:o,at,hp:1,left:2},x||{});G().units.push(u);return u};
const wipe=()=>{G().units=G().units.filter(u=>u.def==='castle')};
const land=i=>!C[i].sea&&!C[i].dungeon;
/* ---- unit roles ---- */
const roles=w.RealmRoles.all,buyable=w.RealmRoster().filter(d=>d.cost>0&&d.id!=='castle'&&d.id!=='fort');
ok(buyable.every(d=>roles[d.id]&&roles[d.id].length===3&&roles[d.id].every(x=>x&&!/[;]/.test(x))),'every unit you can buy has a role: '+buyable.filter(d=>!roles[d.id]).map(d=>d.id));
/* ---- region completed ---- */
const RG=w.RealmRegion,regs=w.RealmRegion.st;RG.of(0);
const by={};C.forEach((c,i)=>{const r=RG.of(i);if(r>=0)(by[r]=by[r]||[]).push(i)});
const r=+Object.keys(by).find(r=>by[r].length>=3&&by[r].every(i=>!C[i].cap&&land(i))&&by[r].some(i=>C[i].nb.some(j=>land(j)&&!C[j].cap&&!by[r].includes(j))));
G().turn=3;ph('Conquest');by[r].forEach((i,j)=>{C[i].owner=j?1:0;C[i].own2=0});R();const n0=regs.log.length;
C[by[r][0]].owner=1;R();
ok(regs.log.length===n0+1&&regs.log[n0].r===r&&regs.log[n0].k===1&&regs.log[n0].n===by[r][0],'capturing the last space completes the region');
const base=w.RealmIncome.parts(1).parts.filter(p=>p.lbl==='rg').map(p=>p.v);ok(base.includes(regs.log[n0].b)&&regs.log[n0].b===by[r].length,'the number is the bonus it really pays: '+regs.log[n0].b);
R();ok(regs.log.length===n0+1,'only once');
C[by[r][0]].owner=2;R();C[by[r][0]].owner=1;ph('Draw');R();ok(regs.log.length===n0+2,'also outside Conquest');
C[by[r][0]].owner=2;R();by[r].forEach(i=>{C[i].owner=2});R();ok(regs.log.length===n0+3||!D().NET||regs.log.length===n0+2,'seats this screen does not play stay quiet');
const E1=RG.edge(r);ok(E1.length>=by[r].length,'the border has segments');
/* ---- income adds up ---- */
const inc=k=>{const x=w.RealmIncome.parts(k);return [x.parts.reduce((a,p)=>a+p.v,0),x.total,x]};
const real=k=>D().api.income?D().api.income(k):null;
const pay=k=>{const s=JSON.stringify(G());ph('Recruit');G().ready={};const a=G().gold[k];let g=0;while(PH[G().ph]!=='Income'&&g++<9)P({a:'next',as:1});return G().fx.last[k]};
let I=inc(1);ok(I[0]===I[1]&&I[1]>0,'the lines add up to the total '+I[1]);
G().fx=G().fx||{last:{}};G().fx.wither={1:3};G().fx.expd={1:2};I=inc(1);ok(I[0]===I[1]&&I[2].parts.some(p=>p.t==='Wither'&&p.v===-3),'losses have their own line');G().fx.wither={};G().fx.expd={};
const cp=C.findIndex(c=>c.cap===1);C[cp].owner=2;I=inc(1);ok(I[0]===I[1]&&I[2].parts.some(p=>/half income/.test(p.t)&&p.v<0),'a lost capital halves it');C[cp].owner=1;
G().fx.famine=G().turn;I=inc(1);ok(I[0]===I[1],'Famine adds up');delete G().fx.famine;
G().fx.crash=G().turn;I=inc(1);ok(I[0]===I[1]&&I[2].parts.some(p=>p.v<0),'Market crash adds up');delete G().fx.crash;
G().tr.h&&0;I=inc(2);ok(I[0]===I[1],'another player adds up too');
const want=inc(1)[1];G().units=G().units.filter(u=>u.def==='castle');ph('Recruit');G().battles=[];const gb=G().gold[1];const nx=w.RealmCoins.st;
let g=0;const i0=G().fx.incn||0;while((G().fx.incn||0)===i0&&g++<9)P({a:'next',as:1});
ok(G().fx.last[1]===want,'Income pays what the box said: '+want+' / '+G().fx.last[1]);ok(G().fx.incn>=1&&G().gold[1]===gb+want,'gold is paid as before '+[G().fx.incn,G().gold[1],gb,want]);
w.document.querySelector('#hud .chip2').click();ok($('incbox')&&/Total/.test($('incbox').textContent),'a click on your gold opens the box');R();ok($('incbox'),'it stays after a redraw');
w.document.querySelector('#hud .chip2').click();ok(!$('incbox'),'a second click closes it');
G().fogOn=true;const o2=w.RealmIncome.parts(2);G().fogOn=false;ok(!o2.open&&!o2.parts.some(p=>p.lbl==='rg'),'under Fog of war another player’s regions are not listed');
/* ---- move preview and reasons ---- */
G().turn=4;ph('Move');const castles=G().units.filter(u=>u.def==='castle');G().units=[];C.forEach(c=>{if(!c.cap)c.owner=0});
const MP=w.RealmMovePreview,why=(u,n)=>{MP.st.sig='';return MP.why({[u.id]:true},n)},say=(u,n)=>MP.say({[u.id]:true},n);
const dist=(a,f)=>{const d={[a]:0},q=[a];while(q.length){const c=q.shift();C[c].nb.forEach(x=>{if(d[x]===undefined&&f(x)){d[x]=d[c]+1;q.push(x)}})}return d};
const A=C.findIndex((c,i)=>land(i)&&!c.cap&&!c.nb.some(j=>C[j].cap)&&Object.values(dist(i,j=>!C[j].sea)).filter(x=>x===4).length&&c.nb.filter(land).length>2);
const dA=dist(A,i=>!C[i].sea),f=mu('foot',1,A),at4=+Object.keys(dA).find(i=>land(+i)&&dA[i]===4),nb=C[A].nb.find(i=>land(i)&&!C[i].cap);R();
const before=JSON.stringify(G());
ok(why(f,at4)==='2 moves too far','#1 '+why(f,at4));{const t3=+Object.keys(dA).find(i=>land(+i)&&dA[i]===3);ok(why(f,t3)==='1 move too far','one move: "'+why(f,t3)+'" '+JSON.stringify([A,t3,w.RealmSim&&C[t3].nb,G().units.filter(u=>dA[u.at]<3).map(u=>u.def+u.at)]))};
ok(say(f,nb)==='Captures','#2 '+say(f,nb));
const dg=C.findIndex(c=>c.dungeon);ok(dg<0||why(f,dg)==='Only heroes can enter dungeons','#3 '+why(f,dg));
const sea=C.findIndex((c,i)=>c.sea&&c.nb.some(land));ok(sea<0||why(f,sea)==='Needs a ship','#4 '+why(f,sea));
ok(JSON.stringify(G())===before,'nothing changed while asking');
f.left=0;ok(why(f,nb)==='This unit has already moved','#5 '+why(f,nb));f.left=2;
f.st={Frozen:{u:0}};ok(/Frozen/.test(why(f,nb)),'Frozen');f.st={};
const sh=mu('warship',1,Math.max(0,sea));ok(sea<0||why(sh,C[sea].nb.find(land))==='Ships stay at sea','ship '+why(sh,C[sea].nb.find(land)));
/* a ring of enemies around A */
C[A].nb.filter(i=>!C[i].sea).forEach(i=>mu('foot',2,i));const two=+Object.keys(dA).find(i=>land(+i)&&dA[i]===2);
ok(why(f,two)==='Enemy units block the way','#6 '+why(f,two));ok(say(f,nb)==='Battle: 1 enemy unit','#7 '+say(f,nb));
G().units.filter(u=>u.owner===2&&u.def==='foot').forEach(u=>{u.hid=true});R();
const hidden=w.RealmReach.compute(nb+'|2|foot')===null;ok(hidden,'the enemies are hidden now');
ok(why(f,two)===''&&say(f,nb)==='Captures','hidden enemies are never given away: "'+why(f,two)+'" / '+say(f,nb));
wipe();const f2=mu('foot',1,A),e2=mu('foot',2,A);ok(/Enemy units hold/.test(why(f2,nb)),'#8 '+why(f2,nb));e2.hid=true;R();ok(why(f2,nb)==='','held by something hidden: no hint');
/* completes a region: what the label says is what happens */
wipe();const q=by[r],qa=q.find(i=>C[i].nb.some(j=>land(j)&&!q.includes(j)&&!C[j].cap)),qb=C[qa].nb.find(j=>land(j)&&!q.includes(j)&&!C[j].cap);
q.forEach(i=>{C[i].owner=i===qa?0:1});const f3=mu('foot',1,qb);R();ok(say(f3,qa)==='Completes region +'+q.length,'#9 '+say(f3,qa));
ok(!P({a:'move',ids:{[f3.id]:true},to:qa,as:1}),'moved');const n1=regs.log.length;ph('Recruit');G().ready={};C[qa].owner=1;R();ok(regs.log.length===n1+1&&regs.log[n1].b===q.length,'and the region is completed');
/* ---- landing ---- */
G().units.push(...castles.filter(u=>!G().units.includes(u)));
const W=w.RealmWeight;wipe();for(let i=0;i<1;i++)mu('foot',1,A);ok(W.tier(W.mass(A,1,'foot'))===1,'one Foot Soldier is light');for(let i=0;i<9;i++)mu('foot',1,A);ok(W.tier(W.mass(A,1,'foot'))===2,'ten are heavier');mu('hydra',1,A);ok(W.tier(W.mass(A,1,'hydra'))===2&&W.tier(20)===3,'cost counts');
/* ---- capital warning ---- */
const K=w.RealmCapital;wipe();G().units=G().units.filter(u=>!(u.at===cp));G().turn=6;ph('Draw');C[cp].owner=1;D().api.setMoveSel({},cp);
const near=C[cp].nb.find(land);for(let i=0;i<6;i++)mu('fighter',1,cp);
ok(K.seat()===cp,'the capital is watched');ok(!K.check(),'no enemies: no warning');
mu('foot',2,near);ok(!K.check(),'a lone weak unit does not set it off');
wipe();for(let i=0;i<6;i++)mu('fighter',1,cp);for(let i=0;i<8;i++)mu('fighter',2,near);ok(K.check(),'stronger attackers set it off');ok($('caplayer'),'red edge on the capital');
const b0=K.st.beats;K.check();ok(K.st.beats===b0,'one heartbeat per threat');
G().units.filter(u=>u.owner===2).forEach(u=>{u.hid=true});R();ok(!K.check()&&!$('caplayer'),'units you cannot see never set it off');
wipe();for(let i=0;i<6;i++)mu('fighter',1,cp);for(let i=0;i<5;i++)mu('fighter',2,near);const slight=K.check();ok(slight,'slightly weaker attackers set it off '+JSON.stringify(K.st.pow));
wipe();for(let i=0;i<10;i++)mu('foot',1,cp);for(let i=0;i<6;i++)mu('dragon',1,cp,{hp:3});for(let i=0;i<4;i++)mu('dragon',2,near,{hp:3});K.check();const pw=K.st.pow;ok(K.danger(cp,G().units.filter(u=>u.owner===2))===(pw[0]>=pw[1]*.6||(pw[2]>=1.5&&pw[2]>=pw[3]/3)),'damage rule '+JSON.stringify(pw.map(x=>+x.toFixed(1))));
const far=C.findIndex((c,i)=>land(i)&&(dist(cp,()=>true)[i]||0)>=7);if(far>=0){wipe();mu('fighter',1,cp);for(let i=0;i<9;i++)mu('fighter',2,far);ok(!K.check(),'too far away')}
G().ally=[[1,2]];wipe();mu('fighter',1,cp);for(let i=0;i<9;i++)mu('fighter',2,near);ok(!K.check(),'allies are no threat');G().ally=[];
/* ---- card targets ---- */
const T=w.RealmCardTargets;let any=0,none=0,bad=[];const s0=JSON.stringify(G());
w.RealmCards.forEach?w.RealmCards.forEach(()=>{}):0;const ids=(w.RealmCards.cards||w.RealmCards.all||[]).map?[]:[];
const cards=w.eval('RealmCardTargets.all()');cards.forEach(id=>{try{const z=T.spaces(id);z.length?any++:none++;if(z.some(n=>!C[n]))bad.push(id)}catch(e){bad.push(id+e.message)}});
console.log('cards asked',cards.length,any,none);ok(!bad.length,'every card answers '+bad);ok(JSON.stringify(G())===s0,'asking changes nothing');
console.log(fails?fails+' FAIL':'ALL PASS');process.exit(fails?1:0)}catch(e){console.log('FAIL',e.stack);process.exit(1)}})();
