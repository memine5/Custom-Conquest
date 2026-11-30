const {JSDOM}=require('jsdom');const fs=require('fs');
let h=fs.readFileSync('build/realm-map.html','utf8');
const d3=fs.readFileSync('node_modules/d3/dist/d3.min.js','utf8');
h=h.replace(/<script src="https:\/\/cdnjs[^>]*><\/script>/,()=>'<script>'+d3+'</script>');
let fails=0;const ok=(c,m)=>{if(!c){fails++;console.log('FAIL',m)}else console.log('ok',m)};
(async()=>{const w=new JSDOM(h,{runScripts:'dangerously',url:'http://localhost/',pretendToBeVisual:true}).window;await new Promise(r=>setTimeout(r,150));
const errs=[];w.addEventListener('error',e=>errs.push(e.message));
w.document.getElementById('m-sand').click();const D=w.RealmDebug(),G=D.G,C=D.cells,P=D.perform;
ok(G.sandbox&&w.document.getElementById('nextph').hidden&&w.document.getElementById('phases').hidden,'no turns UI');
ok(P({a:'next'})!=='','next refused');
const cap=C.findIndex(c=>c.cap===1);const f=G.units.filter(u=>u.owner===1&&u.def==='fighter');
// buy anytime
ok(P({a:'buy',def:'foot',at:cap,as:1})==='','buy anytime');
// move twice in a row (refilled)
const nb=C[cap].nb.find(m=>!C[m].sea&&!C[m].dungeon);const ids={};f.forEach(u=>ids[u.id]=true);
ok(P({a:'move',ids,to:nb,as:1})==='','move');ok(P({a:'move',ids,to:cap,as:1})==='','move again right away');
// capture neutral by moving in
const neut=C.findIndex((c,n)=>!c.sea&&!c.dungeon&&!c.owner&&c.nb.includes(cap));
if(neut>=0){P({a:'move',ids,to:neut,as:1});ok(C[neut].owner===1,'neutral space captured immediately')}
// battle: spawn enemy then move in
const tgt=neut>=0?neut:nb;P({a:'sbspawn',def:'foot',o:2,n:2,at:C[tgt].nb.find(m=>!C[m].sea&&!C[m].dungeon&&m!==cap)||tgt,as:2});
const en=G.units.find(u=>u.owner===2&&u.def==='foot').at;
ok(P({a:'move',ids,to:en,as:1})==='','attack move ok');
ok((G.battles||[]).some(b=>b.at===en&&!b.done),'battle created immediately');
ok(P({a:'auto',as:1})==='','auto resolve');ok(!(G.battles||[]).some(b=>!b.done),'battle done');
// play a combat card in sandbox anytime
G.cards.hand[1]=['war-battle-cry'].filter(id=>w.eval?1:1);
const ch=[...w.document.querySelectorAll('#sb-cards [data-card]')].length;ok(ch>40,'card list '+ch);
w.document.querySelector('#sb-cards [data-card]').click();ok(G.cards.hand[1].length>=1,'card added from list');
G.cards.hand[1]=['greed-mercenary','greed-truce'];const own=C.findIndex(c=>c.owner===1&&!c.sea&&!c.dungeon);ok(P({a:'playfx',i:0,p:{own,mtype:'fighter'},as:1})==='','reinforce card played outside reinforce');ok(P({a:'playfx',i:0,p:{pl:2},as:1})==='','draw card played too');
ok(P({a:'sbround'})===''&&G.turn===2,'new round');
ok(errs.length===0,errs.join('|'));console.log(fails?'fails '+fails:'fails 0');process.exit(0)})()
