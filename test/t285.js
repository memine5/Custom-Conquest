// Request IY: the browser save keeps the map itself and the kingdom colours. A page that starts from it shows exactly the same game.
const {JSDOM,VirtualConsole}=require('jsdom');
const h=require('./lib').html(process.argv[2]);
let fails=0;const ok=(c,m)=>{if(!c){fails++;console.log('FAIL',m)}else console.log('ok',m)};
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const page=async(save,full)=>{const w=new JSDOM(h,{virtualConsole:new VirtualConsole(),runScripts:'dangerously',url:'http://localhost/',pretendToBeVisual:true,beforeParse(win){win.confirm=()=>true;
  if(save)win.localStorage.setItem('realm-map20',save)}}).window;await sleep(60);return w};
const look=w=>{const D=w.RealmDebug(),st=w.document.documentElement.style,o={};
  o.map=D.cells.map(c=>[c.sea?1:0,c.p.map(Math.round),c.t,c.cap||0,c.dungeon?1:0,c.lair===undefined?'':c.lair,c.name,c.nb].join('/')).join();
  o.owners=D.cells.map(c=>c.owner||0).join('');o.castles=D.G.units.filter(u=>u.def==='castle').map(u=>u.owner+'@'+u.at).join();
  o.colours=[1,2,3,4,5,6,7,8].map(k=>D.G.off[k]?'':st.getPropertyValue('--c'+k)).join();
  o.names=[...w.document.querySelectorAll('#pick button[data-f]')].map(b=>b.textContent).join();
  o.caps=D.cells.map((c,i)=>c.cap?c.cap+'@'+i:'').filter(Boolean).join();return o};
const same=(a,b,m)=>{const d=Object.keys(a).filter(k=>a[k]!==b[k]);ok(!d.length,m+(d.length?' different: '+d.map(k=>k+' '+a[k].slice(0,80)+' -> '+b[k].slice(0,80)).join('; '):''))};
(async()=>{try{
let most=0;
for(const [mt,n,boss] of [['continent',2],['continent',5],['arch',3],['isle',4],['ring',8],['cring',4],['mirror',3],['continent',4,true],['arch',5,true]]){
  const w=await page(),D=()=>w.RealmDebug();w.document.getElementById('m-local').click();await sleep(20);
  const L=D().NET.lobby;L.mt=mt;L.ms=n>6?'l':n>4?'m':'m';
  for(let k=1;k<=8;k++){L.cfg[k].off=k>n;L.cfg[k].rd=true}
  L.cfg[1].col=11;L.cfg[2].kn='Second';if(boss)L.set.bosses=true;
  D().perform({a:'newmap'});for(let k=1;k<=n;k++)L.cfg[k].rd=true;
  w.document.getElementById('l-start').click();await sleep(30);
  const G=D().G;ok(G&&!D().NET.lobby&&(!boss||!!G.bs),mt+' '+n+(boss?' with bosses':'')+' started');
  D().perform({a:'ready',as:1});
  const a=look(w);ok(a.caps.split(',').length===n,'  '+n+' capitals');
  w.RealmPerfStart.now();const s=w.localStorage.getItem('realm-map20');most=Math.max(most,s.length);
  const v=await page(s);same(a,look(v),'  same game after starting from the save');
  v.document.getElementById('m-cont').click();await sleep(20);same(a,look(v),'  and after Continue');
  // saving again from there and starting once more
  v.RealmDebug().perform({a:'ready',as:1});const b=look(v),s2=v.localStorage.getItem('realm-map20');
  const x=await page(s2);same(b,look(x),'  and a second time');
  if(mt==='mirror'){
    // the decks in another order: a colour follows its deck, not its number
    const j=JSON.parse(s);j.f.forEach(f=>{if(f)f.ci=0});const y=await page(JSON.stringify(j));same(a,look(y),'  colours follow the deck');
    y.close()}
  [w,v,x].forEach(q=>q.close());
}
ok(most<2e6,'the largest save is '+Math.round(most/1024)+' KB (a browser keeps about 5000 KB)');
// no room left: said once in the log, the game goes on
const w=await page();w.document.getElementById('m-local').click();await sleep(20);
const L=w.RealmDebug().NET.lobby;for(let k=1;k<=8;k++)L.cfg[k].rd=true;w.document.getElementById('l-start').click();await sleep(30);
w.Storage.prototype.setItem=()=>{throw new Error('full')};
for(let i=0;i<3;i++)w.RealmDebug().perform({a:'ready',as:1});
w.document.querySelectorAll('script').forEach(e=>e.remove());const t=w.document.body.textContent.split('no room left to save').length-1;ok(t===1,'full storage is said once ('+t+')');
}catch(e){fails++;console.log('FAIL',e.stack)}
console.log(fails?fails+' FAILS':'ALL PASS');process.exit(fails?1:0)})();
