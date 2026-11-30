const {JSDOM}=require('jsdom');const fs=require('fs');
let h=fs.readFileSync('build/realm-map.html','utf8');
const d3=fs.readFileSync('node_modules/d3/dist/d3.min.js','utf8');
h=h.replace(/<script src="https:\/\/cdnjs[^>]*><\/script>/,()=>'<script>'+d3+'</script>');
const w=new JSDOM(h,{runScripts:'dangerously',url:'http://localhost/',pretendToBeVisual:true}).window;let fails=0;
const ok=(c,m)=>{if(!c){fails++;console.log('FAIL',m)}else console.log('ok',m)};
setTimeout(()=>{try{
const D=()=>w.RealmDebug(),G=()=>D().G,P=it=>D().perform(it),lib=w.RealmCards.get(),cells=D().cells;
const gd=lib.decks.find(d=>/greed/i.test(d.name));const ids=lib.cards.filter(c=>c.deck===gd.id).map(c=>c.id);console.log(ids.join(','));
const id=s=>ids.find(i=>i.includes(s));const seat=1;P({a:'deck',deck:gd.id});
const play=(s,p,ph)=>{if(ph!==undefined)G().ph=ph;G().cards.hand[seat]=[id(s)];return P({a:'playfx',i:0,p:p||{}})};
const add=(def,a,o)=>{const u={id:G().nid++,def,owner:o||seat,at:a,hp:1,left:0};G().units.push(u);return u};
G().gold=[0,20,20,20,20];
let e=play('interest',{},1);ok(e===''&&G().gold[1]===22,'interest '+e+G().gold[1]);
e=play('shared',{},6);ok(e===''&&G().gold[1]===32&&G().gold[2]===22,'shared wealth');
G().gold=[0,10,30,20,5];e=play('embezzle',{},1);ok(e===''&&G().gold[1]===15&&G().gold[2]===25,'embezzle');
e=play('embezzle',{});ok(e==='','embezzle again') ;G().gold=[0,50,10,20,10];e=play('embezzle',{});ok(e===''&&G().gold[1]===55&&G().gold[3]===15,'embezzlement still works when you are richest (steals from the richest other player)');
// embargo
G().gold=[0,0,20,20,20];const nOwn=q=>cells.filter((c,i)=>c.owner===q&&c.nb.some(w=>cells[w].owner===1)).length;
const exp=[2,3,4].reduce((a,q)=>a+Math.min(nOwn(q),20),0);e=play('embargo',{});ok(e===''&&G().gold[1]===exp,'embargo '+G().gold[1]+' vs '+exp);
// mercenary
const mine=cells.findIndex((c,i)=>c.owner===1&&!c.sea&&!c.dungeon);G().gold[1]=0;
e=play('mercenary',{at:mine,type:'fighter'},5);ok(e===''&&G().units.some(u=>u.def==='fighter'&&u.at===mine&&u.owner===1),'mercenary');
// bulk / inflation
G().gold=[0,20,20,20,20];const cap=G().units.find(u=>u.def==='castle'&&u.owner===1).at;
play('bulk',{},5);e=P({a:'buy',def:'foot',at:cap});ok(e===''&&G().gold[1]===20,'bulk order foot free (cost1-1=0) '+e+G().gold[1]);
e=play('inflation',{},4);ok(e==='','inflation '+e);const cap2=G().units.find(u=>u.def==='castle'&&u.owner===2).at;
G().gold[1]=20;
// purchases are by acting seat; check priceFor via debug api
G().gold[2]=20;G().ph=5;e=D().applyIntent(2,{a:'buy',def:'foot',at:cap2});ok(e===''&&G().gold[2]===18,'inflation p2 pays 2 '+e+G().gold[2]);G().gold[1]=20;e=D().applyIntent(1,{a:'buy',def:'foot',at:cap});ok(G().gold[1]===20-1+0||G().gold[1]===20,'p1 unaffected by own inflation '+G().gold[1]);
// truce
e=play('truce',{pl:2},1);ok(e===''&&G().fx.truce.length===1,'truce');
// crash
G().ph=1;e=play('crash',{});ok(e==='','crash');ok(G().fx.crash===G().turn,'crash flagged');
// land swap
const a=cells.findIndex((c,i)=>c.owner===1&&!c.cap&&!c.sea&&!c.dungeon&&!G().units.some(u=>u.at===i&&!u.dead));const b=cells.findIndex((c,i)=>c.owner===2&&!c.cap&&!c.sea&&!c.dungeon&&!G().units.some(u=>u.at===i&&!u.dead));
e=play('land-swap',{pl:2,mya:a,tha:b},1);ok(e===''&&G().fx.offer,'swap offer '+e);
e=D().applyIntent(1,{a:'swapans',yes:true});ok(e!=='','proposer cannot answer');e=D().applyIntent(2,{a:'swapans',yes:true});ok(e===''&&cells[a].owner===2&&cells[b].owner===1,'swap accepted '+e);
// host acts as seat 0? applyIntent(0,..) -> k from acting; test via direct
console.log('hostseat check',e);
// black market
G().cards.pile[2]=['x1','x2','x3','x4'];G().cards.deck[2]=gd.id;
e=play('black-market',{pl:2},1);console.log('bm',e,JSON.stringify(G().cards.peek&&G().cards.peek[1]));
// decline returns card
const a2=cells.findIndex((c,i)=>c.owner===1&&!c.cap&&!c.sea&&!c.dungeon&&!G().units.some(u=>u.at===i&&!u.dead));const b2=cells.findIndex((c,i)=>c.owner===2&&!c.cap&&!c.sea&&!c.dungeon&&!G().units.some(u=>u.at===i&&!u.dead));
play('land-swap',{pl:2,mya:a2,tha:b2},1);D().applyIntent(2,{a:'swapans',yes:false});ok(G().cards.hand[1].includes('greed-land-swap')&&cells[a2].owner===1,'decline returns card');
// black market pick
G().cards.hand[1]=[];e=D().applyIntent(1,{a:'bmpick',j:0});ok(e===''&&G().cards.hand[1][0]==='x4','bm pick took x4 '+e);
// hostile takeover
const en=add('fighter',cap2+0,2);G().gold[1]=30;
e=play('hostile',{eat:cap2,etype:'fighter',n:1},1);ok(e===''&&en.owner===1&&G().gold[1]===24,'hostile takeover '+e+G().gold[1]);
// plunder / tribute
G().fx.kills={t:G().turn,m:{'1-2':3,'1-3':9}};G().gold=[0,0,20,20,20];e=play('plunder',{},4);ok(e===''&&G().gold[1]===10&&G().gold[2]===17,'plunder capped 10 '+G().gold);
G().fx.lost=[[1,3,G().turn]];G().gold=[0,0,20,20,20];e=play('tribute',{},4);ok(e===''&&G().gold[1]===5&&G().gold[3]===15,'tribute');
e=play('tribute',{},4);G().fx.lost=[];e=play('tribute',{},4);ok(e!=='','tribute none rejected');
// bribe + tribute + plunder via battle
const at=cap;G().units=G().units.filter(u=>u.at!==at||u.def==='castle'&&u.owner===1);const f1=add('foot',at,1),m2=add('fighter',at,2);
const bt={at,att:{1:1},round:0,log:[],done:false,sides:[1,2]};G().battles=[bt];G().gold[1]=10;
{const nb0=cells[at].nb.find(n=>!cells[n].sea&&!cells[n].dungeon);if(nb0!==undefined)cells[nb0].owner=2}e=play('bribe',{uid:m2.id},3);ok(e===''&&G().gold[1]===7,'bribe '+e);ok(bt.done,'battle ended after bribe');
}catch(e){console.log('EXC',e.stack);fails++}
console.log('fails',fails);process.exit(0)},1500);
