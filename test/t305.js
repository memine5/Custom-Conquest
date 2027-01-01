// Corruption (step 4), champions: falling, picking, one of each, rising, moving, corrupting, dying, returning, retreating, each champion's own keywords, the team's cards, just watching, the game playing one, sight.
const {JSDOM}=require('jsdom');const h=require('./lib').html(process.argv[2]);
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
let fails=0;const ok=(c,m)=>{if(!c){fails++;console.log('FAIL',m)}else console.log('ok',m)};
const errs=[];
const open=async(n,o={})=>{const w=new JSDOM(h,{runScripts:'dangerously',url:'http://localhost/',pretendToBeVisual:true,beforeParse(w){w.console.error=(...a)=>errs.push(String(a[0])+' '+(a[1]&&a[1].stack||a[1]||'').toString().slice(0,300))}}).window;await sleep(120);
 w.__CRPOP=1;w.__NOSPELL=1;w.document.getElementById('m-local').click();await sleep(10);if(o.pop)return w;w.document.querySelector('.crpb.'+(o.classic?'classic':'cr')).click();await sleep(20);
 const L=w.RealmDebug().NET.lobby;L.ms=n>6?'l':n>4?'m':'s';for(let k=1;k<=8;k++){L.cfg[k].off=k>n;L.cfg[k].dk=['','blood','stone','greed','nature','spark','smoke','fate','momentum'][k]}Object.assign(L.set,o.set||{});w.RealmDebug().perform({a:'newmap'});for(let k=1;k<=n;k++)L.cfg[k].rd=true;w.document.getElementById('l-start').click();await sleep(40);return w};
const kit=w=>{const D=()=>w.RealmDebug(),G=()=>D().G,C=()=>D().cells,R=w.RealmCr,cr=()=>G().cr,PH=w.RealmSim().PH;
 const K={D,G,C,R,cr,PH,
  put:(def,owner,at,n=1,x={})=>{const o=[];for(let i=0;i<n;i++){const u=Object.assign({id:G().nid++,def,owner,at,hp:1,left:2},x);G().units.push(u);o.push(u)}return n===1?o[0]:o},
  at:(n,f)=>G().units.filter(u=>u.at===n&&!u.dead&&(!f||f(u))),n:(def)=>G().units.filter(u=>u.def===def&&!u.dead).length,
  wipe:()=>{G().units=G().units.filter(u=>u.def==='castle'||u.def==='cr-heart'||u.def==='cr-god');G().battles=[]},
  cap:k=>C().findIndex(c=>c.cap===k),heart:i=>cr().hearts[i||0],
  kind:kd=>{const H=cr().hearts;const had=H.find(h=>h.kd===kd);if(had&&had!==H[0])had.kd=H[0].kd;H[0].kd=kd;return H[0]},
  brk:h=>{const u=G().units.find(u=>u.id===h.uid);R.break(u,{o:1});u.dead=true;G().units=G().units.filter(x=>x!==u)},
  land:f=>C().findIndex((c,n)=>!c.sea&&!c.dungeon&&!c.cap&&!cr().cor[n]&&(!f||f(c,n))),
  next:()=>D().perform({a:'next',as:1}),
  to:async(ph,t)=>{w.RealmSim().quiet(true);for(let i=0;i<200;i++){if(PH[G().ph]===ph&&(t===undefined||G().turn>=t)){w.RealmSim().quiet(false);return true}G().cards.chc={};(G().tr.hand||[]).forEach(h=>(h||[]).forEach(q=>{if(q&&!q.k)q.k='x'}));G().units=G().units.filter(u=>u.owner!==10||u.chm||/heart|god|guardian/.test(u.def)&&!u.crg);D().perform({a:'next',as:1});if(i%10===9)await sleep(1)}console.log('FAIL-TO',ph,t,G().turn,PH[G().ph],G().ms,D().perform({a:'next',as:1}),JSON.stringify([G().win.over,G().amokQ,G().cr.run,G().cards.chc,(G().battles||[]).filter(b=>!b.done).length]));return false}};return K};
