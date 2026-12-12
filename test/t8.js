const {JSDOM}=require('jsdom');const fs=require('fs');
let h=require('./lib').html(process.argv[2]);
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
e=play('blink',{},2);ok(e===''&&f.st&&f.st['Granted: Blink']&&f.st['Granted: Blink'].u===G().turn,'blink status '+e);
e=play('clean-break',{gat:cap},2);ok(e===''&&(f.st&&f.st["Slippery"]&&f.st["Slippery"].u===G().turn),'clean break flag');
e=play('momentum',{gat:cap},2);ok(e===''&&(f.st&&f.st["Granted: Run amok"]&&f.st["Granted: Run amok"].u===G().turn),'momentum run amok flag');
f.left=0;e=play('forced-march',{muid:f.id},2);ok(e===''&&f.left===dmove('fighter'),'forced march '+e);
f.left=0;e=play('forced-march',{muid:f.id},1);ok(e===''&&f.left===dmove('fighter'),'forced march works in any phase (Draw) '+e);
// clean break movement
let A=-1,B=-1,C=-1;cells.forEach((c,a)=>{if(A>=0||c.sea||c.dungeon)return;c.nb.forEach(b=>{if(A>=0||cells[b].sea||cells[b].dungeon)return;cells[b].nb.forEach(cc=>{if(A>=0)return;if(cc!==a&&!cells[cc].sea&&!cells[cc].dungeon&&!c.nb.includes(cc)){A=a;B=b;C=cc}})})});
G().units=G().units.filter(u=>![A,B,C].includes(u.at)||u.def==='castle');
const mv=add('fighter',A);mv.left=3;cells[A].nb.forEach(n=>{if(n!==C&&!cells[n].sea)add('foot',n,2)});
G().ph=2;e=P({a:'move',ids:{[mv.id]:true},to:C});ok(e!=='','blocked by enemy without clean break: '+e);
mv.cb=G().turn;e=P({a:'move',ids:{[mv.id]:true},to:C});ok(e==='','clean break moves through '+e);ok(mv.at===C,'ended at C');
// strafe
const grp=add('foot',C),grp2=add('foot',C);G().ph=3;G().battles=[];
const o=cells[C].nb.find(n=>!cells[n].sea&&!cells[n].dungeon&&!G().units.some(u=>u.at===n&&!u.dead));
e=play('strafe',{gat:C,smix:{foot:1},sto:o},3);ok(e===''&&G().units.filter(u=>u.def==='foot'&&u.at===o&&u.owner===1).length===1&&G().units.filter(u=>u.def==='foot'&&u.at===C&&u.owner===1).length>=1,'strafe moves only the chosen units '+e);
e=play('strafe',{gat:C,smix:{foot:0},sto:o},3);ok(e!=='','strafe needs at least one unit');
e=play('strafe',{gat:C,smix:{foot:1},sto:-5},3);ok(e!=='','strafe needs an adjacent space');
{const en=add('foot',o,2);G().ph=3;e=play('strafe',{gat:C,smix:{foot:1},sto:o},3);ok(e===''&&G().battles.some(b=>b.at===o&&!b.done),'strafe into enemies starts a battle '+e);en.dead=true;G().battles=[]}
// preemptive / flanking / evasive in a battle
const at=cap;G().units=G().units.filter(u=>u.at!==at||u.def==='castle'&&u.owner===1);
const a1=add('foot',at,1),e1=add('foot',at,2);
const bt={at,att:{1:1},round:0,log:[],done:false,sides:[1,2]};G().battles=[bt];
e=play('preemptive-strike',{gat:at},3);ok(e===''&&(a1.st&&a1.st["Granted: First strike"]&&a1.st["Granted: First strike"].u===G().turn),'preemptive '+e);
e=play('flanking-maneuvers',{gat:at},3);ok(e===''&&(a1.st&&a1.st["Granted: Arcane sight"]&&a1.st["Granted: Arcane sight"].u===G().turn),'flanking '+e);
e=play('evasive-maneuvers',{bbat:at},3);ok(e===''&&bt.evade[1],'evasive flag '+e);
const api=D().api;
const r6=api.applyHits(bt,[{u:e1,r:6,v:6,hit:true,o:2}]);ok(!a1.dead,'6 does not hit with evasive');
const r7=api.applyHits(bt,[{u:e1,r:7,v:7,hit:true,o:2}]);ok(a1.dead,'7 still hits');
api.fightRound(bt);ok(!bt.pre||Object.keys(bt.pre).length===0,'pre/flk/evade cleared after round');
// rapid retreat flag
e=play('rapid-retreat',{},3);ok(e===''&&G().fx.rr[1],'rapid retreat flag');
// rapid deployment
e=play('rapid-deployment',{},5);ok(e===''&&G().fx.rd[1]===G().turn,'rapid deployment');
// forced march on a unit bought this turn
G().gold[1]=30;G().ph=5;G().units=G().units.filter(u=>u.at!==cap||u.def==='castle');
e=P({a:'buy',def:'foot',at:cap});ok(e==='','buy '+e);
const nu=G().units.find(u=>u.bt===G().turn&&u.def==='foot'&&u.owner===1);
e=play('forced-march',{muid:nu.id},5);ok(e===''&&nu.left>0,'forced march on a new unit '+e);
const dest=cells[cap].nb.find(n=>!cells[n].sea&&!cells[n].dungeon&&!G().units.some(u=>u.at===n&&!u.dead&&u.owner!==1));
e=P({a:'move',ids:{[nu.id]:true},to:dest});ok(e===''&&nu.at===dest,'new unit moved in Recruit '+e);
// taxes
G().fx.cap={t:G().turn,m:[0,25,0,0,0]};G().gold[1]=0;e=play('taxes',{},6);ok(e===''&&G().gold[1]===20,'taxes capped 20');
G().units=G().units.filter(u=>u.def==='castle');G().ph=2;const f9=add('fighter',cap);G().cards.hand[1]=[];
e=play('blink',{},2);
f.left=dmove('fighter');
{const far=[...cells.keys()].filter(n=>!cells[n].sea&&!cells[n].dungeon&&n!==cap);
 const rd=D().api&&0;
 G().units.filter(u=>u.owner===2||u.owner===3).forEach(u=>{if(u.def!=='castle')u.dead=true});
 const bfs={[cap]:0};const q=[cap];while(q.length){const c=q.shift();cells[c].nb.forEach(w=>{if(bfs[w]===undefined){bfs[w]=bfs[c]+1;q.push(w)}})}
 const t=far.filter(n=>bfs[n]===dmove('fighter')&&!G().units.some(u=>u.at===n&&!u.dead&&u.owner!==1))[0];
 if(t!==undefined){f9.left=dmove('fighter');const en=add('foot',cells[cap].nb[0],2);const e2=P({a:'move',ids:{[f9.id]:true},to:t});ok(e2===''&&f9.at===t,'blink teleports past an enemy '+e2);en.dead=true;f9.at=cap}
}

// change of plans
G().cards.pile[1]=['momentum-sprint','momentum-taxes','momentum-blink'];G().cards.hand[1]=[];
G().cards.hand[seat]=[id('change-of-plans'),'momentum-momentum','momentum-sprint','momentum-sprint'];
e=P({a:'playfx',i:0,p:{}});ok(e===''&&G().cards.hand[1].length===5&&G().cards.cp[1],'change of plans drew 2 '+G().cards.hand[1].length);
e=P({a:'cpdisc',i:0});ok(e===''&&G().cards.hand[1].length===4&&!G().cards.cp[1],'discarded 1');
}catch(e){console.log('EXC',e.stack);fails++}
console.log('fails',fails);process.exit(0)},1500)
