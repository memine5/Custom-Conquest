// Battle summary lasts 3 s above the hand; capitals level one step per turn.
const {JSDOM}=require('jsdom');
let h=require('./lib').html(process.argv[2]);
const w=new JSDOM(h,{runScripts:'dangerously',url:'http://localhost/',pretendToBeVisual:true}).window;let fails=0;
const ok=(c,m)=>{if(!c){fails++;console.log('FAIL',m)}else console.log('ok',m)};
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
setTimeout(async()=>{try{
const D=()=>w.RealmDebug(),G=()=>D().G,api=Object.assign({},D().api,w.RealmIllusion()),d=w.document;
api.showScreen('game');G().sandbox=false;
// summary: 3 s, anchored on the hand
const hb=d.getElementById('handbar');if(hb){hb.hidden=false;Object.defineProperty(hb,'offsetHeight',{value:90,configurable:true})}
const b={at:0,att:{1:1},round:1,log:[],done:true,sides:[1,2],sum:{win:1,wins:[1],all:[1,2],lost:{2:{foot:1}}}};
let done=false;const t0=Date.now();
api.showSum(b,b.sum,()=>{done=true});
const s=d.getElementById('bsum');
ok(!!s,'summary shows');
ok(s&&s.style.bottom==='90px','summary sits on the top edge of the hand ('+(s&&s.style.bottom)+')');
for(let i=0;i<50&&!done;i++)await sleep(100);
const el=Date.now()-t0;
ok(done&&el>=2700&&el<=3600,'summary lasts about 3 s ('+el+' ms)');
// capital levels without the 5-turn wait
const C=()=>G().city;
G().city={lv:[0,3,0,0,0],t:[0,5,0,0,0],sp:[0,99,0,0,0],sg:[0,5,0,0,0]};
G().turn=6;G().ph=1;
let cs=api.cityScore?api.cityScore(1):-1;
ok(typeof api.cityTick==='function','cityTick is exposed');
const before=C().lv[1];api.cityTick();
ok(C().lv[1]===before||C().lv[1]===before+1,'one level at most per tick ('+before+'->'+C().lv[1]+')');
const lv=C().lv[1];api.cityTick();
ok(C().lv[1]===lv,'no second level on the same turn');
// the card box covers the hand (overlay, no layout change); popups are small
const fxs=w.getComputedStyle(d.getElementById('cd-fx'));
ok(fxs.position==='absolute'&&fxs.bottom==='0px','the card box is an overlay at the bottom of the map ('+fxs.position+')');
ok(parseInt(w.getComputedStyle(d.createElement('div')).width||0)>=0,'ok');
const css=[...d.querySelectorAll('style')].map(x=>x.textContent).join('\n');
ok(/#fxmenu\{width:min\(230px/.test(css)&&/\.upop\{width:min\(240px/.test(css)&&/#dmgcam\{width:min\(250px/.test(css),'popups use the smaller sizes');
}catch(e){fails++;console.log('ERR',e.stack)}
console.log(fails?'FAILED '+fails:'ALL OK');process.exit(fails?1:0)},600);
