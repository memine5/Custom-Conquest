// Request IO: Stone Road construction, permanent pontoons, enemy ships pay 1 extra move, Stonemasons.
const {JSDOM}=require('jsdom');
let h=require('./lib').html(process.argv[2]);
let fails=0;const ok=(c,m)=>{if(!c){fails++;console.log('FAIL',m)}else console.log('ok',m)};
(async()=>{const w=new JSDOM(h,{runScripts:'dangerously',url:'http://localhost/',pretendToBeVisual:true}).window;await new Promise(r=>setTimeout(r,150));
w.document.getElementById('m-sand').click();const D=w.RealmDebug(),C=D.cells,P=D.perform,G=()=>w.RealmDebug().G,B=w.RealmBuild;
const give=id=>P({a:'sbcard',id,as:1}),hi=id=>G().cards.hand[1].lastIndexOf(id);
const play=(id,p)=>{give(id);return P({a:'playfx',i:hi(id),p:p||{},as:1})};
const lib=w.RealmSpark.LIB.cards.filter(c=>c.deck==='stone');
ok(!lib.some(c=>c.id==='stone-stone-roads'),'the Stone Roads card is gone');
ok(lib.some(c=>c.id==='stone-stonemasons'&&(c.phase||c.ph)==='Recruit'),'Stonemasons is a Recruit card');
ok(lib.reduce((a,c)=>a+(c.amount||1),0)===20,'Stone has 20 cards');
const land=n=>!C[n].sea&&!C[n].dungeon;const cap=C.findIndex(c=>c.cap===1);
G().ph=5;ok(play('stone-master-builder')==='','Master Builder played');G().sandbox=false;G().ph=5;
/* a land space whose shortest road to the capital crosses the sea, or any far one */
const par={[cap]:-1},q=[cap];for(let i=0;i<q.length;i++)C[q[i]].nb.forEach(n=>{if(par[n]===undefined&&!C[n].dungeon){par[n]=q[i];q.push(n)}});
const path=n=>{const p=[n];while(par[p[p.length-1]]!==-1)p.push(par[p[p.length-1]]);return p};
/* the road goes over land when that is as short: take a place whose own road really crosses the sea */
let far=q.filter(n=>land(n)&&path(n).some(z=>C[z].sea)).slice(0,40).find(n=>{const o=C[n].owner;C[n].owner=1;const u={id:G().nid++,def:'fort',owner:1,at:n,hp:5,left:0};G().units.push(u);G().gold[1]=99;const er=B.build(1,'road',n),r=(G().fx.roads&&G().fx.roads[1])||[];
 const y=er===''&&r.flat().some(z=>C[z].sea);G().fx.roads=null;G().units=G().units.filter(x=>x!==u);C[n].owner=o;return y});
ok(far!==undefined,'found a stronghold across the sea');
C[far].owner=1;G().units.push({id:G().nid++,def:'fort',owner:1,at:far,hp:5,left:0});
G().gold[1]=19;ok(B.build(1,'road',far)!=='','refused with 19g');
G().gold[1]=25;let e=B.build(1,'road',far);ok(e===''&&G().gold[1]===5,'Stone Road costs 20g '+e);
ok(B.build(1,'road',far)!=='','no second road from the same place');
/* the spaces of the road itself: it may take another route of the same length */
const sea=[...new Set(G().fx.roads[1].flat())].filter(z=>C[z].sea);ok(sea.length>0,'the road crosses '+sea.length+' sea space(s)');
G().turn+=30;
/* a land unit can stop on a road pontoon, many turns later */
const p0=sea[0],shore=C[p0].nb.filter(land)[0];
G().sandbox=true;G().units=G().units.filter(u=>u.def==='castle'||u.def==='fort');
const spawn=(def,o,at)=>{const before=G().nid;P({a:'sbspawn',def,o,n:1,at,as:o});return G().units.filter(u=>u.id>=before)[0]};
G().ph=2;
if(shore!==undefined){const u=spawn('foot',1,shore);u.left=2;const er=P({a:'move',ids:{[u.id]:true},to:p0,as:1});ok(G().units.find(x=>x.id===u.id).at===p0&&!u.on,'a unit walks onto the pontoon after 30 turns '+(er||''));}
/* enemy ships pay 1 extra move */
const open=C.findIndex((c,n)=>c.sea&&!c.dungeon&&!sea.includes(n)&&C[p0].nb.includes(n));
if(open>=0){G().units=G().units.filter(u=>u.def==='castle'||u.def==='fort');
 const s=spawn('warship',2,open);G().sandbox=false;s.left=1;P({a:'move',ids:{[s.id]:true},to:p0,as:2});ok(G().units.find(x=>x.id===s.id).at===open,'1 move is not enough for a ship to enter a pontoon');
 const s2=G().units.find(x=>x.id===s.id);s2.left=3;P({a:'move',ids:{[s.id]:true},to:p0,as:2});ok(G().units.find(x=>x.id===s.id).at===p0&&G().units.find(x=>x.id===s.id).left===1,'entering costs 2 moves (left '+G().units.find(x=>x.id===s.id).left+')');}
else console.log('no open sea beside the pontoon on this map');
G().sandbox=true;
/* a land unit on a pontoon fights a ship there */
G().units=G().units.filter(u=>u.def==='castle'||u.def==='fort');for(let i=0;i<4;i++)spawn('foot',1,p0);spawn('warship',2,p0);
ok(w.RealmDebug().api.contested().includes(p0),'land units and a ship on a pontoon are in a fight');
const bb={at:p0,att:{2:1},round:0,log:[],remote:{},assist:{}};G().battles=[bb];
const ship=G().units.find(x=>x.def==='warship'),foot=G().units.find(x=>x.def==='foot');
ok(B.okT(bb,foot).some(t=>t.id===ship.id),'the land unit can hit the ship');
ok(B.okT(bb,ship).some(t=>t.def==='foot'),'the ship can hit the land unit');
G().battles=[];
/* Stonemasons */
G().ph=5;G().units=G().units.filter(u=>u.def==='castle');const a=C[cap].nb.filter(land);a.forEach(n=>C[n].owner=1);
G().fx.iwall=[];G().fx.dome=[];G().fx.wsea=[];
const seaBy=C.map((c,n)=>n).filter(n=>C[n].sea&&!C[n].dungeon&&C[n].nb.some(m=>C[m].owner===1)&&!sea.includes(n));
const M=B.masons;
const kinds=[['dome','sl_dom'],['wall','sl_wt'],['cause','sl_sea']];
G().sandbox=true;
for(const [t] of kinds){G().ph=5;G().fx.build=G().fx.build||{1:1};const opts=B.opts(1,t);if(!opts.length){console.log('skip',t);continue}
 const from=+opts[0][0];const er=B.build(1,t,from);if(er){console.log('skip',t,er);continue}
 if(t==='wall')G().fx.iwall[G().fx.iwall.length-1].hp=2;if(t==='dome')G().fx.dome[G().fx.dome.length-1].hp=3;if(t==='cause')G().fx.wsea[G().fx.wsea.length-1].u=G().turn;
 const key={dome:'d',wall:'w',cause:'p'}[t]+from;ok(M.list(1).some(x=>x[0]===key),t+' is listed');
 const to=M.targets(1,key)[0];if(!to){console.log('no target',t);continue}
 const r=play('stone-stonemasons',{st_mv:key,st_to:String(to[0])});ok(r==='','Stonemasons moves the '+t+' '+r);
 const it=t==='wall'?G().fx.iwall.filter(x=>x.o===1):t==='dome'?G().fx.dome.filter(x=>x.o===1):G().fx.wsea.filter(x=>x.o===1&&x.kind==='ice');
 ok(it.length===1&&(t==='wall'?it[0].a===+to[0]&&it[0].hp===10:t==='dome'?it[0].c===+to[0]&&it[0].hp===15:it[0].a===+to[0]&&it[0].u===G().turn+4),t+' is at the new space and restored');
 G().fx.iwall=[];G().fx.dome=[];G().fx.wsea=[];}
{const PV=w.RealmNatureFx2.PREVS['stone-stonemasons'],doc=w.document,NS='http://www.w3.org/2000/svg',svg=doc.createElementNS(NS,'svg'),fx=doc.createElementNS(NS,'g'),toks=doc.createElementNS(NS,'g');svg.appendChild(fx);svg.appendChild(toks);doc.body.appendChild(svg);
 let err='';try{PV.run({svg,fx,toks,tok:{},tmp:[]})}catch(e){err=e.message}ok(!err&&fx.childNodes.length>0,'Codex preview of Stonemasons draws '+err)}
process.exit(fails?1:0)})();
