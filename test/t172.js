// Request CL: glossary categories, card popup row, mutual victory, Salt/Smoke decorations, a lock-in sound per deck.
const {JSDOM}=require('jsdom');
let h=require('./lib').html(process.argv[2]);
let fails=0;const ok=(c,m)=>{if(!c){fails++;console.log('FAIL',m)}else console.log('ok',m)};
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{const w=new JSDOM(h,{runScripts:'dangerously',url:'http://localhost/',pretendToBeVisual:true}).window;await sleep(250);
const errs=[];w.addEventListener('error',e=>errs.push(e.message));
w.Element.prototype.animate=function(){return {cancel(){},finished:Promise.resolve(),onfinish:null}};
w.Element.prototype.getAnimations=function(){return []};
let nodes=0;const par=()=>({value:0,setValueAtTime(){},exponentialRampToValueAtTime(){},linearRampToValueAtTime(){},cancelScheduledValues(){}});
const node=()=>({connect(){},start(){nodes++},stop(){},frequency:par(),gain:par(),Q:par(),threshold:par(),knee:par(),ratio:par(),attack:par(),release:par(),buffer:null,type:'',curve:null});
w.AudioContext=function(){this.currentTime=0;this.sampleRate=8000;this.state='running';this.destination={};this.createGain=node;this.createOscillator=node;this.createBufferSource=node;this.createBiquadFilter=node;this.createDynamicsCompressor=node;this.createConvolver=node;this.createWaveShaper=node;this.createDelay=node;this.createBuffer=()=>({getChannelData:()=>new Float32Array(64)});this.resume=()=>Promise.resolve()};
const d=w.document,CL=w.RealmCL;
ok(!!CL,'test hooks exist');
// ---- 1. glossary
d.getElementById('m-codex').click();await sleep(50);
const gt=[...d.querySelectorAll('[data-cx]')].find(b=>b.dataset.cx==='gl');
ok(!!gt,'glossary tab exists');gt&&gt.click();await sleep(80);
const heads=[...d.querySelectorAll('#hp-body .hpcat')].map(e=>e.textContent.replace(/ \(\d+\)$/,''));
ok(heads.join('|')==='Game terms|Status effects|Game modes|Card badges|Card terms|Unit keywords','sections in order: '+heads.join('|'));
const chips=[...d.querySelectorAll('#hp-body .hpchip')];
ok(chips.length===7&&chips[0].textContent==='All','chips: '+chips.map(c=>c.textContent).join(','));
chips.find(c=>c.textContent==='Card badges').click();await sleep(30);
ok([...d.querySelectorAll('#hp-body .hpcat')].length===1&&d.querySelector('#hp-body .hpcat').textContent.startsWith('Card badges'),'a chip shows only its category');
const terms=[...d.querySelectorAll('#hp-body .hpth b')].map(e=>e.textContent.replace(/^[^A-Za-z0-9]+/,''));
ok(terms.length>3&&terms.every((t,i)=>i===0||terms[i-1].localeCompare(t)<=0),'terms are A-Z inside a category');
console.log('badge terms:',JSON.stringify(terms));
// ---- 2. popup row
d.getElementById('m-sand').click();await sleep(100);
const D=w.RealmDebug(),G=D.G;
let cards=[];try{cards=w.RealmCards.get().cards.slice(0,8)}catch(e){}
ok(cards.length>3,'cards available: '+cards.length);
const mkpop=(i,cid)=>CL.queue().push({k:1,cid:cid,t:'t'+i});
const cid=cards.length?cards[0].id:null;
if(cid){
 mkpop(1,cid);CL.showCardPop();
 ok(CL.show().length===1&&d.querySelectorAll('#cpstack .cpopc').length===1,'one card: one popup in the row');
 mkpop(2,cid);CL.showCardPop();
 ok(CL.show().length===2&&d.querySelectorAll('#cpstack .cpopc').length===2,'two cards: both in the row (older one slides aside)');
 ok(d.getElementById('cpstack').style.getPropertyValue('--cpn')==='2','row width var follows the count');
 mkpop(3,cid);mkpop(4,cid);mkpop(5,cid);CL.showCardPop();
 ok(CL.show().length===CL.max()&&CL.queue().length===1,'at most '+CL.max()+' at once, the fifth waits ('+CL.show().length+'/'+CL.queue().length+')');
 CL.dismiss(CL.show()[0]);await sleep(900);
 ok(CL.show().length===CL.max()&&CL.queue().length===0,'a free place shows the waiting card');
 ok(!d.querySelector('.cpopc[data-slot]'),'no per-player slot any more');
 CL.show().slice().forEach(c=>CL.dismiss(c));await sleep(1200);
 ok(CL.show().length===0&&d.querySelectorAll('#cpstack .cpopc').length===0,'all gone after dismissing');
}
// ---- 2b. draw and discard layers follow a moving card popup
{const ov=d.createElement('div');d.body.appendChild(ov);let rx=100,ry=50;ov.getBoundingClientRect=()=>({left:rx,top:ry,right:rx+200,bottom:ry+300,width:200,height:300});
 const L=d.createElement('div');d.body.appendChild(L);CL.follow(L,[0,0],2000,ov);
 await sleep(60);rx=160;ry=44;await sleep(80);
 ok(/translate\(60(\.0)?px,\s*-6(\.0)?px\)/.test(L.style.transform),'a draw layer moves with its popup: '+L.style.transform);
 const root=d.getElementById('fxroot')||d.body;const c=d.createElement('div');c.textContent='x';
 const before=d.querySelectorAll('.dfx').length;
 CL.dcPlay({c:c,r:{left:300,top:40,width:200,height:300},lift:0,dk:'',fol:ov});
 const dl=[...d.querySelectorAll('.dfx')].pop();
 await sleep(40);const l0=parseFloat(dl.style.left);rx+=40;await sleep(80);
 ok(dl&&Math.abs(parseFloat(dl.style.left)-l0-40)<1,'a discard layer moves with its popup ('+l0+' to '+(dl&&dl.style.left)+')');
 ov.remove();L.remove();}
// ---- 3. mutual victory
G.sandbox=false;G.win=G.win||{m:{cap:true},over:null};G.win.over=null;G.ally=[];
const seats=w.RealmSim?null:null;
ok(CL.allAllied()===false,'no alliances: not mutual');
const act=[1,2,3].filter(k=>!(G.off&&G.off[k]));
// switch on three seats
G.off=G.off||{};[1,2,3].forEach(k=>G.off[k]=false);[4,5,6,7,8].forEach(k=>G.off[k]=true);
G.ally=[[1,2],[2,3]];ok(CL.allAllied()===false,'1-2 and 2-3 allied but not 1-3: not mutual');
G.ally=[[1,2],[2,3],[1,3]];ok(CL.allAllied()===true,'everyone allied with everyone: mutual');
CL.allyWinCheck();
ok(G.win.over&&G.win.over.kind==='ally'&&!G.win.over.w,'the game ends with no single winner (kind ally)');
G.win.over=null;G.off[3]=true;G.ally=[[1,2]];ok(CL.allAllied()===true,'a seat that left does not count');
G.off[3]=false;G.ally=[[1,2],[2,3],[1,3]];
// ---- 4. decorations
const mkD=()=>({dk:'',lt:'',st:'',sl:'',ex:'',fl:'',tk:'',bn:'',x:[]});
let seed=1;const rnd=()=>{seed=(seed*16807)%2147483647;return seed/2147483647};
const all=(ty,n)=>{const o=mkD();for(let i=0;i<n;i++)CL.glyph(o,ty,50,50,1,rnd);return o};
const cols=(o)=>new Set(o.x.map(q=>q.fill||q.stroke));
const bad=(o)=>o.x.some(q=>/NaN/.test(q.d))||/NaN/.test(o.dk+o.fl+o.st+o.ex);
const salt=all('frost',40),smk=all('haze',60),fate=all('fate',40);
ok(cols(salt).has('#0a1612')&&cols(salt).has('#8ff0d0')&&cols(salt).has('#05100c'),'Salt eyes use the card-effect colours');
ok(salt.x.some(q=>q.stroke==='#2a6a52')&&salt.x.some(q=>q.da),'Salt tentacles: dark-green body with a dashed pale highlight');
ok(!salt.bn&&!salt.tk,'Salt no longer uses the cream eye or the thin tentacle line');
ok(cols(smk).has('#c9d3e0')&&cols(smk).has('#d9b66a'),'Smoke draws daggers (blade + pommel)');
ok(smk.ex&&smk.fl&&smk.dk&&/#5a4630/.test([...cols(smk)].join()),'Smoke draws incense (burner, sticks, embers, puffs)');
ok(!smk.tk&&!smk.bn,'Smoke has no wisp line or eyes any more');
ok(cols(fate).has('rgba(255,0,200,.85)')&&cols(fate).has('rgba(0,255,255,.85)')&&cols(fate).has('rgba(255,255,255,.92)'),'Fate draws magenta, cyan and white glitch bars');
ok(!fate.lt&&!fate.bn,'Fate has no rune stones any more');
ok(cols(fate).has('#f7f7f7')&&cols(fate).has('#1a1a24'),'Fate draws dice (pale square + pip) as well as glitches');
const pips=new Set(fate.x.filter(q=>q.fill==='#1a1a24').map(q=>(q.d.match(/M/g)||[]).length));
ok([1,2,3,4,5,6].every(v=>pips.has(v))&&[...pips].every(v=>v>=1&&v<=6),'Fate dice show random faces: 1 to 6 pips all occur');
ok(smk.x.filter(q=>q.fill==='#c9d3e0').every(q=>(q.d.match(/L/g)||[]).length===3),'Smoke dagger blade is cut off flat at the ground (half buried, no point)');
ok(!bad(salt)&&!bad(smk)&&!bad(fate),'no NaN in any decoration path');
// ---- 5. lock-in sounds per deck
d.dispatchEvent(new w.Event('pointerdown'));w.document.dispatchEvent(new w.Event('pointerdown'));
const S=w.RealmSound;const run=(dk)=>{nodes=0;S.st.voice={};S.ui('lock',dk);return nodes};
const decks=['stone','spark','forge','nature','stars','momentum','blood','greed','fate','illusion','sleet','smoke','undead','beast','chord','eclipse','arcana','oath','pact'];
const sizes=decks.map(run);
ok(sizes.every(n=>n>0&&n<40),'every deck has a lock sound: '+sizes.join(','));
ok(Object.keys(CL.SNDLOCK).length===decks.length&&decks.every(k=>CL.SNDLOCK[k]),'one recipe per deck');
ok(new Set(sizes).size>=5,'the recipes differ ('+new Set(sizes).size+' different voice counts)');
ok(run('none')>0&&run(undefined)>0,'no deck falls back to the plain chord');
ok(run('chaos')>0,'Chaos plays one of the others');
// lock-in itself plays the plain chord for everyone; the lobby deck pick plays the deck recipe once
{const plain=run('none');ok(plain>0,'plain chord plays');
ok(run(undefined)===plain,'locking in (no deck) plays the plain chord');
const src=require('fs').readFileSync(require('path').join(__dirname,'../src/js/976-turn-hooks.js'),'utf8');
ok(/uiSound\(s\.ready\[k\] \? "lock" : "unlock"\)/.test(src),'lock-in hook passes no deck');
const m=require('fs').readFileSync(require('path').join(__dirname,'../src/js/930-deck-menu.js'),'utf8');
ok(/d\.id !== cur && sndOk\("turn"\)( && !hqPick\(d\.id\))?\) uiSound\("lock", d\.id\)/.test(m),'lobby deck pick plays the deck sound only for a different deck');}
ok(errs.length===0,'no page errors '+errs.slice(0,2));
console.log(fails?'FAILED':'PASS');process.exit(fails?1:0)})();
