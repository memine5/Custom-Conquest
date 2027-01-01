// Request JX: Enhanced visuals, one switch for all new graphics
const {JSDOM,VirtualConsole}=require('jsdom');
const h=require('./lib').html(process.argv[2],{enh:true});
let fails=0;const ok=(c,m)=>{if(!c){fails++;console.log('FAIL',m)}else console.log('ok',m)};
const page=async(st,phone)=>{const w=new JSDOM(h,{runScripts:'dangerously',url:'http://localhost/',pretendToBeVisual:true,virtualConsole:new VirtualConsole(),
beforeParse(w){if(st)w.localStorage.setItem('realm-settings',JSON.stringify(st));w.matchMedia=q=>({matches:!!phone&&/coarse/.test(q),addListener(){},addEventListener(){}});if(phone){w.innerWidth=390;w.innerHeight=844}}}).window;
await new Promise(r=>setTimeout(r,200));return w};
const sel=w=>{w.RealmSettings.close();w.RealmSettings.open();return w.document.getElementById('set-enh')};
const pick=(w,v)=>{const s=sel(w);s.checked=v;s.dispatchEvent(new w.Event('change'));return JSON.parse(w.localStorage.getItem('realm-settings')).enh};
const row=s=>s.closest('label').textContent.trim();
(async()=>{try{
let w=await page(),s=sel(w);
ok(s&&s.checked&&!s.disabled&&row(s)==='Enhanced visuals'&&w.RealmEnhanced.on(),'a PC starts with it on');
ok(!w.document.getElementById('set-look')&&!/Unit look/.test(s.closest('label').parentElement.textContent),'the old Unit look menu is gone');
ok(pick(w,false)===false&&!w.RealmEnhanced.on(),'off is chosen and saved');
ok(pick(w,true)===true&&w.RealmEnhanced.on(),'on is chosen and saved');
w=await page(null,true);
ok(!w.RealmEnhanced.on()&&!sel(w).checked,'a phone starts with it off');
w=await page({enh:true},true);ok(w.RealmEnhanced.on(),'a saved on is loaded, on a phone too');
w=await page({enh:false});ok(!w.RealmEnhanced.on(),'a saved off is loaded on a PC');
}catch(e){fails++;console.log('FAIL',e.stack)}
console.log(fails?fails+' FAILED':'ALL OK');process.exit(fails?1:0)})();
