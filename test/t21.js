const {JSDOM}=require('jsdom');const fs=require('fs');
let h=require('./lib').html(process.argv[2]);
const w=new JSDOM(h,{runScripts:'dangerously',url:'http://localhost/',pretendToBeVisual:true}).window;
setTimeout(()=>{const $=i=>w.document.getElementById(i);$('m-local').click();const m=$('l-mtype');let one=0,two=0,bad=0;
for(let i=0;i<12;i++){m.value='ring';m.dispatchEvent(new w.Event('change'));const c=w.RealmDebug().cells;
c.filter(x=>x.sea).forEach(x=>{if(x.sites.length===1)one++;else if(x.sites.length===2)two++;else bad++});
if(c.filter(x=>x.cap).length!==4)bad+=100}
console.log('sea spaces: single',one,'double',two,'other',bad);console.log(bad?'FAIL ring map sea spaces':'ok ring map sea spaces');console.log('fails',bad?1:0);process.exit(0)},300)
