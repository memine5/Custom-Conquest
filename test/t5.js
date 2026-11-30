const {JSDOM}=require('jsdom');const fs=require('fs');
let h=fs.readFileSync('build/realm-map.html','utf8');
const d3=fs.readFileSync('node_modules/d3/dist/d3.min.js','utf8');
h=h.replace(/<script src="https:\/\/cdnjs[^>]*><\/script>/,()=>'<script>'+d3+'</script>');
const w=new JSDOM(h,{runScripts:'dangerously',url:'http://localhost/',pretendToBeVisual:true}).window;
setTimeout(()=>{const D=()=>w.RealmDebug(),G=()=>D().G,lib=w.RealmCards.get();
const gd=lib.decks.find(d=>/greed/i.test(d.name));D().perform({a:'deck',deck:gd.id});
for(const [cid,ph,n] of [['greed-land-swap',1,3],['greed-hostile-takeover',1,3],['greed-bribe',3,1],['greed-black-market',1,1],['greed-truce',1,1],['greed-mercenary',5,2]]){
G().ph=ph;G().cards.hand[1]=[cid];D().perform({a:'draw'});G().cards.hand[1]=[cid];D().perform({a:'discard',i:5});
G().cards.hand[1]=[cid];w.document.getElementById('cd-draw').click();G().cards.hand[1]=[cid];
D().perform({a:'deck',deck:gd.id});G().cards.hand[1]=[cid];
const pb=[...w.document.querySelectorAll('#cd-hand .crd button')].find(b=>b.textContent==='Play');
if(!pb){console.log(cid,'no play button (render stale)');continue}
pb.click();const f=w.document.getElementById('cd-fx');console.log(cid,'selects',f.querySelectorAll('select').length,'expected',n)}
process.exit(0)},1500)
