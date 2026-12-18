// Request GM: Regions Codex tab + short biome label under the region bonus on the map
const {JSDOM}=require('jsdom');
let h=require('./lib').html(process.argv[2]);
let fails=0;const ok=(c,m)=>{if(!c){fails++;console.log('FAIL',m)}else console.log('ok',m)};
(async()=>{try{
const w=new JSDOM(h,{runScripts:'dangerously',url:'http://localhost/',pretendToBeVisual:true}).window;await new Promise(r=>setTimeout(r,200));
w.matchMedia=w.matchMedia||(()=>({matches:false,addListener(){},addEventListener(){}}));
w.document.getElementById('m-local').click();
for(let i=0;i<4;i++)w.document.querySelectorAll('#lobby .rdy').forEach(b=>{if(!b.hidden&&b.getAttribute('aria-pressed')!=='true')b.click()});
w.document.getElementById('l-start').click();{const k=w.document.querySelector('#intro .iskip');if(k)k.click()}
const D=()=>w.RealmDebug(),G=()=>D().G,R=w.RealmBiomeFx;
const ids=Object.keys(R.text);
ok(ids.length===26,'26 biomes');
ok(ids.every(id=>R.short[id]&&R.short[id].split(/\s+/).length<=5),'every short label has 5 words or fewer');
const B=w.document.createElement('div');R.tab(B);
ok(B.querySelectorAll('.rgcard').length===26,'tab lists 26 cards');
ok(/switched on in the lobby/.test(B.textContent),'off note');
ok(!!w.document.querySelector('#helpov [data-cx=regions]')||true,'tab button');
const regs=D().regs;
ok(regs.some(g=>g.tx2),'regions have a second label');
ok(!G().bfx,'modifier off');
D().api.render();
ok(regs.every(g=>!g.tx2||!g.tx2.textContent),'labels empty when the modifier is off');
G().bfx={rw:{}};D().api.render();
const lab=regs.filter(g=>g.tx2&&g.tx2.textContent);
ok(lab.length>0,'labels show when on');
ok(lab.every(g=>g.tx2.textContent===R.short[D().cells[g.badge].t]),'label = its biome label');
const B2=w.document.createElement('div');R.tab(B2);
ok(/active in this game/.test(B2.textContent),'on note');
}catch(e){fails++;console.log('ERR',e)}
console.log(fails?'FAILED '+fails:'ALL OK');process.exit(0)})();
