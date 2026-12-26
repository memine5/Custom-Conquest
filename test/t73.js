// Popups and pick bars must be layered above every animation layer (fx layers are at z-index <= 96).
const {JSDOM}=require('jsdom');
let h=require('./lib').html(process.argv[2]);
const w=new JSDOM(h,{runScripts:'dangerously',url:'http://localhost/',pretendToBeVisual:true}).window;let fails=0;
const ok=(c,m)=>{if(!c){fails++;console.log('FAIL',m)}else console.log('ok',m)};
setTimeout(()=>{try{
const d=w.document,z=el=>parseInt(w.getComputedStyle(el).zIndex)||0;
const mk=(sel)=>{const e=d.createElement(sel[0]==='.'?'div':'div');if(sel[0]==='#')e.id=sel.slice(1);else e.className=sel.slice(1);d.body.appendChild(e);return e};
const anim=['#fxroot','.dfx','.btov','#cutin','.flycard','.btripple'].map(mk);
const maxAnim=Math.max(...anim.map(z));
{const e=mk('#cpstack');ok(z(e)<z(anim[0])&&z(e)>=90,'the played-card pop-up is under the draw effects (a Beast card stays behind the grass)')}
ok(maxAnim>=81&&maxAnim<=96,'animation layers found, highest z-index '+maxAnim);
for(const s of ['#bsum','#rtpop','#rndbar','#rtbar','#rfbar','#rwbar','#amokbar','#pkbar','#pickbar','#cpprompt','#achoice','#ilp','.ilres','#polwin','#awaypop','#seatpick']){
  const e=mk(s);ok(z(e)>maxAnim,s+' (z '+z(e)+') is above animations ('+maxAnim+')');
}
ok(z(mk('.hdrag'))>z(mk('#bsum')),'a dragged hand card stays above popups');
}catch(e){fails++;console.log('ERR',e.stack)}
console.log('fails',fails);process.exit(fails?1:0)},400);
