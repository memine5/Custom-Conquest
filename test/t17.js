const {JSDOM}=require('jsdom');const fs=require('fs');
let h=fs.readFileSync('build/realm-map.html','utf8');
const d3=fs.readFileSync('node_modules/d3/dist/d3.min.js','utf8');
h=h.replace(/<script src="https:\/\/cdnjs[^>]*><\/script>/,()=>'<script>'+d3+'</script>');
const w=new JSDOM(h,{runScripts:'dangerously',url:'http://localhost/',pretendToBeVisual:true}).window;
setTimeout(()=>{const D=w.RealmDebug();D.api.build(1000+2*7919,null,'ring');
fs.writeFileSync('ring.html','<body style="margin:0;background:#000">'+w.document.getElementById('map').outerHTML.replace('<svg','<svg width="1000" height="640"')+'</body>');process.exit(0)},300)
