// Request CX: five new map styles (Twin continents, Spine, Ring of isles, Fjords, Mirror)
const {JSDOM}=require('jsdom');
let h=require('./lib').html(process.argv[2]);
let fails=0;const ok=(c,m)=>{if(!c){fails++;console.log('FAIL',m)}else console.log('ok',m)};
(async()=>{try{const w=new JSDOM(h,{runScripts:'dangerously',url:'http://localhost/',pretendToBeVisual:true}).window;await new Promise(r=>setTimeout(r,150));
w.document.getElementById('m-sand').click();w.RealmSim().quiet&&w.RealmSim().quiet(true);
const MS=w.RealmMapStyles,ST=['twin','spine','cring','fjord','mirror'],CH={twin:'t',spine:'s',cring:'o',fjord:'f',mirror:'m'};
const bad=[];let n=0;
for(const t of ST)for(const [z,np] of [['s',2],['s',4],['m',3],['m',6],['l',4],['l',8]])for(const sd of [5,77,901]){
  n++;const r=MS.build(t,z,np,sd);
  if(r.type!==t)bad.push(t+' type '+r.type);
  if(r.caps.length!==np)bad.push(t+z+np+' caps '+r.caps.length);
  if(Object.values(r.own).some(v=>v<3))bad.push(t+z+np+' tiny homeland '+JSON.stringify(r.own));
  if(!r.code.startsWith(CH[t]))bad.push(t+' code '+r.code);
  if(r.land<np*4)bad.push(t+z+np+' little land');
  if(t==='cring'&&r.dungeons&&r.dungeonsCentre!==r.dungeons)bad.push(t+z+np+' dungeon outside the centre island');
}
ok(!bad.length,n+' maps build: types, capitals, homelands, codes, centre-island dungeons'+(bad.length?' :: '+bad.slice(0,6).join(' | '):''));
// connected land for the single-land styles
const conn=[];for(const t of ['twin','spine','fjord','mirror'])for(const [z,np] of [['m',4],['l',6]])for(const sd of [5,77,901]){const r=MS.build(t,z,np,sd);if(r.comps[0]<r.land*0.8)conn.push(t+z+sd+' '+r.comps.join(','))}
ok(!conn.length,'one big land (at least 80%) for twin, spine, fjords and mirror'+(conn.length?' :: '+conn.join(' | '):''));
// ring of isles: a big centre plus one island per kingdom
const isl=[];for(const [z,np] of [['m',4],['l',4],['l',8]])for(const sd of [5,77,901]){const r=MS.build('cring',z,np,sd);if(r.comps.length<np+1)isl.push(z+np+sd+' '+r.comps.join(','))}
ok(!isl.length,'ring of isles has a centre island and an island for every kingdom'+(isl.length?' :: '+isl.join(' | '):''));
// ring of isles: every home island is exactly one homeland big (no space left over, none missing)
const hs=[];for(const [z,np] of [['s',2],['s',4],['m',2],['m',4],['m',6],['l',4],['l',8]])for(const sd of [5,77,901,4242]){const r=MS.build('cring',z,np,sd);const hn=Math.max(5,Math.round((z==='s'?6:z==='l'?12:10)*Math.min(1,4/np)));
  r.isles.forEach(i=>{if(i.size!==hn||i.owned!==hn)hs.push(z+np+'/'+sd+' size '+i.size+' owned '+i.owned+' want '+hn)});
  if(r.dungeons&&r.dungeonsCentre!==r.dungeons)hs.push('dungeon off the centre '+z+np+sd)}
ok(!hs.length,'ring of isles: every home island is exactly homeland-sized'+(hs.length?' :: '+hs.slice(0,6).join(' | '):''));
// seeds that gave fewer islands than kingdoms used to freeze the game
const fz=[];for(const [z,np,sd] of [['s',4,9],['s',4,20],['s',4,32],['s',4,100030],['m',6,13]]){const r=MS.build('cring',z,np,sd);if(r.caps.length!==np)fz.push(z+np+sd)}
ok(!fz.length,'ring of isles: a map with too few islands is made again'+fz.join(' '));
// mirror: capitals sit at mirrored places
const mr=[];for(const [z,np] of [['m',2],['m',4],['l',4]])for(const sd of [5,77,901]){const r=MS.build('mirror',z,np,sd);const cp=r.capPos;const cell=r.W/17;
  const m1=cp.every(p=>cp.some(q=>Math.hypot(q[0]-(r.W-p[0]),q[1]-p[1])<cell*1.6));
  if(!m1)mr.push(z+np+sd);
  if(np===4&&!cp.every(p=>cp.some(q=>Math.hypot(q[0]-p[0],q[1]-(r.H-p[1]))<cell*1.6)))mr.push('v'+z+np+sd)}
ok(!mr.length,'mirror: capitals are mirrored left to right (and top to bottom for 3+ kingdoms)'+(mr.length?' :: '+mr.join(' '):''));
// map codes round-trip
let rt=true;for(const t of ST){const r=MS.build(t,'m',4,1234);const m=/^[a-z]/.exec(r.code);if(!m||m[0]!==CH[t])rt=false}
ok(rt,'map codes start with each style letter');
// the lobby menu lists the new styles, shows a one-line note, and loads a pasted map code
const w2=new JSDOM(h,{runScripts:'dangerously',url:'http://localhost/',pretendToBeVisual:true}).window;await new Promise(r=>setTimeout(r,250));
const $=i=>w2.document.getElementById(i);$('m-local').click();
const opts=[...$('l-mtype').options].map(o=>o.value);
ok(ST.every(t=>opts.indexOf(t)>=0),'menu lists Twin continents, Spine, Ring of isles, Fjords and Mirror: '+opts.join(','));
let hints=[];for(const t of ST){$('l-mtype').value=t;$('l-mtype').dispatchEvent(new w2.Event('change'));
  const hint=($('l-mhint')||{}).textContent||'';hints.push(hint);
  ok(w2.RealmDebug().NET.lobby.mt===t&&hint.length>10&&/\.$/.test(hint),t+' picked: note "'+hint+'"');
  ok($('l-prev').children.length>0,t+' preview is drawn');}
ok(new Set(hints).size===5,'every style has its own note');
$('l-mcode').value='f1a2b3';$('l-mload').click();
ok(w2.RealmDebug().NET.lobby.mt==='fjord','a pasted code starting with f loads a Fjords map');
$('l-mtype').value='random';$('l-mtype').dispatchEvent(new w2.Event('change'));
ok(($('l-mhint')||{}).textContent==='','Random shows no note');
}catch(e){fails++;console.log('ERR',e.stack)}
console.log(fails?'FAILS '+fails:'ALL OK');process.exit(fails?1:0)})();
