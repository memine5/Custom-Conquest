// Request BP: Spark effects are tier-aware and only the sizes a card plays are listed.
const {JSDOM}=require('jsdom');
let h=require('./lib').html(process.argv[2]);
let fails=0;const ok=(c,m)=>{if(!c){fails++;console.log('FAIL',m)}else console.log('ok',m)};
(async()=>{const w=new JSDOM(h,{runScripts:'dangerously',url:'http://localhost/',pretendToBeVisual:true}).window;await new Promise(r=>setTimeout(r,200));
const errs=[];w.addEventListener('error',e=>errs.push(e.message));
w.Element.prototype.animate=function(){return {cancel(){},finished:Promise.resolve()}};
w.document.getElementById('m-sand').click();const F=w.RealmFx,T=w.RealmFxTier,P=w.RealmSparkPolish;
const NS='http://www.w3.org/2000/svg';
const ids=['ignite','hurl-torch','wildfire','scorched-earth','wall-of-fire','fireball','firestorm','ember-trap','rising-heat','kindle','volcanic-fumes','smouldering-ruins','backflash','napalm'].map(i=>'spark-'+i);
for(const id of ids){
 const plays=P.plays(id);ok(plays.length>=1,id+' plays sizes '+plays);
 const counts=plays.map(t=>{T.setT(t);const g=w.document.createElementNS(NS,'g');w.document.body.appendChild(g);let err=null;
  try{F.fxCardBurst(g,60,60,(e,kf,o)=>{},id,{at:[0,1,2],cid:id,k:1},0)}catch(e){err=e.message}T.setT(0);if(err)errs.push(id+' '+err);return g.querySelectorAll('*').length});
 ok(counts.every((n,i)=>n>0&&(i===0||n>=counts[i-1])),id+' draws and does not shrink with the tier: '+counts);
}
ok(P.plays('spark-ignite').join()==='1','Ignite plays only its sheet size');
ok(P.plays('spark-fireball').join()==='1,2,3','Fireball scales with the spaces: all three sizes');
ok(errs.length===0,'no errors '+errs.slice(0,2));
console.log(fails?'FAILED '+fails:'ALL OK');process.exit(fails?1:0)})();
