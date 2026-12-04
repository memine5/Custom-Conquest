// Request T: Spark Codex preview clips for every Spark card.
const {JSDOM}=require('jsdom');
let h=require('./lib').html(process.argv[2]);
let fails=0;const ok=(c,m)=>{if(!c){fails++;console.log('FAIL',m)}else console.log('ok',m)};
(async()=>{const w=new JSDOM(h,{runScripts:'dangerously',url:'http://localhost/',pretendToBeVisual:true}).window;await new Promise(r=>setTimeout(r,150));
const errs=[];w.addEventListener('error',e=>errs.push(e.message));
w.document.getElementById('m-sand').click();const F=w.RealmSparkFx2;
let n=0;w.Element.prototype.animate=function(){n++;return {cancel(){},finished:Promise.resolve()}};
const ids=['ignite','hurl-torch','wildfire','scorched-earth','wall-of-fire','fireball','firestorm','ember-trap','volcanic-fumes','rising-heat','kindle','blaze-of-glory','smouldering-ruins','backflash','napalm'];
ok(ids.every(i=>F.PREVS['spark-'+i]&&F.PREVS['spark-'+i].cap2&&F.PREVS['spark-'+i].run),'all 15 Spark cards have a preview with a caption');
const NS='http://www.w3.org/2000/svg';
for(const i of ids){const P=F.PREVS['spark-'+i];const svg=w.document.createElementNS(NS,'svg'),fx=w.document.createElementNS(NS,'g'),toks=w.document.createElementNS(NS,'g');svg.appendChild(fx);svg.appendChild(toks);w.document.body.appendChild(svg);
const S={svg,fx,toks,tok:{},tmp:[]};const C={A:[42,60],B:[110,60],C:[178,60]};
Object.keys(P.toks||{}).forEach(k=>{S.tok[k]=P.toks[k].map((t,j)=>F.pvTok(S,C[k][0]+(j?16:0),C[k][1]+4,t[0],t[1],'#4a7dff'))});
const before=n;let T=0,err=null;try{T=P.run(S)}catch(e){err=e.message}
ok(!err&&T>=2000&&n>before,'spark-'+i+' runs, animates and returns '+T+(err?' '+err:''))}
ok(errs.length===0,'no page errors '+errs.join('|'));
console.log(fails?'FAILED '+fails:'ALL OK');process.exit(fails?1:0)})();
