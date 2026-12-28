// Request JV: the Unit look setting (emoji tokens or detailed units; the detailed figures are not in the game yet)
const {JSDOM,VirtualConsole}=require('jsdom');
const h=require('./lib').html(process.argv[2]);
let fails=0;const ok=(c,m)=>{if(!c){fails++;console.log('FAIL',m)}else console.log('ok',m)};
const page=async(st,phone)=>{const w=new JSDOM(h,{runScripts:'dangerously',url:'http://localhost/',pretendToBeVisual:true,virtualConsole:new VirtualConsole(),
beforeParse(w){if(st)w.localStorage.setItem('realm-settings',JSON.stringify(st));w.matchMedia=q=>({matches:!!phone&&/coarse/.test(q),addListener(){},addEventListener(){}});if(phone){w.innerWidth=390;w.innerHeight=844}}}).window;
await new Promise(r=>setTimeout(r,200));return w};
const sel=w=>{w.RealmSettings.close();w.RealmSettings.open();return w.document.getElementById('set-look')};
const pick=(w,v)=>{const s=sel(w);s.value=v;s.dispatchEvent(new w.Event('change'));return JSON.parse(w.localStorage.getItem('realm-settings')).look};
(async()=>{try{
let w=await page(),s=sel(w);
ok(s&&s.value==='emoji','Settings has the menu and Emoji tokens is chosen');
ok(s.options[1].disabled&&/coming later/.test(s.options[1].textContent),'Detailed units is greyed out');
ok(!w.RealmLook.on(),'units keep their emoji tokens');
/* the later state: figures ready */
w.RealmLook.st.ready=true;s=sel(w);
ok(s.value==='detail'&&!s.options[1].disabled&&!/later/.test(s.options[1].textContent)&&w.RealmLook.on(),'once ready, a PC starts with Detailed');
ok(pick(w,'emoji')==='emoji'&&!w.RealmLook.on(),'Emoji is chosen and saved');
ok(pick(w,'detail')==='detail'&&w.RealmLook.on(),'Detailed is chosen and saved');
w=await page(null,true);w.RealmLook.st.ready=true;
ok(!w.RealmLook.on()&&sel(w).value==='emoji','a phone starts with Emoji');
w=await page({look:'detail'},true);
ok(!w.RealmLook.on(),'a saved Detailed does nothing while the figures are missing');
w.RealmLook.st.ready=true;ok(w.RealmLook.on(),'a saved choice is loaded, on a phone too');
}catch(e){fails++;console.log('FAIL',e.stack)}
console.log(fails?fails+' FAILED':'ALL OK');process.exit(fails?1:0)})();
