const {JSDOM}=require('jsdom');const fs=require('fs');
let h=fs.readFileSync('build/realm-map.html','utf8');
const d3=fs.readFileSync('node_modules/d3/dist/d3.min.js','utf8');
h=h.replace(/<script src="https:\/\/cdnjs[^>]*><\/script>/,()=>'<script>'+d3+'</script>');
const w=new JSDOM(h,{runScripts:'dangerously',url:'http://localhost/',pretendToBeVisual:true}).window;let fails=0;
const ok=(c,m)=>{if(!c){fails++;console.log('FAIL',m)}else console.log('ok',m)};
setTimeout(()=>{try{
const D=()=>w.RealmDebug(),G=()=>D().G,P=it=>D().perform(it),lib=w.RealmCards.get(),cells=D().cells;
const md=lib.decks.find(d=>/momentum/i.test(d.name));const ids=lib.cards.filter(c=>c.deck===md.id).map(c=>c.id);console.log(ids.join(','));
const id=s=>ids.find(i=>i.endsWith(s));const seat=1;P({a:'deck',deck:md.id});
const play=(s,p,ph)=>{if(ph!==undefined)G().ph=ph;G().cards.hand[seat]=[id(s)];return P({a:'playfx',i:0,p:p||{}})};
const add=(def,a,o)=>{const u={id:G().nid++,def,owner:o||seat,at:a,hp:1,left:0};G().units.push(u);return u};
const dmove=d=>w.RealmRoster().find(x=>x.id===d).move;
const cap=G().units.find(u=>u.def==='castle'&&u.owner===1).at;
const f=add('fighter',cap);f.left=dmove('fighter');G().ph=2;
let e=play('sprint',{},2);ok(e===''&&f.left===dmove('fighter')+1,'sprint '+e);
e=play('reflexes',{gat:cap},2);ok(e===''&&f.alertT===G().turn,'reflexes');
e=play('clean-break',{gat:cap},2);ok(e===''&&f.cb===G().turn,'clean break flag');
e=play('momentum',{gat:cap},2);ok(e===''&&f.amokT===G().turn,'momentum run amok flag');
f.left=0;e=play('forced-march',{muid:f.id},2);ok(e===''&&f.left===dmove('fighter'),'forced march '+e);
f.left=0;e=play('forced-march',{muid:f.id},1);ok(e===''&&f.left===dmove('fighter'),'forced march works in any phase (Draw) '+e);
// clean break movement
let A=-1,B=-1,C=-1;cells.forEach((c,a)=>{if(A>=0||c.sea||c.dungeon)return;c.nb.forEach(b=>{if(A>=0||cells[b].sea||cells[b].dungeon)return;cells[b].nb.forEach(cc=>{if(A>=0)return;if(cc!==a&&!cells[cc].sea&&!cells[cc].dungeon&&!c.nb.includes(cc)){A=a;B=b;C=cc}})})});
G().units=G().units.filter(u=>![A,B,C].includes(u.at)||u.def==='castle');
const mv=add('fighter',A);mv.left=3;cells[A].nb.forEach(n=>{if(n!==C&&!cells[n].sea)add('foot',n,2)});
G().ph=2;e=P({a:'move',ids:{[mv.id]:true},to:C});ok(e!=='','blocked by enemy without clean break: '+e);
mv.cb=G().turn;e=P({a:'move',ids:{[mv.id]:true},to:C});ok(e==='','clean break moves through '+e);ok(mv.at===C,'ended at C');
// reposition
const grp=add('foot',C);G().ph=3;G().battles=[];
const o=cells[C].nb.find(n=>!cells[n].sea&&!cells[n].dungeon&&!G().units.some(u=>u.at===n&&!u.dead));
e=play('reposition',{rat:C,rto:o},3);ok(e===''&&grp.at===o&&mv.at===o,'reposition moves group '+e);
// preemptive / flanking / evasive in a battle
const at=cap;G().units=G().units.filter(u=>u.at!==at||u.def==='castle'&&u.owner===1);
const a1=add('foot',at,1),e1=add('foot',at,2);
const bt={at,att:{1:1},round:0,log:[],done:false,sides:[1,2]};G().battles=[bt];
e=play('preemptive-strike',{bbat:at},3);ok(e===''&&bt.pre[a1.id],'preemptive '+e);
e=play('flanking-maneuvers',{bbat:at},3);ok(e===''&&bt.flk[a1.id],'flanking '+e);
e=play('evasive-maneuvers',{bbat:at},3);ok(e===''&&bt.evade[1],'evasive flag '+e);
const api=D().api;
const r6=api.applyHits(bt,[{u:e1,r:6,v:6,hit:true,o:2}]);ok(!a1.dead,'6 does not hit with evasive');
const r7=api.applyHits(bt,[{u:e1,r:7,v:7,hit:true,o:2}]);ok(a1.dead,'7 still hits');
api.fightRound(bt);ok(!bt.pre||Object.keys(bt.pre).length===0,'pre/flk/evade cleared after round');
// rapid retreat flag
e=play('rapid-retreat',{},3);ok(e===''&&G().fx.rr[1],'rapid retreat flag');
// rapid deployment
e=play('rapid-deployment',{},5);ok(e===''&&G().fx.rd[1]===G().turn,'rapid deployment');
// fresh legs
G().gold[1]=30;G().ph=5;G().units=G().units.filter(u=>u.at!==cap||u.def==='castle');
e=P({a:'buy',def:'foot',at:cap});ok(e==='','buy '+e);
e=play('fresh-legs',{},5);ok(e==='','fresh legs '+e);
const nu=G().units.find(u=>u.bt===G().turn&&u.def==='foot'&&u.owner===1);ok(nu&&nu.fl===G().turn&&nu.left===1,'new unit can move');
const dest=cells[cap].nb.find(n=>!cells[n].sea&&!cells[n].dungeon&&!G().units.some(u=>u.at===n&&!u.dead&&u.owner!==1));
e=P({a:'move',ids:{[nu.id]:true},to:dest});ok(e===''&&nu.at===dest,'fresh legs unit moved in Reinforce '+e);
// taxes
G().fx.cap={t:G().turn,m:[0,15,0,0,0]};G().gold[1]=0;e=play('taxes',{},6);ok(e===''&&G().gold[1]===10,'taxes capped 10');
// change of plans
G().cards.pile[1]=['momentum-sprint','momentum-taxes','momentum-reflexes'];G().cards.hand[1]=[];
G().cards.hand[seat]=[id('change-of-plans'),'momentum-momentum','momentum-sprint','momentum-sprint'];
e=P({a:'playfx',i:0,p:{}});ok(e===''&&G().cards.hand[1].length===5&&G().cards.cp[1],'change of plans drew 2 '+G().cards.hand[1].length);
e=P({a:'cpdisc',i:0});ok(e===''&&G().cards.hand[1].length===4&&!G().cards.cp[1],'discarded 1');
}catch(e){console.log('EXC',e.stack);fails++}
console.log('fails',fails);process.exit(0)},1500)
