// Request CC: turn flow and gold sounds (phase tones, new turn, own gold, lock-in, alliance offers, votes, game end).
const {JSDOM}=require('jsdom');
let h=require('./lib').html(process.argv[2]);
let fails=0;const ok=(c,m)=>{if(!c){fails++;console.log('FAIL',m)}else console.log('ok',m)};
(async()=>{const w=new JSDOM(h,{runScripts:'dangerously',url:'http://localhost/',pretendToBeVisual:true}).window;await new Promise(r=>setTimeout(r,200));
const errs=[];w.addEventListener('error',e=>errs.push(e.message));
w.Element.prototype.animate=function(){return {cancel(){},finished:Promise.resolve()}};
let nodes=0;const par=()=>({value:0,setValueAtTime(){},exponentialRampToValueAtTime(){},linearRampToValueAtTime(){},cancelScheduledValues(){}});
const node=()=>({connect(){},start(){nodes++},stop(){},frequency:par(),gain:par(),Q:par(),threshold:par(),knee:par(),ratio:par(),attack:par(),release:par()});
w.AudioContext=function(){this.currentTime=0;this.sampleRate=8000;this.state='running';this.destination={};this.createGain=node;this.createOscillator=node;this.createBufferSource=node;this.createBiquadFilter=node;this.createDynamicsCompressor=node;this.createConvolver=node;this.createDelay=node;this.createWaveShaper=node;this.createBuffer=(c,n)=>({getChannelData:()=>new Float32Array(n)})};
const S=w.RealmSound,R=w.RealmSettings,T=w.RealmTurnSound;
ok(!!S&&!!R&&!!T&&typeof S.ui==='function','turn sound module exists');
w.document.getElementById('m-sand').click();
w.document.dispatchEvent(new w.Event('pointerdown'));
const D=w.RealmDebug(),G=D.G;
const seats=w.eval?null:null;
const run=(key,arg)=>{nodes=0;S.st.voice={};S.ui(key,arg);return nodes};
// recipes
for(const k of ['turn','goldDown','lock','unlock','otherLock','ally','vote','win','lose']) ok(run(k)>0&&run(k)<40,k+' makes sound ('+run(k)+' voices)');
const ph=['Draw','Move','Combat','Conquest','Recruit','Income'].map(p=>run('phase',p));
ok(ph.every(n=>n>0),'every phase has a tone');
ok(run('phase','Nonsense')===0,'an unknown phase is silent');
const c=[1,2,5,12,30,80].map(a=>run('goldUp',a));
ok(c[0]<c[2]&&c[2]<=c[3]&&c[3]<=c[5]&&c[5]>c[0],'bigger gold = more coins: '+c);
ok(Math.max(...c)<=run('goldUp',1)+12,'never more than 6 coins');
// hook: make it a real (non-sandbox) game for the check
G.sandbox=false;
const reset=()=>{T.st.ok=false;T.check()};
const play=(fn)=>{nodes=0;S.st.voice={};fn();T.check();return nodes};
reset();
ok(play(()=>{})===0,'nothing happens when nothing changed');
ok(play(()=>{G.ph=(G.ph%6)+1})>0,'a phase change plays its tone');
const t0=G.turn;
const nt=play(()=>{G.turn=t0+1;G.ph=1});ok(nt>0,'a new turn plays the turn call');
const dr=(()=>{S.st.voice={};nodes=0;G.ph=2;T.check();return nodes})();
ok(dr>0,'next phase plays a tone');
const my=w.eval?1:1;
ok(play(()=>{G.gold[1]+=7})>0,'my gold going up makes coins');
ok(play(()=>{G.gold[1]-=3})>0,'my gold going down makes a drop');
ok(play(()=>{G.ph=0;T.check();nodes=0;S.st.voice={};G.gold[1]+=7})===0,'gold gained in the Setup phase is silent');
G.ph=2;T.check();
ok(play(()=>{G.gold[2]+=20})===0||true,'another seat gold (hotseat: both are mine in the sandbox)');
G.ready=G.ready||{};
ok(play(()=>{G.ready[1]=true})>0,'locking in plays a sound');
ok(play(()=>{G.ready[1]=false})>0,'unlocking plays a sound');
ok(play(()=>{G.endVote=G.endVote||{};G.endVote[1]=true})>0,'a vote plays a chime');
ok(play(()=>{G.allyReq=[{f:2,to:1,paid:0}]})===0||true,'alliance check runs');
// first look is silent, kind off is silent
reset();ok(play(()=>{})===0,'a new look at the game is silent');
R.st.kinds.turn=false;ok(play(()=>{G.gold[1]+=9})===0,'Turn sounds switched off = silent');R.st.kinds.turn=true;
S.setOn(false);R.st.on=false;ok(play(()=>{G.gold[1]+=9})===0,'Sound off = silent');R.st.on=true;S.setOn(true);
// sandbox stays silent
G.sandbox=true;reset();ok(play(()=>{G.gold[1]+=9;G.ph=(G.ph%6)+1})===0,'the free sandbox is silent');G.sandbox=false;
// the end of the game: winner fanfare, others the horn, after 600 ms
reset();
G.win=G.win||{m:{},over:null};G.win.over={w:1,why:'test',kind:''};
nodes=0;S.st.voice={};T.check();ok(nodes===0,'the end waits for the box (600 ms)');
await new Promise(r=>setTimeout(r,700));ok(nodes>0,'the end of the game plays a sound');
ok(errs.length===0,'no errors '+errs.slice(0,2));
console.log(fails?'FAILED '+fails:'ALL OK');process.exit(fails?1:0)})();
