// Request BT: Stone effects per size + Stone sounds.
const {JSDOM}=require('jsdom');
let h=require('./lib').html(process.argv[2]);
let fails=0;const ok=(c,m)=>{if(!c){fails++;console.log('FAIL',m)}else console.log('ok',m)};
(async()=>{const w=new JSDOM(h,{runScripts:'dangerously',url:'http://localhost/',pretendToBeVisual:true}).window;await new Promise(r=>setTimeout(r,200));
const errs=[];w.addEventListener('error',e=>errs.push(e.message));
w.Element.prototype.animate=function(){return {cancel(){},finished:Promise.resolve()}};
w.document.getElementById('m-sand').click();const D=w.RealmDebug(),C=D.cells,P=w.RealmSparkPolish,S=w.RealmSound,SP=w.RealmStonePolish;
const NS='http://www.w3.org/2000/svg';
const land=C.map((c,i)=>i).filter(i=>!C[i].sea&&!C[i].dungeon).slice(0,6);
const cap=C.findIndex(c=>c.cap===1);
D.G.units.forEach(u=>{});
const ids=Object.keys(SP.STP);
ok(ids.length===22,'22 Stone effects: '+ids.length);
const mk=id=>({cid:id,k:1,at:land,q:{st_own:land[0],st_cas:land[0],st_grp:land[0],sl_wt:land[1],sl_dom:land[0],sl_sea:C.findIndex(c=>c.sea),vic:'fate-omen'},x:{at:land,src:land.slice(1,3),paths:[land.slice(0,3)]}});
const T=w.RealmFxTier;
for(const id of ids){
 const plays=P.plays(id);ok(plays.length>=1,id+' plays '+plays);
 const counts=[1,2,3].map(t=>{T&&T.setT(t);const g=w.document.createElementNS(NS,'g');w.document.body.appendChild(g);let err=null;
  try{SP.STP[id](g,mk(id),t,'#e67e22')}catch(e){err=e.message}T&&T.setT(0);if(err)errs.push(id+' '+err);return g.querySelectorAll('*').length});
 ok(counts[0]>=0&&counts[1]>=counts[0]&&counts[2]>=counts[1],id+' does not shrink with the size: '+counts);
}
ok(P.plays('stone-demolish').join()==='2','Demolish is Medium');
ok(P.plays('stone-build-wall').join()==='2','builds are Medium');
ok(P.plays('stone-stonemasons').join()==='1','Stonemasons is Small');
// sounds
let nodes=0;const par=()=>({value:0,setValueAtTime(){},exponentialRampToValueAtTime(){},linearRampToValueAtTime(){},cancelScheduledValues(){}});
const node=()=>({connect(){},start(){nodes++},stop(){},frequency:par(),gain:par(),Q:par(),threshold:par(),knee:par(),ratio:par(),attack:par(),release:par()});
w.AudioContext=function(){this.currentTime=0;this.sampleRate=8000;this.state='running';this.destination={};this.createGain=node;this.createOscillator=node;this.createBufferSource=node;this.createBiquadFilter=node;this.createDynamicsCompressor=node;this.createWaveShaper=node;this.createConvolver=node;this.createDelay=node;this.createBuffer=(c,n)=>({getChannelData:()=>new Float32Array(n)});this.resume=()=>{}};
S.setOn(true);
const run=(id,t,n)=>{nodes=0;S.st.voice={};S.play(id,t,{n});return nodes};
for(const id of ids){const m=run(id,2,3);ok(m>0&&m<80,id+' makes sound ('+m+' voices)')}
ok(run('stone-annexation',3,10)>=run('stone-annexation',1,1),'Big Annexation has at least the layers of Small');
ok(errs.length===0,'no errors '+errs.slice(0,2));
console.log(fails?'FAILED '+fails:'ALL OK');process.exit(fails?1:0)})();