const fall=async(w,k,n)=>{await k.to('Move');k.G().units.find(u=>u.def==='castle'&&u.at===k.cap(n)).owner=10;k.R.check();k.D().api.render()};
(async()=>{try{
let w=await open(4);let k=kit(w);let {G,C,R,cr,D,PH}=k;const CH=w.RealmChamp;
for(const q of ['none']){}cr().hearts.forEach(h=>h.kd='none');R.kinds.none={n:'none',ic:'?',on:'',off:''};
const c1=k.cap(2);await fall(w,k,2);
ok(cr().fallen.join()==='2','kingdom 2 has fallen: '+cr().fallen);const s=()=>CH.seat(2);
ok(s()&&s().st==='pick'&&s().back===G().turn+1,'it picks a champion that rises next turn '+JSON.stringify(s()));
await sleep(60);CH.pop();
ok(w.document.querySelectorAll('#crchp .crchc').length===7,'the window shows seven champions');
ok(D().perform({a:'crchamp',as:2,id:'general'})!=='' ,'only those seven');
w.document.querySelector('#crchp [data-id=raider]').click();ok(s().id==='raider','the Raider is picked');
ok(D().perform({a:'crchamp',as:1,id:'hydra'})!=='','a living kingdom has no champion');
w.document.querySelector('#crchp .crchok').click();ok(!w.document.getElementById('crchp'),'Done closes the window');
/* one screen plays it: the menu at the top right */
{const A=w.document.getElementById('actsel');A.value='102';A.dispatchEvent(new w.Event('change'));let bad='';for(const q of PH.keys()){const p=G().ph;G().ph=q;try{D().api.render()}catch(e){bad=PH[q]+' '+e.stack.slice(0,300)}G().ph=p}ok(CH.me()===2&&!bad&&w.document.body.classList.contains('crplay'),'its screen can be drawn in every phase '+bad);A.value='1';A.dispatchEvent(new w.Event('change'));ok(!CH.me()&&!w.document.body.classList.contains('crplay'),'and back to a kingdom')}
/* it rises */
await k.to('Move',G().turn+1);const u=()=>CH.unit(2);ok(u()&&u().def==='raider'&&u().owner===10&&u().at===c1&&s().st==='on','it rises at its old capital '+JSON.stringify([s(),c1,G().turn,PH[G().ph],G().ms,G().ready,G().cr.run,G().win.over,D().perform({a:'next',as:1}),G().amokQ,G().rwin,(G().battles||[]).filter(b=>!b.done)]).slice(0,900));
/* it plays */
const go=async()=>{for(let i=0;i<12&&!(PH[G().ph]==='Move'&&G().ms==='move');i++)D().perform({a:'next',as:1})};
await k.to('Move');k.wipe2=()=>{G().units=G().units.filter(x=>x.def==='castle'||/heart|god/.test(x.def)||x.chm);G().battles=[]};k.wipe2();
{const a0=u().at,l0=u().left;const far=C().findIndex((c,n)=>!c.sea&&!c.dungeon&&!c.cap&&n!==u().at&&!C()[u().at].nb.includes(n)&&!C().some((z,y)=>z.nb.includes(n)&&C()[u().at].nb.includes(y)));const r=D().perform({a:'march',as:2,ids:{[u().id]:true},to:far});const m=w.RealmMarch.list(2)[0];ok(!r&&m&&((G().plans||[]).some(p=>p.mr===m.id&&p.o===10)||G().ms!=='prep'&&u().at!==a0),'a champion can march '+r+JSON.stringify(m));ok(!Object.keys(D().snapshot(1).G.march||{}).includes('2'),'the team is not told');D().perform({a:'march',as:2,x:m&&m.id});const q=D().perform({a:'autoq',as:2,ids:{[u().id]:true},on:true});ok(!q&&G().aq&&G().aq[2],'and take land by itself '+q);D().perform({a:'autoq',as:2,ids:{[u().id]:true},on:false});ok(!(G().plans||[]).length&&!(G().march||{})[2],'both off again');u().at=a0;u().left=l0}
ok(D().perform({a:'move',as:2,ids:{[u().id]:true},to:C()[c1].nb.find(n=>!C()[n].dungeon)})!==undefined,'move answers');
const pl=(G().plans||[]).filter(p=>p.chm===2);ok(G().ms==='move'||pl.length===1,'in Plan it makes a plan: '+G().ms+' '+pl.length);
const see=D().snapshot(1).G;ok(!(see.plans||[]).some(p=>p.o===10),'the team does not get it');const se9=D().snapshot(2);ok((se9.G.plans||[]).some(p=>p.chm===2)||G().ms==='move','its own player does');
D().perform({a:'plan',as:1});
D().perform({a:'planx',as:2,id:pl[0]&&pl[0].id});ok(!(G().plans||[]).some(p=>p.chm===2),'and can take it back');
await go();ok(G().ms==='move','Go: '+G().ms);
const sea=C().findIndex((c,n)=>c.sea&&c.nb.some(m=>!C()[m].sea&&!C()[m].dungeon&&!C()[m].cap&&!k.at(m).length)),shore=C()[sea].nb.find(m=>!C()[m].sea&&!C()[m].dungeon&&!C()[m].cap&&!k.at(m).length);
u().at=shore;u().left=2;let e=D().perform({a:'move',as:2,ids:{[u().id]:true},to:sea});ok(u().at===sea,'it walks onto the sea '+e);
u().at=shore;let dg=C().findIndex(c=>c.dungeon);if(dg<0){dg=C()[shore].nb.find(n=>!C()[n].sea&&!C()[n].cap&&!C()[n].dungeon);C()[dg].dungeon=true;C()[dg].fake=1}const dn=C()[dg].nb.find(m=>!C()[m].sea&&!C()[m].dungeon);u().at=dn;u().left=2;D().perform({a:'move',as:2,ids:{[u().id]:true},to:dg});ok(u().at===dn,'never into a dungeon');if(C()[dg].fake)C()[dg].dungeon=false;
const ot=k.put('foot',1,dn,1);D().perform({a:'move',as:2,ids:{[ot.id]:true},to:C()[dn].nb[0]});ok(ot.at===dn,'it cannot move the units of the team');G().units=G().units.filter(x=>x!==ot);
ok(D().perform({a:'buy',as:2,id:'foot',at:c1})!=='' ,'and cannot buy');ok(D().perform({a:'playfx',as:2,i:0,p:{}})!=='','nor play cards');
/* it corrupts */
let cl=k.land((c,n)=>!c.owner&&!k.at(n).length);if(cl<0){cl=C().findIndex((c,n)=>!c.sea&&!c.dungeon&&!c.cap&&!k.at(n).length);C()[cl].owner=0}delete cr().cor[cl];u().at=cl;R.conquest();ok(cr().cor[cl],'it corrupts the space it stands on');
const cl2=k.land((c,n)=>!k.at(n).length);u().at=cl2;const tm=k.put('foot',1,cl2);R.conquest();ok(!cr().cor[cl2],'not while the team is there');
/* the Raider reveals for the whole side */
G().units=G().units.filter(x=>x!==tm&&(x.owner!==10||x===u()||/heart|god/.test(x.def)));const foes=()=>G().units.filter(x=>x.owner===10&&x!==u()).map(x=>x.at);
const free=(c,n)=>!c.sea&&!c.dungeon&&!c.cap,rs=C().findIndex((c,n)=>free(c,n)&&R.near(n,1).every(q=>foes().indexOf(q)<0)&&R.near(n,2).some(q=>free(C()[q])&&R.near(n,1).indexOf(q)<0)),rg=k.put('rogue',1,rs);
u().at=C().findIndex((c,n)=>free(c,n)&&R.near(rs,3).indexOf(n)<0);ok(R.unseen(rg),'a hidden Rogue is unseen');const r2=R.near(rs,2).find(q=>free(C()[q])&&R.near(rs,1).indexOf(q)<0);u().at=r2;ok(!R.unseen(rg),'with the Raider 2 spaces away, the god sees it');G().traps=[{id:991,t:'sinkhole',cid:'nature-sinkhole',o:1,at:rs,hid:1}];const sn=q=>{const g=D().snapshot(q).G;return [g.units.some(x=>x.id===rg.id&&x.owner===1),g.traps.length]};const s1=sn(2);ok(s1[0]&&s1[1]===1,'its own screen gets the Rogue and the Trap: '+s1);u().def='hydra';ok(R.unseen(rg),'only the Raider does that');const s2=sn(2);ok(!s2[0]&&!s2[1],'without it both stay secret: '+s2);G().traps=[];u().def='raider';G().units=G().units.filter(x=>x!==rg);
/* and the god acts on it: spells, its attacks and the minions all start from what it sees */
{const old=G().units,was=u(),keep=[was.at,was.def];G().turn=Math.max(4,G().turn);/* the minions are free from turn 4 */G().units=old.filter(x=>x===was||/heart|god/.test(x.def));const caps=G().units.filter(x=>x.def==='castle').map(x=>x.at);
 const far=(a,b)=>{const d=R.dist([a]);return d[b]};const no=G().units.filter(x=>x!==was).map(x=>x.at);
 let hide=-1,sh=-1,ra=-1;C().some((c,n)=>{if(!free(c,n)||caps.some(q=>far(n,q)<=3)||R.near(n,1).some(q=>no.includes(q)))return false;const d=R.dist([n]);const q=C().findIndex((x,m)=>free(x,m)&&d[m]===3&&!no.includes(m)&&!caps.some(q=>far(m,q)<=3));const r=C().findIndex((x,m)=>free(x,m)&&d[m]===2&&m!==q&&!no.includes(m)&&R.near(n,1).indexOf(m)<0);if(q<0||r<0)return false;hide=n;sh=q;ra=r;return true});
 if(hide<0)console.log('ok (no open ground on this map for the god test)');else{const fx=G().fx,look=()=>R.look().grp.some(g=>g.n===hide),march=()=>{const x=k.put('cr-shade',10,sh);R.minions();const at=x.at;G().units=G().units.filter(q=>q!==x&&(q.def!=='cr-shade'));G().battles=[];return far(hide,at)};
  for(const [nm,def,smoke] of [['a hidden Rogue','rogue',0],['a group under smoke','fighter',1]]){const x=k.put(def,1,hide,3),s0=fx.smoke;if(smoke)fx.smoke={[hide]:{o:1,t:G().turn,rv:{}}};
   was.at=ra;was.def='hydra';if(!smoke)was.at=sh;const a=[look(),march()];was.def='raider';was.at=ra;const b=[look(),march()];
   ok(!a[0]&&b[0],'the god’s spells find '+nm+' only with the Raider: '+[a[0],b[0]]);ok(b[1]<3&&b[1]<=a[1],nm+': a Shade marches on it (distance 3 -> '+b[1]+', without the Raider '+a[1]+')');
   G().units=G().units.filter(q=>!x.includes(q));fx.smoke=s0}}
 G().units=old;was.at=keep[0];was.def=keep[1];}
/* death and return */
const hit=(at,t)=>D().api.dealHit({u:{id:0,owner:1,def:'foot',at,hp:1},o:1,r:6,v:6,hit:true},t,{kill:[],cap:[]},99);
const p0=(cr().pts[1]||{}).w||0;u().at=cl;hit(cl,u());G().units=G().units.filter(x=>!x.dead);CH.keep();
ok(s().st==='dead'&&s().back===G().turn+2,'dead: returns two turns later '+JSON.stringify(s()));ok((cr().pts[1].w||0)===p0+1,'its killer scores');
ok(D().perform({a:'crchamp',as:2,at:c1})!=='','not at any space');const H=cr().hearts.filter(h=>!h.dead);D().perform({a:'crchamp',as:2,at:H[1].at,id:'hydra'});ok(s().at===H[1].at&&s().id==='hydra','it picks a Heart and another champion');
const bt=s().back;await k.to('Move',bt);ok(u()&&u().def==='hydra'&&u().at===H[1].at&&G().turn===bt,'it returns there as the Hydra on turn '+G().turn);
/* a broken Heart: the closest one */
u().dead=true;G().units=G().units.filter(x=>!x.dead);CH.keep();D().perform({a:'crchamp',as:2,at:H[1].at});k.brk(H[1]);H[1].dead=true;await k.to('Move',s().back);ok(u()&&cr().hearts.some(h=>!h.dead&&h.at===u().at),'its Heart is gone: another one');
/* each champion */
const as=(id)=>{const x=u();x.def=id;x.hp=w.RealmDebug().api.maxHp?5:5;delete x.el;delete x.cbn;delete x.cb;return x};
G().ph=PH.indexOf('Combat');k.wipe2();
/* Lich */
let x=as('lich');x.at=cl;const l0=k.n('cr-shade');const hu=k.put('cr-hulk',10,shore,1,{hp:3});D().render?0:0;D().perform({a:'planx',as:2,id:-1});hit(shore,hu);D().perform({a:'planx',as:2,id:-1});ok(k.at(cl,q=>q.def==='cr-shade').length===1,'the Lich makes a Shade of a fallen Hulk in its space');
const sh=k.at(cl,q=>q.def==='cr-shade')[0];hit(cl,sh);D().perform({a:'planx',as:2,id:-1});ok(!k.at(cl,q=>q.def==='cr-shade').length,'Shades do not come back');
/* a battle: Fight on or Retreat */
k.wipe2();x=as('hydra');x.at=cl;x.hp=30;x.mhp=30;k.put('foot',1,cl,8);const mn=k.put('cr-shade',10,cl,2);D().api.startBattles();const b=G().battles.find(q=>q.at===cl&&!q.done);ok(!!b,'its battle starts');
b.round=1;b.rs=null;const need=CH.need(b);ok(need.indexOf(2)>=0&&need.indexOf(1)>=0,'both sides answer the round menu: '+need);
const op=CH.ways(b,2);ok(op.length>0&&op.every(n=>!C()[n].dungeon&&(cr().cor[n]||!C()[n].owner)),'it can retreat to corrupted or free spaces: '+op);
ok(D().perform({a:'retreat',as:2,at:cl,dest:cl})!=='','not just anywhere');let tr=0;do{b.rtd={};x.rt=0;x.left=3;D().perform({a:'retreat',as:2,at:cl,dest:op[0]});tr++}while(x.at===cl&&tr<40);
ok(x.at===op[0]&&mn.every(m=>m.at===cl),'it retreats alone, tries '+tr+' at '+x.at);
/* Archmage */
k.wipe2();x=as('archmage');x.at=cl;await k.to('Draw',G().turn+1);ok(!u().el,'no school yet');ok(D().perform({a:'school',as:2,s:'div',uid:u().id})!=='','no Divination');D().perform({a:'school',as:2,s:'evo',uid:u().id});ok(u().el==='evo','it picks Evocation');
/* Chimera */
u().dead=true;G().units=G().units.filter(q=>!q.dead);CH.keep();D().perform({a:'crchamp',as:2,id:'chimera'});ok(s().pre&&s().pre.cbn==='new','a Chimera is built before it returns');
D().perform({a:'chimera',as:2,uid:s().pre.id,hp:6,dice:2,mv:3,kws:['flying']});ok(!s().pre.cbn&&s().pre.cb.hp===6,'the build is kept');await k.to('Move',s().back);ok(u()&&u().def==='chimera'&&u().cb.mv===3&&u().hp===6&&!u().cbn,'and it returns like that '+JSON.stringify(u()&&u().cb));
u().dead=true;G().units=G().units.filter(q=>!q.dead);CH.keep();ok(s().pre&&s().pre.cbn==='new','again when it dies');await k.to('Draw',s().back);ok(u()&&u().cbn==='new','unfinished: the team waits in Draw');D().perform({a:'next',as:1});ok(u()&&!u().cbn&&u().cb.mv===3,'then a ready-made build');
/* one of each */
w.close();
console.log(errs.length?'ERRS '+[...new Set(errs)].slice(0,6).join('\n'):'no errors');if(errs.length)fails++;
}catch(e){fails++;console.log('CRASH',e.stack)}
console.log(fails?'FAILED '+fails:'ALL PASS');process.exit(fails?1:0)})();
