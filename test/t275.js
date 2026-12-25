// Request IL: Reduce motion setting
const {JSDOM}=require('jsdom');
let h=require('./lib').html(process.argv[2]);
let fails=0;const ok=(c,m)=>{if(!c){fails++;console.log('FAIL',m)}else console.log('ok',m)};
(async()=>{try{
const w=new JSDOM(h,{runScripts:'dangerously',url:'http://localhost/',pretendToBeVisual:true}).window;await new Promise(r=>setTimeout(r,200));
w.matchMedia=()=>({matches:false,addListener(){},addEventListener(){}});
w.RealmSettings.open();
const cb=w.document.getElementById('set-reduce');ok(!!cb&&!cb.checked,'Settings has Reduce motion, off');
const rules=w.RealmReduce.rules();ok(rules.length>10&&rules.some(x=>x.off)&&rules.some(x=>!x.off),'finds the stylesheet rules ('+rules.length+')');
const api=w.RealmReduce;
ok(!api.reduceMo(),'motion on by default');
cb.checked=true;cb.dispatchEvent(new w.Event('change'));
ok(api.reduceMo(),'ticked: scripts skip motion');
ok(rules.every(x=>x.r.media.mediaText===(x.off?'not all':'all')),'ticked: the stylesheet rules switch');
ok(JSON.parse(w.localStorage.getItem('realm-settings')).reduce===true,'saved on this device');
cb.checked=false;cb.dispatchEvent(new w.Event('change'));
ok(!api.reduceMo()&&rules.every(x=>x.r.media.mediaText===x.q),'unticked: back as before');
}catch(e){fails++;console.log('FAIL crash',e.stack)}
console.log(fails?'FAILS '+fails:'t275 PASS');process.exit(fails?1:0)})();
