// Request JI: the popup of every boss: lines kept, right HP, Worldbound block, Reward against what is really paid, chase, copies, home bosses, First Guardian.
const {JSDOM}=require('jsdom');const h=require('./lib').html(process.argv[2]);
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
let fails=0;const ok=(c,m)=>{if(!c){fails++;console.log('FAIL',m)}else console.log('ok',m)};
const open=async set=>{const w=new JSDOM(h,{runScripts:'dangerously',url:'http://localhost/',pretendToBeVisual:true,beforeParse(w){w.matchMedia=q=>({matches:/hover:hover/.test(q),addListener(){},removeListener(){},addEventListener(){},removeEventListener(){}})}}).window;await sleep(150);
 w.document.getElementById('m-local').click();await sleep(20);const L=w.RealmDebug().NET.lobby;for(let k=1;k<=8;k++){L.cfg[k].off=k>3;L.cfg[k].dk=['','blood','stone','greed'][k]||'none'}Object.assign(L.set,{bosses:false,bigboss:false,elites:true,depths:false},set);if(set.wins)Object.assign(L.set,set.wins);w.RealmDebug().perform({a:'newmap'});for(let k=1;k<=3;k++)L.cfg[k].rd=true;w.document.getElementById('l-start').click();await sleep(40);return w};
