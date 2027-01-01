// Request KO: every figure that fights has a last attack with sound poses; the last attack is the very last one a dying group owes
const {JSDOM}=require('jsdom');const h=require('./lib').html(process.argv[2],{enh:true});
const sleep=ms=>new Promise(r=>setTimeout(r,ms));let fails=0;const ok=(c,m)=>{if(!c){fails++;console.log('FAIL',m)}else console.log('ok',m)};
(async()=>{try{
const w=new JSDOM(h,{runScripts:'dangerously',url:'http://localhost/',pretendToBeVisual:true,beforeParse(w){w.matchMedia=q=>({matches:false,media:q,addEventListener(){},addListener(){},removeEventListener(){}});w.console.error=()=>{};w.Path2D=function(){}}}).window;await sleep(700);
const K=w.RealmFigures.kit(),ids=Object.keys(K.ATK).filter(k=>k!=='goblin'); /* the Treasure Goblin never fights back to the last */
const no=ids.filter(id=>!K.LAST[id]);ok(ids.length>50&&!no.length,ids.length+' figures, each has a last attack '+no);
let bad=[];const num=(o,p)=>{for(const k in o){const v=o[k];if(typeof v==='number'){if(!isFinite(v))bad.push(p+k)}else if(v&&typeof v==='object')num(v,p+k+'.')}};
for(const id of ids)for(const v of [0,1])for(const miss of [false,true]){const A=K.lastOf(id,v),S={x:274,y:112,z:1,zd:1,xs:[274],ht:[A.hit],ca:'#00f',cd:'#f00',big:v,miss,tb:0};if(!(A.hit>1&&A.hit<3))bad.push(id+' hit '+A.hit);
 for(let t=0;t<4;t+=.11)num(A.at(t,S),id+' '+t.toFixed(2)+' ')}
ok(!bad.length,'all poses are numbers '+bad.slice(0,5));
}catch(e){fails++;console.log('FAIL',e.stack)}
console.log(fails?fails+' FAILED':'ALL OK');process.exit(fails?1:0)})();
