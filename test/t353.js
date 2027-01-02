// Request KY: the opening overview: one card per kingdom, its deck, bots, who you are, the rules, the page during the game, the Waking God, nothing under fog
const {JSDOM}=require('jsdom');
const h=require('./lib').html(process.argv[2]);
let fails=0;const ok=(c,m)=>{if(!c){fails++;console.log('FAIL',m)}else console.log('ok',m)};
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const start=async(n,o)=>{const w=new JSDOM(h,{runScripts:'dangerously',url:'http://localhost/',pretendToBeVisual:true}).window;await sleep(150);
const errs=[];w.addEventListener('error',e=>errs.push(e.message));w.__CRPOP=1;w.document.getElementById('m-local').click();await sleep(30);w.document.querySelector('.crpb.'+(o.cr?'cr':'classic')).click();await sleep(40);
const D=w.RealmDebug(),L=D.NET.lobby;L.ms=n>6?'l':'m';
for(let k=1;k<=8;k++){L.cfg[k].off=k>n;L.cfg[k].dk=(o.dk&&o.dk[k-1])||'none'}
Object.assign(L.set,o.set||{});D.perform({a:'newmap'});for(let k=1;k<=n;k++)L.cfg[k].rd=true;if(o.bots)for(let k=2;k<=n;k++)L.cfg[k].bot=o.bots;
w.document.getElementById('l-start').click();await sleep(250);return {w,errs,q:s=>[...w.document.querySelectorAll('#intro '+s)],G:()=>w.RealmDebug().G,D}};
(async()=>{
const ids=['stone','sleet','smoke','spark','nature','undead','stars','forge','illusion','fate','momentum','blood','greed','beast','chord','eclipse','arcana','oath','pact'];
let g=await start(8,{dk:['beast','sleet','none','chaos','oath','pact','fate','blood'],set:{fog:true,w_dom:true}});
ok(g.q('.ikc').length===8,'eight kingdoms, eight cards');ok(ids.every(i=>g.w.RealmOverview.line[i]),'every deck has its short line');
const t=g.q('.ikc').map(e=>e.textContent);ok(/Beast/.test(t[0])&&/No deck/.test(t[2])&&/Chaos/.test(t[3]),'deck names');
ok(g.q('.ikyou').length===0,'kingdoms that share a screen: no ribbon');
ok(g.q('.iw').length===3&&/60%/.test(g.q('.iwin')[0].textContent)&&g.q('.iw svg').length===3,'three ways to win, each with a picture');
ok(/Fog of war/.test(g.q('.irg')[0].textContent)&&/Fighter/.test(g.q('.irg')[0].textContent)&&/20 gold/.test(g.q('.irg')[0].textContent),'modifiers, army and gold');
ok(!g.q('.iknow').length,'no numbers at the start');
g.q('')[0];g.w.document.getElementById('intro').click();ok(!g.q('.ovwait').length&&!g.w.document.querySelector('#intro.ovrun'),'a click shows everything');
const d=g.q('.ikd')[0];d.dispatchEvent(new g.w.Event('focus'));ok(!g.q('.ovtip')[0].hidden&&g.q('.ovtip')[0].textContent.length>40,'the long text of the deck on hover or tap');
g.q('.igo')[0].click();await sleep(600);ok(!g.w.document.getElementById('intro')&&g.w.RealmOverview.st()===null,'closed, nothing stays');
g.w.document.getElementById('ovbtn').click();await sleep(60);
const a=g.q('.iknow').map(e=>e.textContent);ok(a.length===8&&a.every(x=>/\d+ space/.test(x))&&!a.some(x=>/castle/.test(x)),'during the game: spaces; under fog no castles ('+a[1]+')');
ok(/Turn 1/.test(g.q('.sub')[0].textContent)&&!g.q('.ovwait').length,'the turn, no entrance');
g.w.document.dispatchEvent(new g.w.KeyboardEvent('keydown',{key:'Escape'}));await sleep(600);ok(!g.w.document.getElementById('intro'),'Esc closes');
ok(!g.errs.length,'no errors '+g.errs.slice(0,2));g.w.close();
g=await start(3,{bots:'hard'});ok(g.q('.ikyou').length===1&&g.q('.ikc')[0].contains(g.q('.ikyou')[0]),'alone against bots: You');
ok(/Bot · Hard/.test(g.q('.ikc')[2].textContent),'bot level');g.q('.iskip')[0].click();await sleep(600);
g.w.document.getElementById('ovbtn').click();await sleep(60);ok(/1 castle/.test(g.q('.iknow')[0].textContent),'castles without fog');g.w.close();
g=await start(2,{cr:1});ok(g.G().cr&&/Waking God/.test(g.q('.iwin')[0].textContent)&&/half of your capitals/.test(g.q('.iwin')[0].textContent),'against the god: what wins and what loses');g.w.close();
console.log(fails?'FAILED '+fails:'ALL OK');process.exit(fails?1:0)})();
