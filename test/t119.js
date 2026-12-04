// Combat pacing: tokens stay put on the map when combat starts; arena attacks play one at a time.
const {JSDOM}=require('jsdom');
let h=require('./lib').html(process.argv[2]);
const w=new JSDOM(h,{runScripts:'dangerously',url:'http://localhost/',pretendToBeVisual:true}).window;let fails=0;
const ok=(c,m)=>{if(!c){fails++;console.log('FAIL',m)}else console.log('ok',m)};
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
setTimeout(async()=>{try{
const errs=[];w.addEventListener('error',e=>errs.push(e.message));
const D=()=>w.RealmDebug(),G=()=>D().G,cells=D().cells,api=D().api,d=w.document;
w.Element.prototype.animate=function(){return {cancel(){},finish(){},onfinish:null,finished:Promise.resolve()}};
w.HTMLCanvasElement.prototype.getContext=function(){return new Proxy({}, {get:(t,k)=>k in t?t[k]:(k==='createRadialGradient'||k==='createLinearGradient'?()=>({addColorStop(){}}):()=>{}),set:(t,k,v)=>{t[k]=v;return true}})};
api.showScreen('game');
G().units=G().units.filter(u=>u.owner===9||u.def==='castle');G().traps=[];
const X=cells.map((c,i)=>i).filter(n=>!cells[n].sea&&!cells[n].dungeon&&!cells[n].cap&&!G().units.some(u=>u.at===n))[3];
const add=(def,at,o,hp)=>{const u={id:G().nid++,def,owner:o,at,hp:hp||3,left:3};G().units.push(u);return u};
for(let i=0;i<5;i++){add('siege',X,1);add('wizard',X,1);add('dragon',X,1);add('monster',X,1);add('fighter',X,1)}
for(let i=0;i<12;i++)add('foot',X,2)
// (while the arena is up, data-x/y hold the arena spot for effects; data-ox/oy keep the map spot)
const pos=()=>[...d.querySelectorAll('#map [data-tok^="'+X+'|"]')].map(e=>e.getAttribute('data-tok')+'@'+Math.round(+(e.getAttribute('data-ox')||e.getAttribute('data-x')))+','+Math.round(+(e.getAttribute('data-oy')||e.getAttribute('data-y')))).sort().join(' ');
G().turn=1;G().ph=w.RealmSim().PH.indexOf('Move');api.render();
const p0=pos();
ok(p0.length>0,'map tokens drawn ('+p0.split(' ').length+' groups)');
G().ph=w.RealmSim().PH.indexOf('Combat');
const b={at:X,att:{1:1},round:0,log:[],done:false,sides:[1,2],remote:{},assist:{}};G().battles=[b];
api.render();
ok(pos()===p0,'tokens keep their places when combat starts');
// float timing
const T=[];const mo=new w.MutationObserver(ms=>ms.forEach(m=>m.addedNodes.forEach(n=>{if(n.nodeType===1&&n.classList&&n.classList.contains('arboom')&&/^-/.test(n.textContent))T.push(Date.now())})));
api.fightRound(b);api.render();
const arena=await (async()=>{for(let i=0;i<30;i++){const a=d.getElementById('arena');if(a)return a;await sleep(100)}})();
if(arena)mo.observe(arena,{childList:true,subtree:true});
await sleep(300);
ok(pos()===p0,'tokens keep their places while the arena plays');
await sleep(9500);
ok(T.length>=3,'several attacks played ('+T.length+')');
const gaps=T.slice(1).map((t,i)=>t-T[i]);
console.log('gaps',gaps.join(','));
ok(gaps.length>0&&Math.min(...gaps)>=600,'attacks play one after another, never overlapping (min gap '+Math.min(...gaps)+'ms)');
ok(errs.length===0,'no page errors '+errs.join('|'));
}catch(e){fails++;console.log('ERR',e.stack)}
console.log(fails?'FAILED '+fails:'ALL OK');process.exit(fails?1:0)},600);
