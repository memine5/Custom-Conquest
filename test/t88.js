// Changelog tab in the Codex: newest version first and open, older ones collapsed, grouped by area.
const {JSDOM}=require('jsdom');
let h=require('./lib').html(process.argv[2]);
const w=new JSDOM(h,{runScripts:'dangerously',url:'http://localhost/',pretendToBeVisual:true}).window;let fails=0;
const ok=(c,m)=>{if(!c){fails++;console.log('FAIL',m)}else console.log('ok',m)};
setTimeout(()=>{try{
const d=w.document;w.RealmDebug().api.showScreen('game');
const btn=d.querySelector('#helpov [data-cx=log]')||(w.eval('helpOpen("how")'),d.querySelector('#helpov [data-cx=log]'));
ok(!!btn,'the Codex has a Changelog tab');
btn.click();
const B=d.getElementById('hp-body');
const vs=[...B.querySelectorAll('details.clver')];
ok(vs.length>=2,'versions are listed: '+vs.length);
const nums=vs.map(v=>+/Version (\d+)/.exec(v.querySelector('summary').textContent)[1]);
ok(nums.every((n,i)=>i===0||nums[i-1]>n),'newest first: '+nums);
ok(vs[0].open&&vs.slice(1).every(v=>!v.open),'only the newest version is open');
ok(/in progress/.test(vs[0].querySelector('summary').textContent),'the newest says it is in progress');
ok(vs[0].querySelectorAll('h4').length>=4&&vs[0].querySelectorAll('li').length>=15,'the current version is detailed and grouped by area: '+vs[0].querySelectorAll('h4').length+' areas, '+vs[0].querySelectorAll('li').length+' changes');
ok(d.querySelector('#helpov [data-cx=log]').getAttribute('aria-selected')==='true','the tab is shown as selected');
}catch(e){fails++;console.log('ERR',e.stack)}
console.log(fails?fails+' FAILED':'ALL OK');process.exit(fails?1:0)},2500);
