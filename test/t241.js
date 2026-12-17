/* Request GI: every world boss has its own attack animation in the battle arena */
const {JSDOM}=require('jsdom');
const h=require('./lib').html(process.argv[2]);
(async()=>{const w=new JSDOM(h,{runScripts:'dangerously',url:'http://localhost/',pretendToBeVisual:true}).window;await new Promise(r=>setTimeout(r,200));let ok=true;const fail=m=>{ok=false;console.log('FAIL',m)};
const B=w.RealmBashFx;if(!B||!B.kit)return fail('kit missing');
const dks=['stone','sleet','smoke','spark','nature','arcana','forge','illusion','fate','momentum','blood','greed','undead','stars','beast','chord','eclipse'];
const ctx=new Proxy(function(){},{get:(t,k)=>k==='createRadialGradient'||k==='createLinearGradient'?()=>({addColorStop(){}}):()=>{},set:()=>true});
dks.forEach(dk=>{const id='boss-'+dk;if(typeof B.fn[id]!=='function')return fail(id+' has no animation');if(!(B.hit[id]>0))return fail(id+' has no hit time');
 if(B.animOf(id)!==id)fail(id+' animOf');
 if(dk!=='greed'&&!B.kit.ELITE[id])fail(id+' is not elite-sized');
 if(dk==='greed'&&B.kit.ELITE[id])fail('greed should have no hit effect');
 for(const n of (dk==='eclipse'?[0,1]:[0])){for(let t=0;t<3.2;t+=0.05){try{B.fn[id](ctx,t,n)}catch(e){fail(id+' throws at '+t.toFixed(2)+': '+e.message);break}}}});
['beast','momentum','greed'].forEach(dk=>{if(!B.kit.MELEE['boss-'+dk])fail(dk+' boss should rush')});
console.log(ok?'t241 OK':'t241 FAILED');process.exit(ok?0:1)})();
