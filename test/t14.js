const {JSDOM}=require('jsdom');const fs=require('fs');
let h=fs.readFileSync('build/realm-map.html','utf8');
const d3=fs.readFileSync('node_modules/d3/dist/d3.min.js','utf8');
h=h.replace(/<script src="https:\/\/cdnjs[^>]*><\/script>/,()=>'<script>'+d3+'</script>');
let peers=[];
const w=new JSDOM(h,{runScripts:'dangerously',url:'http://localhost/',pretendToBeVisual:true,beforeParse(win){win.confirm=()=>true;
win.Peer=function(id){const ev={};this.ev=ev;this.id=id;this.on=(e,f)=>{ev[e]=f};this.destroy=()=>{};peers.push(this);setTimeout(()=>ev.open&&ev.open(id),5)}}}).window;
let fails=0;const ok=(c,m)=>{if(!c){fails++;console.log('FAIL',m)}else console.log('ok',m)};
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const $=i=>w.document.getElementById(i),fire=(el,t)=>el.dispatchEvent(new w.Event(t,{bubbles:true}));
setTimeout(async()=>{try{
ok(!$('menu').hidden&&$('lobby').hidden,'menu shown first');
// local lobby
$('m-local').click();await sleep(20);
ok($('menu').hidden&&!$('lobby').hidden,'lobby shown');
const seats=[...w.document.querySelectorAll('#l-seats .sc')];ok(seats.length===4,'4 seat cards');
const kn=seats[0].querySelector('input'),sw=seats[0].querySelectorAll('.swr button'),sel=seats[0].querySelector('select');
ok(sel.options.length>5,'decks listed '+sel.options.length);
kn.value='Dawnlands <b>';fire(kn,'change');
ok(w.RealmDebug().NET.lobby.cfg[1].kn==='Dawnlands b','name sanitised');
ok(sw.length===10,'9 swatches, one per deck colour');sw[0].click();
ok(w.RealmDebug().NET.lobby.cfg[1].col===3,'taken colour rejected');
ok(sw[0].disabled,'taken swatch disabled');
sw[1].click();ok(w.RealmDebug().NET.lobby.cfg[1].col===1,'colour changed to Greed gold');ok(w.document.querySelectorAll('#l-prev path').length>50&&w.document.querySelectorAll('#l-prev circle').length>=4,'preview drawn');
sel.value=sel.options[2].value;fire(sel,'change');const dk1=sel.value;
for(let i=0;i<4;i++)w.document.querySelectorAll('#lobby .rdy').forEach(b=>{if(!b.hidden&&b.getAttribute('aria-pressed')!=='true')b.click()});await sleep(20);
$('l-start').click();await sleep(20);const isk=w.document.querySelector('#intro .iskip');if(isk)isk.click();await sleep(20);
ok($('lobby').hidden&&$('menu').hidden,'game shown');
const D=w.RealmDebug();
ok(w.getComputedStyle(w.document.documentElement).getPropertyValue('--c1')==='#ddbe42'||w.document.documentElement.style.getPropertyValue('--c1')==='#ddbe42','css colour var set');
ok(D.G.cards.deck[1]===dk1,'deck applied');
ok(w.document.body.textContent.includes('Dawnlands'),'new name shown, old gone');
// host flow with fake guest
w.location.hash='';
}catch(e){fails++;console.log('ERR',e.stack)}
// second window: host
const w2=new JSDOM(h,{runScripts:'dangerously',url:'http://localhost/',pretendToBeVisual:true,beforeParse(win){win.confirm=()=>true;
win.Peer=function(id){const ev={};this.ev=ev;this.id=id;this.on=(e,f)=>{ev[e]=f};this.destroy=()=>{};peers.push(this);setTimeout(()=>ev.open&&ev.open(id),5)}}}).window;
await sleep(300);
const $2=i=>w2.document.getElementById(i);
try{
$2('m-name').value='Hosty';$2('m-host').click();await sleep(50);
ok(!$2('lobby').hidden,'host in lobby');ok($2('l-code').textContent.length>=4,'code shown '+$2('l-code').textContent);
const hp=peers[peers.length-1];
// fake guest connect
const sent=[],cev={};const conn={open:true,on:(e,f)=>{cev[e]=f},send:m=>sent.push(m),close(){}};
hp.ev.connection(conn);cev.open();await sleep(10);
ok(sent[0]&&sent[0].t==='welcome'&&sent[0].st.lobby,'welcome includes lobby');
cev.data({t:'hello',name:'Gus'});await sleep(10);
ok($2('l-start').disabled,'start blocked until guest ready');
cev.data({t:'cfg',p:{kn:'Gus Realm',col:4,rd:true}});await sleep(10);
const last=sent[sent.length-1];
ok(last.t==='state'&&last.st.lobby.cfg[2].kn==='Gus Realm'&&last.st.lobby.cfg[2].col===4,'guest cfg broadcast');
cev.data({t:'cfg',p:{col:3}});ok(sent[sent.length-1].t==='reject','colour conflict rejected');
w2.document.querySelectorAll('#lobby .rdy').forEach(b=>{if(!b.hidden&&b.getAttribute('aria-pressed')!=='true')b.click()});await sleep(20);ok(!$2('l-start').disabled,'start enabled after ready');
$2('l-start').click();await sleep(20);
const fin=sent[sent.length-1];
ok(fin.st.lobby===null&&fin.st.fac[2].n==='Gus Realm'&&fin.st.fac[2].ci===4,'start broadcast has fac, no lobby');
ok($2('lobby').hidden,'host sees game');
}catch(e){fails++;console.log('ERR2',e.stack)}
console.log('fails',fails);process.exit(0)},400)
