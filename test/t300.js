// Corruption: whole games that play themselves (bots in every seat). No stuck turn, no error, nobody on the god's side with broken numbers, and it ends.
const {JSDOM}=require('jsdom');const h=require('./lib').html(process.argv[2]);const sleep=ms=>new Promise(r=>setTimeout(r,ms));
let fails=0;const ok=(c,m)=>{if(!c){fails++;console.log('FAIL',m)}else console.log('ok',m)};
(async()=>{for(const [N,MT] of [[1,12],[2,8],[4,5]]){const errs=[];const w=new JSDOM(h,{runScripts:'dangerously',url:'http://localhost/',pretendToBeVisual:true,beforeParse(w){w.console.error=(...a)=>errs.push(a.map(x=>x&&x.stack||x).join(' ').slice(0,400))}}).window;await sleep(120);
 w.__CRPOP=1;w.document.getElementById('m-local').click();w.document.querySelector('.crpb.cr').click();await sleep(20);const D=()=>w.RealmDebug(),G=()=>D().G,L=D().NET.lobby;
 for(let k=1;k<=8;k++){L.cfg[k].off=k>N;L.cfg[k].dk=['','stone','greed','momentum','nature'][k]||''}D().perform({a:'newmap'});for(let k=1;k<=N;k++)L.cfg[k].rd=true;w.document.getElementById('l-start').click();await sleep(40);
 G().bot={};for(let k=1;k<=N;k++)G().bot[k]='hard';const B=w.RealmBot;B.reset();B.seed(N);B.debug(true);w.RealmSim().quiet(true);
 let last='',stale=0,stuck='';for(let i=0;i<20000&&G().turn<=MT&&!G().win.over;i++){B.tick();const g=G(),key=[g.turn,g.ph,g.ms,g.cs].join('|');if(key===last)stale++;else{stale=0;last=key}if(stale>250){stuck=key;break}}
 ok(!stuck,N+' players: no stuck turn '+stuck);ok(G().win.over?G().win.over.kind==='cr':G().turn>MT,N+' players: turn '+G().turn+' '+JSON.stringify(G().win.over||'')) ;
 ok(G().units.every(u=>Number.isFinite(u.hp)&&Number.isFinite(u.at)&&D().cells[u.at]),N+' players: every unit is whole');ok(!errs.length,N+' players: no errors '+errs.slice(0,2).join(' | '));w.close()}
console.log(fails?'FAILED '+fails:'ALL PASS');process.exit(fails?1:0)})();
