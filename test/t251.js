// Request GW: performance pass. No rough filter, sliding camera, resting decorations, hand fit cache, narrowed glossary links.
const {JSDOM}=require('jsdom');
let h=require('./lib').html(process.argv[2]);
const w=new JSDOM(h,{runScripts:'dangerously',url:'http://localhost/',pretendToBeVisual:true}).window;let fails=0;
const ok=(c,m)=>{if(!c){fails++;console.log('FAIL',m)}else console.log('ok',m)};
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
setTimeout(async()=>{try{
const errs=[];w.addEventListener('error',e=>errs.push(e.message));
const D=()=>w.RealmDebug(),api=D().api,d=w.document;
api.showScreen('game');api.render();
ok(!d.querySelector('#map [filter*="rough"]')&&!d.getElementById('rough'),'no rough-edge filter on the map');
// sliding camera
const m=d.getElementById('map');
Object.defineProperty(m,'clientWidth',{get:()=>1000});Object.defineProperty(m,'clientHeight',{get:()=>500});
const vb0=m.getAttribute('viewBox').split(/\s+/).map(Number);
ok(vb0[2]>0,'map has a viewBox '+vb0.join(','));
w.RealmPerfCam.commit();
const v1=[vb0[0]+vb0[2]*0.1,vb0[1]+vb0[3]*0.1,vb0[2]*0.8,vb0[3]*0.8];
w.RealmPerfCam.set(v1);
const mid=m.getAttribute('viewBox');
ok(/scale\(/.test(m.style.transform)&&d.body.classList.contains('camslide'),'camera slides the picture while moving ('+m.style.transform+')');
ok(mid.split(/\s+/).map(Number).every((n,i)=>Math.abs(n-vb0[i])<0.2),'real viewBox kept while sliding');
await sleep(250);
const vb2=m.getAttribute('viewBox').split(/\s+/).map(Number);
ok(vb2.every((n,i)=>Math.abs(n-v1[i])<0.2)&&!m.style.transform&&!d.body.classList.contains('camslide'),'viewBox set to the target after the camera stops');
// a view past the drawn picture draws a wider picture once and keeps sliding, then sharpens
const v3=[vb2[0]-vb2[2],vb2[1],vb2[2],vb2[3]];
w.RealmPerfCam.set(v3);
const wide=m.getAttribute('viewBox').split(/\s+/).map(Number);
ok(Math.abs(wide[2]-v3[2]*1.5)<0.5&&wide[0]<=v3[0]&&wide[0]+wide[2]>=v3[0]+v3[2]&&/scale\(/.test(m.style.transform),'zooming past the drawn area draws a wider picture and keeps sliding');
await sleep(250);
ok(Math.abs(+m.getAttribute('viewBox').split(/\s+/)[0]-v3[0])<0.2&&!m.style.transform,'then sharpens at the target');
// resting decorations
const PA=w.RealmPerfAnim;
const cell=d.querySelector('#map .cell')||d.querySelector('#map path');
const mk=(t,cls)=>({effect:{target:t,getTiming:()=>({iterations:Infinity,fill:'none'})},playState:'running',animationName:'x',pause(){this.playState='paused'},play(){this.playState='running'}});
const loop=mk(cell);
const fx=d.createElementNS('http://www.w3.org/2000/svg','path');fx.setAttribute('class','cell fxok');cell.parentNode.appendChild(fx);
const pick=mk(fx);
d.getAnimations=()=>[loop,pick];
ok(PA.kind(loop)==='map'&&PA.kind(pick)==='keep','loop kinds: map decoration and pick pulse');
PA.wake();ok(loop.playState==='running','decoration plays right after a change');
PA.st.map=Date.now()-7000;PA.tick();
ok(loop.playState==='paused'&&pick.playState==='running','decoration rests after a few seconds, pick pulse keeps going');
PA.wake();ok(loop.playState==='running','decoration plays again after the next change');
delete d.getAnimations;fx.remove();
// hand fit cache
if(w.RealmHandFit){const H=d.getElementById('handbar');const ws=()=>[...d.querySelectorAll('#handbar .hcard')].map(c=>c.style.width).join(',');w.RealmHandFit.fit();const a=ws();w.RealmHandFit.fit();ok(ws()===a,'hand fit gives the same widths the second time');}
// glossary links still appear on new text
const div=d.createElement('div');div.className='hq';div.textContent='Your units gain Flying this turn.';d.body.appendChild(div);
await sleep(50);
ok(div.querySelector('.gterm'),'glossary link added to new text');
ok(errs.length===0,'no page errors '+errs.join('|'));
}catch(e){fails++;console.log('ERR',e.stack)}
console.log(fails?'FAILED '+fails:'PASS');process.exit(fails?1:0)},1500);
