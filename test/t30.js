const {JSDOM}=require('jsdom');const fs=require('fs');
let h=require('./lib').html(process.argv[2]);
const w=new JSDOM(h,{runScripts:'dangerously',url:'http://localhost/',pretendToBeVisual:true}).window;
setTimeout(()=>{const D=w.RealmDebug();let bad=0;for(const ty of['continent','ring','arch']){D.api.build(123,null,ty);w.RealmDebug().regs.forEach(g=>{if(g.cells.length&&g.bonus!==g.cells.length)bad++})}console.log('bad',bad);process.exit(0)},300)
