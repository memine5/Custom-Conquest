// Request HS: the Arcana and Oath discard motes follow the bar when it moves (read a few times, not every frame); Big Booming Blade sword stays in the ground; Smite and Divine Intervention strike recipes run.
const {JSDOM}=require('jsdom');
let h=require('./lib').html(process.argv[2]);
let fails=0;const ok=(c,m)=>{if(!c){fails++;console.log('FAIL',m)}else console.log('ok',m)};
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{const w=new JSDOM(h,{runScripts:'dangerously',url:'http://localhost/',pretendToBeVisual:true}).window;await sleep(200);
const errs=[];w.addEventListener('error',e=>errs.push(e.message));
const d=w.document;
function run(fn,barId,barHtml,barSel){
 return new Promise(async res=>{
  const bar=d.createElement('div');bar.id=barId;bar.innerHTML=barHtml;d.body.appendChild(bar);
  const el=barSel?bar.querySelector(barSel):bar;let reads=0,pos={left:600,top:500};
  el.getBoundingClientRect=()=>{reads++;return {left:pos.left,top:pos.top,width:200,height:20,right:pos.left+200,bottom:pos.top+20}};
  const L=d.createElement('div');d.body.appendChild(L);const c=d.createElement('div');L.appendChild(c);
  L.getBoundingClientRect=()=>({left:100,top:100,width:130,height:150,right:230,bottom:250});
  const calls=[];const A2=(e,kf,o)=>{calls.push({e,kf,o});return {cancel(){}}},E2=(cl,css)=>{const e=d.createElement('i');e.style.cssText=css;L.appendChild(e);return e};
  const T=fn(c,L,130,150,A2,E2);
  await sleep(T*0.3);pos={left:300,top:400};
  await sleep(T*0.85);
  const fin=calls.filter(x=>x.e.tagName==='I'&&Array.isArray(x.kf)&&/scale\(0\.2\)/.test(x.kf[x.kf.length-1].transform)&&!/translate\(0px,0px\)/.test(x.kf[x.kf.length-1].transform));
  res({calls,fin,reads,T});
 });
}
const ar=await run(w.RealmArcanaFx.arcanaDisc,'manabar','<span class="arm"></span>','.arm');
ok(ar.fin.length>=1&&ar.fin.every(x=>/translate\(235px,235px\)/.test(x.kf[x.kf.length-1].transform)),'Arcana mote ends on the moved bar: '+(ar.fin[0]&&ar.fin[0].kf[ar.fin[0].kf.length-1].transform));
ok(ar.reads<=40,'bar position read only a handful of times ('+ar.reads+')');
const oa=await run(w.RealmOathFx.oathDisc,'oathbar','');
ok(oa.fin.length>=1&&oa.fin.every(x=>/translate\(235px,235px\)/.test(x.kf[x.kf.length-1].transform)),'Oath dots land on the moved bar');
// Big Booming Blade: sword with a long animation that stands then fades
const NSx='http://www.w3.org/2000/svg',F=w.RealmFx.FXKIT;
w.RealmFxTier.setT(3);const g=d.createElementNS(NSx,'g');const rec=[];
F['oath-booming-blade'](g,50,50,(e,kf,o)=>{rec.push({kf,o});return {cancel(){}}},{x:{},at:[1],q:{}},false);w.RealmFxTier.setT(0);
const sw=rec.filter(r=>r.o.duration>=2800&&r.kf.length>=7);
ok(sw.length===1&&sw[0].kf.some(k=>k.offset>0.4&&k.offset<0.8&&k.opacity===1),'the Big blade falls, stays standing in the ground, then fades');
ok(sw[0].o.duration<4200,'the picture stays under the 4.2 s limit');
// sounds
const S=w.RealmSound;
for(const cid of ['oath-smite','oath-divine-intervention'])for(const t of [1,2,3])try{S.reg[cid].one(t,1,0)}catch(e){errs.push(cid+t+' '+e.message)}
ok(!/bell\(|chime\(/.test((require('fs').readFileSync(require('path').join(__dirname,'../src/js/998-oath-sound.js'),'utf8').match(/def\("smite"[\s\S]*?\n  \}\);\n  def\("booming/)||[''])[0]),'Smite uses no bells or chimes');
ok(errs.length===0,'no script errors '+errs.join('|'));
console.log(fails?'FAILS '+fails:'ALL OK');process.exit(fails?1:0)})();
