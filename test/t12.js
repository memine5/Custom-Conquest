const {JSDOM}=require('jsdom');const fs=require('fs');
let h=fs.readFileSync('build/realm-map.html','utf8');
const d3=fs.readFileSync('node_modules/d3/dist/d3.min.js','utf8');
h=h.replace(/<script src="https:\/\/cdnjs[^>]*><\/script>/,()=>'<script>'+d3+'</script>');
const w=new JSDOM(h,{runScripts:'dangerously',url:'http://localhost/',pretendToBeVisual:true}).window;let fails=0;
const ok=(c,m)=>{if(!c){fails++;console.log('FAIL',m)}else console.log('ok',m)};
setTimeout(()=>{try{
const D=()=>w.RealmDebug(),G=()=>D().G,A=(s,it)=>D().applyIntent(s,it),lib=w.RealmCards.get(),cells=D().cells,api=D().api;
const fd=lib.decks.find(d=>/fate/i.test(d.name));const fc=lib.cards.filter(c=>c.deck===fd.id);console.log(fc.map(c=>c.name+'x'+c.amount).join(', '));
ok(fc.find(c=>c.name==='Favoured').amount===2&&fc.find(c=>c.name==='Unlucky').amount===2,'favoured/unlucky x2');
A(1,{a:'deck',deck:fd.id});const seat=1;
const play=(s,p,ph)=>{if(ph!==undefined)G().ph=ph;G().cards.hand[seat]=['fate-'+s];return A(1,{a:'playfx',i:0,p:p||{}})};
const add=(def,a,o)=>{const u={id:G().nid++,def,owner:o||seat,at:a,hp:def==='foot'?1:3,left:0};G().units.push(u);return u};
const cap=G().units.find(u=>u.def==='castle'&&u.owner===1).at;
// dungeon guardians hidden
const dn=cells.findIndex(c=>c.dungeon);const gs=()=>G().units.filter(u=>u.at===dn&&u.owner===9);
ok(gs().length>=1&&gs().every(u=>!u.rev),'guardians start unrevealed');
ok(D().snapshot(1).G.units.filter(u=>u.at===dn).length===0,'guardians absent from guest snapshot');
let e=play('future-sight',{dun:dn},2);ok(e===''&&gs().every(u=>u.seen.includes(1)),'future sight reveals to me '+e);
ok(D().snapshot(1).G.units.filter(u=>u.at===dn).length===gs().length,'seat1 now sees guardians');ok(D().snapshot(2).G.units.filter(u=>u.at===dn).length===0,'seat2 still blind');
// attack reveals
const hero=add('fighter',dn,1);hero.moved=true;G().ph=2;G().cards.hand[1]=[];
const nb=api.pres&&0;G().ph=2;
const mv=cells[dn].nb.find(n=>!cells[n].sea&&!cells[n].dungeon);hero.at=dn;
D().G.ph=2;const nxt=w.document.getElementById('nextph');G().ph=2;nxt.click();
ok(G().ph===3&&gs().every(u=>u.rev),'combat start reveals guardians '+G().ph);
// windfall / expedite
G().gold[1]=5;
e=play('expedite-profit',{},1);ok(e===''&&G().gold[1]>5,'expedite profit +'+(G().gold[1]-5));
// reroll
G().cards.hand[1]=['fate-reroll','fate-unravel','fate-unravel'];G().cards.pile[1]=['fate-omen','fate-scry','fate-recall','fate-unlucky'];e=A(1,{a:'playfx',i:0,p:{}});ok(e===''&&G().cards.hand[1].length===2,'reroll draws same count '+G().cards.hand[1]);
// fated ground
const mine=cells.findIndex((c,i)=>c.owner===1&&!c.sea&&!c.dungeon&&i!==cap);e=play('fated-ground',{own:mine},1);ok(e===''&&G().fx.fated.length===1,'fated ground');
// reversal
const rv1=cells.findIndex((c,i)=>c.owner===1&&!c.sea&&!c.dungeon&&!c.cap&&c.nb.some(w=>!cells[w].cap&&!cells[w].sea&&!cells[w].dungeon));{const w0=cells[rv1].nb.find(w=>!cells[w].cap&&!cells[w].sea&&!cells[w].dungeon);cells[w0].owner=2;}
if(rv1>=0){const rv2=cells[rv1].nb.find(w=>cells[w].owner>1&&!cells[w].cap&&!cells[w].sea&&!cells[w].dungeon);const o2=cells[rv2].owner;G().units=G().units.filter(u=>u.def==='castle'||u.owner===9);e=play('reversal-of-fortune',{},4);ok(e==='','reversal of fortune reveals hidden units '+e)}else console.log('no adjacent enemy land found, skipped');
// recall
const gr=add('foot',mine,1);e=play('recall',{gat:mine},2);ok(e===''&&gr.at===cap,'recall to capital '+e);
// rewrite
const f=add('fighter',cap,1);e=play('rewrite',{auid:f.id,hl:'max'},3);ok(e==='','rewrite '+e);ok(f.rw==='max','rw flag');
const bt={at:cap,att:{1:1},round:0,log:[],done:false,sides:[1,2]};G().battles=[bt];
const en=add('foot',cap,2);
let rolls=api.rollSet(bt,[f]);ok(rolls[0].r===10,'rewrite max rolls 10 on d10: '+rolls[0].r);ok(!f.rw,'consumed');
f.rw='min';rolls=api.rollSet(bt,[f]);ok(rolls[0].r===1,'rewrite min -> 1');
// favoured: lots of foot, misses rerolled -> expected hits higher
const many=[];for(let i=0;i<300;i++)many.push(add('foot',cap,1));
let base=0,fav=0;for(let t=0;t<20;t++){base+=api.rollSet(bt,many).filter(r=>r.hit).length}
bt.fav={1:1};for(let t=0;t<20;t++){fav+=api.rollSet(bt,many).filter(r=>r.hit).length}bt.fav={};
ok(fav>base*1.3,'favoured rerolls misses: hits '+base+' -> '+fav);
bt.unl={1:1};let unl=0;for(let t=0;t<20;t++){unl+=api.rollSet(bt,many).filter(r=>r.hit).length}bt.unl={};
ok(unl<base*0.85,'unlucky rerolls hits: '+base+' -> '+unl);
G().units=G().units.filter(u=>u.def==='castle'||u.owner===9);
// favoured/unlucky wizards via cards
add('foot',cap,1);add('foot',cap,2);const b2={at:cap,att:{1:1},round:0,log:[],done:false,sides:[1,2]};G().battles=[b2];
e=play('favoured',{bbat:cap},3);ok(e===''&&b2.fav[1],'favoured card '+e);e=play('unlucky',{bbat:cap,bpl:2},3);ok(e===''&&b2.unl[2],'unlucky card '+e);
api.fightRound(b2);ok(Object.keys(b2.fav).length===0,'cleared after round');
// dimension hop
G().units=G().units.filter(u=>u.def==='castle'||u.owner===9);const hu=[];for(let i=0;i<6;i++){hu.push(add('foot',cap,1));add('foot',cap,2)}
const b3={at:cap,att:{1:1},round:0,log:[],done:false,sides:[1,2],remote:{},assist:{}};G().battles=[b3];api.fightRound(b3);
const cntAfter=G().units.filter(u=>u.at===cap&&u.def==='foot').length;
if(!b3.done){e=play('dimension-hop',{bbat:cap},3);ok(e==='','hop '+e);ok(b3.round===1,'round replayed (round '+b3.round+')')}else console.log('battle ended in 1 round, skip hop');
// scry / omen
G().cards.hand[2]=['fate-unravel','fate-recall'];e=play('scry',{pl:2},1);ok(e===''&&G().cards.scry[1].ids.length===2,'scry reveals hand');
ok(D().snapshot(2).G.cards.scry[1]===null,'scry hidden from others');A(1,{a:'scrydone'});ok(!G().cards.scry[1],'scry dismissed');
G().cards.pile[1]=['x','fate-unravel','y','fate-omen','fate-recall'];G().cards.hand[1]=[];e=play('omen',{},1);ok(e===''&&G().cards.omen[1].ids.length===3,'omen finds fate cards '+JSON.stringify(G().cards.omen[1]));
G().cards.hand[1]=[];e=A(1,{a:'omenpick',j:1});ok(e===''&&G().cards.hand[1].length===1&&!G().cards.pile[1].includes(G().cards.hand[1][0]),'omen pick draws & removes');
}catch(e){console.log('EXC',e.stack);fails++}
console.log('fails',fails);process.exit(0)},1500)