(async()=>{try{
let w=await open({bosses:true,bigboss:true});
const D=()=>w.RealmDebug(),G=()=>D().G,T=w.RealmBossTips,K=w.RealmBossKw;
const Ls=()=>G().bs.lairs,bu=L=>G().units.find(u=>u.id===L.boss&&!u.dead);
ok(Ls().length===4,'three lairs and the Worldbound boss: '+Ls().length);
for(const dk of Object.keys(K.pw)){const d='boss-'+dk,bi=K.defOf(d).bi;
 for(const big of [0,1]){const L=Ls().find(L=>!!L.big===!!big),u=bu(L),k0=[L.bi,u.def];L.bi=bi;u.def=d;const t=T.tip(u),nm=t.kw.map(k=>k.n);
  const miss=['Outnumbered','Behaviour'].filter(x=>!nm.includes(x)),un=K.kws[dk][1].toLowerCase();
  if(miss.length||t.hp!==u.mhp||t.dmg!==u.bd.n+'d'+u.bd.d||!nm.some(x=>x.toLowerCase()===un)||new Set(nm).size!==nm.length||!!t.wb!==!!big||!t.rwd||nm.some(x=>/Worldbound|Trophy/.test(x)))ok(0,dk+' big '+big+': '+miss+' hp '+t.hp+'/'+u.mhp+' '+nm);
  if(big&&!(t.wb[0].n.length>2&&t.wb.some(x=>/Double HP/.test(x.d))&&t.wb.some(x=>/crosses sea/.test(x.d))&&/Stays in its lair/.test(t.wb[t.wb.length-1].d)))ok(0,dk+' block '+JSON.stringify(t.wb));
  L.bi=k0[0];u.def=k0[1]}}
ok(1,'all bosses looked at, both ways');
/* reward = what is paid */
const amt=t=>+t.rwd[0].n.replace('g','');
for(const turn of [1,10,30])for(const big of [0,1]){const L=Ls().find(L=>!!L.big===!!big);let u=bu(L);if(!u){G().turn=L.resp;w.RealmBosses.newTurn();u=bu(L)}
 if(!u){ok(0,'no boss at turn '+turn);continue}
 G().turn=turn;G().bs.kt={};G().art[1]=0;const t=T.tip(u),g0=G().gold[1],tr=t.rwd.map(x=>x.n).join('|');u.dead=true;G().bs.lk[u.id]=1;G().bs.kt[u.id]=turn;w.RealmBosses.rewards();
 ok(G().gold[1]-g0===amt(t)&&/1 artifact/.test(tr)&&G().art[1]===1,'turn '+turn+(big?' Worldbound':' lair')+': shown '+amt(t)+'g, paid '+(G().gold[1]-g0)+'g');
 if(turn===1){ok(big?/of your deck/.test(tr)&&t.rwd.some(x=>/Crimson Dagger/.test(x.d)):!!t.rwd.find(x=>x.n===K.pw[Object.keys(K.pw).find(d=>K.defOf('boss-'+d).bi===L.bi)][0]),'Trophy card in the Reward part')}
 L.resp=0;L.boss=0;G().bs.bt={};G().cards.chc={};G().bs.tq={};if(!bu(L)){w.RealmBosses.spawn(L)}}
/* live values */
const L=Ls().find(L=>L.big),u=bu(L),had=T.tip(u).kw.some(k=>/alert/i.test(k.n));u.sv=2;u.bfx=4;u.mhp+=4;u.rf=['alert'];let t=T.tip(u);
ok(/\+4 max HP/.test(JSON.stringify(t.wb))&&/\+2 dice on its next/.test(JSON.stringify(t.wb))&&/Alert/.test(t.wb.find(x=>x.n==='Gained so far').d)&&t.hp===u.mhp,'gains: '+t.wb.find(x=>x.n==='Gained so far').d);
ok(t.kw.some(k=>/alert/i.test(k.n)&&(had||k.src==='Reforge')),'a Reforge keyword is in the list with its rule');
u.ch=2;L.chs=2;L.css=3;t=T.tip(u);const fn=k=>D().api.F?D().api.F[k].name:'';ok(/^Chases .+, sent by .+\. It doesn/.test(t.wb.find(x=>x.n==='Now').d)&&t.rwd.some(x=>x.n==='No Trophy card'),'chase: '+t.wb.find(x=>x.n==='Now').d);
const real=JSON.stringify([t.wb,t.rwd]);const c=Object.assign({},u,{id:G().nid++,ph:1,ch:0,sv:0,bfx:0,rf:undefined});G().units.push(c);const tc=T.tip(c);ok(JSON.stringify([tc.wb,tc.rwd])===real&&tc.hp===t.hp,'a copy shows the same');c.dead=true;
L.chs=0;u.ch=0;u.home=1;ok(/Walks back/.test(T.tip(u).wb.find(x=>x.n==='Now').d),'on its way back');u.home=0;
const La=Ls().find(L=>!L.big);La.tr=7;ok(T.tip(bu(La)).rwd.some(x=>x.n==='+7g'),'tribute taken');La.tr=0;
G().elites=false;ok(!/artifact/.test(JSON.stringify(T.tip(bu(La)).rwd)),'no artifact with elites off');G().elites=true;
/* the real popup, always up to date */
D().api.setSel?D().api.setSel(u.at):0;w.RealmReach&&0;
const tip=w.document.getElementById('utip');w.RealmUnitTips.unitTip(()=>T.tip(u),w.document.body);
const kids=[...tip.children].map(x=>x.className);ok(kids.indexOf('btblk btwb')===kids.indexOf('tst')+1&&kids[kids.length-1]==='btblk btrw'&&tip.classList.contains('wide'),'block under the stats, Reward last');
w.RealmUnitTips.unitTip(D().api.def?D().api.def('foot'):K.defOf('foot'),w.document.body);ok(!tip.querySelector('.btblk')&&!tip.classList.contains('wide'),'a normal unit has none');
/* First Guardian */
const fg={id:G().nid++,def:'firstguardian',owner:9,at:u.at,hp:50,mhp:60,left:0,bd:{n:7,d:12}};G().units.push(fg);G().dd={s:{},fg:{id:fg.id,st:'dun'}};ok(/joins the army/.test(JSON.stringify(T.tip(fg).rwd))&&T.tip(fg).hp===60,'First Guardian in his dungeon');G().dd.fg.st='walk';ok(/100g/.test(JSON.stringify(T.tip(fg).rwd)),'and on the march');fg.owner=1;ok(!T.tip(fg).rwd,'none once he serves a player');G().dd=null;fg.dead=true;
/* home bosses */
w=await open({w_boss:true});const g=()=>w.RealmDebug().G,H=g().bs.lairs.find(L=>L.k===1),bx=k=>g().units.find(u=>u.id===g().bs.lairs.find(L=>L.k===k).boss);
t=w.RealmBossTips.tip(bx(1));ok(t.wb&&t.wb.length===2&&/Roams its homeland/.test(t.wb[1].d)&&!/Double HP/.test(JSON.stringify(t.wb)),'home boss: its keyword and its mode, no double HP');
ok(t.rwd[0].n==='None'&&t.move>0&&t.hp===bx(1).mhp&&!t.kw.some(k=>k.n==='Behaviour'),'no reward, its real move');
bx(1).bkm='chase';bx(1).bkt=2;ok(/^Chases /.test(w.RealmBossTips.tip(bx(1)).wb[1].d),'its chase');ok(w.RealmBossTips.tip(bx(2)).wb.length===1,'another player does not see the mode');
}catch(e){fails++;console.log('FAIL crash',e.stack)}
console.log(fails?fails+' FAILED':'ALL OK');process.exit(fails?1:0)})();
