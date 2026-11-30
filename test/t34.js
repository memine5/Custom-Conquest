const {JSDOM}=require('jsdom');const fs=require('fs');
let h=fs.readFileSync('build/realm-map.html','utf8');
const d3=fs.readFileSync('node_modules/d3/dist/d3.min.js','utf8');
h=h.replace(/<script src="https:\/\/cdnjs[^>]*><\/script>/,()=>'<script>'+d3+'</script>');
const w=new JSDOM(h,{runScripts:'dangerously',url:'http://localhost/',pretendToBeVisual:true}).window;
const d=w.document;let f=0;const ok=(c,m)=>{console.log(c?'ok':'FAIL',m);if(!c)f++};
setTimeout(()=>{
const err=[];w.addEventListener('error',e=>err.push(e.message));
d.getElementById('m-local').click();
setTimeout(()=>{
const vbs=[...d.querySelectorAll('#l-seats .vbtn')];ok(vbs.length===4,'4 view buttons');ok(vbs[0].disabled,'disabled with no deck');
const sel=d.querySelectorAll('#l-seats select');
sel[0].value='nature';sel[0].dispatchEvent(new w.Event('change'));
setTimeout(()=>{
const vb=d.querySelectorAll('#l-seats .vbtn')[0];ok(!vb.disabled,'enabled after picking deck');vb.click();
setTimeout(()=>{const v=d.getElementById('helpov');ok(v&&!v.hidden,'codex open');const op=[...d.querySelectorAll('#helpov details.cxdeck')].filter(x=>x.open).map(x=>x.dataset.dk);ok(op.length===1&&op[0]==='nature','nature section opened '+op.join());
const names=[...d.querySelectorAll('#helpov details.cxdeck[data-dk=nature] .cxcard b')].map(x=>x.textContent);ok(names.length>=10,'nature cards listed '+names.length);
d.getElementById('hp-x').click();
sel[1].value='chaos';sel[1].dispatchEvent(new w.Event('change'));
setTimeout(()=>{d.querySelectorAll('#l-seats .vbtn')[1].click();setTimeout(()=>{const op2=[...d.querySelectorAll('#helpov details.cxdeck')].filter(x=>x.open).map(x=>x.dataset.dk);ok(op2[0]==='chaos','chaos section opened '+op2.join());d.getElementById('hp-x').click();
const nc=d.getElementById('ls-nocards');if(nc){nc.checked=true;nc.dispatchEvent(new w.Event('change'))}
setTimeout(()=>{ok(d.querySelectorAll('#l-seats .vbtn')[0].disabled,'disabled when cards off');console.log('errors',err.length,'fails',f);process.exit(0)},100)},60)},100)},60)},100)},200)
},300)
