// Request JX: Enhanced visuals, one switch for all new graphics (they are not in the game yet)
const {JSDOM,VirtualConsole}=require('jsdom');
const h=require('./lib').html(process.argv[2]);
let fails=0;const ok=(c,m)=>{if(!c){fails++;console.log('FAIL',m)}else console.log('ok',m)};
const page=async(st,phone)=>{const w=new JSDOM(h,{runScripts:'dangerously',url:'http://localhost/',pretendToBeVisual:true,virtualConsole:new VirtualConsole(),
beforeParse(w){if(st)w.localStorage.setItem('realm-settings',JSON.stringify(st));w.matchMedia=q=>({matches:!!phone&&/coarse/.test(q),addListener(){},addEventListener(){}});if(phone){w.innerWidth=390;w.innerHeight=844}}}).window;
await new Promise(r=>setTimeout(r,200));return w};
const sel=w=>{w.RealmSettings.close();w.RealmSettings.open();return w.document.getElementById('set-enh')};
const pick=(w,v)=>{const s=sel(w);s.checked=v;s.dispatchEvent(new w.Event('change'));return JSON.parse(w.localStorage.getItem('realm-settings')).enh};
const row=s=>s.closest('label').textContent.trim();
(async()=>{try{
let w=await page(),s=sel(w);
ok(s&&!s.checked&&s.disabled,'Settings has the switch, off and greyed out');
ok(row(s)==='Enhanced visuals (coming later)','it says coming later');
ok(!w.RealmEnhanced.on(),'the game keeps its classic look');
ok(!w.document.getElementById('set-look')&&!/Unit look/.test(w.document.getElementById('set-enh').closest('label').parentElement.textContent),'the old Unit look menu is gone');
/* the later state: graphics ready */
w.RealmEnhanced.st.ready=true;s=sel(w);
ok(s.checked&&!s.disabled&&row(s)==='Enhanced visuals'&&w.RealmEnhanced.on(),'once ready, a PC starts with it on');
ok(pick(w,false)===false&&!w.RealmEnhanced.on(),'off is chosen and saved');
ok(pick(w,true)===true&&w.RealmEnhanced.on(),'on is chosen and saved');
w=await page(null,true);w.RealmEnhanced.st.ready=true;
ok(!w.RealmEnhanced.on()&&!sel(w).checked,'a phone starts with it off');
w=await page({enh:true},true);
ok(!w.RealmEnhanced.on(),'a saved choice does nothing while the graphics are missing');
w.RealmEnhanced.st.ready=true;ok(w.RealmEnhanced.on(),'a saved on is loaded, on a phone too');
w=await page({enh:false});w.RealmEnhanced.st.ready=true;ok(!w.RealmEnhanced.on(),'a saved off is loaded on a PC');
w=await page({look:'emoji'});w.RealmEnhanced.st.ready=true;ok(w.RealmEnhanced.on(),'an old Unit look choice is ignored');
}catch(e){fails++;console.log('FAIL',e.stack)}
console.log(fails?fails+' FAILED':'ALL OK');process.exit(fails?1:0)})();
