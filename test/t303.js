// Corruption, step 3: stopping the god's spells (three cards, one winner, mana, another cast), Silence, Truce, cards that protect from Omens, limits, gold, no friendly fire, tricks.
const {JSDOM}=require('jsdom');const h=require('./lib').html(process.argv[2]);
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
let fails=0;const ok=(c,m)=>{if(!c){fails++;console.log('FAIL',m)}else console.log('ok',m)};
const errs=[];
const open=async n=>{const w=new JSDOM(h,{runScripts:'dangerously',url:'http://localhost/',pretendToBeVisual:true,beforeParse(w){w.console.error=(...a)=>errs.push(a.map(x=>x&&x.stack||x).join(' ').slice(0,400))}}).window;await sleep(120);
 w.__CRPOP=1;w.__NOSPELL=1;w.document.getElementById('m-local').click();w.document.querySelector('.crpb.cr').click();await sleep(20);
 const L=w.RealmDebug().NET.lobby;L.ms='s';for(let k=1;k<=8;k++){L.cfg[k].off=k>n;L.cfg[k].dk=['','blood','stone','greed'][k]||''}w.RealmDebug().perform({a:'newmap'});for(let k=1;k<=n;k++)L.cfg[k].rd=true;w.document.getElementById('l-start').click();await sleep(40);return w};
