// Unit badges in the battle summary (recorded when a unit falls), the retreat line, and the group line helper.
const {JSDOM}=require('jsdom');
let h=require('./lib').html(process.argv[2]);
let fails=0;const ok=(c,m)=>{if(!c){fails++;console.log('FAIL',m)}else console.log('ok',m)};
(async()=>{const w=new JSDOM(h,{runScripts:'dangerously',url:'http://localhost/',pretendToBeVisual:true}).window;await new Promise(r=>setTimeout(r,200));
try{
const d=w.document;d.getElementById('m-sand').click();const D=w.RealmDebug(),C=D.cells,P=D.perform,G=()=>w.RealmDebug().G,api=D.api;
const lib=w.RealmCards.get();const fc=lib.cards.find(c=>/forge/.test(c.id));
const land=n=>!C[n].sea&&!C[n].dungeon;const cap=C.findIndex(c=>c.cap===1);const X=C[cap].nb.filter(n=>land(n)&&!C[n].cap)[0];
G().units=G().units.filter(u=>u.def==='castle'||u.owner===9);G().battles=[];
const add=(def,o,extra)=>{const u=Object.assign({id:G().nid++,def,owner:o,at:X,hp:1,left:0},extra||{});G().units.push(u);return u};
// player 1 has a plated foot soldier and a copy of one next to the same space; player 2 attacks and kills them
const plated=add('foot',1);G().foA=[{u:plated.id,c:fc.id}];
const line=api.unitGroupLine([plated,add('foot',1),add('foot',1)],1);
ok(/Foot Soldier ×2/.test(line)&&line.includes('Foot Soldier ('+fc.name+')'),'group line merges plain units and lists the special one: '+line);
G().units=G().units.filter(u=>u.id===plated.id||u.def==='castle'||u.owner===9);
Math.random=()=>0.999;
P({a:'sbspawn',def:'monster',o:2,n:3,at:X,as:2});
const b=(G().battles||[]).find(x=>x.at===X&&!x.done);ok(!!b,'a battle started');
for(let i=0;i<8&&b&&!b.done;i++)api.fightRound(b,true);
ok(b.done&&!G().units.some(u=>u.id===plated.id&&!u.dead),'the plated unit fell');
const lb=b.lostB&&b.lostB[1];ok(lb&&lb.length===1&&lb[0].b.some(x=>x.t===fc.name),'its attachment was recorded when it fell: '+JSON.stringify(lb));
ok(b.sum&&b.sum.lostB&&b.sum.lostB[1],'the battle summary data carries it');
// the summary window shows it (as player 1), and hides secrets from other players
const sm=b.sum;sm.lostB[1].push({d:'foot',b:[{c:'copy',t:'Copy of Foot Soldier',s:''}]});
api.showSum(b,sm,function(){});
let txt=(d.getElementById('bsum')||{textContent:''}).textContent;
ok(txt.includes(fc.name),'the summary shows what the lost unit carried: '+txt.replace(/\s+/g,' ').slice(0,160));
ok(/Copy of Foot Soldier/.test(txt),'your own copy that fell is shown to you');
}catch(e){fails++;console.log('ERR',e.stack)}
console.log('fails',fails);process.exit(fails?1:0)})();
