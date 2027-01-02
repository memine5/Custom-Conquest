// Request KN: the way of a Stone Road (over land if that takes 3 moves or fewer, else the shortest way, always to the nearest road or the capital)
const {JSDOM}=require('jsdom');const h=require('./lib').html(process.argv[2]);
const sleep=ms=>new Promise(r=>setTimeout(r,ms));let fails=0;const ok=(c,m)=>{if(!c){fails++;console.log('FAIL',m)}else console.log('ok',m)};
(async()=>{try{
const w=new JSDOM(h,{runScripts:'dangerously',url:'http://localhost/',pretendToBeVisual:true,beforeParse(w){w.matchMedia=q=>({matches:true,media:q,addEventListener(){},addListener(){},removeEventListener(){}});w.console.error=()=>{}}}).window;await sleep(700);
w.document.getElementById('m-sand').click();await sleep(20);
const D=w.RealmDebug(),G=()=>w.RealmDebug().G,C=D.cells,road=w.RealmBuild.road,cap=C.findIndex(c=>c.cap===1),land=n=>!C[n].sea&&!C[n].dungeon;
/* what the rule says, worked out the slow way: steps from n to the network, over land or over anything */
const steps=(n,net,onlyLand)=>{const d={[n]:0};for(let q=[n],i=0;i<q.length;i++){if(net.has(q[i]))return d[q[i]];C[q[i]].nb.forEach(x=>{if(d[x]===undefined&&!C[x].dungeon&&(!onlyLand||land(x))){d[x]=d[q[i]]+1;q.push(x)}})}return 1e9};
let bad=[],byLand=0,bySea=0,joins=0,four=0;G().fx=G().fx||{};G().fx.roads=[];for(let i=0;i<9;i++)G().fx.roads.push([]);const E=()=>G().fx.roads[1],has=(a,b)=>E().some(e=>e.includes(a)&&e.includes(b));
const all=C.map((c,n)=>n).filter(n=>land(n)&&n!==cap);
for(let round=0;round<14;round++){G().fx.roads[1]=[];
 for(let i=0;i<9;i++){if(round%2)G().fx.roads[1]=[];const n=all[(round*37+i*23+round*i)%all.length],net=new Set([cap].concat(...E())),P=road(1,n),l=steps(n,net,true),s=steps(n,net,false);
  if(s>1e8){if(P)bad.push('no way but a path');continue}
  if(!P||P[0]!==n||P[P.length-1]!==cap||P.some((x,j)=>j&&!C[x].nb.includes(P[j-1]))||new Set(P).size!==P.length){bad.push('broken '+P);continue}
  const j=P.findIndex(x=>net.has(x)),want=l<=3?l:s,part=P.slice(0,j+1);
  if(j!==want)bad.push('steps '+j+' want '+want);if(l<=3&&part.some(x=>!land(x)))bad.push('sea although land is '+l);
  if(P.slice(j).some((x,q)=>q&&!has(x,P[j+q-1])))bad.push('leaves the road again');
  if(l<=3)byLand++;else{if(l===4)four++;if(part.some(x=>C[x].sea))bySea++}if(j>=0&&P[j]!==cap)joins++;
  for(let q=1;q<P.length;q++)if(!has(P[q-1],P[q]))E().push([P[q-1],P[q]])}}
ok(!bad.length,'every road follows the rule: '+byLand+' over land, '+bySea+' over sea, '+joins+' join a road '+bad.slice(0,3).join(' | '));
/* maps with one big continent have no space that needs the sea */
const need=all.filter(n=>{const c=new Set([cap]),l=steps(n,c,true),s=steps(n,c,false);return l>3&&s<l&&s<1e8}).length;ok(byLand>3&&joins>3&&(bySea>0||need<8),'all kinds happened ('+need+' spaces need the sea)');
/* pieces of road that don't lead to the capital are not joined */
G().fx.roads[1]=[];const far=all.find(n=>steps(n,new Set([cap]),false)>3&&C[n].nb.some(land)),m=C[far].nb.find(land);G().fx.roads[1]=[[far,m]];const Q=road(1,far);ok(Q[Q.length-1]===cap&&Q.length>3,'a loose piece of road is no goal');
ok(road(1,cap)===null,'nothing from the capital itself');
}catch(e){fails++;console.log('FAIL',e.stack)}
console.log(fails?fails+' FAILED':'ALL OK');process.exit(fails?1:0)})();