(async()=>{try{
const w=await open(3),D=()=>w.RealmDebug(),G=()=>D().G,C=()=>D().cells,R=w.RealmCr,cr=()=>G().cr,PH=w.RealmSim().PH;w.RealmSim().quiet(true);
const put=(def,owner,at,n=1,x={})=>{const o=[];for(let i=0;i<n;i++){const u=Object.assign({id:G().nid++,def,owner,at,hp:1,left:2},x);G().units.push(u);o.push(u)}return o};
const at=(n,d)=>G().units.filter(u=>u.at===n&&!u.dead&&(!d||u.def===d)),all=d=>G().units.filter(u=>u.def===d&&!u.dead);
const wipe=()=>{G().units=G().units.filter(u=>u.def==='castle'&&u.owner<9||u.def==='cr-heart'||u.def==='cr-god');G().battles=[];cr().dead=[];cr().sp=null;delete cr().bf;delete cr().gd;delete cr().root;delete cr().cast;cr().hold={}};
const tg=(id,f)=>{const l=R.spells[id].list(R.look());return f?l.find(f):l[0]},cast=(id,f)=>{const t=tg(id,f);if(!t)return null;cr().mana=99;const p=R.castNow(id,t);if(p)R.happen(p);return t};
const next=()=>{const rw=G().rwin;if(rw)(rw.need||[]).forEach(o=>{if(!rw.ok[o])D().perform({a:'rwgo',as:o,at:rw.at})});const c=G().cards&&G().cards.chc;for(let q=1;c&&q<=3;q++)if(c[q]&&c[q].kind==='tpick')D().perform({a:'chcpick',as:q,j:0});D().perform({a:'next',as:1})};
const go=(ph,t)=>{for(let i=0;i<300;i++){if(PH[G().ph]===ph&&(t===undefined||G().turn>=t)&&(ph!=='Move'||G().ms==='move'))return true;G().units=G().units.filter(u=>u.owner!==10||/heart|god|guardian/.test(u.def)&&!u.crg);next()}return false};
const kinds=(...k)=>cr().hearts.forEach((q,i)=>q.kd=k[i]||'none');for(const q of ['none'])R.kinds[q]={n:q,ic:'?',on:'',off:''};
/* ---- turn 1 and mana ---- */
kinds();wipe();
/* a corrupted patch away from Hearts and capitals */
const capN=n=>[n,...C()[n].nb].some(x=>C()[x].cap);
const land=C().map((c,n)=>n).filter(n=>!C()[n].sea&&!C()[n].dungeon&&!capN(n)&&!cr().hearts.some(q=>q.at===n));
const P=land.sort((a,b)=>C()[b].nb.filter(x=>land.includes(x)).length-C()[a].nb.filter(x=>land.includes(x)).length)[0],nb=C()[P].nb.filter(x=>land.includes(x)),Q=nb[0];
go('Draw',2);wipe();kinds();R.taint(P,true);R.taint(Q,true);
const LB=w.RealmCards.get(),cid=(dk,nm)=>LB.cards.find(c=>c.deck===dk&&c.name===nm).id,H=k=>G().cards.hand[k];
const PR='fate-counterspell',UW=cid('pact','Unweave'),CT=cid('arcana','Counterspell'),SI=cid('arcana','Silence');
const free=[1,2,3];for(const k of free){H(k).length=0;G().cards.deck[k]='blood'}
const wait=(id,f)=>{const t=tg(id,f);cr().mana=30;const p=R.castNow(id,t);cr().run={m:'fight',p};const ms=R.ctr.open(cr().run);return {p,ms}};
const no=()=>{delete cr().run;delete cr().cast};
const ctr=(k,c)=>D().perform({a:'counter',as:k,cid:c});
/* ---- when does it wait ---- */
wipe();put('foot',1,P,8);let x=wait('swallow',x=>x.at[0]===P);ok(x.ms===0&&!R.ctr.on(),'nobody can stop it: no waiting');ok(ctr(1,PR)!=='','and no countering');no();
H(2).push(PR);x=wait('swallow',x=>x.at[0]===P);ok(x.ms>=6000&&R.ctr.on(),'somebody can: it waits 6 seconds');ok(cr().fxq[cr().fxq.length-1].cn===1&&!JSON.stringify(D().snapshot(3).G.cr).includes(PR),'every screen is told, but not who');
ok(/Wait/.test(D().perform({a:'move',as:1,ids:{[at(P,'foot')[0].id]:true},to:Q})),'no running away meanwhile');
ok(ctr(1,PR)!=='','a player without the card can’t');const m1=cr().mana,n1=cr().cast.n;ok(ctr(2,PR)==='','Premonition stops it');ok(!cr().run||!cr().run.p,'nothing happens');ok(at(P,'foot').length===8,'nobody was hurt');ok(cr().mana===m1&&m1<30,'the mana is gone');ok(cr().cast.n===n1-1&&cr().cast.ids.swallow&&!cr().cast.hit.length,'the god may cast something else, not the same again');ok(!H(2).includes(PR)&&G().cards.disc[2].includes(PR),'the card is used up');ok(cr().fxq.some(e=>e.k==='cut'&&e.by===2&&e.id==='swallow'),'everyone sees who did it');
H(3).push(PR);ok(ctr(3,PR)!==''&&H(3).includes(PR),'too late for the second: the card stays in the hand');no();H(3).length=0;
/* the other two cards */
G().cards.deck[1]='arcana';G().fx=G().fx||{};G().fx.ar=G().fx.ar||[];G().fx.ar[1]={on:1,mana:5,bank:0,cap:{t:0,n:0},kil:{t:0,n:0}};ok(!R.ctr.cards(1).length,'5 mana are not enough for Counterspell');G().fx.ar[1].mana=25;
x=wait('swallow',x=>x.at[0]===P);ok(x.ms>0&&ctr(1,CT)===''&&G().fx.ar[1].mana===15,'Counterspell costs 10 mana');no();
H(3).push(UW);ok(!R.ctr.cards(3).length,'Unweave needs the Pact');G().cards.deck[3]='pact';w.RealmPact.st(3).on=1;ok(R.ctr.cards(3).includes(UW),'with it, it works');x=wait('swallow',x=>x.at[0]===P);ok(ctr(3,UW)==='','Unweave stops it');no();
G().fx.sil=G().fx.sil||[];G().fx.sil[1]=G().turn;ok(!R.ctr.cards(1).length,'a silenced player can’t');G().fx.sil[1]=0;
x=wait('swallow',x=>x.at[0]===P);cr().run.cu=1;ok(ctr(1,CT)!=='','not after the time is up');no();
{const t=tg('swallow',x=>x.at[0]===P);cr().run={m:'fight',p:Object.assign({land:1},R.castNow('swallow',t)),cu:Date.now()+5000};ok(ctr(1,CT)!=='','Omens can’t be stopped');no()}
ok(!D().api||!D().api.counterNeeded||!D().api.counterNeeded(1),'cards of teammates never wait');
/* ---- Silence ---- */
G().turn=4;cr().mana=30;G().fx.ar[1].mana=200;G().ph=PH.indexOf('Draw');let e=D().perform({a:'arcast',as:1,id:SI,p:{pl:10}});ok(e==='','Silence is cast '+e);ok(!R.may('swallow','fight')&&!R.may('creep','draw'),'no surprise spells this turn');cr().hearts[2].dead=1;ok(R.may('tide','draw'),'Omens go on');cr().hearts[2].dead=0;
e=D().perform({a:'arcast',as:1,id:SI,p:{pl:10}});ok(/once/.test(e),'only once a turn: '+e);G().turn++;ok(R.may('swallow','fight'),'the next turn it casts again');
/* ---- Truce ---- */
{const T=LB.cards.find(c=>c.name==='Truce');wipe();put('foot',1,P,5);put('cr-shade',10,P,4);put('foot',2,Q,5);put('cr-shade',10,Q,4);H(1).push(T.id);G().ph=PH.indexOf(T.phase==='Any'?'Move':T.phase);e=D().perform({a:'playfx',as:1,i:H(1).length-1,p:{pl:10}});ok(e==='','Truce '+e);ok(R.cards.truce(P)&&!R.cards.truce(Q),'holds for this player only');const ct=D().api.contested;if(ct){const l=ct();ok(!l.includes(P)&&l.includes(Q),'no battle there, but next door')}}
G().fx.truce=null;G().turn++;
/* ---- protection from Omens ---- */
wipe();put('foot',1,P,6);G().fx.osf=[{t:G().turn,at:P,k:1}];cr().sp={id:'star',t:G().turn,at:P,k:1,ids:at(P,'foot').map(u=>u.id)};R.happen(R.omenNow());ok(at(P,'foot').length===6,'Shield of Faith: safe from Falling Star');cr().sp={id:'judge',t:G().turn,at:P,k:1,ids:at(P,'foot').map(u=>u.id)};R.happen(R.omenNow());ok(at(P,'foot').length===6,'and from Judgement');G().fx.osf=[];
wipe();put('foot',1,P,6);G().fx.dome=[{id:G().nid++,c:P,cells:[P],hp:15,o:1}];cr().sp={id:'star',t:G().turn,at:P,k:1,ids:at(P,'foot').map(u=>u.id)};R.happen(R.omenNow());ok(at(P,'foot').length===6,'a Shield too');G().fx.dome=[];
cr().sp={id:'star',t:G().turn,at:P,k:1,ids:at(P,'foot').map(u=>u.id)};R.happen(R.omenNow());ok(at(P,'foot').length===3,'without one half of them fall');
/* ---- tricks fool the god ---- */
wipe();{const f=put('foot',1,P,6);ok(R.cards.seen()[P],'it sees a group');G().fx.smoke=G().fx.smoke||{};f.forEach(u=>{u.hid=1});const s0=!!R.cards.seen()[P];ok(!s0,'not one that is hidden');ok(!R.spells.swallow.list(R.look()).some(x=>x.at[0]===P),'and casts nothing on it');f.forEach(u=>delete u.hid)
 f.forEach(u=>{u.ph=1});ok(R.cards.seen()[P]&&R.spells.swallow.list(R.look()).some(x=>x.at[0]===P),'illusions look real');}
/* ---- half of a Heart, bank, Wither ---- */
{const q=cr().hearts[0],u=G().units.find(u=>u.id===q.uid);ok(!!u,'a Heart');const a=[{u:{id:-1},o:1},u,{},99];ok(R.cards.half(a)&&a[3]===Math.ceil(q.mhp/2),'one card takes at most half of a Heart: '+a[3]+' of '+q.mhp)}
ok(R.cards.wither()===1&&R.cards.wither()===2&&R.cards.wither()===3&&R.cards.wither()===3,'Withers take 3 mana at most');
ok(R.cards.left(cid('greed','Inflation'))&&!R.cards.left(PR),'left-out cards');
/* ---- teammates ---- */
wipe();put('foot',1,P,4);put('foot',2,P,4);put('cr-shade',10,P,4);D().api.trapHit&&D().api.trapHit({o:1,t:'x'},P,0,20,0,true);ok(at(P,'foot').filter(u=>u.owner===2).length===4,'nothing you play hurts a teammate');
ok(!errs.length,'no errors '+errs.slice(0,3).join(' | '));w.close();
}catch(e){fails++;console.log('FAIL exception',e.stack)}
console.log(fails?'FAILED '+fails:'ALL PASS');process.exit(fails?1:0)})();
