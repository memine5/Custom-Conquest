const {JSDOM}=require('jsdom');const fs=require('fs');
let h=require('./lib').html(process.argv[2]);
const w=new JSDOM(h,{runScripts:'dangerously',url:'http://localhost/',pretendToBeVisual:true}).window;
setTimeout(()=>{const D=w.RealmDebug();D.api.build(1000+2*7919,null,'ring');
fs.writeFileSync(require('./lib').out('ring.html'),'<body style="margin:0;background:#000">'+w.document.getElementById('map').outerHTML.replace('<svg','<svg width="1000" height="640"')+'</body>');process.exit(0)},300)
