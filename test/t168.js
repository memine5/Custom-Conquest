// Request CF: Menus and UI sounds + small UI motion.
const {JSDOM}=require('jsdom');
let h=require('./lib').html(process.argv[2]);
let fails=0;const ok=(c,m)=>{if(!c){fails++;console.log('FAIL',m)}else console.log('ok',m)};
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{const w=new JSDOM(h,{runScripts:'dangerously',url:'http://localhost/',pretendToBeVisual:true}).window;await sleep(200);
const errs=[];w.addEventListener('error',e=>errs.push(e.message));
w.Element.prototype.animate=function(){return {cancel(){},finish(){},finished:Promise.resolve()}};
let nodes=0;const par=()=>({value:0,setValueAtTime(){},exponentialRampToValueAtTime(){},linearRampToValueAtTime(){},cancelScheduledValues(){}});
const node=()=>({connect(){},start(){nodes++},stop(){},frequency:par(),gain:par(),Q:par(),threshold:par(),knee:par(),ratio:par(),attack:par(),release:par()});
w.AudioContext=function(){this.currentTime=0;this.sampleRate=8000;this.state='running';this.destination={};this.createGain=node;this.createOscillator=node;this.createBufferSource=node;this.createBiquadFilter=node;this.createDynamicsCompressor=node;this.createConvolver=node;this.createDelay=node;this.createWaveShaper=node;this.createBuffer=(c,n)=>({getChannelData:()=>new Float32Array(n)})};
const S=w.RealmSound,R=w.RealmSettings,U=w.RealmUiSound,d=w.document;
ok(!!U&&typeof S.uim==='function','ui sound module exists');
ok(R.kinds.some(k=>k[0]==='ui'),'Settings has the ui kind');
d.getElementById('m-sand').click();
d.dispatchEvent(new w.Event('pointerdown'));
const run=key=>{nodes=0;S.st.voice={};S.uim(key);return nodes};
const keys=['click','open','close','tab','join','leave','error','pick'];
const counts=keys.map(run);
ok(counts.every(n=>n>0&&n<20),'every recipe makes quiet sound ('+counts+')');
ok(new Set(counts).size>=3,'recipes differ');
nodes=0;S.st.voice={};S.uim('click');const one=nodes;S.uim('click');ok(nodes===one,'no stacking');
// hooks
const seen=[];const p=()=>{S.st.voice=new Proxy({},{set(t,kk,v){seen.push(kk);t[kk]=v;return true}});seen.length=0};
const D=w.RealmDebug();
// a plain button click
const b=d.createElement('button');b.id='tbtn';d.body.appendChild(b);
p();await sleep(80);p();b.click();await sleep(30);ok(seen.includes('uim-click'),'a button plays the click');
// a tab
const tb=d.createElement('button');tb.setAttribute('role','tab');d.body.appendChild(tb);
await sleep(80);p();tb.click();await sleep(30);ok(seen.includes('uim-tab')&&!seen.includes('uim-click'),'a tab plays the tick, not the click');
// popup opens / closes
const sb=d.getElementById('m-settings');await sleep(80);p();sb.click();await sleep(30);
ok(seen.includes('uim-open')&&!seen.includes('uim-click'),'opening Settings plays the open whoosh');
await sleep(80);p();d.getElementById('set-x').click();await sleep(30);ok(seen.includes('uim-close'),'closing it plays the close whoosh');
// refused action (not a move/buy)
await sleep(80);p();const bad=D.perform({a:'school',u:999999,s:'x'});await sleep(20);
ok(typeof bad==='string'?seen.includes('uim-err'):true,'a refused action plays the buzz ('+bad+')');
// switch off
R.st.kinds.ui=false;await sleep(80);p();b.click();await sleep(30);ok(seen.length===0,'ui kind off = silent');R.st.kinds.ui=true;
S.setOn(false);R.st.on=false;await sleep(80);p();b.click();await sleep(30);ok(seen.length===0,'sound off = silent');R.st.on=true;S.setOn(true);
// css animations exist and are reduced-motion guarded
const css=[...d.querySelectorAll('style')].map(s=>s.textContent).join('');
ok(/\.uipulse\{animation/.test(css)&&/\.uierr\{animation/.test(css)&&/@keyframes ovIn/.test(css),'small motion rules exist');
ok(/prefers-reduced-motion:no-preference\)\{[^]*ovIn/.test(css),'they sit under no-preference');
ok(errs.length===0,'no errors '+errs.slice(0,2));
console.log(fails?'FAILED '+fails:'ALL OK');process.exit(fails?1:0)})();
