// Request V: Codex preview clips for the new Nature cards.
const {JSDOM}=require('jsdom');
let h=require('./lib').html(process.argv[2]);
let fails=0;const ok=(c,m)=>{if(!c){fails++;console.log('FAIL',m)}else console.log('ok',m)};
(async()=>{const w=new JSDOM(h,{runScripts:'dangerously',url:'http://localhost/',pretendToBeVisual:true}).window;await new Promise(r=>setTimeout(r,150));
const errs=[];w.addEventListener('error',e=>errs.push(e.message));
w.document.getElementById('m-sand').click();const F=w.RealmNatureFx2;
let n=0;w.Element.prototype.animate=function(){n++;return {cancel(){},finished:Promise.resolve()}};
const ids=['hunted','strangling-vines'];
ok(ids.every(i=>F.PREVS['nature-'+i]&&F.PREVS['nature-'+i].cap2&&F.PREVS['nature-'+i].run),'both new Nature cards have a preview with a caption');
const NS='http://www.w3.org/2000/svg';
for(const i of ids){const P=F.PREVS['nature-'+i];const svg=w.document.createElementNS(NS,'svg'),fx=w.document.createElementNS(NS,'g'),toks=w.document.createElementNS(NS,'g');svg.appendChild(fx);svg.appendChild(toks);w.document.body.appendChild(svg);
const S={svg,fx,toks,tok:{},tmp:[]};const C={A:[42,60],B:[110,60],C:[178,60]};
Object.keys(P.toks||{}).forEach(k=>{S.tok[k]=P.toks[k].map((t,j)=>F.pvTok(S,C[k][0]+(j?16:0),C[k][1]+4,t[0],t[1],'#4a7dff'))});
const before=n;let T=0,err=null;try{T=P.run(S)}catch(e){err=e.message}
ok(!err&&T>=2000&&n>before,'nature-'+i+' runs, animates and returns '+T+(err?' '+err:''))}
const gg=w.document.createElementNS(NS,'g');w.document.body.appendChild(gg);let k=0;F.natureNewBurst(gg,50,50,()=>{k++},'nature-hunted');const g2=w.document.createElementNS(NS,'g');w.document.body.appendChild(g2);let k2=0;F.natureNewBurst(g2,50,50,()=>{k2++},'nature-strangling-vines');ok(k>=2&&k2===5,'map effects: Hunted target and guardian ('+k+'), Vines x5 ('+k2+')');
ok(errs.length===0,'no page errors '+errs.join('|'));
console.log(fails?'FAILED '+fails:'ALL OK');process.exit(fails?1:0)})();
