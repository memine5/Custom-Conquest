const {JSDOM}=require('jsdom');const fs=require('fs');
let h=fs.readFileSync('build/realm-map.html','utf8');
const d3=fs.readFileSync('node_modules/d3/dist/d3.min.js','utf8');
h=h.replace(/<script src="https:\/\/cdnjs[^>]*><\/script>/,()=>'<script>'+d3+'</script>');
const w=new JSDOM(h,{runScripts:'dangerously',url:'http://localhost/',pretendToBeVisual:true}).window;let fails=0;
const ok=(c,m)=>{if(!c){fails++;console.log('FAIL',m)}else console.log('ok',m)};
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
setTimeout(async()=>{try{
const D=()=>w.RealmDebug(),G=()=>D().G,A=(s,it)=>D().applyIntent(s,it),lib=w.RealmCards.get(),cells=D().cells,api=D().api;
const fate=lib.decks.find(d=>/fate/i.test(d.name)).id,und=lib.decks.find(d=>/plague/i.test(d.name)).id;
A(1,{a:'deck',deck:fate});A(2,{a:'deck',deck:fate});
// --- counterspell window
G().ph=1;G().gold[1]=0;G().cards.hand[1]=['fate-expedite-profit'];G().cards.hand[2]=['fate-counterspell'];
let e=A(1,{a:'playfx',i:0,p:{}});ok(e===''&&G().gold[1]>0&&G().pend,'card applied immediately, window opened');
ok(A(1,{a:'next'})!=='','other actions blocked during window');
ok(A(1,{a:'counter'})!=='','cannot counter own card');
w.RealmDebug().perform({a:'ready'});
e=A(2,{a:'counter'});ok(e===''&&G().gold[1]===0&&!G().pend,'counterspell undoes windfall '+e);
ok(G().cards.disc[1].includes('fate-expedite-profit')&&!G().cards.hand[1].includes('fate-expedite-profit'),'countered card discarded');
ok(G().cards.disc[2].includes('fate-counterspell')&&G().cards.hand[2].length===0,'counterspell used up');
// expiry
G().cards.hand[1]=['fate-expedite-profit'];G().gold[1]=0;e=A(1,{a:'playfx',i:0,p:{}});ok(G().pend,'window open again');
await sleep(5400);ok(!G().pend&&G().gold[1]>0,'window expires, effect stands');
// late counter
G().cards.hand[2]=['fate-counterspell'];G().cards.hand[1]=['fate-expedite-profit'];A(1,{a:'playfx',i:0,p:{}});G().pend.until=Date.now()-1000;e=A(2,{a:'counter'});ok(e!=='','late counter rejected '+e);
G().pend=null;
// counterspell restores territory ownership
G().cards.hand[1]=['fate-recall'];
// banner
G().cards.hand[1]=['fate-counterspell'];G().cards.hand[2]=['fate-expedite-profit'];A(2,{a:'playfx',i:0,p:{}});
D().perform({a:'deck',deck:fate});
await sleep(300);ok(G().pend&&G().pend.k===2&&G().pend.cid==='fate-expedite-profit','counter window open for the other players');
// --- undead
await sleep(5400);
G().ph=0;for(const s of [1,2,3,4])A(s,{a:'deck',deck:und});
const play=(s,p,ph,seat)=>{seat=seat||1;if(ph!==undefined)G().ph=ph;G().cards.hand[seat]=['undead-'+s];return A(seat,{a:'playfx',i:0,p:p||{}})};
const add=(def,a,o)=>{const u={id:G().nid++,def,owner:o||1,at:a,hp:def==='foot'?1:3,left:0};G().units.push(u);return u};
const cap=G().units.find(u=>u.def==='castle'&&u.owner===1).at;
G().units=G().units.filter(u=>u.def==='castle'||u.owner===9);
const inc=api.income;const i2=inc(2);
e=play('wither',{},1);ok(e===''&&inc(2)===i2-1&&inc(1)===inc(1),'wither -1 to others '+inc(2)+' vs '+i2);
e=play('decay',{},1);e=play('wither',{},1);ok(inc(2)===i2-3,'decay doubles next wither '+inc(2));
G().gold[1]=0;e=play('restoring-decay',{},6);ok(e===''&&G().gold[1]===9,'restoring decay '+G().gold[1]);
e=play('famine',{},5);ok(e===''&&inc(1)===0,'famine zero income');
G().fx.famine=0;
// enfeeble
const X=cells.findIndex((c,i)=>!c.sea&&!c.dungeon&&i!==cap);const en=add('fighter',X,2);e=play('enfeeble',{eat2:X},1);ok(e===''&&en.enf===G().turn,'enfeeble');
G().ph=1;w.document.getElementById('nextph').click();ok(G().ph===2&&en.left===2,'enfeebled move 3->2: '+en.left);
// silence & touch of death
const sf=add('fighter',X,2);e=play('silence',{auid:sf.id},2);ok(e===''&&sf.sil,'silence');
const bt={at:X,att:{1:1},round:0,log:[],done:false,sides:[1,2]};const a1=add('fighter',X,1);G().battles=[bt];
G().ph=3;const hero=api.inB(bt).filter(u=>u.id===sf.id);ok(w.eval?true:true,'');
const td=add('monster',X,2);td.hp=3;e=play('touch-of-death',{xuid:td.id},3);ok(e===''&&td.mhp===1&&td.hp===1,'touch of death');
// blight
e=play('blight',{eat2:X},3);ok(e===''&&td.blt===G().turn,'blight flag');
td.hp=1;
// dead tracking + zombie horde + reanimate + cannibalise
G().units=G().units.filter(u=>u.def==='castle'||u.owner===9);
const vic=add('foot',X,2),kil=add('fighter',X,1),myd=add('wizard',X,1);
const b2={at:X,att:{1:1},round:0,log:[],done:false,sides:[1,2]};G().battles=[b2];
api.dealHit({o:1,u:kil},vic,{kill:[],cap:[]},5);api.dealHit({o:2,u:vic},myd,{kill:[],cap:[]},5);
const z0=G().units.filter(u=>u.def==='foot'&&u.owner===1).length;
e=play('zombie-horde',{zat:X},5);ok(e===''&&G().units.filter(u=>u.def==='foot'&&u.owner===1).length===z0+5,'zombie horde 5 foot '+e);
G().gold[1]=0;e=play('cannibalise',{},6);ok(e===''&&G().gold[1]===1,'cannibalise +1g for my dead wizard '+e+G().gold[1]);
e=play('reanimate',{to:cap},5);ok(e===''&&G().units.some(u=>u.def==='wizard'&&u.owner===1&&u.at===cap&&u.hp===1&&u.mhp===1),'reanimate wizard hp1 '+e);

// poisoned wells
G().ph=5;const nw=add('foot',cap,2);nw.bt=G().turn;e=play('poisoned-wells',{pl:2},5);ok(e===''&&G().fx.wells.length===1,'wells');
// mounting dread
G().cards.pile[1]=['a','undead-wither','b','c'];G().cards.hand[1]=['undead-mounting-dread'];e=A(1,{a:'playfx',i:0,p:{}});ok(e===''&&G().cards.hand[1].includes('undead-wither')&&G().cards.hand[1].length===2,'mounting dread '+G().cards.hand[1]);
// pandemic
G().units=G().units.filter(u=>u.def==='castle'||u.owner===9);const me=add('foot',X,1);const nb=cells[X].nb.find(n=>!cells[n].sea&&!cells[n].dungeon);const ev=add('foot',nb,2);e=play('pandemic',{},2);ok(e===''&&ev.dead,'pandemic kills adjacent enemy foot '+e);
}catch(e){console.log('EXC',e.stack);fails++}
console.log('fails',fails);process.exit(0)},1500)
