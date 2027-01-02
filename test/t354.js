// Request KY: the new view for playing a card: every card of every deck is clicked through to the end (also the other way round, with going back and cancelling); second click = Play, Next, refusals, reach, who stands there, nothing hidden, battle window = as before. node test/t354.js [file]; DECK=spark,blood = only these, WHY=1 = say more. Split in three for speed: t354 (with the small rules), t355, t356
const {JSDOM}=require('jsdom'),fs=require('fs');const ALL=!process.env.DECK;if(ALL)process.env.DECK='blood,greed,nature,momentum,fate,undead';let fails=0;const ok=(c,m)=>{if(!c){fails++;console.log('FAIL',m)}else if(m)console.log('ok',m)};const errs=[];
const src=fs.readFileSync(__dirname+'/t327.js','utf8'),cut=(a,b)=>src.slice(src.indexOf(a),src.indexOf(b));
eval(cut('const ctx=()=>','async function page').replace('const ctx','var ctx'));
const EXTRA={};const K=eval('(()=>{'+cut('function board(','// a map with room')+cut('function fits(','// legal picks')+cut('function setup(','// Request KR: a unit')+'return {board,fits,setup}})()');
const wait=ms=>new Promise(r=>setTimeout(r,ms));
async function page(opt){const w=new JSDOM(require('./lib').html(process.argv[2],opt),{runScripts:'dangerously',url:'http://localhost/',pretendToBeVisual:true,beforeParse(w){w.matchMedia=q=>({matches:false,media:q,addEventListener(){},addListener(){},removeEventListener(){}});w.HTMLCanvasElement.prototype.getContext=function(){if(!this.__c){this.__c=ctx();this.__c.canvas=this}return this.__c};w.HTMLCanvasElement.prototype.toDataURL=()=>'data:,';w.SVGElement.prototype.getScreenCTM=()=>({a:1,b:0,c:0,d:1,e:0,f:0});w.Path2D=function(){return ctx()};w.console.error=(...a)=>errs.push((a[0]&&a[0].stack||String(a[0])).slice(0,300))}}).window;
await wait(120);w.document.getElementById('m-local').click();const L=w.RealmDebug().NET.lobby;for(let k=1;k<=8;k++)L.cfg[k].off=k>2;Object.assign(L.set,{bosses:false,bigboss:false,fog:false});for(let k=1;k<=2;k++)L.cfg[k].rd=true;w.document.getElementById('l-start').click();const k=w.document.querySelector('#intro .iskip');if(k)k.click();return w}
(async()=>{let w=await page({pick:true});for(let q=0;q<8&&!K.fits(w);q++){w.close();w=await page({pick:true})}
const D=w.RealmDebug(),G=()=>D.G,C=D.cells,P=w.RealmPick,d=w.document,PH=w.RealmSim().PH,Z=w.RealmSim(),$=s=>[...d.querySelectorAll(s)];
const B=K.board(w,true);D.api.render();const base=JSON.stringify(G()),own=C.map(c=>c.owner),back=()=>{const o=JSON.parse(base);Object.keys(G()).forEach(k=>delete G()[k]);Object.assign(G(),o);C.forEach((c,i)=>c.owner=own[i])};
const ready=c=>{back();const g=G(),f=g.fx=g.fx||{},ph=c.phase==='Any'?'Move':c.phase,late=/vines|smoul|trail/.test(c.id);g.gold[1]=99;g.ph=PH.indexOf(ph);if(ph==='Move')g.ms='move';if(c.deck==='smoke'){f.smoke={};[B.Q,B.near[1]].forEach(n=>f.smoke[n]={o:1,ow:1,rv:{}})}if(c.deck==='spark')f.ign=[B.Q,B.near[1]].map(n=>({at:n,o:1,u:g.turn+3}));if(c.deck==='stone'){f.iwall=[{id:g.nid++,a:B.Q,ns:[B.T],hp:10,o:1}];f.build=[0,1]}
f.capt={t:g.turn,by:[[],late?[B.Q,B.near[1]]:B.r2.filter(n=>C[n].owner===1).slice(0,3),[]]};if(late)C[B.T].owner=1;if(ph==='Conquest')C.forEach((x,i)=>{if(B.r2.includes(i)&&i!==B.T&&i!==B.T2)x.owner=0});if(/drowned/.test(c.id))C.forEach(x=>{if(x.sea)x.owner=0});
if(ph==='Combat')g.units.forEach(u=>{if(u.at===B.Q&&u.owner===1){u.org=u.at;u.orgT=g.turn;u.at=B.T;u.moved=true;u.mv={s:++g.mvseq,r:[B.Q,B.T]}}});K.setup(w,c,B,0);D.api.render();if(ph==='Combat')D.api.startBattles();g.cards.hand[1]=c.deck==='arcana'?[]:[c.id];D.api.render()};
const cards=w.RealmCards.get().cards.filter(c=>c.deck&&(!process.env.DECK||process.env.DECK.split(",").includes(c.deck))&&(Z.specOf(c.id,1)||[]).length);
const arc=d=>d.deck==='arcana'&&!/pact/.test(d.id),ai=c=>1000+w.RealmArcana.ids.indexOf(c.id);
const open=c=>arc(c)?P.open(ai(c),c.id,'ar'):P.open(0,c.id);
// one step of a player: what would be clicked now? last = take the last choice instead of the first
const step=last=>{const f=P.fx(),S=P.st,one=a=>a[last?(a.length-1+40*a.length-nth)%a.length:nth%a.length],V=d.getElementById('pkview');
if(S.hold){d.getElementById('pkgo').click();return 'next'}
const t=$('#pkview #fxtiles button:not([disabled])');const cur=V.querySelector('.pkst.on');
if(t.length){one(t).click();return 'tile'}
if(f.pick){const o=P.opts(f.pick).filter(n=>C[n]);if(!o.length)return '';P.cell(/dispel|gravity/.test(f.id)&&o.includes(B.T)?B.T:one(o));return 'space'}
if(f.chs){const b=$('#pkview .pkb button');if(!b.length)return '';one(b).click();return 'group'}
if(P.ready()&&!V.querySelector('.pkplay').disabled){const n=$('#pkview input[type=number]');const cb=$('#pkview input[type=checkbox]');if(cb.length&&!f.zz){f.zz=1;cb[0].click();return 'tick'}const plus=$('#pkview .pkn button:last-child');
 if(plus.length&&!f.zz){f.zz=1;if(n.every(i=>+i.value===0)){plus[0].click();plus[plus.length-1].click()}return 'plus'}
 V.querySelector('.pkplay').click();return 'play'}
const u=$('#pkview .uprow');if(u.length){one(u).click();return 'unit'}
const any=$('#pkview .pkb button');if(any.length){one(any).click();return 'button'}return ''};
let nth=0;let done={},bad=[],auto=0;const shut=[];const tr={};
for(const last of [false,true])for(const c of cards){if(last&&process.env.QUICK)continue;ready(c);w.RealmPick.st.err=null;const why=w.RealmWhyNot?null:null;open(c);let p=[];
if(!P.fx()){if(G().cards.hand[1].includes(c.id)||arc(c)){if(!shut.includes(c.id))shut.push(c.id)}else auto++,done[c.id]=1;continue}
if(!P.st.on){bad.push(c.id+': the view is not shown');P.cancel&&P.cancel();continue}
// the map is never covered by the old pieces and there is one Cancel
if(!last){if($('#pkview .pkno').length!==1)bad.push(c.id+': no Cancel');if(!/\S/.test(d.querySelector('#pkview .pkm').textContent))bad.push(c.id+': no instruction');if(/[a-z]+_[a-z]/.test(d.querySelector('#pkview .pkt').textContent))bad.push(c.id+': a step without a name: '+d.querySelector('#pkview .pkt').textContent.slice(0,90))}
nth=0;for(let i=0;i<120&&P.fx();i++){const s=step(last);p.push(s);if(P.fx()&&(!s||(s==='play'&&P.fx().err))){if(++nth>14)break;d.querySelector('#pkview .pkno').click();open(c)}if(/[a-z]+_[a-z]/.test((d.querySelector('#pkview .pkt')||{}).textContent||''))bad.push(c.id+': a step without a name '+d.querySelector('#pkview .pkt').textContent.slice(0,90))}
tr[c.id]=p.join(' ');const e=P.fx()&&P.fx().err;if(P.st.err)bad.push(c.id+' error '+(P.st.err.stack||P.st.err).slice(0,300));
if(P.fx()){bad.push(c.id+(last?' (last)':'')+': stuck after '+p.join(' ')+' | '+(e||'')+' | '+JSON.stringify(P.fx().p));d.querySelector('#pkview .pkno').click()}else done[c.id]=1;
if(d.body.classList.contains('pkon')||!d.getElementById('pkview').hidden)bad.push(c.id+': the view stays');if(process.env.WHY)console.log(c.id,p.join(' '))}
bad.forEach(x=>ok(false,x));ok(shut.length<=8,'no target on this board: '+shut.join());ok(Object.keys(done).length===cards.length-shut.length,Object.keys(done).length+' of '+cards.length+' cards with choices can be clicked through to the end ('+auto/2+' had only one choice and play at once)');ok(!errs.filter(e=>!/Not implemented/.test(e)).length,'no errors '+errs.slice(0,2).join(' | '));
if(!ALL){console.log(fails?'FAILED':'ALL OK');process.exit(fails?1:0)}
// ---- the small rules
const card=id=>w.RealmCards.get().cards.find(c=>c.id===id),V=()=>d.getElementById('pkview'),hov=n=>P.hover(n,{clientX:5,clientY:5}),tip=()=>d.getElementById('fxtip').textContent;
{ready(card('spark-fireball'));open(card('spark-fireball'));const a=B.Q,b=B.near.find(n=>n!==B.Q);P.cell(a);ok(P.fx()&&P.fx().p.sp_any===a&&!d.getElementById('pkgo').hidden&&d.getElementById('pkgo').textContent==='Play','the first click marks the space and shows Play there');
P.cell(b);ok(P.fx()&&P.fx().p.sp_any===b,'another space: the mark moves');ok(!d.body.classList.contains('fxpick')===false,'the rest stays dark');
hov(B.T);ok(P.st.area.length===1+C[B.T].nb.filter(n=>!C[n].dungeon).length,'Fireball lights up the space and the spaces next to it');ok(/\d+ Foot Soldiers/.test(tip())&&/1 Wizard\b/.test(tip()),'and says who is there: '+tip());
P.cell(b);ok(!P.fx()&&G().cards.hand[1].length===0,'the second click on it plays the card')}
{ready(card('beast-scent-trail'));const c=card('beast-scent-trail');open(c);if(!P.fx())ok(true,'(no way to a dungeon on this map)');else{const o=P.opts('bt_us');if(P.fx().pick==='bt_us'){P.cell(o[0]);ok(P.st.hold==='bt_us'&&d.getElementById('pkgo').textContent==='Next'&&V().querySelectorAll('.pkst').length===2,'two picks: Next after the first');P.cell(o[0])}
ok(P.fx().pick==='bt_td'&&/✓/.test(V().querySelector('.pkst').textContent),'clicking it again goes on, the finished step has a check mark');const dn=P.opts('bt_td')[0];hov(dn);ok(P.st.area.length>1&&P.st.area.includes(dn),'the whole trail lights up');
V().querySelector('.pkst').click();ok(P.fx().pick==='bt_us'&&P.fx().p.bt_us!==undefined,'a click on a finished step goes back to it');
const sea=C.findIndex(x=>x.sea);P.cell(sea);ok(P.fx()&&/\S/.test(P.fx().err)&&!V().querySelector('.pke').hidden,'an impossible space is refused with the reason: '+V().querySelector('.pke').textContent);
V().querySelector('.pkno').click();ok(!P.fx()&&G().cards.hand[1].length===1&&!d.body.classList.contains('pkon'),'Cancel keeps the card');
open(c);w.dispatchEvent(new w.KeyboardEvent('keydown',{key:'Escape',bubbles:true}));d.dispatchEvent(new w.KeyboardEvent('keydown',{key:'Escape',bubbles:true}));ok(!P.fx(),'Esc cancels too')}}
{ready(card('spark-fireball'));G().units=G().units.filter(u=>!(u.owner===1&&u.def==='wizard'));const far=C.findIndex((x,n)=>!x.sea&&!x.dungeon&&!G().units.some(u=>u.at===n||x.nb.includes(u.at)));G().units.filter(u=>u.at===B.T).forEach(u=>{u.at=far;u.hid=true});D.api.render();open(card('spark-fireball'));hov(far);const t=P.who([far]).map(x=>x[1]).join();ok(!t,'hidden units are not named '+t);d.querySelector('#pkview .pkno').click()}
{ready(card('spark-scorched-earth'));open(card('spark-scorched-earth'));const n=P.opts('sp_reg')[0];hov(n);ok(P.st.area.length>1,'a region lights up as a whole');const m=P.st.n;hov(n);hov(n);ok(P.st.n===m,'nothing is worked out again while the pointer stays');d.querySelector('#pkview .pkno').click()}
console.log(fails?'FAILED':'ALL OK');process.exit(fails?1:0)})();
