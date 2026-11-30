const {JSDOM}=require('jsdom');const fs=require('fs');
let h=require('./lib').html(process.argv[2]);
const w=new JSDOM(h,{runScripts:'dangerously',url:'http://localhost/',pretendToBeVisual:true}).window;
setTimeout(()=>{const D=w.RealmDebug();D.api.build(77,null,'continent');
const {cells:c}=w.RealmDebug();console.log(Object.keys(D.api).join(','));process.exit(0)},300)
