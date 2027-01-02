// Request CB: Settings (sound on/off, volume, kinds), sounds hooked into the game (card effects, draw, discard, old chimes).
const {JSDOM}=require('jsdom');
let h=require('./lib').html(process.argv[2]);
let fails=0;const ok=(c,m)=>{if(!c){fails++;console.log('FAIL',m)}else console.log('ok',m)};
(async()=>{const w=new JSDOM(h,{runScripts:'dangerously',url:'http://localhost/',pretendToBeVisual:true}).window;await new Promise(r=>setTimeout(r,200));
const errs=[];w.addEventListener('error',e=>errs.push(e.message));
w.Element.prototype.animate=function(){return {cancel(){},finished:Promise.resolve()}};
let nodes=0;const par=()=>({value:0,setValueAtTime(){},exponentialRampToValueAtTime(){},linearRampToValueAtTime(){},cancelScheduledValues(){}});
const node=()=>({connect(){},start(){nodes++},stop(){},frequency:par(),gain:par(),Q:par(),threshold:par(),knee:par(),ratio:par(),attack:par(),release:par()});
w.AudioContext=function(){this.currentTime=0;this.sampleRate=8000;this.state='running';this.destination={};this.createGain=node;this.createOscillator=node;this.createBufferSource=node;this.createBiquadFilter=node;this.createDynamicsCompressor=node;this.createConvolver=node;this.createDelay=node;this.createWaveShaper=node;this.createBuffer=(c,n)=>({getChannelData:()=>new Float32Array(n)})};
const R=w.RealmSettings,S=w.RealmSound;
ok(!!R&&!!S,'settings and sound exist');
ok(R.st.on===true&&R.st.vol===0.2,'sound starts on at volume 20%');
w.document.getElementById('m-sand').click();
const T=w.RealmFxTier;
const play=(cid,at)=>{nodes=0;S.st.voice={};T.mapFx({cid,at:at||[0],k:1});return nodes};
// nothing before the first click
ok(play('spark-fireball')===0,'no sound before the first click');
w.document.dispatchEvent(new w.Event('pointerdown'));
ok(R.st.gest===true,'the first click unlocks sound');
const a=play('spark-fireball',[0,1]);
ok(a>0&&a<80,'a card effect makes sound ('+a+' voices)');
ok(play('smoke-shroud-of-night',[0,1,2,3,4,5,6,7,8,9,10])>=play('smoke-shroud-of-night',[0]),'more spaces never sound thinner');
ok(play('spark-fireball',[0,1])===a||play('spark-fireball',[0,1])>0,'the same card plays again');
// Encore plays the copied card
nodes=0;S.st.voice={};T.mapFx({cid:'illusion-encore',at:[0],k:1,x:{as:'spark-fireball'}});ok(nodes>0,'Encore! sounds like the card it copies');
// a hidden trap being placed is a tiny tick, not the full effect
const tick=(()=>{nodes=0;S.st.voice={};T.mapFx({cid:'spark-ember-trap',at:[0],k:1});return nodes})();
const trig=(()=>{nodes=0;S.st.voice={};T.mapFx({cid:'spark-ember-trap',at:[0],k:1,trig:1});return nodes})();
ok(tick>0&&tick<=3&&trig>tick,'trap placed = small tick ('+tick+'), trap triggered = full effect ('+trig+')');
// reduced motion still plays sound
const rm=w.matchMedia;w.matchMedia=q=>({matches:/reduce/.test(q),addListener(){},removeListener(){},addEventListener(){},removeEventListener(){}});
ok(play('spark-fireball')>0,'sound still plays with reduced motion');w.matchMedia=rm;
// kinds and the master switch
R.st.kinds.card=false;ok(play('spark-fireball')===0,'Card effects switched off = silent');R.st.kinds.card=true;
S.setOn(false);R.st.on=false;ok(play('spark-fireball')===0,'Sound off = nothing scheduled');R.st.on=true;S.setOn(true);
// the chimes use the kit and obey the switch
nodes=0;S.st.voice={};R.chime('ready');ok(nodes>0,'Ready chime plays through the kit');
nodes=0;S.st.voice={};R.chime('fanfare');ok(nodes>=4,'Artifact fanfare plays through the kit');
nodes=0;S.st.voice={};R.chime('chat');ok(nodes>=2,'chat ping plays through the kit');
R.st.kinds.chime=false;nodes=0;S.st.voice={};R.chime('ready');ok(nodes===0,'chimes switched off = silent');R.st.kinds.chime=true;
// draw and discard
const mk=dk=>{const d=w.document.createElement('div');d.className='hcard';d.dataset.deck=dk;w.document.body.appendChild(d);d.getBoundingClientRect=()=>({left:10,top:10,width:80,height:100,right:90,bottom:110});return d};
nodes=0;S.st.voice={};R.st.deckAt=-9999;w.dcPlay&&0;
const sn={dk:'spark',c:mk('spark'),r:{left:10,top:10,width:80,height:100},lift:0,idx:-1,hh:0};
try{R.disc(sn)}catch(e){}
ok(nodes>0,'discarding a card plays the deck discard sound');
// the settings overlay
R.open();const ov=w.document.getElementById('setov');
ok(ov&&!ov.hidden,'Settings opens in its own window');
const on=w.document.getElementById('set-on'),vol=w.document.getElementById('set-vol');
on.checked=false;on.dispatchEvent(new w.Event('change'));ok(R.st.on===false&&S.st.on===false,'Sound on/off tick works');
vol.value=30;vol.dispatchEvent(new w.Event('input'));ok(Math.abs(R.st.vol-0.3)<1e-9,'Volume slider works');
const saved=JSON.parse(w.localStorage.getItem('realm-settings'));ok(saved&&saved.on===false&&saved.vol===0.3,'settings are saved');
ok(!!w.document.getElementById('m-settings')&&!!w.document.getElementById('setbtn'),'the main menu and the top bar have a Settings button');
R.close();ok(ov.hidden,'and closes');
ok(errs.length===0,'no errors '+errs.slice(0,2));
console.log(fails?'FAILED '+fails:'ALL OK');process.exit(fails?1:0)})();
