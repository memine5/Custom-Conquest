// Request CU: four bots play a whole game by themselves (no stuck phase, no exceptions, sane numbers).
const {JSDOM}=require('jsdom');
let h=require('./lib').html(process.argv[2]);
const w=new JSDOM(h,{runScripts:'dangerously',url:'http://localhost/',pretendToBeVisual:true,beforeParse(win){win.confirm=()=>true}}).window;
let fails=0;const ok=(c,m)=>{if(!c){fails++;console.log('FAIL',m)}else console.log('ok',m)};
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const $=i=>w.document.getElementById(i),fire=(el,t)=>el.dispatchEvent(new w.Event(t,{bubbles:true}));
setTimeout(async()=>{try{
$('m-local').click();await sleep(20);
const D=()=>w.RealmDebug(),B=w.RealmBot;B.debug(true);B.seed(777);
const seats=[...w.document.querySelectorAll('#l-seats .sc')];
[2,3,4].forEach((k,i)=>{seats[k-1].querySelector('.botrow button[data-bot="'+['normal','hard','hard'][i]+'"]').click()});
for(let i=0;i<4;i++)w.document.querySelectorAll('#lobby .rdy').forEach(b=>{if(!b.hidden&&!b.disabled&&b.getAttribute('aria-pressed')!=='true')b.click()});await sleep(20);
$('l-start').click();await sleep(30);const isk=w.document.querySelector('#intro .iskip');if(isk)isk.click();await sleep(30);
const G=()=>D().G,cells=D().cells;
G().bot[1]='easy';B.reset();w.RealmSim().quiet(true);
ok(w.RealmSim().actSeats().length===4&&Object.keys(G().bot).length===4,'four bots, nobody else');
let last='',stale=0,maxStale=0,i=0;
for(;i<6000&&G().turn<=10&&!(G().win&&G().win.over);i++){
  B.tick();
  const key=G().turn+'|'+G().ph+'|'+(G().ms||'')+'|'+(G().cs||'');
  if(key===last)stale++;else{stale=0;last=key}
  maxStale=Math.max(maxStale,stale);
  if(stale>150){console.log('stuck at',key,JSON.stringify(G().amokQ),JSON.stringify((G().battles||[]).filter(b=>!b.done).map(b=>[b.at,b.round,!!b.pk,!!b.rs])),JSON.stringify(G().rwin));break}
}
ok(G().turn>=8||(G().win&&G().win.over),'game progressed to turn '+G().turn+(G().win&&G().win.over?' (over)':'')+' in '+i+' ticks, longest wait '+maxStale);
ok(maxStale<=150,'no stuck phase');
ok(G().units.every(u=>Number.isFinite(u.hp)&&Number.isFinite(u.at)),'unit numbers sane');
ok([1,2,3,4].every(k=>Number.isFinite(G().gold[k])&&G().gold[k]>=0),'gold sane '+JSON.stringify(G().gold.slice(1,5)));
const own=k=>cells.filter(c=>c.owner===k).length,uc=k=>G().units.filter(u=>u.owner===k&&!u.dead).length;
console.log('INFO lands',[1,2,3,4].map(own),'units',[1,2,3,4].map(uc));
ok(cells.filter(c=>c.owner>=1&&c.owner<=4).length>16,'kingdoms hold land');
ok([1,2,3,4].reduce((a,k)=>a+((G().cards.disc[k]||[]).length),0)>0,'bots played or discarded cards ('+[1,2,3,4].map(k=>(G().cards.disc[k]||[]).length)+')');
const mem=B.mem();ok(Object.keys(mem).every(k=>mem[k].fail<=6),'no bot kept failing');
}catch(e){fails++;console.log('ERR',e.stack)}
console.log(fails?'FAILED '+fails:'ALL OK');process.exit(fails?1:0)},300);
