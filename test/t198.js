// Request ED: Bosses tab, boss card next to its Trophy card
const {JSDOM}=require('jsdom');
let h=require('./lib').html(process.argv[2]);
let fails=0;const ok=(c,m)=>{if(!c){fails++;console.log('FAIL',m)}else console.log('ok',m)};
(async()=>{try{
const w=new JSDOM(h,{runScripts:'dangerously',url:'http://localhost/',pretendToBeVisual:true}).window;await new Promise(r=>setTimeout(r,200));
w.matchMedia=w.matchMedia||(()=>({matches:false,addListener(){},addEventListener(){}}));
w.document.getElementById('m-local').click();
for(let i=0;i<4;i++)w.document.querySelectorAll('#lobby .rdy').forEach(b=>{if(!b.hidden&&b.getAttribute('aria-pressed')!=='true')b.click()});
w.document.getElementById("l-start").click();{const k=w.document.querySelector("#intro .iskip");if(k)k.click()}
const T=w.RealmTrophy,R=w.RealmBosses;
const cb=w.document.getElementById('cxbtn');if(cb)cb.click();const tab=w.document.querySelector('#helpov [data-cx=trophy]');
ok(tab&&/Bosses/.test(tab.textContent)&&!/Trophies/.test(tab.textContent),'the tab is called Bosses');
const B=w.document.createElement('div');w.document.body.appendChild(B);T.draw0(B);
const rows=B.querySelectorAll('.bossrow');ok(rows.length===13,'13 boss rows ('+rows.length+')');
let all=true;rows.forEach((r,i)=>{const p=R.pool[i],c=r.children[0],t=r.children[1];
 if(!(c.classList.contains('bosscx')&&c.textContent.includes(p.name)&&c.textContent.includes('HP '+p.hp)&&c.textContent.includes(p.n+'d'+p.d)&&c.textContent.includes('Move '+p.mv)&&/unique/.test(c.textContent)&&t.classList.contains('tro')))all=false});
ok(all,'every row: boss card (name, HP, dice, move, unique keyword) then the Trophy card');
const il=rows[R.pool.findIndex(b=>b.dk==='illusion')];ok(/Perfect reflection/.test(il.textContent)&&/Reflect/.test(il.textContent)&&/Alert/.test(il.textContent),'keywords listed: Alert, Reflect, Perfect reflection');
console.log(fails?'fails '+fails:'fails 0');process.exit(fails?1:0)}catch(e){console.log('ERR',e.stack);process.exit(1)}})()
