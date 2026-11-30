const {JSDOM}=require('jsdom');const fs=require('fs');
let h=fs.readFileSync('build/realm-map.html','utf8');
const d3=fs.readFileSync('node_modules/d3/dist/d3.min.js','utf8');
h=h.replace(/<script src="https:\/\/cdnjs[^>]*><\/script>/,()=>'<script>'+d3+'</script>');
let fails=0;const ok=(c,m)=>{if(!c){fails++;console.log('FAIL',m)}else console.log('ok',m)};
(async()=>{let tot=0,kws=0;const seen={};
const w=new JSDOM(h,{runScripts:'dangerously',url:'http://localhost/',pretendToBeVisual:true}).window;await new Promise(r=>setTimeout(r,200));
w.document.getElementById('m-local').click();for(let __i=0;__i<4;__i++)w.document.querySelectorAll('#lobby .rdy').forEach(b=>{if(!b.hidden&&b.getAttribute('aria-pressed')!=='true')b.click()});w.document.getElementById('l-start').click();
const D=w.RealmDebug(),A=D.api,G=D.G;const X=D.cells.findIndex(c=>!c.sea&&!c.dungeon&&!c.cap);
const rec=[];let op=null;for(let i=0;i<60;i++){G.units=G.units.filter(u=>!u.dice&&u.owner!==9&&u.at!==X);
G.units.push({id:G.nid++,def:'lich',owner:1,at:X,hp:5,mhp:5,left:0},{id:G.nid++,def:'foot',owner:2,at:X,hp:1,left:0});
const b={at:X,att:{1:true},round:0,log:[],remote:{},assist:{}};
if(!op){op=G.units.push}G.units.push=function(...a){a.forEach(x=>{if(x.summoned)rec.push(x)});return Array.prototype.push.apply(this,a)};try{A.fightRound(b)}catch(e){console.log('err',e.message);break}
const gs=rec.splice(0);tot+=gs.length;gs.forEach(g=>{if(g.gk){kws++;seen[g.gk]=(seen[g.gk]||0)+1}})}
console.log('summoned',tot,'with keyword',kws,(kws/tot).toFixed(2),JSON.stringify(seen));
ok(tot===180,'3 guardians per Lich battle');ok(kws/tot>.15&&kws/tot<.35,'about 25% summoned guardians have a keyword');ok(Object.keys(seen).length===4,'all four keywords can appear');
console.log('fails',fails);process.exit(0)})()
